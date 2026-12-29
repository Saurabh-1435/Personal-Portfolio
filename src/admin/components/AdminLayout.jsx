import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  LayoutDashboard,
  User,
  FileText,
  Briefcase,
  Code2,
  FolderGit2,
  GraduationCap,
  Award,
  FileCheck2,
  Mail,
  Settings,
  ExternalLink,
  LogOut,
  Menu,
  X,
  Sparkles,
} from 'lucide-react';
import { useAdminAuth } from '../context/AdminAuthContext';

const NAV_ITEMS = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/admin/profile', label: 'Profile', icon: User },
  { to: '/admin/about', label: 'About', icon: FileText },
  { to: '/admin/experience', label: 'Experience', icon: Briefcase },
  { to: '/admin/skills', label: 'Skills', icon: Code2 },
  { to: '/admin/projects', label: 'Projects', icon: FolderGit2 },
  { to: '/admin/education', label: 'Education', icon: GraduationCap },
  { to: '/admin/certifications', label: 'Certifications', icon: Award },
  { to: '/admin/resume', label: 'Resume', icon: FileCheck2 },
  { to: '/admin/messages', label: 'Messages', icon: Mail },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
];

export default function AdminLayout() {
  const { user, logout } = useAdminAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/admin/login', { replace: true });
  };

  return (
    <div className="admin-root">
      <header className="admin-header">
        <div className="admin-header-top">
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <NavLink to="/admin/dashboard" className="admin-brand">
              <span className="admin-brand-icon">
                <Sparkles size={16} />
              </span>
              <span>Portfolio CMS</span>
            </NavLink>
            <span className="admin-brand-badge">Phase 1 · Mock Auth</span>
          </div>

          <div className="admin-header-actions">
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="admin-btn admin-btn-ghost"
            >
              <ExternalLink size={14} />
              <span>Preview Site</span>
            </a>

            {user && (
              <span
                className="admin-badge admin-badge-violet"
                style={{ display: 'none' }}
              >
                {user.email}
              </span>
            )}

            <button
              type="button"
              onClick={handleLogout}
              className="admin-btn admin-btn-ghost"
              title="Sign out"
            >
              <LogOut size={14} />
              <span>Logout</span>
            </button>

            <button
              type="button"
              className="admin-btn admin-btn-ghost admin-mobile-toggle"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle navigation"
            >
              {mobileMenuOpen ? <X size={16} /> : <Menu size={16} />}
            </button>
          </div>
        </div>

        <nav
          className={`admin-nav-bar ${mobileMenuOpen ? 'open' : ''}`}
          aria-label="Admin sections"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `admin-nav-link ${isActive ? 'active' : ''}`
                }
              >
                <Icon size={14} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </header>

      <main className="admin-main">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
        >
          <Outlet />
        </motion.div>
      </main>
    </div>
  );
}
