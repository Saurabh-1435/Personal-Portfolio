import React, { useState } from 'react';
import { Plus, Edit2, Trash2, Save, X } from 'lucide-react';
import { useAdminCms } from '../context/AdminCmsContext';
import CmsFeedbackBanner from '../components/CmsFeedbackBanner';
import ConfirmDialog from '../components/ConfirmDialog';

const EMPTY_SKILL = {
  id: '',
  name: '',
  category: 'Frontend',
  proficiency: '80',
};

export default function SkillsEditor() {
  const { content, isSaving, saveSection } = useAdminCms();
  const items = Array.isArray(content.skills) ? content.skills : [];

  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_SKILL);
  const [validationError, setValidationError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);

  const startAdd = () => {
    setForm({ ...EMPTY_SKILL, id: String(Date.now()) });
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
    if (!form.name.trim()) {
      setValidationError('Skill name is required.');
      return;
    }

    const nextList =
      editing === 'new'
        ? [form, ...items]
        : items.map((it) => (it.id === editing ? form : it));

    const ok = await saveSection('skills', nextList, 'chore(cms): update skills draft');
    if (ok) setEditing(null);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    const nextList = items.filter((it) => it.id !== deleteTarget.id);
    await saveSection('skills', nextList, 'chore(cms): delete skill draft');
    setDeleteTarget(null);
  };

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Skills</h1>
          <p className="admin-page-subtitle">Manage technical skills, categories, and proficiency.</p>
        </div>
        {!editing && (
          <button type="button" className="admin-btn admin-btn-primary" onClick={startAdd}>
            <Plus size={14} />
            <span>Add Skill</span>
          </button>
        )}
      </div>

      <CmsFeedbackBanner />
      {validationError && <div className="admin-error-box">{validationError}</div>}

      {editing && (
        <form className="admin-card" style={{ marginBottom: '20px' }} onSubmit={handleSave}>
          <div className="admin-form-grid">
            <div className="admin-form-group">
              <label className="admin-label">Skill Name *</label>
              <input className="admin-input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="React" />
            </div>
            <div className="admin-form-group">
              <label className="admin-label">Category</label>
              <input className="admin-input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} placeholder="Frontend / Backend / Tools" />
            </div>
            <div className="admin-form-group">
              <label className="admin-label">Proficiency (%)</label>
              <input className="admin-input" type="number" min="1" max="100" value={form.proficiency} onChange={(e) => setForm({ ...form, proficiency: e.target.value })} />
            </div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
            <button type="button" className="admin-btn admin-btn-ghost" onClick={() => setEditing(null)}>
              <X size={14} />
              <span>Cancel</span>
            </button>
            <button type="submit" className="admin-btn admin-btn-primary" disabled={isSaving}>
              <Save size={14} />
              <span>{isSaving ? 'Saving...' : 'Save Skill'}</span>
            </button>
          </div>
        </form>
      )}

      {items.length === 0 ? (
        <div className="admin-empty-state">
          No skills added yet. Click "Add Skill" to create one.
        </div>
      ) : (
        <div className="admin-list">
          {items.map((item) => (
            <div key={item.id} className="admin-list-item">
              <div>
                <div style={{ fontSize: '15px', fontWeight: 600 }}>{item.name}</div>
                <div style={{ fontSize: '12px', color: 'var(--admin-text-muted)' }}>
                  {item.category} · {item.proficiency}%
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
        title="Delete Skill"
        message={`Delete "${deleteTarget?.name}"?`}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
