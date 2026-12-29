const FUNCTIONS_BASE = '/.netlify/functions';

async function request(endpoint, options = {}) {
  const res = await fetch(`${FUNCTIONS_BASE}/${endpoint}`, {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || `Request failed (${res.status})`);
    err.status = res.status;
    throw err;
  }
  return data;
}

export const cmsApi = {
  login: (email, password, rememberMe) =>
    request('admin-login', {
      method: 'POST',
      body: JSON.stringify({ email, password, rememberMe }),
    }),

  getSession: () =>
    request('admin-session', {
      method: 'GET',
    }),

  logout: () =>
    request('admin-logout', {
      method: 'POST',
    }),

  getDraftContent: () =>
    request('admin-content', {
      method: 'GET',
    }),

  saveDraftContent: (content, commitMessage) =>
    request('admin-content', {
      method: 'PUT',
      body: JSON.stringify({ content, commitMessage }),
    }),

  // Prepared interface for Phase 3: Publish draft branch to main
  publishToProduction: async () => {
    throw new Error('Publishing to production (main) will be enabled in Phase 3.');
  },
};
