import crypto from 'node:crypto';
import { activateFromMercadoPagoPayment, isStoreConfigured, readJsonBody, sendJson } from './_lib.js';

function verifyMercadoPagoSignature(req, dataId) {
  const secret = process.env.MP_WEBHOOK_SECRET;
  if (!secret) return true; // Optional until user adds webhook secret in Vercel

  const xSignature = req.headers['x-signature'] || '';
  const xRequestId = req.headers['x-request-id'] || '';
  if (!xSignature || !dataId) return false;

  const parts = {};
  for (const part of String(xSignature).split(',')) {
    const [k, v] = part.split('=').map(s => s.trim());
    if (k && v) parts[k] = v;
  }
  if (!parts.ts || !parts.v1) return false;

  const manifest = `id:${dataId};request-id:${xRequestId};ts:${parts.ts};`;
  const computed = crypto.createHmac('sha256', secret).update(manifest).digest('hex');
  const a = Buffer.from(parts.v1);
  const b = Buffer.from(computed);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return sendJson(res, 405, { error: 'Método não permitido.' });
  }
  if (!isStoreConfigured() || !process.env.MP_ACCESS_TOKEN) {
    return sendJson(res, 503, { error: 'Servidor de pagamentos ainda não configurado.' });
  }

  const body = await readJsonBody(req);
  const url = new URL(req.url, 'https://localhost');
  const type = body.type || body.topic || url.searchParams.get('type') || url.searchParams.get('topic') || '';
  const dataId = (body.data && body.data.id) || url.searchParams.get('data.id') || url.searchParams.get('id') || '';

  if (type !== 'payment' || !dataId) {
    return sendJson(res, 200, { received: true, ignored: true });
  }

  if (!verifyMercadoPagoSignature(req, dataId)) {
    return sendJson(res, 401, { error: 'Assinatura do webhook inválida.' });
  }

  try {
    const result = await activateFromMercadoPagoPayment(dataId);
    return sendJson(res, 200, { received: true, ...result });
  } catch (err) {
    return sendJson(res, 500, { error: err.message || 'Erro ao processar webhook.' });
  }
}
