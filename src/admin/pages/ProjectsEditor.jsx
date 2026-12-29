import React, { useState } from 'react';
import { Plus, Edit2, Trash2, Save, X } from 'lucide-react';
import { useAdminCms } from '../context/AdminCmsContext';
import CmsFeedbackBanner from '../components/CmsFeedbackBanner';
import ConfirmDialog from '../components/ConfirmDialog';

const EMPTY_PROJECT = {
  id: '',
  title: '',
  description: '',
  imageUrl: '',
  technologies: '',
  githubUrl: '',
  liveUrl: '',
  featured: false,
  published: true,
};

export default function ProjectsEditor() {
  const { content, isSaving, saveSection } = useAdminCms();
  const items = Array.isArray(content.projects) ? content.projects : [];

  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_PROJECT);
  const [validationError, setValidationError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);

  const startAdd = () => {
    setForm({ ...EMPTY_PROJECT, id: String(Date.now()) });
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

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      setValidationError('Project title is required.');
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

    const ok = await saveSection('projects', nextList, 'chore(cms): update projects draft');
    if (ok) setEditing(null);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    const nextList = items.filter((it) => it.id !== deleteTarget.id);
    await saveSection('projects', nextList, 'chore(cms): delete project draft');
    setDeleteTarget(null);
  };

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Projects</h1>
          <p className="admin-page-subtitle">Manage portfolio projects, technologies, and links.</p>
        </div>
        {!editing && (
          <button type="button" className="admin-btn admin-btn-primary" onClick={startAdd}>
            <Plus size={14} />
            <span>Add Project</span>
          </button>
        )}
      </div>

      <CmsFeedbackBanner />
      {validationError && <div className="admin-error-box">{validationError}</div>}

      {editing && (
        <form className="admin-card" style={{ marginBottom: '20px' }} onSubmit={handleSave}>
          <div className="admin-form-grid">
            <div className="admin-form-group">
              <label className="admin-label">Project Title *</label>
              <input className="admin-input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            </div>
            <div className="admin-form-group">
              <label className="admin-label">Image URL</label>
              <input className="admin-input" value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} placeholder="https://..." />
            </div>
            <div className="admin-form-group">
              <label className="admin-label">GitHub URL</label>
              <input className="admin-input" value={form.githubUrl} onChange={(e) => setForm({ ...form, githubUrl: e.target.value })} placeholder="https://github.com/..." />
            </div>
            <div className="admin-form-group">
              <label className="admin-label">Live Demo URL</label>
              <input className="admin-input" value={form.liveUrl} onChange={(e) => setForm({ ...form, liveUrl: e.target.value })} placeholder="https://..." />
            </div>
            <div className="admin-form-group admin-form-full">
              <label className="admin-label">Technologies (comma-separated)</label>
              <input className="admin-input" value={form.technologies} onChange={(e) => setForm({ ...form, technologies: e.target.value })} placeholder="React, Vite, Tailwind CSS" />
            </div>
            <div className="admin-form-group admin-form-full">
              <label className="admin-label">Description</label>
              <textarea className="admin-textarea" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </div>
            <div className="admin-form-group" style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', cursor: 'pointer' }}>
                <input type="checkbox" checked={form.featured} onChange={(e) => setForm({ ...form, featured: e.target.checked })} />
                <span>Featured</span>
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', cursor: 'pointer' }}>
                <input type="checkbox" checked={form.published} onChange={(e) => setForm({ ...form, published: e.target.checked })} />
                <span>Published</span>
              </label>
            </div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
            <button type="button" className="admin-btn admin-btn-ghost" onClick={() => setEditing(null)}>
              <X size={14} />
              <span>Cancel</span>
            </button>
            <button type="submit" className="admin-btn admin-btn-primary" disabled={isSaving}>
              <Save size={14} />
              <span>{isSaving ? 'Saving...' : 'Save Project'}</span>
            </button>
          </div>
        </form>
      )}

      {items.length === 0 ? (
        <div className="admin-empty-state">
          No projects in draft yet. Click "Add Project" to create one.
        </div>
      ) : (
        <div className="admin-list">
          {items.map((item) => (
            <div key={item.id} className="admin-list-item">
              <div>
                <div style={{ fontSize: '15px', fontWeight: 600 }}>
                  {item.title}{' '}
                  {item.featured && <span className="admin-badge admin-badge-violet">Featured</span>}
                </div>
                <div style={{ fontSize: '12px', color: 'var(--admin-text-muted)' }}>
                  {item.published ? 'Published' : 'Draft'} · {(item.technologies || []).join(', ')}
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
        title="Delete Project"
        message={`Delete "${deleteTarget?.title}"?`}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
