// Clearly identified demo data for Phase 1 Admin Panel UI

export const ADMIN_DEMO_STATS = [
  {
    id: 'projects',
    label: 'Total Projects',
    value: '8',
    meta: '6 published · 2 drafts (Demo)',
  },
  {
    id: 'skills',
    label: 'Total Skills',
    value: '24',
    meta: 'Frontend, Backend & Tools (Demo)',
  },
  {
    id: 'experience',
    label: 'Experience Entries',
    value: '4',
    meta: 'Full-time & Internships (Demo)',
  },
  {
    id: 'certifications',
    label: 'Certifications',
    value: '6',
    meta: 'Verified credentials (Demo)',
  },
];

export const ADMIN_RECENT_ACTIVITY = [
  {
    id: 1,
    action: 'Updated Project: Portfolio CMS Architecture',
    section: 'Projects',
    time: '2 hours ago',
    status: 'Demo',
  },
  {
    id: 2,
    action: 'Added Skill: Framer Motion & React 18',
    section: 'Skills',
    time: 'Yesterday',
    status: 'Demo',
  },
  {
    id: 3,
    action: 'Edited Experience: Software Developer Role',
    section: 'Experience',
    time: '3 days ago',
    status: 'Demo',
  },
  {
    id: 4,
    action: 'Uploaded Certification: Cloud Fundamentals',
    section: 'Certifications',
    time: '1 week ago',
    status: 'Demo',
  },
];

export const ADMIN_SECTIONS = {
  profile: {
    title: 'Profile',
    subtitle: 'Manage your hero headline, avatar, social links, and availability status.',
    fields: ['Display Name', 'Role / Tagline', 'Location', 'Social Links (GitHub, LinkedIn)'],
  },
  about: {
    title: 'About',
    subtitle: 'Edit your biography, career summary, and personal highlights.',
    fields: ['Short Bio', 'Extended Story', 'Core Focus Areas', 'Highlights'],
  },
  experience: {
    title: 'Experience',
    subtitle: 'Add, reorder, and update work history, internships, and key achievements.',
    fields: ['Company & Role', 'Duration', 'Responsibilities', 'Tech Stack Used'],
  },
  skills: {
    title: 'Skills',
    subtitle: 'Organize technical skills, proficiency levels, and category groupings.',
    fields: ['Frontend', 'Backend', 'Databases', 'DevOps & Tools'],
  },
  projects: {
    title: 'Projects',
    subtitle: 'Manage portfolio case studies, screenshots, live URLs, and repositories.',
    fields: ['Project Title', 'Description', 'Cover Image', 'Live & GitHub Links'],
  },
  education: {
    title: 'Education',
    subtitle: 'Maintain academic degrees, institutions, coursework, and dates.',
    fields: ['Institution', 'Degree & Major', 'Graduation Year', 'Key Coursework'],
  },
  certifications: {
    title: 'Certifications',
    subtitle: 'Showcase verified certificates, issuing organizations, and credential URLs.',
    fields: ['Certificate Name', 'Issuer', 'Issue Date', 'Credential Link'],
  },
  resume: {
    title: 'Resume',
    subtitle: 'Upload and manage the downloadable PDF resume linked on your portfolio.',
    fields: ['Active Resume PDF', 'Version Label', 'Last Updated', 'Download Visibility'],
  },
  messages: {
    title: 'Messages',
    subtitle: 'Review contact form submissions and inquiries from visitors.',
    fields: ['Unread Inquiries', 'Archived Messages', 'Sender Details', 'Reply Status'],
  },
  settings: {
    title: 'Settings',
    subtitle: 'Configure SEO metadata, GitHub publishing target, and Netlify deploy hooks.',
    fields: ['Site Title & SEO', 'GitHub Repository Target', 'Netlify Build Hook', 'Admin Preferences'],
  },
};
