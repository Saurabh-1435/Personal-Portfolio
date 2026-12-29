const {
  SESSION_TTL_SECONDS,
  REMEMBER_ME_TTL_SECONDS,
  checkRateLimit,
  recordFailedAttempt,
  clearFailedAttempts,
  verifyPassword,
  signToken,
  buildSessionCookie,
  jsonResponse,
} = require('./_lib/auth');

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return jsonResponse(405, { error: 'Method not allowed.' });
  }

  const rate = checkRateLimit(event);
  if (!rate.allowed) {
    return jsonResponse(
      429,
      { error: `Too many login attempts. Try again in ${rate.retryAfterSec}s.` },
      { 'Retry-After': String(rate.retryAfterSec) }
    );
  }

  let body;
  try {
    body = JSON.parse(event.body || '{}');
  } catch {
    return jsonResponse(400, { error: 'Invalid JSON request body.' });
  }

  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body.password === 'string' ? body.password : '';
  const rememberMe = Boolean(body.rememberMe);

  if (!email || !password) {
    return jsonResponse(400, { error: 'Email and password are required.' });
  }

  const configuredEmail = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  if (!configuredEmail) {
    return jsonResponse(500, { error: 'Admin authentication is not configured on the server.' });
  }

  let passwordValid = false;
  try {
    passwordValid = email === configuredEmail && verifyPassword(password);
  } catch {
    return jsonResponse(500, { error: 'Admin credentials are not configured on the server.' });
  }

  if (!passwordValid) {
    recordFailedAttempt(event);
    return jsonResponse(401, { error: 'Invalid email or password.' });
  }

  clearFailedAttempts(event);

  const ttl = rememberMe ? REMEMBER_ME_TTL_SECONDS : SESSION_TTL_SECONDS;
  const token = signToken({
    email: configuredEmail,
    role: 'admin',
    exp: Date.now() + ttl * 1000,
  });

  const cookie = buildSessionCookie(token, event, ttl);

  return jsonResponse(
    200,
    {
      authenticated: true,
      user: {
        email: configuredEmail,
        name: configuredEmail.split('@')[0] || 'Admin',
        role: 'Admin',
      },
    },
    { 'Set-Cookie': cookie }
  );
};
