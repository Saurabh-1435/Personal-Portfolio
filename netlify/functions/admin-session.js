const { requireAuth, jsonResponse } = require('./_lib/auth');

exports.handler = async (event) => {
  if (event.httpMethod !== 'GET') {
    return jsonResponse(405, { error: 'Method not allowed.' });
  }

  const session = requireAuth(event);
  if (!session) {
    return jsonResponse(401, { authenticated: false, error: 'Unauthorized.' });
  }

  return jsonResponse(200, {
    authenticated: true,
    user: {
      email: session.email,
      name: session.email.split('@')[0] || 'Admin',
      role: 'Admin',
    },
  });
};
