import React, { useState, useEffect } from 'react';
import { Save } from 'lucide-react';
import { useAdminCms } from '../context/AdminCmsContext';
import { useAdminAuth } from '../context/AdminAuthContext';
import CmsFeedbackBanner from '../components/CmsFeedbackBanner';

export default function SettingsEditor() {
  const { content, isSaving, saveSection } = useAdminCms();
  const { user } = useAdminAuth();

  const [siteTitle, setSiteTitle] = useState('Personal Portfolio');
  const [seoDescription, setSeoDescription] = useState('');
  const [showAvailabilityBadge, setShowAvailabilityBadge] = useState(true);
  const [enableAnimations, setEnableAnimations] = useState(true);

  useEffect(() => {
    if (content.settings) {
      setSiteTitle(content.settings.siteTitle || 'Personal Portfolio');
      setSeoDescription(content.settings.seoDescription || '');
      setShowAvailabilityBadge(Boolean(content.settings.showAvailabilityBadge ?? true));
      setEnableAnimations(Boolean(content.settings.enableAnimations ?? true));
    }
  }, [content.settings]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    await saveSection(
      'settings',
      {
        siteTitle: siteTitle.trim() || 'Personal Portfolio',
        seoDescription: seoDescription.trim(),
        showAvailabilityBadge,
        enableAnimations,
      },
      'chore(cms): update settings draft'
    );
  };

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Settings</h1>
          <p className="admin-page-subtitle">
            Configure portfolio display preferences, SEO metadata, and admin account info.
          </p>
        </div>
      </div>

      <CmsFeedbackBanner />

      <form className="admin-card" onSubmit={handleSubmit}>
        <div className="admin-form-grid">
          <div className="admin-form-group">
            <label className="admin-label">Portfolio SEO Title</label>
            <input
              className="admin-input"
              value={siteTitle}
              onChange={(e) => setSiteTitle(e.target.value)}
            />
          </div>
          <div className="admin-form-group">
            <label className="admin-label">Admin Account (Env Configured)</label>
            <input
              className="admin-input"
              value={user?.email || ''}
              disabled
            />
          </div>
          <div className="admin-form-group admin-form-full">
            <label className="admin-label">SEO Meta Description</label>
            <textarea
              className="admin-textarea"
              value={seoDescription}
              onChange={(e) => setSeoDescription(e.target.value)}
              placeholder="Brief description for search engines..."
            />
          </div>
          <div className="admin-form-group admin-form-full" style={{ display: 'flex', gap: '24px', flexWrap: 'wrap' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={showAvailabilityBadge}
                onChange={(e) => setShowAvailabilityBadge(e.target.checked)}
              />
              <span>Show Availability Badge</span>
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={enableAnimations}
                onChange={(e) => setEnableAnimations(e.target.checked)}
              />
              <span>Enable Portfolio Animations</span>
            </label>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '12px' }}>
          <button type="submit" className="admin-btn admin-btn-primary" disabled={isSaving}>
            <Save size={14} />
            <span>{isSaving ? 'Saving...' : 'Save Settings Draft'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
