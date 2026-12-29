const { buildSessionCookie, jsonResponse } = require('./_lib/auth');

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return jsonResponse(405, { error: 'Method not allowed.' });
  }

  const expiredCookie = buildSessionCookie('', event, 0);
  return jsonResponse(200, { success: true }, { 'Set-Cookie': expiredCookie });
};
