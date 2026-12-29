import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AdminAuthProvider } from './context/AdminAuthContext';
import { AdminCmsProvider } from './context/AdminCmsContext';
import AdminProtectedRoute from './components/AdminProtectedRoute';
import AdminLayout from './components/AdminLayout';
import AdminLogin from './pages/AdminLogin';
import AdminDashboard from './pages/AdminDashboard';
import ProfileEditor from './pages/ProfileEditor';
import AboutEditor from './pages/AboutEditor';
import ExperienceEditor from './pages/ExperienceEditor';
import SkillsEditor from './pages/SkillsEditor';
import ProjectsEditor from './pages/ProjectsEditor';
import EducationEditor from './pages/EducationEditor';
import CertificationsEditor from './pages/CertificationsEditor';
import ResumeEditor from './pages/ResumeEditor';
import MessagesPage from './pages/MessagesPage';
import SettingsEditor from './pages/SettingsEditor';
import './admin.css';

export default function AdminRoutes() {
  return (
    <AdminAuthProvider>
      <Routes>
        <Route path="login" element={<AdminLogin />} />
        <Route
          path="/"
          element={
            <AdminProtectedRoute>
              <AdminCmsProvider>
                <AdminLayout />
              </AdminCmsProvider>
            </AdminProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="profile" element={<ProfileEditor />} />
          <Route path="about" element={<AboutEditor />} />
          <Route path="experience" element={<ExperienceEditor />} />
          <Route path="skills" element={<SkillsEditor />} />
          <Route path="projects" element={<ProjectsEditor />} />
          <Route path="education" element={<EducationEditor />} />
          <Route path="certifications" element={<CertificationsEditor />} />
          <Route path="resume" element={<ResumeEditor />} />
          <Route path="messages" element={<MessagesPage />} />
          <Route path="settings" element={<SettingsEditor />} />
          <Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
        </Route>
      </Routes>
    </AdminAuthProvider>
  );
}
