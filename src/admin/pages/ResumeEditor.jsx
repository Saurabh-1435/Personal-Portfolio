import React, { useState, useEffect } from 'react';
import { Save, ExternalLink } from 'lucide-react';
import { useAdminCms } from '../context/AdminCmsContext';
import CmsFeedbackBanner from '../components/CmsFeedbackBanner';

export default function ResumeEditor() {
  const { content, isSaving, saveSection } = useAdminCms();
  const [url, setUrl] = useState('');
  const [fileName, setFileName] = useState('');
  const [fileSize, setFileSize] = useState('');
  const [validationError, setValidationError] = useState('');

  useEffect(() => {
    if (content.resume) {
      setUrl(content.resume.url || '');
      setFileName(content.resume.fileName || '');
      setFileSize(content.resume.fileSize || '');
    }
  }, [content.resume]);

  const handleFileCheck = (e) => {
    setValidationError('');
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type !== 'application/pdf') {
      setValidationError('Only PDF files are allowed for the resume.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setValidationError('Resume file size must be 5 MB or less.');
      return;
    }

    setFileName(file.name);
    setFileSize(`${(file.size / 1024).toFixed(1)} KB`);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setValidationError('');
    if (!url.trim()) {
      setValidationError('Resume URL is required.');
      return;
    }

    await saveSection(
      'resume',
      {
        url: url.trim(),
        fileName: fileName.trim() || 'Resume.pdf',
        fileSize: fileSize.trim(),
        updatedAt: new Date().toISOString(),
      },
      'chore(cms): update resume draft'
    );
  };

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Resume</h1>
          <p className="admin-page-subtitle">
            Manage your downloadable resume URL and file metadata.
          </p>
        </div>
        {url && (
          <a href={url} target="_blank" rel="noopener noreferrer" className="admin-btn admin-btn-ghost">
            <ExternalLink size={14} />
            <span>Preview Resume</span>
          </a>
        )}
      </div>

      <CmsFeedbackBanner />
      {validationError && <div className="admin-error-box">{validationError}</div>}

      <form className="admin-card" onSubmit={handleSubmit}>
        <div className="admin-form-grid">
          <div className="admin-form-group admin-form-full">
            <label className="admin-label">Resume PDF URL *</label>
            <input
              className="admin-input"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://... or /resume.pdf"
            />
          </div>
          <div className="admin-form-group">
            <label className="admin-label">Download File Name</label>
            <input
              className="admin-input"
              value={fileName}
              onChange={(e) => setFileName(e.target.value)}
              placeholder="Saurabh_Resume.pdf"
            />
          </div>
          <div className="admin-form-group">
            <label className="admin-label">Validate Local PDF (Optional)</label>
            <input
              type="file"
              accept="application/pdf"
              className="admin-input"
              onChange={handleFileCheck}
            />
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '12px' }}>
          <button type="submit" className="admin-btn admin-btn-primary" disabled={isSaving}>
            <Save size={14} />
            <span>{isSaving ? 'Saving...' : 'Save Resume Draft'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
