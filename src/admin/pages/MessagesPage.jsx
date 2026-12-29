import React from 'react';
import { Mail, Info } from 'lucide-react';

export default function MessagesPage() {
  return (
    <div>
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Messages</h1>
          <p className="admin-page-subtitle">
            View contact form submissions from your portfolio visitors.
          </p>
        </div>
      </div>

      <div className="admin-card">
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
          <Mail size={18} style={{ color: 'var(--admin-accent-bright)' }} />
          <h2 style={{ fontSize: '16px', fontWeight: 600, margin: 0 }}>
            Contact Message Integration Pending
          </h2>
        </div>

        <p style={{ fontSize: '14px', color: 'var(--admin-text-muted)', margin: '0 0 16px' }}>
          No contact message backend is connected yet. Once your public contact
          form is wired to a Netlify Function or form-handling service, real
          visitor messages will appear here.
        </p>

        <div className="admin-list-item">
          <span style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: 'var(--admin-text-muted)' }}>
            <Info size={14} />
            <span>No fake or placeholder messages are generated.</span>
          </span>
          <span className="admin-badge admin-badge-warning">Pending Backend</span>
        </div>
      </div>
    </div>
  );
}
