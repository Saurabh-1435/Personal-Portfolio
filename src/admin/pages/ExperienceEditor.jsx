import React, { useState } from 'react';
import { Plus, Edit2, Trash2, Save, X } from 'lucide-react';
import { useAdminCms } from '../context/AdminCmsContext';
import CmsFeedbackBanner from '../components/CmsFeedbackBanner';
import ConfirmDialog from '../components/ConfirmDialog';

const EMPTY_EXP = {
  id: '',
  company: '',
  role: '',
  employmentType: 'Full-time',
  startDate: '',
  endDate: '',
  current: false,
  description: '',
  technologies: '',
};

export default function ExperienceEditor() {
  const { content, isSaving, saveSection } = useAdminCms();
  const items = Array.isArray(content.experience) ? content.experience : [];

  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_EXP);
  const [validationError, setValidationError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);

  const startAdd = () => {
    setForm({ ...EMPTY_EXP, id: String(Date.now()) });
    setEditing('new');
    setValidationError('');
  };

  const startEdit = (item) => {
    setForm({
      ...item,
      technologies: Array.isArray(item.technologies)
        ? item.technologies.join(', ')
        : item.technologies || '',
    });
    setEditing(item.id);
    setValidationError('');
  };

  const cancelEdit = () => {
    setEditing(null);
    setValidationError('');
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.company.trim() || !form.role.trim()) {
      setValidationError('Company and Role are required.');
      return;
    }

    const normalized = {
      ...form,
      technologies: form.technologies
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
    };

    const nextList =
      editing === 'new'
        ? [normalized, ...items]
        : items.map((it) => (it.id === editing ? normalized : it));

    const ok = await saveSection('experience', nextList, 'chore(cms): update experience draft');
    if (ok) setEditing(null);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    const nextList = items.filter((it) => it.id !== deleteTarget.id);
    await saveSection('experience', nextList, 'chore(cms): delete experience draft');
    setDeleteTarget(null);
  };

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Experience</h1>
          <p className="admin-page-subtitle">Add, edit, and remove work history entries.</p>
        </div>
        {!editing && (
          <button type="button" className="admin-btn admin-btn-primary" onClick={startAdd}>
            <Plus size={14} />
            <span>Add Experience</span>
          </button>
        )}
      </div>

      <CmsFeedbackBanner />
      {validationError && <div className="admin-error-box">{validationError}</div>}

      {editing && (
        <form className="admin-card" style={{ marginBottom: '20px' }} onSubmit={handleSave}>
          <div className="admin-form-grid">
            <div className="admin-form-group">
              <label className="admin-label">Company *</label>
              <input className="admin-input" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} />
            </div>
            <div className="admin-form-group">
              <label className="admin-label">Role *</label>
              <input className="admin-input" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} />
            </div>
            <div className="admin-form-group">
              <label className="admin-label">Employment Type</label>
              <input className="admin-input" value={form.employmentType} onChange={(e) => setForm({ ...form, employmentType: e.target.value })} placeholder="Full-time / Internship" />
            </div>
            <div className="admin-form-group">
              <label className="admin-label">Technologies (comma-separated)</label>
              <input className="admin-input" value={form.technologies} onChange={(e) => setForm({ ...form, technologies: e.target.value })} placeholder="React, TypeScript, Node.js" />
            </div>
            <div className="admin-form-group">
              <label className="admin-label">Start Date</label>
              <input className="admin-input" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} placeholder="Jan 2024" />
            </div>
            <div className="admin-form-group">
              <label className="admin-label">End Date</label>
              <input className="admin-input" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} disabled={form.current} placeholder="Present" />
            </div>
            <div className="admin-form-group admin-form-full">
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', cursor: 'pointer' }}>
                <input type="checkbox" checked={form.current} onChange={(e) => setForm({ ...form, current: e.target.checked, endDate: e.target.checked ? 'Present' : '' })} />
                <span>I currently work here</span>
              </label>
            </div>
            <div className="admin-form-group admin-form-full">
              <label className="admin-label">Description</label>
              <textarea className="admin-textarea" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
            <button type="button" className="admin-btn admin-btn-ghost" onClick={cancelEdit}>
              <X size={14} />
              <span>Cancel</span>
            </button>
            <button type="submit" className="admin-btn admin-btn-primary" disabled={isSaving}>
              <Save size={14} />
              <span>{isSaving ? 'Saving...' : 'Save Entry'}</span>
            </button>
          </div>
        </form>
      )}

      {items.length === 0 ? (
        <div className="admin-empty-state">
          No experience entries yet. Click "Add Experience" to create one.
        </div>
      ) : (
        <div className="admin-list">
          {items.map((item) => (
            <div key={item.id} className="admin-list-item">
              <div>
                <div style={{ fontSize: '15px', fontWeight: 600 }}>{item.role} · {item.company}</div>
                <div style={{ fontSize: '12px', color: 'var(--admin-text-muted)' }}>
                  {item.employmentType} · {item.startDate} – {item.current ? 'Present' : item.endDate}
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
        title="Delete Experience"
        message={`Delete "${deleteTarget?.role} at ${deleteTarget?.company}"?`}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
