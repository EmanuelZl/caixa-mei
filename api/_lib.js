import crypto from 'node:crypto';

export const PLANS = {
  monthly: {
    id: 'monthly',
    title: 'CaixaMEI Pro — Mensal',
    price: 9.90,
    days: 31
  },
  annual: {
    id: 'annual',
    title: 'CaixaMEI Pro — Anual',
    price: 79.90,
    days: 366
  }
};

export const MONTHLY_AI_SCAN_LIMIT = 100;

export function normalizeEmail(email) {
  return String(email || '').trim().toLowerCase();
}

export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizeEmail(email));
}

export function isAdminEmail(email) {
  const norm = normalizeEmail(email);
  if (!norm) return false;
  const list = String(process.env.ADMIN_EMAILS || '')
    .split(/[,;\s]+/)
    .map(s => s.trim().toLowerCase())
    .filter(Boolean);
  return list.includes(norm);
}

// Supports PRO_EMAILS entries like:
//   "cliente@gmail.com"
//   "cliente@gmail.com:2027-01-21"
//   "cliente@gmail.com:annual:2027-12-21"
export function getEnvProSubscription(email) {
  const norm = normalizeEmail(email);
  if (!norm) return null;
  const entries = String(process.env.PRO_EMAILS || '')
    .split(/[,;\n]+/)
    .map(s => s.trim())
    .filter(Boolean);

  for (const rawEntry of entries) {
    const parts = rawEntry.split(':').map(s => s.trim());
    const entryEmail = normalizeEmail(parts[0]);
    if (entryEmail !== norm) continue;

    let plan = 'monthly';
    let expiresAt = '';
    for (let i = 1; i < parts.length; i++) {
      const p = parts[i].toLowerCase();
      if (p === 'monthly' || p === 'mensal') {
        plan = 'monthly';
      } else if (p === 'annual' || p === 'anual') {
        plan = 'annual';
      } else if (/^\d{4}-\d{2}-\d{2}$/.test(p)) {
        expiresAt = new Date(`${p}T23:59:59.000Z`).toISOString();
      }
    }

    if (expiresAt && new Date(expiresAt).getTime() <= Date.now()) {
      return { active: false, expired: true, email: norm, plan, expiresAt };
    }
    const tokenExp = expiresAt || new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString();
    return { active: true, email: norm, plan, expiresAt, tokenExp };
  }
  return null;
}

export function sendJson(res, status, data) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(data));
}

export async function readJsonBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const raw = Buffer.concat(chunks).toString('utf8').trim();
  if (!raw) return {};
  try {
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

// Upstash / Vercel KV REST helpers (zero npm dependencies)
function getKvConfig() {
  const url = (process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || '').replace(/\/$/, '');
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || '';
  return url && token ? { url, token } : null;
}

export function isStoreConfigured() {
  return Boolean(getKvConfig());
}

async function kvCommand(args) {
  const cfg = getKvConfig();
  if (!cfg) {
    throw new Error('Banco de dados (Upstash/Vercel KV) não configurado nas variáveis de ambiente.');
  }
  const resp = await fetch(cfg.url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${cfg.token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(args)
  });
  if (!resp.ok) {
    const txt = await resp.text().catch(() => '');
    throw new Error(`Erro no banco KV (${resp.status}): ${txt.slice(0, 120)}`);
  }
  const data = await resp.json();
  return data.result;
}

export async function getSubscription(email) {
  const key = `caixamei:sub:${normalizeEmail(email)}`;
  const raw = await kvCommand(['GET', key]);
  if (!raw) return null;
  try {
    return typeof raw === 'string' ? JSON.parse(raw) : raw;
  } catch {
    return null;
  }
}

export async function saveSubscription(email, sub) {
  const key = `caixamei:sub:${normalizeEmail(email)}`;
  await kvCommand(['SET', key, JSON.stringify(sub)]);
  return sub;
}

export async function incrementMonthlyScanCount(email) {
  const ym = new Date().toISOString().slice(0, 7);
  const key = `caixamei:scans:${normalizeEmail(email)}:${ym}`;
  const count = Number(await kvCommand(['INCR', key]));
  if (count === 1) {
    await kvCommand(['EXPIRE', key, 60 * 60 * 24 * 45]);
  }
  return count;
}

// HMAC-signed Pro session token (verified server-side for AI receipt scans)
function getSigningSecret() {
  return process.env.SESSION_SECRET || process.env.MP_ACCESS_TOKEN || '';
}

export function signProToken(email, expiresAtIso) {
  const secret = getSigningSecret();
  if (!secret) return '';
  const payload = Buffer.from(JSON.stringify({
    email: normalizeEmail(email),
    exp: new Date(expiresAtIso).getTime()
  })).toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

export function verifyProToken(token) {
  const secret = getSigningSecret();
  if (!secret || !token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expected = crypto.createHmac('sha256', secret).update(payload).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (!parsed.email || !parsed.exp || Date.now() > Number(parsed.exp)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export async function activateFromMercadoPagoPayment(paymentId) {
  const mpToken = process.env.MP_ACCESS_TOKEN;
  if (!mpToken) {
    throw new Error('MP_ACCESS_TOKEN não configurado.');
  }
  const resp = await fetch(`https://api.mercadopago.com/v1/payments/${encodeURIComponent(paymentId)}`, {
    headers: { Authorization: `Bearer ${mpToken}` }
  });
  if (!resp.ok) {
    throw new Error(`Falha ao consultar pagamento ${paymentId} no Mercado Pago (${resp.status}).`);
  }
  const payment = await resp.json();
  if (payment.status !== 'approved') {
    return { approved: false, status: payment.status };
  }

  let ref = {};
  try {
    ref = JSON.parse(payment.external_reference || '{}');
  } catch {
    ref = {};
  }

  const email = normalizeEmail(ref.email || (payment.payer && payment.payer.email) || '');
  const planId = PLANS[ref.plan] ? ref.plan : 'annual';
  if (!isValidEmail(email)) {
    return { approved: false, status: 'missing_email' };
  }

  const existing = await getSubscription(email);
  if (existing && Array.isArray(existing.paymentIds) && existing.paymentIds.includes(String(payment.id))) {
    return { approved: true, subscription: existing };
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
    activatedAt: new Date(now).toISOString(),
    expiresAt,
    paymentIds: [...(existing && Array.isArray(existing.paymentIds) ? existing.paymentIds : []), String(payment.id)].slice(-20)
  };
  await saveSubscription(email, sub);
  return { approved: true, subscription: sub };
}
