import React, { useState } from 'react';
import { Plus, Edit2, Trash2, Save, X } from 'lucide-react';
import { useAdminCms } from '../context/AdminCmsContext';
import CmsFeedbackBanner from '../components/CmsFeedbackBanner';
import ConfirmDialog from '../components/ConfirmDialog';

const EMPTY_EDU = {
  id: '',
  institution: '',
  degree: '',
  field: '',
  startDate: '',
  endDate: '',
  grade: '',
  description: '',
};

export default function EducationEditor() {
  const { content, isSaving, saveSection } = useAdminCms();
  const items = Array.isArray(content.education) ? content.education : [];

  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_EDU);
  const [validationError, setValidationError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);

  const startAdd = () => {
    setForm({ ...EMPTY_EDU, id: String(Date.now()) });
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
    if (!form.institution.trim() || !form.degree.trim()) {
      setValidationError('Institution and Degree are required.');
      return;
    }

    const nextList =
      editing === 'new'
        ? [form, ...items]
        : items.map((it) => (it.id === editing ? form : it));

    const ok = await saveSection('education', nextList, 'chore(cms): update education draft');
    if (ok) setEditing(null);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    const nextList = items.filter((it) => it.id !== deleteTarget.id);
    await saveSection('education', nextList, 'chore(cms): delete education draft');
    setDeleteTarget(null);
  };

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Education</h1>
          <p className="admin-page-subtitle">Manage academic degrees, institutions, and grades.</p>
        </div>
        {!editing && (
          <button type="button" className="admin-btn admin-btn-primary" onClick={startAdd}>
            <Plus size={14} />
            <span>Add Education</span>
          </button>
        )}
      </div>

      <CmsFeedbackBanner />
      {validationError && <div className="admin-error-box">{validationError}</div>}

      {editing && (
        <form className="admin-card" style={{ marginBottom: '20px' }} onSubmit={handleSave}>
          <div className="admin-form-grid">
            <div className="admin-form-group">
              <label className="admin-label">Institution *</label>
              <input className="admin-input" value={form.institution} onChange={(e) => setForm({ ...form, institution: e.target.value })} />
            </div>
            <div className="admin-form-group">
              <label className="admin-label">Degree *</label>
              <input className="admin-input" value={form.degree} onChange={(e) => setForm({ ...form, degree: e.target.value })} placeholder="B.Tech / B.Sc" />
            </div>
            <div className="admin-form-group">
              <label className="admin-label">Field of Study</label>
              <input className="admin-input" value={form.field} onChange={(e) => setForm({ ...form, field: e.target.value })} placeholder="Computer Science" />
            </div>
            <div className="admin-form-group">
              <label className="admin-label">Grade / CGPA</label>
              <input className="admin-input" value={form.grade} onChange={(e) => setForm({ ...form, grade: e.target.value })} placeholder="8.5 CGPA" />
            </div>
            <div className="admin-form-group">
              <label className="admin-label">Start Date</label>
              <input className="admin-input" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} placeholder="2020" />
            </div>
            <div className="admin-form-group">
              <label className="admin-label">End Date</label>
              <input className="admin-input" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} placeholder="2024" />
            </div>
            <div className="admin-form-group admin-form-full">
              <label className="admin-label">Description</label>
              <textarea className="admin-textarea" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
            <button type="button" className="admin-btn admin-btn-ghost" onClick={() => setEditing(null)}>
              <X size={14} />
              <span>Cancel</span>
            </button>
            <button type="submit" className="admin-btn admin-btn-primary" disabled={isSaving}>
              <Save size={14} />
              <span>{isSaving ? 'Saving...' : 'Save Education'}</span>
            </button>
          </div>
        </form>
      )}

      {items.length === 0 ? (
        <div className="admin-empty-state">
          No education entries yet. Click "Add Education" to create one.
        </div>
      ) : (
        <div className="admin-list">
          {items.map((item) => (
            <div key={item.id} className="admin-list-item">
              <div>
                <div style={{ fontSize: '15px', fontWeight: 600 }}>{item.degree} · {item.institution}</div>
                <div style={{ fontSize: '12px', color: 'var(--admin-text-muted)' }}>
                  {item.field} · {item.startDate} – {item.endDate} {item.grade ? `· ${item.grade}` : ''}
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
        title="Delete Education"
        message={`Delete "${deleteTarget?.degree} at ${deleteTarget?.institution}"?`}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
