import React, { useState } from 'react';
import { Plus, Edit2, Trash2, Save, X } from 'lucide-react';
import { useAdminCms } from '../context/AdminCmsContext';
import CmsFeedbackBanner from '../components/CmsFeedbackBanner';
import ConfirmDialog from '../components/ConfirmDialog';

const EMPTY_CERT = {
  id: '',
  name: '',
  issuer: '',
  issueDate: '',
  credentialId: '',
  credentialUrl: '',
};

export default function CertificationsEditor() {
  const { content, isSaving, saveSection } = useAdminCms();
  const items = Array.isArray(content.certifications) ? content.certifications : [];

  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_CERT);
  const [validationError, setValidationError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);

  const startAdd = () => {
    setForm({ ...EMPTY_CERT, id: String(Date.now()) });
    setEditing('new');
    setValidationError('');
  };

  const startEdit = (item) => {
    setForm(item);
    setEditing(item.id);
    setValidationError('');
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.issuer.trim()) {
      setValidationError('Certificate Name and Issuer are required.');
      return;
    }

    const nextList =
      editing === 'new'
        ? [form, ...items]
        : items.map((it) => (it.id === editing ? form : it));

    const ok = await saveSection('certifications', nextList, 'chore(cms): update certifications draft');
    if (ok) setEditing(null);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    const nextList = items.filter((it) => it.id !== deleteTarget.id);
    await saveSection('certifications', nextList, 'chore(cms): delete certification draft');
    setDeleteTarget(null);
  };

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Certifications</h1>
          <p className="admin-page-subtitle">Manage verified certificates and credential links.</p>
        </div>
        {!editing && (
          <button type="button" className="admin-btn admin-btn-primary" onClick={startAdd}>
            <Plus size={14} />
            <span>Add Certification</span>
          </button>
        )}
      </div>

      <CmsFeedbackBanner />
      {validationError && <div className="admin-error-box">{validationError}</div>}

      {editing && (
        <form className="admin-card" style={{ marginBottom: '20px' }} onSubmit={handleSave}>
          <div className="admin-form-grid">
            <div className="admin-form-group">
              <label className="admin-label">Certificate Name *</label>
              <input className="admin-input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div className="admin-form-group">
              <label className="admin-label">Issuer *</label>
              <input className="admin-input" value={form.issuer} onChange={(e) => setForm({ ...form, issuer: e.target.value })} placeholder="AWS / Coursera / Google" />
            </div>
            <div className="admin-form-group">
              <label className="admin-label">Issue Date</label>
              <input className="admin-input" value={form.issueDate} onChange={(e) => setForm({ ...form, issueDate: e.target.value })} placeholder="May 2024" />
            </div>
            <div className="admin-form-group">
              <label className="admin-label">Credential ID</label>
              <input className="admin-input" value={form.credentialId} onChange={(e) => setForm({ ...form, credentialId: e.target.value })} />
            </div>
            <div className="admin-form-group admin-form-full">
              <label className="admin-label">Credential URL</label>
              <input className="admin-input" value={form.credentialUrl} onChange={(e) => setForm({ ...form, credentialUrl: e.target.value })} placeholder="https://..." />
            </div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
            <button type="button" className="admin-btn admin-btn-ghost" onClick={() => setEditing(null)}>
              <X size={14} />
              <span>Cancel</span>
            </button>
            <button type="submit" className="admin-btn admin-btn-primary" disabled={isSaving}>
              <Save size={14} />
              <span>{isSaving ? 'Saving...' : 'Save Certification'}</span>
            </button>
          </div>
        </form>
      )}

      {items.length === 0 ? (
        <div className="admin-empty-state">
          No certifications added yet. Click "Add Certification" to create one.
        </div>
      ) : (
        <div className="admin-list">
          {items.map((item) => (
            <div key={item.id} className="admin-list-item">
              <div>
                <div style={{ fontSize: '15px', fontWeight: 600 }}>{item.name}</div>
                <div style={{ fontSize: '12px', color: 'var(--admin-text-muted)' }}>
                  {item.issuer} {item.issueDate ? `· ${item.issueDate}` : ''}
                </div>
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button type="button" className="admin-btn admin-btn-ghost" onClick={() => startEdit(item)}>
                  <Edit2 size={14} />
                </button>
                <button type="button" className="admin-btn admin-btn-ghost" onClick={() => setDeleteTarget(item)}>
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Certification"
        message={`Delete "${deleteTarget?.name}"?`}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
