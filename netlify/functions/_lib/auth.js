const crypto = require('crypto');

const COOKIE_NAME = 'portfolio_admin_session';
const SESSION_TTL_SECONDS = 8 * 60 * 60; // 8 hours
const REMEMBER_ME_TTL_SECONDS = 7 * 24 * 60 * 60; // 7 days (168 hours)
const MAX_LOGIN_ATTEMPTS = 5;
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000; // 15 minutes

/**
 * TEMPORARY IN-MEMORY RATE LIMITER:
 * Tracks failed login attempts per IP in process memory.
 * Not reliable across distributed/ephemeral Netlify Function instances.
 * Replace with a shared store (e.g. Redis / Upstash / Netlify Blobs) for
 * distributed brute-force protection.
 */
const loginAttempts = new Map();

function isProductionEnv() {
  return process.env.NODE_ENV === 'production' || process.env.CONTEXT === 'production';
}

function getSessionSecret() {
  const secret = process.env.SESSION_SECRET || '';
  const minLen = isProductionEnv() ? 32 : 16;
  if (secret.length < minLen) {
    throw new Error(`Server session secret must be at least ${minLen} characters.`);
  }
  return secret;
}

function getClientIp(event) {
  const forwarded = event.headers['x-forwarded-for'] || event.headers['X-Forwarded-For'];
  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }
  return event.headers['client-ip'] || 'unknown';
}

function checkRateLimit(event) {
  const ip = getClientIp(event);
  const now = Date.now();
  const record = loginAttempts.get(ip);

  if (!record) return { allowed: true };
  if (now - record.firstAttemptAt > RATE_LIMIT_WINDOW_MS) {
    loginAttempts.delete(ip);
    return { allowed: true };
  }
  if (record.count >= MAX_LOGIN_ATTEMPTS) {
    const retryAfterSec = Math.ceil((RATE_LIMIT_WINDOW_MS - (now - record.firstAttemptAt)) / 1000);
    return { allowed: false, retryAfterSec };
  }
  return { allowed: true };
}

function recordFailedAttempt(event) {
  const ip = getClientIp(event);
  const now = Date.now();
  const record = loginAttempts.get(ip);
  if (!record || now - record.firstAttemptAt > RATE_LIMIT_WINDOW_MS) {
    loginAttempts.set(ip, { count: 1, firstAttemptAt: now });
  } else {
    record.count += 1;
  }
}

function clearFailedAttempts(event) {
  const ip = getClientIp(event);
  loginAttempts.delete(ip);
}

function verifyPassword(inputPassword) {
  const hashEnv = process.env.ADMIN_PASSWORD_HASH;
  const plainEnv = process.env.ADMIN_PASSWORD;

  if (hashEnv && hashEnv.includes(':')) {
    const [salt, keyHex] = hashEnv.split(':');
    const derived = crypto.scryptSync(inputPassword, salt, 64);
    const keyBuf = Buffer.from(keyHex, 'hex');
    if (derived.length !== keyBuf.length) return false;
    return crypto.timingSafeEqual(derived, keyBuf);
  }

  if (!isProductionEnv() && plainEnv) {
    const a = Buffer.from(inputPassword);
    const b = Buffer.from(plainEnv);
    if (a.length !== b.length) return false;
    return crypto.timingSafeEqual(a, b);
  }

  throw new Error('ADMIN_PASSWORD_HASH is not configured on the server.');
}

function signToken(payload) {
  const secret = getSessionSecret();
  const data = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(data).digest('base64url');
  return `${data}.${sig}`;
}

function verifyToken(token) {
  if (!token || typeof token !== 'string' || !token.includes('.')) return null;
  const [data, sig] = token.split('.');
  if (!data || !sig) return null;

  let secret;
  try {
    secret = getSessionSecret();
  } catch {
    return null;
  }

  const expectedSig = crypto.createHmac('sha256', secret).update(data).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  try {
    const payload = JSON.parse(Buffer.from(data, 'base64url').toString('utf8'));
    if (!payload.exp || Date.now() > payload.exp) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

function parseCookies(cookieHeader) {
  const cookies = {};
  if (!cookieHeader || typeof cookieHeader !== 'string') return cookies;
  cookieHeader.split(';').forEach((part) => {
    const idx = part.indexOf('=');
    if (idx > -1) {
      const key = part.slice(0, idx).trim();
      const rawVal = part.slice(idx + 1).trim();
      try {
        cookies[key] = decodeURIComponent(rawVal);
      } catch {
        // Ignore malformed percent-encoding
      }
    }
  });
  return cookies;
}

function buildSessionCookie(token, event, maxAge = SESSION_TTL_SECONDS) {
  const headers = event?.headers || {};
  const proto = headers['x-forwarded-proto'] || headers['X-Forwarded-Proto'] || '';
  const isHttps = proto === 'https' || isProductionEnv();
  const parts = [
    `${COOKIE_NAME}=${encodeURIComponent(token)}`,
    'HttpOnly',
    'SameSite=Lax',
    'Path=/',
    `Max-Age=${maxAge}`,
  ];
  if (isHttps) {
    parts.push('Secure');
  }
  return parts.join('; ');
}

function requireAuth(event) {
  const headers = event?.headers || {};
  const cookieHeader = headers.cookie || headers.Cookie || '';
  const cookies = parseCookies(cookieHeader);
  const token = cookies[COOKIE_NAME];
  const payload = verifyToken(token);
  if (!payload) {
    return null;
  }
  return payload;
}

function jsonResponse(statusCode, body, extraHeaders = {}) {
  return {
    statusCode,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store',
      ...extraHeaders,
    },
    body: JSON.stringify(body),
  };
}

module.exports = {
  COOKIE_NAME,
  SESSION_TTL_SECONDS,
  REMEMBER_ME_TTL_SECONDS,
  checkRateLimit,
  recordFailedAttempt,
  clearFailedAttempts,
  verifyPassword,
  signToken,
  verifyToken,
  parseCookies,
  buildSessionCookie,
  requireAuth,
  jsonResponse,
};
