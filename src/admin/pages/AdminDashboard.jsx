import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  FolderGit2,
  Code2,
  Briefcase,
  Award,
  ExternalLink,
  Plus,
  GitBranch,
  CheckCircle2,
  Clock,
  ArrowUpRight,
  RefreshCw,
} from 'lucide-react';
import { useAdminAuth } from '../context/AdminAuthContext';
import { useAdminCms } from '../context/AdminCmsContext';
import CmsFeedbackBanner from '../components/CmsFeedbackBanner';

export default function AdminDashboard() {
  const { user } = useAdminAuth();
  const { content, branchInfo, isLoading, loadContent } = useAdminCms();

  const stats = [
    {
      id: 'projects',
      label: 'Total Projects',
      value: String(content.projects?.length || 0),
      meta: `${(content.projects || []).filter((p) => p.published).length} published · ${(content.projects || []).filter((p) => !p.published).length} drafts`,
      icon: FolderGit2,
    },
    {
      id: 'skills',
      label: 'Total Skills',
      value: String(content.skills?.length || 0),
      meta: 'Configured in CMS draft',
      icon: Code2,
    },
    {
      id: 'experience',
      label: 'Experience Entries',
      value: String(content.experience?.length || 0),
      meta: 'Work & internships',
      icon: Briefcase,
    },
    {
      id: 'certifications',
      label: 'Certifications',
      value: String(content.certifications?.length || 0),
      meta: 'Verified credentials',
      icon: Award,
    },
  ];

  const lastUpdatedText = content.meta?.lastUpdated
    ? new Date(content.meta.lastUpdated).toLocaleString()
    : 'Not yet saved to draft branch';

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Dashboard</h1>
          <p className="admin-page-subtitle">
            Welcome back, {user?.name || 'Admin'}. Manage your portfolio draft content.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="admin-btn admin-btn-ghost"
            onClick={loadContent}
            disabled={isLoading}
          >
            <RefreshCw size={14} />
            <span>{isLoading ? 'Syncing...' : 'Refresh Draft'}</span>
          </button>
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="admin-btn admin-btn-ghost"
          >
            <ExternalLink size={14} />
            <span>Open Live Portfolio</span>
          </a>
          <Link to="/admin/projects" className="admin-btn admin-btn-primary">
            <Plus size={14} />
            <span>Manage Projects</span>
          </Link>
        </div>
      </div>

      <CmsFeedbackBanner />

      <div className="admin-stats-grid">
        {stats.map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={stat.id}
              className="admin-card admin-card-glow"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, delay: idx * 0.05 }}
            >
              <div className="admin-stat-label">
                <span>{stat.label}</span>
                <Icon size={16} style={{ color: 'var(--admin-accent-bright)' }} />
              </div>
              <div className="admin-stat-value">{stat.value}</div>
              <div className="admin-stat-meta">{stat.meta}</div>
            </motion.div>
          );
        })}
      </div>

      <div className="admin-dashboard-grid">
        <div className="admin-card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '18px' }}>
            <h2 style={{ fontSize: '16px', fontWeight: 600, margin: 0 }}>
              Draft Content Status
            </h2>
            <span className="admin-badge admin-badge-violet">
              Branch: {branchInfo.branch}
            </span>
          </div>

          <div className="admin-list">
            <div className="admin-list-item">
              <div>
                <div style={{ fontSize: '14px', fontWeight: 500, marginBottom: '3px' }}>
                  Last Draft Save
                </div>
                <div style={{ fontSize: '12px', color: 'var(--admin-text-muted)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Clock size={12} />
                  <span>{lastUpdatedText}</span>
                </div>
              </div>
              <span className={`admin-badge ${branchInfo.exists ? 'admin-badge-success' : 'admin-badge-warning'}`}>
                {branchInfo.exists ? 'Synced' : 'New Draft'}
              </span>
            </div>

            <div className="admin-list-item">
              <div>
                <div style={{ fontSize: '14px', fontWeight: 500, marginBottom: '3px' }}>
                  Profile & About
                </div>
                <div style={{ fontSize: '12px', color: 'var(--admin-text-muted)' }}>
                  {content.profile?.name ? `Configured for ${content.profile.name}` : 'Profile details not yet filled'}
                </div>
              </div>
              <Link to="/admin/profile" className="admin-btn admin-btn-ghost" style={{ padding: '6px 10px', fontSize: '12px' }}>
                Edit
              </Link>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div className="admin-card">
            <h2 style={{ fontSize: '16px', fontWeight: 600, margin: '0 0 16px' }}>
              Quick Actions
            </h2>
            <div className="admin-quick-actions">
              <Link to="/admin/profile" className="admin-btn admin-btn-ghost">
                <span>Edit Profile</span>
                <ArrowUpRight size={13} />
              </Link>
              <Link to="/admin/skills" className="admin-btn admin-btn-ghost">
                <span>Update Skills</span>
                <ArrowUpRight size={13} />
              </Link>
              <Link to="/admin/experience" className="admin-btn admin-btn-ghost">
                <span>Add Experience</span>
                <ArrowUpRight size={13} />
              </Link>
              <Link to="/admin/resume" className="admin-btn admin-btn-ghost">
                <span>Update Resume</span>
                <ArrowUpRight size={13} />
              </Link>
            </div>
          </div>

          <div className="admin-card">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
              <h2 style={{ fontSize: '16px', fontWeight: 600, margin: 0 }}>
                Publish Status
              </h2>
              <span className="admin-badge admin-badge-success">
                <CheckCircle2 size={12} />
                <span>Phase 2 Drafts</span>
              </span>
            </div>

            <p style={{ fontSize: '13px', color: 'var(--admin-text-muted)', margin: '0 0 16px' }}>
              All edits save to the <code>{branchInfo.branch}</code> branch so
              production <code>main</code> stays untouched until Phase 3 publishing.
            </p>

            <div className="admin-list-item" style={{ marginBottom: '14px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px' }}>
                <GitBranch size={14} style={{ color: 'var(--admin-accent-bright)' }} />
                <span>Target: main branch</span>
              </div>
              <span className="admin-badge admin-badge-warning">Phase 3</span>
            </div>

            <button
              type="button"
              className="admin-btn admin-btn-primary"
              style={{ width: '100%' }}
              disabled
              title="Publishing to main will be enabled in Phase 3"
            >
              Publish Changes (Phase 3)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
