import {
  activateFromMercadoPagoPayment,
  getEnvProSubscription,
  getSubscription,
  isAdminEmail,
  isStoreConfigured,
  isValidEmail,
  normalizeEmail,
  readJsonBody,
  sendJson,
  signProToken
} from './_lib.js';

export default async function handler(req, res) {
  if (req.method !== 'POST' && req.method !== 'GET') {
    return sendJson(res, 405, { error: 'Método não permitido.' });
  }

  const url = new URL(req.url, 'https://localhost');
  const body = req.method === 'POST' ? await readJsonBody(req) : {};
  let email = normalizeEmail(body.email || url.searchParams.get('email') || '');
  const paymentId = String(body.paymentId || url.searchParams.get('payment_id') || url.searchParams.get('collection_id') || '').trim();

  if (isValidEmail(email) && isAdminEmail(email)) {
    const expiresAt = new Date(Date.now() + 3650 * 24 * 60 * 60 * 1000).toISOString();
    return sendJson(res, 200, {
      active: true,
      isAdmin: true,
      email,
      plan: 'developer',
      expiresAt,
      token: signProToken(email, expiresAt)
    });
  }

  if (isValidEmail(email)) {
    const envSub = getEnvProSubscription(email);
    if (envSub) {
      if (!envSub.active) {
        return sendJson(res, 200, {
          active: false,
          email,
          error: 'Sua assinatura Pro expirou. Renove pelo plano Mensal ou Anual para continuar usando os recursos Pro.'
        });
      }
      return sendJson(res, 200, {
        active: true,
        isAdmin: false,
        email: envSub.email,
        plan: envSub.plan,
        expiresAt: envSub.expiresAt,
        token: signProToken(envSub.email, envSub.tokenExp)
      });
    }
  }

  if (!isStoreConfigured()) {
    return sendJson(res, 200, {
      active: false,
      email,
      error: 'Ainda não encontramos uma assinatura ativa para este e-mail. Se acabou de assinar pela Kiwify, aguarde alguns instantes e clique novamente em "Já sou Pro / Desenvolvedor — Ativar".'
    });
  }

  try {
    if (paymentId && process.env.MP_ACCESS_TOKEN) {
      const activated = await activateFromMercadoPagoPayment(paymentId);
      if (activated.approved && activated.subscription) {
        const sub = activated.subscription;
        return sendJson(res, 200, {
          active: true,
          email: sub.email,
          plan: sub.plan,
          expiresAt: sub.expiresAt,
          token: signProToken(sub.email, sub.expiresAt)
        });
      }
    }

    if (!isValidEmail(email)) {
      return sendJson(res, 400, { active: false, error: 'Informe um e-mail válido.' });
    }

    const sub = await getSubscription(email);
    const isActive = Boolean(sub && sub.expiresAt && new Date(sub.expiresAt).getTime() > Date.now());
    if (!isActive) {
      return sendJson(res, 200, { active: false, email });
    }

    return sendJson(res, 200, {
      active: true,
      email: sub.email,
      plan: sub.plan,
      expiresAt: sub.expiresAt,
      token: signProToken(sub.email, sub.expiresAt)
    });
  } catch (err) {
    return sendJson(res, 500, { active: false, error: err.message || 'Erro ao verificar assinatura.' });
  }
}
