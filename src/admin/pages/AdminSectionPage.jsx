import React from 'react';
import { Link } from 'react-router-dom';
import { Layers, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { ADMIN_SECTIONS } from '../data/mockData';

export default function AdminSectionPage({ sectionKey }) {
  const section = ADMIN_SECTIONS[sectionKey] || {
    title: 'Section',
    subtitle: 'Manage portfolio content.',
    fields: [],
  };

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
            <h1 className="admin-page-title" style={{ margin: 0 }}>
              {section.title}
            </h1>
            <span className="admin-badge admin-badge-violet">Phase 1 Placeholder</span>
          </div>
          <p className="admin-page-subtitle">{section.subtitle}</p>
        </div>

        <Link to="/admin/dashboard" className="admin-btn admin-btn-ghost">
          <ArrowLeft size={14} />
          <span>Back to Dashboard</span>
        </Link>
      </div>

      <div className="admin-card admin-card-glow">
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
          <Layers size={18} style={{ color: 'var(--admin-accent-bright)' }} />
          <h2 style={{ fontSize: '16px', fontWeight: 600, margin: 0 }}>
            {section.title} Management Workspace
          </h2>
        </div>

        <p style={{ fontSize: '14px', color: 'var(--admin-text-muted)', margin: '0 0 20px' }}>
          This section is scaffolded and ready for Phase 2 content editing,
          validation, and GitHub-backed publishing. Planned editable fields:
        </p>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '12px',
          }}
        >
          {section.fields.map((field) => (
            <div key={field} className="admin-list-item">
              <span style={{ fontSize: '13px', fontWeight: 500 }}>{field}</span>
              <CheckCircle2 size={14} style={{ color: 'var(--admin-accent-bright)' }} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
