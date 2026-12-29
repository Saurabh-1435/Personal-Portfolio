const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');

process.env.SESSION_SECRET = 'test-session-secret-minimum-32-chars-long';
process.env.ADMIN_EMAIL = 'admin@example.com';
const TEST_SALT = 'testsalt12345678';
const TEST_PASS = 'super-secret-pass';
const TEST_HASH = `${TEST_SALT}:${crypto.scryptSync(TEST_PASS, TEST_SALT, 64).toString('hex')}`;
process.env.ADMIN_PASSWORD_HASH = TEST_HASH;
process.env.GITHUB_TOKEN = 'test-github-token';
process.env.GITHUB_DRAFT_BRANCH = 'admin-content';

const {
  SESSION_TTL_SECONDS,
  REMEMBER_ME_TTL_SECONDS,
  verifyPassword,
  signToken,
  verifyToken,
  parseCookies,
  buildSessionCookie,
} = require('../_lib/auth');
const { writeDraftContent } = require('../_lib/github');
const loginHandler = require('../admin-login').handler;
const contentHandler = require('../admin-content').handler;

test('Password verification with scrypt hash', () => {
  assert.equal(verifyPassword(TEST_PASS), true);
  assert.equal(verifyPassword('wrong-password'), false);
});

test('Session expiration and invalid tokens', () => {
  const valid = signToken({ email: 'admin@example.com', exp: Date.now() + 60_000 });
  assert.equal(verifyToken(valid).email, 'admin@example.com');

  const expired = signToken({ email: 'admin@example.com', exp: Date.now() - 1000 });
  assert.equal(verifyToken(expired), null);

  assert.equal(verifyToken('malformed.token.here'), null);
  assert.equal(verifyToken(null), null);
});

test('Malformed cookies do not crash parseCookies', () => {
  const parsed = parseCookies('bad=%E0%A4%A; good=hello%20world');
  assert.equal(parsed.good, 'hello world');
  assert.equal(parsed.bad, undefined);
});

test('Remember Me duration is 7 days (168 hours) and normal is 8 hours', async () => {
  assert.equal(SESSION_TTL_SECONDS, 8 * 60 * 60);
  assert.equal(REMEMBER_ME_TTL_SECONDS, 7 * 24 * 60 * 60);

  const resNormal = await loginHandler({
    httpMethod: 'POST',
    headers: {},
    body: JSON.stringify({ email: 'admin@example.com', password: TEST_PASS, rememberMe: false }),
  });
  assert.equal(resNormal.statusCode, 200);
  assert.ok(resNormal.headers['Set-Cookie'].includes(`Max-Age=${SESSION_TTL_SECONDS}`));

  const resRemember = await loginHandler({
    httpMethod: 'POST',
    headers: {},
    body: JSON.stringify({ email: 'admin@example.com', password: TEST_PASS, rememberMe: true }),
  });
  assert.equal(resRemember.statusCode, 200);
  assert.ok(resRemember.headers['Set-Cookie'].includes(`Max-Age=${REMEMBER_ME_TTL_SECONDS}`));
});

test('Unauthorized CMS access returns 401', async () => {
  const res = await contentHandler({
    httpMethod: 'GET',
    headers: {},
  });
  assert.equal(res.statusCode, 401);
});

test('CMS PUT validates plain object and section types', async () => {
  const token = signToken({ email: 'admin@example.com', exp: Date.now() + 60_000 });
  const cookie = buildSessionCookie(token, { headers: {} }).split(';')[0];

  const resArray = await contentHandler({
    httpMethod: 'PUT',
    headers: { cookie },
    body: JSON.stringify({ content: [] }),
  });
  assert.equal(resArray.statusCode, 400);

  const resBadSection = await contentHandler({
    httpMethod: 'PUT',
    headers: { cookie },
    body: JSON.stringify({ content: { projects: 'not-an-array' } }),
  });
  assert.equal(resBadSection.statusCode, 400);
});

test('GitHub file creation, update with SHA, and 409 conflict handling', async () => {
  const originalFetch = global.fetch;

  try {
    // 1. Creation when 404
    let putBody = null;
    global.fetch = async (url, opts) => {
      if (opts.method === 'GET') {
        return { status: 404, ok: false, text: async () => 'Not Found' };
      }
      putBody = JSON.parse(opts.body);
      return {
        status: 201,
        ok: true,
        json: async () => ({ content: { sha: 'new-sha-123' } }),
      };
    };

    const created = await writeDraftContent({ profile: { name: 'Test' } });
    assert.equal(created.sha, 'new-sha-123');
    assert.equal(putBody.sha, undefined);
    assert.equal(putBody.branch, 'admin-content');

    // 2. Update preserves existing SHA
    global.fetch = async (url, opts) => {
      if (opts.method === 'GET') {
        return {
          status: 200,
          ok: true,
          json: async () => ({
            sha: 'existing-sha-456',
            content: Buffer.from(JSON.stringify({ profile: { name: 'Old' } })).toString('base64'),
          }),
        };
      }
      putBody = JSON.parse(opts.body);
      return {
        status: 200,
        ok: true,
        json: async () => ({ content: { sha: 'updated-sha-789' } }),
      };
    };

    const updated = await writeDraftContent({ profile: { name: 'New' } });
    assert.equal(updated.sha, 'updated-sha-789');
    assert.equal(putBody.sha, 'existing-sha-456');

    // 3. 409 Conflict throws clear error
    global.fetch = async (url, opts) => {
      if (opts.method === 'GET') {
        return {
          status: 200,
          ok: true,
          json: async () => ({
            sha: 'existing-sha-456',
            content: Buffer.from('{}').toString('base64'),
          }),
        };
      }
      return { status: 409, ok: false, text: async () => 'Conflict' };
    };

    await assert.rejects(
      () => writeDraftContent({ profile: { name: 'Conflict' } }),
      /GitHub conflict \(409\)/
    );
  } finally {
    global.fetch = originalFetch;
  }
});
