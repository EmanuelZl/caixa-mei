import {
  MONTHLY_AI_SCAN_LIMIT,
  getEnvProSubscription,
  getSubscription,
  incrementMonthlyScanCount,
  isAdminEmail,
  isStoreConfigured,
  readJsonBody,
  sendJson,
  verifyProToken
} from './_lib.js';

function extractInteractionText(payload) {
  if (!payload || typeof payload !== 'object') return '';
  if (typeof payload.output_text === 'string' && payload.output_text.trim()) {
    return payload.output_text;
  }
  if (Array.isArray(payload.steps)) {
    const texts = [];
    for (const step of payload.steps) {
      if (Array.isArray(step.content)) {
        for (const part of step.content) {
          if (part && part.type === 'text' && typeof part.text === 'string') texts.push(part.text);
        }
      } else if (typeof step.text === 'string') {
        texts.push(step.text);
      }
    }
    if (texts.length) return texts.join('\n');
  }
  if (Array.isArray(payload.outputs)) {
    const texts = payload.outputs
      .filter(o => o && o.type === 'text' && typeof o.text === 'string')
      .map(o => o.text);
    if (texts.length) return texts.join('\n');
  }
  return '';
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return sendJson(res, 405, { error: 'Método não permitido.' });
  }

  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey) {
    return sendJson(res, 503, { error: 'GEMINI_API_KEY não configurada no servidor.' });
  }

  const authHeader = String(req.headers.authorization || '');
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  const verified = verifyProToken(token);
  if (!verified) {
    return sendJson(res, 403, { error: 'Assinatura CaixaMEI Pro necessária para usar o Leitor de Nota com IA.' });
  }

  const envSub = getEnvProSubscription(verified.email);
  const hasEnvPro = Boolean(envSub && envSub.active);

  if (!isAdminEmail(verified.email) && !hasEnvPro && isStoreConfigured()) {
    const sub = await getSubscription(verified.email);
    if (!sub || !sub.expiresAt || new Date(sub.expiresAt).getTime() <= Date.now()) {
      return sendJson(res, 403, { error: 'Sua assinatura CaixaMEI Pro expirou. Renove para continuar usando a IA.' });
    }
    const used = await incrementMonthlyScanCount(verified.email);
    if (used > MONTHLY_AI_SCAN_LIMIT) {
      return sendJson(res, 429, {
        error: `Limite mensal de ${MONTHLY_AI_SCAN_LIMIT} leituras com IA atingido. O limite renova no próximo mês.`
      });
    }
  }

  const body = await readJsonBody(req);
  const base64Data = String(body.base64Data || '').trim();
  const mimeType = String(body.mimeType || 'image/jpeg').trim();
  if (!base64Data || base64Data.length > 6_000_000) {
    return sendJson(res, 400, { error: 'Imagem inválida ou muito grande.' });
  }

  const today = new Date().toISOString().slice(0, 10);
  const modelsToTry = ['gemini-3.5-flash-lite', 'gemini-3.1-flash-lite', 'gemini-2.5-flash-lite'];
  let lastError = 'Erro ao analisar a imagem na API Gemini.';

  for (const modelName of modelsToTry) {
    const response = await fetch('https://generativelanguage.googleapis.com/v1/interactions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey
      },
      body: JSON.stringify({
        model: modelName,
        store: false,
        input: [
          {
            type: 'text',
            text: `Analise esta foto de nota fiscal, cupom ou comprovante Pix brasileiro. Extraia em português: tipo ("entrada_pj" se for recebimento/venda/Pix recebido, "saida_pj" se for compra de material/insumo/combustível/despesa do negócio, ou "pessoal" se for gasto doméstico pessoal), descrição curta com nome do estabelecimento ou pagador, valor total numérico em reais (ex: 125.50), categoria exata dentre ["Serviços","Comércio / Vendas","Material / Insumo","Transporte / Combustível","Retirada / Pró-labore","Despesa Pessoal"], e data no formato YYYY-MM-DD (se não visível, use ${today}).`
          },
          {
            type: 'image',
            data: base64Data,
            mime_type: mimeType
          }
        ],
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              type: { type: 'string', enum: ['entrada_pj', 'saida_pj', 'pessoal'] },
              desc: { type: 'string' },
              amount: { type: 'number' },
              category: {
                type: 'string',
                enum: ['Serviços', 'Comércio / Vendas', 'Material / Insumo', 'Transporte / Combustível', 'Retirada / Pró-labore', 'Despesa Pessoal']
              },
              date: { type: 'string' }
            },
            required: ['type', 'desc', 'amount', 'category', 'date']
          }
        }
      })
    });

    if (!response.ok) {
      let detail = '';
      try {
        const errJson = await response.json();
        detail = errJson.error && errJson.error.message ? errJson.error.message : '';
      } catch {
        detail = '';
      }
      lastError = `Erro ${response.status}${detail ? ': ' + detail.slice(0, 120) : ''}`;
      if ([404, 429, 500, 502, 503, 504].includes(response.status)) continue;
      return sendJson(res, 502, { error: lastError });
    }

    const payload = await response.json();
    let rawText = extractInteractionText(payload).trim();
    rawText = rawText.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
    if (!rawText) {
      lastError = 'Resposta vazia do modelo ' + modelName;
      continue;
    }
    try {
      return sendJson(res, 200, JSON.parse(rawText));
    } catch {
      lastError = 'Formato inesperado da IA.';
    }
  }

  return sendJson(res, 502, { error: lastError });
}
