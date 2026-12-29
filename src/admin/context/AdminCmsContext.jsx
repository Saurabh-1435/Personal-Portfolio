import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { cmsApi } from '../services/cmsApi';
import { useAdminAuth } from './AdminAuthContext';

const AdminCmsContext = createContext(null);

const INITIAL_CONTENT = {
  profile: {
    name: '',
    title: '',
    imageUrl: '',
    email: '',
    phone: '',
    location: '',
    github: '',
    linkedin: '',
    website: '',
  },
  about: {
    intro: '',
    biography: '',
    highlights: [],
  },
  experience: [],
  skills: [],
  projects: [],
  education: [],
  certifications: [],
  resume: {
    url: '',
    fileName: '',
    fileSize: '',
    updatedAt: '',
  },
  settings: {
    siteTitle: 'Personal Portfolio',
    seoDescription: '',
    showAvailabilityBadge: true,
    enableAnimations: true,
  },
  meta: {
    lastUpdated: null,
    draftBranch: 'admin-content',
  },
};

export function AdminCmsProvider({ children }) {
  const { isAuthenticated } = useAdminAuth();
  const [content, setContent] = useState(INITIAL_CONTENT);
  const [branchInfo, setBranchInfo] = useState({ branch: 'admin-content', exists: false });
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const loadContent = useCallback(async () => {
    if (!isAuthenticated) return;
    setIsLoading(true);
    setError('');
    try {
      const res = await cmsApi.getDraftContent();
      setContent({ ...INITIAL_CONTENT, ...(res.content || {}) });
      setBranchInfo({
        branch: res.branch || 'admin-content',
        exists: Boolean(res.exists),
      });
    } catch (err) {
      setError(err.message || 'Unable to load draft content.');
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    loadContent();
  }, [loadContent]);

  const saveSection = async (sectionKey, sectionValue, commitMessage) => {
    setIsSaving(true);
    setError('');
    setNotice('');

    const updatedContent = {
      ...content,
      [sectionKey]: sectionValue,
    };

    try {
      const res = await cmsApi.saveDraftContent(
        updatedContent,
        commitMessage || `chore(cms): update ${sectionKey} draft`
      );
      setContent(res.content || updatedContent);
      setBranchInfo((prev) => ({ ...prev, exists: true }));
      setNotice(`Saved ${sectionKey} to draft branch (${branchInfo.branch}).`);
      return true;
    } catch (err) {
      setError(err.message || `Failed to save ${sectionKey}.`);
      return false;
    } finally {
      setIsSaving(false);
    }
  };

  const clearFeedback = () => {
    setError('');
    setNotice('');
  };

  return (
    <AdminCmsContext.Provider
      value={{
        content,
        branchInfo,
        isLoading,
        isSaving,
        error,
        notice,
        loadContent,
        saveSection,
        clearFeedback,
      }}
    >
      {children}
    </AdminCmsContext.Provider>
  );
}

export function useAdminCms() {
  const ctx = useContext(AdminCmsContext);
  if (!ctx) {
    throw new Error('useAdminCms must be used within AdminCmsProvider');
  }
  return ctx;
}
