import React, { useState, useEffect } from 'react';
import { Save } from 'lucide-react';
import { useAdminCms } from '../context/AdminCmsContext';
import CmsFeedbackBanner from '../components/CmsFeedbackBanner';

export default function ProfileEditor() {
  const { content, isSaving, saveSection } = useAdminCms();
  const [form, setForm] = useState({
    name: '',
    title: '',
    imageUrl: '',
    email: '',
    phone: '',
    location: '',
    github: '',
    linkedin: '',
    website: '',
  });
  const [validationError, setValidationError] = useState('');

  useEffect(() => {
    if (content.profile) {
      setForm((prev) => ({ ...prev, ...content.profile }));
    }
  }, [content.profile]);

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setValidationError('');
    if (!form.name.trim() || !form.title.trim()) {
      setValidationError('Name and Professional Title are required.');
      return;
    }
    await saveSection('profile', form, 'chore(cms): update profile draft');
  };

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Profile</h1>
          <p className="admin-page-subtitle">
            Manage your hero identity, contact details, and social links.
          </p>
        </div>
      </div>

      <CmsFeedbackBanner />
      {validationError && <div className="admin-error-box">{validationError}</div>}

      <form className="admin-card" onSubmit={handleSubmit}>
        <div className="admin-form-grid">
          <div className="admin-form-group">
            <label className="admin-label">Full Name *</label>
            <input className="admin-input" value={form.name} onChange={handleChange('name')} placeholder="Saurabh..." />
          </div>
          <div className="admin-form-group">
            <label className="admin-label">Professional Title *</label>
            <input className="admin-input" value={form.title} onChange={handleChange('title')} placeholder="Full Stack Developer" />
          </div>
          <div className="admin-form-group admin-form-full">
            <label className="admin-label">Profile Image URL</label>
            <input className="admin-input" value={form.imageUrl} onChange={handleChange('imageUrl')} placeholder="https://..." />
          </div>
          <div className="admin-form-group">
            <label className="admin-label">Email</label>
            <input className="admin-input" type="email" value={form.email} onChange={handleChange('email')} placeholder="you@example.com" />
          </div>
          <div className="admin-form-group">
            <label className="admin-label">Phone</label>
            <input className="admin-input" value={form.phone} onChange={handleChange('phone')} placeholder="+91 ..." />
          </div>
          <div className="admin-form-group">
            <label className="admin-label">Location</label>
            <input className="admin-input" value={form.location} onChange={handleChange('location')} placeholder="City, Country" />
          </div>
          <div className="admin-form-group">
            <label className="admin-label">GitHub URL</label>
            <input className="admin-input" value={form.github} onChange={handleChange('github')} placeholder="https://github.com/..." />
          </div>
          <div className="admin-form-group">
            <label className="admin-label">LinkedIn URL</label>
            <input className="admin-input" value={form.linkedin} onChange={handleChange('linkedin')} placeholder="https://linkedin.com/in/..." />
          </div>
          <div className="admin-form-group">
            <label className="admin-label">Personal Website / Other Link</label>
            <input className="admin-input" value={form.website} onChange={handleChange('website')} placeholder="https://..." />
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '12px' }}>
          <button type="submit" className="admin-btn admin-btn-primary" disabled={isSaving}>
            <Save size={14} />
            <span>{isSaving ? 'Saving...' : 'Save Profile Draft'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
