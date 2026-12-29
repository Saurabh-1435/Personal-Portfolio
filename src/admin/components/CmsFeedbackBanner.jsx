import React from 'react';
import { AlertCircle, CheckCircle2, X } from 'lucide-react';
import { useAdminCms } from '../context/AdminCmsContext';

export default function CmsFeedbackBanner() {
  const { error, notice, clearFeedback } = useAdminCms();

  if (!error && !notice) return null;

  if (error) {
    return (
      <div className="admin-error-box" role="alert" style={{ justifyContent: 'space-between' }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <AlertCircle size={16} />
          <span>{error}</span>
        </span>
        <button
          type="button"
          onClick={clearFeedback}
          style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer' }}
          aria-label="Dismiss error"
        >
          <X size={14} />
        </button>
      </div>
    );
  }

  return (
    <div className="admin-success-box" role="status">
      <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <CheckCircle2 size={16} />
        <span>{notice}</span>
      </span>
      <button
        type="button"
        onClick={clearFeedback}
        style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer' }}
        aria-label="Dismiss notice"
      >
        <X size={14} />
      </button>
    </div>
  );
}
