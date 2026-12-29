import React, { useState, useEffect } from 'react';
import { Save, Plus, Trash2 } from 'lucide-react';
import { useAdminCms } from '../context/AdminCmsContext';
import CmsFeedbackBanner from '../components/CmsFeedbackBanner';

export default function AboutEditor() {
  const { content, isSaving, saveSection } = useAdminCms();
  const [intro, setIntro] = useState('');
  const [biography, setBiography] = useState('');
  const [highlights, setHighlights] = useState([]);
  const [newHighlight, setNewHighlight] = useState('');

  useEffect(() => {
    if (content.about) {
      setIntro(content.about.intro || '');
      setBiography(content.about.biography || '');
      setHighlights(Array.isArray(content.about.highlights) ? content.about.highlights : []);
    }
  }, [content.about]);

  const addHighlight = () => {
    const trimmed = newHighlight.trim();
    if (!trimmed) return;
    setHighlights((prev) => [...prev, trimmed]);
    setNewHighlight('');
  };

  const removeHighlight = (idx) => {
    setHighlights((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    await saveSection(
      'about',
      { intro, biography, highlights },
      'chore(cms): update about draft'
    );
  };

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">About</h1>
          <p className="admin-page-subtitle">
            Edit your main introduction, biography, and key highlights.
          </p>
        </div>
      </div>

      <CmsFeedbackBanner />

      <form className="admin-card" onSubmit={handleSubmit}>
        <div className="admin-form-group">
          <label className="admin-label">Main Introduction</label>
          <input
            className="admin-input"
            value={intro}
            onChange={(e) => setIntro(e.target.value)}
            placeholder="Brief headline or opening statement"
          />
        </div>

        <div className="admin-form-group">
          <label className="admin-label">Biography & Description</label>
          <textarea
            className="admin-textarea"
            value={biography}
            onChange={(e) => setBiography(e.target.value)}
            placeholder="Write your detailed biography..."
          />
        </div>

        <div className="admin-form-group">
          <label className="admin-label">Highlights</label>
          <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
            <input
              className="admin-input"
              value={newHighlight}
              onChange={(e) => setNewHighlight(e.target.value)}
              placeholder="Add a highlight (e.g. 3+ Years Experience)"
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addHighlight();
                }
              }}
            />
            <button type="button" className="admin-btn admin-btn-ghost" onClick={addHighlight}>
              <Plus size={14} />
              <span>Add</span>
            </button>
          </div>

          <div className="admin-list">
            {highlights.map((item, idx) => (
              <div key={idx} className="admin-list-item">
                <span style={{ fontSize: '14px' }}>{item}</span>
                <button
                  type="button"
                  className="admin-btn admin-btn-ghost"
                  style={{ padding: '6px 10px' }}
                  onClick={() => removeHighlight(idx)}
                  aria-label="Remove highlight"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '12px' }}>
          <button type="submit" className="admin-btn admin-btn-primary" disabled={isSaving}>
            <Save size={14} />
            <span>{isSaving ? 'Saving...' : 'Save About Draft'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
