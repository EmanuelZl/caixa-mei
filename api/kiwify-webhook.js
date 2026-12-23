import crypto from 'node:crypto';
import {
  PLANS,
  getSubscription,
  isStoreConfigured,
  isValidEmail,
  normalizeEmail,
  saveSubscription,
  sendJson
} from './_lib.js';

async function readRawBody(req) {
  if (typeof req.body === 'string') return req.body;
  if (Buffer.isBuffer(req.body)) return req.body.toString('utf8');
  if (req.body && typeof req.body === 'object') return JSON.stringify(req.body);
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  return Buffer.concat(chunks).toString('utf8');
}

function timingSafeEquals(a, b) {
  const bufA = Buffer.from(String(a || ''));
  const bufB = Buffer.from(String(b || ''));
  if (!bufA.length || bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function isValidKiwifyAuth(req, url, rawBody, expectedToken) {
  const receivedToken = String(
    url.searchParams.get('token')
    || req.headers['x-kiwify-token']
    || ''
  ).trim();
  if (receivedToken && timingSafeEquals(receivedToken, expectedToken)) {
    return true;
  }

  const signature = String(
    url.searchParams.get('signature')
    || req.headers['x-kiwify-signature']
    || ''
  ).trim().toLowerCase();
  if (signature && rawBody) {
    const hmac = crypto
      .createHmac('sha1', expectedToken)
      .update(rawBody)
      .digest('hex')
      .toLowerCase();
    if (timingSafeEquals(signature, hmac)) {
      return true;
    }
  }

  return false;
}

function detectPlanFromKiwify(body) {
  const planName = String(
    (body.Subscription && body.Subscription.plan && body.Subscription.plan.name)
    || (body.Product && body.Product.product_name)
    || ''
  ).toLowerCase();
  const freq = String(
    (body.Subscription && body.Subscription.plan && body.Subscription.plan.frequency)
    || ''
  ).toLowerCase();

  if (freq.includes('year') || freq.includes('anual') || planName.includes('anual')) {
    return 'annual';
  }
  if (freq.includes('month') || freq.includes('mensal') || planName.includes('mensal')) {
    return 'monthly';
  }

  const rawCharge = Number(
    (body.Commissions && body.Commissions.charge_amount)
    || (body.Subscription && body.Subscription.charges && body.Subscription.charges.completed && body.Subscription.charges.completed[0] && body.Subscription.charges.completed[0].amount)
    || 0
  );
  // Kiwify sends amounts in cents (e.g. 7990 = R$ 79,90, 990 = R$ 9,90)
  if (rawCharge >= 5000) return 'annual';
  if (rawCharge > 0 && rawCharge < 5000) return 'monthly';
  return 'annual';
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return sendJson(res, 405, { error: 'Método não permitido.' });
  }

  const expectedToken = (process.env.KIWIFY_WEBHOOK_TOKEN || process.env.KIWIFY_TOKEN || '').trim();
  if (!expectedToken) {
    return sendJson(res, 503, { error: 'KIWIFY_WEBHOOK_TOKEN / KIWIFY_TOKEN não configurado nas variáveis de ambiente da Vercel.' });
  }

  const url = new URL(req.url, 'https://localhost');
  const rawBody = await readRawBody(req);

  if (!isValidKiwifyAuth(req, url, rawBody, expectedToken)) {
    return sendJson(res, 401, { error: 'Token ou assinatura de webhook Kiwify inválido.' });
  }

  if (!isStoreConfigured()) {
    return sendJson(res, 503, { error: 'Banco KV (Upstash/Vercel KV) não configurado.' });
  }

  let body = {};
  try {
    body = rawBody ? JSON.parse(rawBody) : {};
  } catch {
    return sendJson(res, 400, { error: 'Payload JSON inválido.' });
  }

  const status = String(body.order_status || '').toLowerCase();
  const eventType = String(body.webhook_event_type || '').toLowerCase();
  const subStatus = String((body.Subscription && body.Subscription.status) || '').toLowerCase();
  const email = normalizeEmail(
    (body.Customer && body.Customer.email)
    || body.customer_email
    || ''
  );

  if (!isValidEmail(email)) {
    return sendJson(res, 200, { received: true, ignored: true, reason: 'missing_email' });
  }

  const orderId = String(body.order_id || body.subscription_id || `kiwify-${Date.now()}`);

  const isRevoked =
    ['refunded', 'chargedback', 'canceled'].includes(status)
    || ['order_refunded', 'chargeback', 'subscription_canceled'].includes(eventType)
    || subStatus === 'canceled';

  if (isRevoked) {
    const existing = await getSubscription(email);
    if (existing) {
      existing.status = 'canceled';
      existing.expiresAt = new Date().toISOString();
      await saveSubscription(email, existing);
    }
    return sendJson(res, 200, { received: true, canceled: true, email });
  }

  const isApproved =
    status === 'paid'
    || ['order_approved', 'subscription_renewed'].includes(eventType)
    || subStatus === 'active';

  if (isApproved) {
    const planId = detectPlanFromKiwify(body);
    const existing = await getSubscription(email);
    if (existing && Array.isArray(existing.paymentIds) && existing.paymentIds.includes(orderId)) {
      return sendJson(res, 200, { received: true, approved: true, duplicate: true, email });
    }

    const now = Date.now();
    const baseTime = existing && existing.expiresAt && new Date(existing.expiresAt).getTime() > now
      ? new Date(existing.expiresAt).getTime()
      : now;
    const expiresAt = new Date(baseTime + PLANS[planId].days * 24 * 60 * 60 * 1000).toISOString();

    const sub = {
      email,
      plan: planId,
      status: 'active',
      provider: 'kiwify',
      activatedAt: new Date(now).toISOString(),
      expiresAt,
      paymentIds: [...(existing && Array.isArray(existing.paymentIds) ? existing.paymentIds : []), orderId].slice(-20)
    };
    await saveSubscription(email, sub);
    return sendJson(res, 200, { received: true, approved: true, email, plan: planId, expiresAt });
  }

  return sendJson(res, 200, { received: true, ignored: true, status, eventType });
}
