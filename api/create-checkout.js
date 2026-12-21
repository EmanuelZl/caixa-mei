import { PLANS, isValidEmail, normalizeEmail, readJsonBody, sendJson } from './_lib.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return sendJson(res, 405, { error: 'Método não permitido.' });
  }

  const mpToken = process.env.MP_ACCESS_TOKEN;
  if (!mpToken) {
    return sendJson(res, 503, {
      error: 'Checkout ainda não configurado no servidor. Adicione MP_ACCESS_TOKEN nas variáveis de ambiente da Vercel.',
      code: 'CHECKOUT_NOT_CONFIGURED'
    });
  }

  const body = await readJsonBody(req);
  const email = normalizeEmail(body.email);
  const plan = PLANS[body.plan] || PLANS.annual;

  if (!isValidEmail(email)) {
    return sendJson(res, 400, { error: 'Informe um e-mail válido para vincular sua assinatura Pro.' });
  }

  const proto = req.headers['x-forwarded-proto'] || 'https';
  const host = req.headers['x-forwarded-host'] || req.headers.host || 'caixa-mei-amber.vercel.app';
  const appUrl = (process.env.APP_URL || `${proto}://${host}`).replace(/\/$/, '');

  const preference = {
    items: [
      {
        id: `caixamei-${plan.id}`,
        title: plan.title,
        description: 'Acesso ao Leitor de Nota com IA, Relatório DASN em PDF e Backup/Restauração (.json).',
        quantity: 1,
        currency_id: 'BRL',
        unit_price: plan.price
      }
    ],
    payer: { email },
    external_reference: JSON.stringify({ email, plan: plan.id }),
    back_urls: {
      success: `${appUrl}/?payment=success&email=${encodeURIComponent(email)}`,
      pending: `${appUrl}/?payment=pending&email=${encodeURIComponent(email)}`,
      failure: `${appUrl}/?payment=failure`
    },
    auto_return: 'approved',
    notification_url: `${appUrl}/api/webhook`,
    statement_descriptor: 'CAIXAMEI PRO'
  };

  try {
    const mpResp = await fetch('https://api.mercadopago.com/checkout/preferences', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${mpToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(preference)
    });

    const data = await mpResp.json().catch(() => ({}));
    if (!mpResp.ok || !data.init_point) {
      return sendJson(res, 502, {
        error: data.message || 'Não foi possível criar o link de pagamento no Mercado Pago.'
      });
    }

    return sendJson(res, 200, {
      checkoutUrl: data.init_point,
      plan: plan.id,
      price: plan.price
    });
  } catch (err) {
    return sendJson(res, 500, { error: err.message || 'Erro ao conectar ao Mercado Pago.' });
  }
}
