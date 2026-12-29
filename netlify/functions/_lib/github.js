const DEFAULT_CMS_CONTENT = {
  profile: {
    name: '',
    title: '',
    imageUrl: '',
    email: '',
    phone: '',
    location: '',
    github: '',
    linkedin: '',
    website: '',
  },
  about: {
    intro: '',
    biography: '',
    highlights: [],
  },
  experience: [],
  skills: [],
  projects: [],
  education: [],
  certifications: [],
  resume: {
    url: '',
    fileName: '',
    fileSize: '',
    updatedAt: '',
  },
  settings: {
    siteTitle: 'Personal Portfolio',
    seoDescription: '',
    showAvailabilityBadge: true,
    enableAnimations: true,
  },
  meta: {
    lastUpdated: null,
    draftBranch: process.env.GITHUB_DRAFT_BRANCH || 'admin-content',
  },
};

function getGitHubConfig() {
  const token = process.env.GITHUB_TOKEN;
  const owner = process.env.GITHUB_OWNER || 'Saurabh-1435';
  const repo = process.env.GITHUB_REPO || 'Personal-Portfolio';
  const branch = process.env.GITHUB_DRAFT_BRANCH || 'admin-content';
  const path = process.env.GITHUB_CONTENT_PATH || 'data/admin-content.json';

  if (!token) {
    throw new Error('GitHub token is not configured on the server.');
  }

  if (branch === 'main' || branch === 'master') {
    throw new Error('Draft writes are blocked from targeting production branches (main/master).');
  }

  return { token, owner, repo, branch, path };
}

function githubHeaders(token) {
  return {
    Authorization: `Bearer ${token}`,
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    'Content-Type': 'application/json',
  };
}

async function readDraftContent() {
  const { token, owner, repo, branch, path } = getGitHubConfig();
  const url = `https://api.github.com/repos/${owner}/${repo}/contents/${path}?ref=${encodeURIComponent(branch)}`;

  const res = await fetch(url, {
    method: 'GET',
    headers: githubHeaders(token),
  });

  if (res.status === 404) {
    return {
      content: { ...DEFAULT_CMS_CONTENT },
      sha: null,
      branch,
      path,
      exists: false,
    };
  }

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`GitHub read failed (${res.status}): ${errText}`);
  }

  const data = await res.json();
  const decoded = Buffer.from(data.content, 'base64').toString('utf8');
  const parsed = JSON.parse(decoded);

  return {
    content: { ...DEFAULT_CMS_CONTENT, ...parsed },
    sha: data.sha,
    branch,
    path,
    exists: true,
  };
}

async function writeDraftContent(newContent, commitMessage = 'chore(cms): update draft content') {
  const { token, owner, repo, branch, path } = getGitHubConfig();
  const url = `https://api.github.com/repos/${owner}/${repo}/contents/${path}`;

  // Fetch latest SHA from draft branch; propagate auth/network/server errors
  const existing = await readDraftContent();
  const currentSha = existing.exists ? existing.sha : null;

  const payloadToSave = {
    ...newContent,
    meta: {
      ...(newContent.meta || {}),
      lastUpdated: new Date().toISOString(),
      draftBranch: branch,
    },
  };

  const encoded = Buffer.from(JSON.stringify(payloadToSave, null, 2), 'utf8').toString('base64');

  const body = {
    message: commitMessage,
    content: encoded,
    branch,
  };

  if (currentSha) {
    body.sha = currentSha;
  }

  const res = await fetch(url, {
    method: 'PUT',
    headers: githubHeaders(token),
    body: JSON.stringify(body),
  });

  if (res.status === 409 || res.status === 422) {
    throw new Error(
      `GitHub conflict (${res.status}): The draft file was modified elsewhere or SHA mismatched. Please refresh and try again.`
    );
  }

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`GitHub write failed (${res.status}): ${errText}`);
  }

  const result = await res.json();
  return {
    content: payloadToSave,
    sha: result.content?.sha || null,
    branch,
    path,
  };
}

module.exports = {
  DEFAULT_CMS_CONTENT,
  getGitHubConfig,
  readDraftContent,
  writeDraftContent,
};
