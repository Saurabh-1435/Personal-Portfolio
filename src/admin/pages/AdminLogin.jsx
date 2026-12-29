import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Eye, EyeOff, Lock, Sparkles, AlertCircle, ArrowLeft } from 'lucide-react';
import { useAdminAuth } from '../context/AdminAuthContext';

export default function AdminLogin() {
  const { login, isAuthenticated } = useAdminAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const from = location.state?.from?.pathname || '/admin/dashboard';

  useEffect(() => {
    if (isAuthenticated) {
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, navigate, from]);

  const validateForm = () => {
    if (!email.trim()) {
      return 'Email address is required.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return 'Please enter a valid email address.';
    }
    if (!password) {
      return 'Password is required.';
    }
    if (password.length < 6) {
      return 'Password must be at least 6 characters.';
    }
    return '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    setIsSubmitting(true);
    try {
      await login(email, password, rememberMe);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message || 'Unable to sign in. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="admin-root admin-login-page">
      <motion.div
        className="admin-card admin-card-glow admin-login-card"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '22px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span className="admin-brand-icon">
              <Sparkles size={16} />
            </span>
            <div>
              <h1 style={{ fontSize: '18px', fontWeight: 700, margin: 0 }}>
                Portfolio CMS
              </h1>
              <p style={{ fontSize: '12px', color: 'var(--admin-text-muted)', margin: 0 }}>
                Admin Console
              </p>
            </div>
          </div>
          <Link to="/" className="admin-btn admin-btn-ghost" style={{ padding: '6px 10px', fontSize: '12px' }}>
            <ArrowLeft size={13} />
            <span>Site</span>
          </Link>
        </div>

        <h2 style={{ fontSize: '22px', fontWeight: 700, margin: '0 0 6px' }}>
          Sign in
        </h2>
        <p style={{ fontSize: '13px', color: 'var(--admin-text-muted)', margin: '0 0 22px' }}>
          Access your portfolio content and publishing controls.
        </p>

        {error && (
          <div className="admin-error-box" role="alert">
            <AlertCircle size={16} style={{ flexShrink: 0 }} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div className="admin-form-group">
            <label htmlFor="admin-email" className="admin-label">
              Email Address
            </label>
            <input
              id="admin-email"
              type="email"
              className="admin-input"
              placeholder="admin@portfolio.dev"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              disabled={isSubmitting}
            />
          </div>

          <div className="admin-form-group">
            <label htmlFor="admin-password" className="admin-label">
              Password
            </label>
            <div className="admin-input-wrap">
              <input
                id="admin-password"
                type={showPassword ? 'text' : 'password'}
                className="admin-input admin-input-with-toggle"
                placeholder="Enter at least 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                disabled={isSubmitting}
              />
              <button
                type="button"
                className="admin-password-toggle"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '22px',
              fontSize: '13px',
            }}
          >
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', color: 'var(--admin-text-muted)' }}>
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                disabled={isSubmitting}
                style={{ accentColor: 'var(--admin-accent)' }}
              />
              <span>Remember me</span>
            </label>
          </div>

          <button
            type="submit"
            className="admin-btn admin-btn-primary"
            style={{ width: '100%', padding: '11px 16px' }}
            disabled={isSubmitting}
          >
            <Lock size={15} />
            <span>{isSubmitting ? 'Signing in...' : 'Sign in to Admin'}</span>
          </button>
        </form>

        <div className="admin-mock-notice">
          Protected by server-side Netlify Function authentication with HttpOnly
          session cookies.
        </div>
      </motion.div>
    </div>
  );
}
