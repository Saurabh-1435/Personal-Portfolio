const { requireAuth, jsonResponse } = require('./_lib/auth');
const { readDraftContent, writeDraftContent } = require('./_lib/github');

const MAX_BODY_BYTES = 1024 * 1024; // 1 MB

const OBJECT_SECTIONS = ['profile', 'about', 'resume', 'settings', 'meta'];
const ARRAY_SECTIONS = ['experience', 'skills', 'projects', 'education', 'certifications'];

function isPlainObject(val) {
  return val !== null && typeof val === 'object' && !Array.isArray(val);
}

function validateCmsContent(content) {
  if (!isPlainObject(content)) {
    return 'CMS content must be a plain JSON object.';
  }
  for (const key of OBJECT_SECTIONS) {
    if (key in content && !isPlainObject(content[key])) {
      return `Section "${key}" must be an object.`;
    }
  }
  for (const key of ARRAY_SECTIONS) {
    if (key in content && !Array.isArray(content[key])) {
      return `Section "${key}" must be an array.`;
    }
  }
  return null;
}

exports.handler = async (event) => {
  const session = requireAuth(event);
  if (!session) {
    return jsonResponse(401, { error: 'Unauthorized. Please sign in.' });
  }

  if (event.httpMethod === 'GET') {
    try {
      const result = await readDraftContent();
      return jsonResponse(200, result);
    } catch (err) {
      return jsonResponse(502, {
        error: err.message || 'Failed to read draft content from GitHub.',
      });
    }
  }

  if (event.httpMethod === 'PUT') {
    const rawBody = event.body || '';
    if (Buffer.byteLength(rawBody, 'utf8') > MAX_BODY_BYTES) {
      return jsonResponse(400, { error: 'Request payload exceeds 1 MB limit.' });
    }

    let body;
    try {
      body = JSON.parse(rawBody || '{}');
    } catch {
      return jsonResponse(400, { error: 'Invalid JSON payload.' });
    }

    const validationError = validateCmsContent(body.content);
    if (validationError) {
      return jsonResponse(400, { error: validationError });
    }

    const commitMessage =
      typeof body.commitMessage === 'string' && body.commitMessage.trim()
        ? body.commitMessage.trim()
        : 'chore(cms): update draft content';

    try {
      const saved = await writeDraftContent(body.content, commitMessage);
      return jsonResponse(200, saved);
    } catch (err) {
      return jsonResponse(502, {
        error: err.message || 'Failed to save draft content to GitHub.',
      });
    }
  }

  return jsonResponse(405, { error: 'Method not allowed.' });
};
