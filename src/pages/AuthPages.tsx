import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Activity,
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  Lock,
  ShieldCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DEMO_USERS, ROLE_MATRIX } from '../data/rbac';
import type { UserRole } from '../types/sustainacare';

const AuthLayout: React.FC<{
  title: string;
  subtitle: string;
  badge?: string;
  children: React.ReactNode;
}> = ({ title, subtitle, badge, children }) => (
  <div
    style={{
      minHeight: '100vh',
      backgroundColor: 'var(--color-bg)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 20,
    }}
  >
    <div
      className="sc-card"
      style={{
        width: '100%',
        maxWidth: 480,
        padding: '28px 28px',
        borderRadius: 'var(--radius-dialog)',
        boxShadow: 'var(--shadow-raised)',
        display: 'flex',
        flexDirection: 'column',
        gap: 18,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <div
          style={{
            width: 42,
            height: 42,
            borderRadius: 'var(--radius-md)',
            backgroundColor: 'var(--color-primary)',
            color: 'var(--color-primary-text)',
            display: 'grid',
            placeItems: 'center',
          }}
        >
          <Activity size={22} />
        </div>
        <div>
          <div style={{ fontFamily: 'var(--font-family-heading)', fontWeight: 700, fontSize: 17 }}>
            SustainaCare
          </div>
          <div style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>
            Information &amp; Monitoring Platform
          </div>
        </div>
        {badge && (
          <span className="sc-badge sc-badge-neutral" style={{ marginLeft: 'auto' }}>
            {badge}
          </span>
        )}
      </div>

      <div>
        <h1 style={{ fontSize: 22 }}>{title}</h1>
        <p style={{ color: 'var(--color-text-secondary)', fontSize: 13.5, marginTop: 4 }}>
          {subtitle}
        </p>
      </div>

      {children}
    </div>
  </div>
);

export const LoginPage: React.FC = () => {
  const { loginWithEmail, loginAsRole } = useApp();
  const navigate = useNavigate();
  const [email, setEmail] = useState('clinical@sustainacare.org');
  const [password, setPassword] = useState('SustainaCare#2026');
  const [showPwd, setShowPwd] = useState(false);
  const [remember, setRemember] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setError('Email and password are required.');
      return;
    }
    const ok = loginWithEmail(email);
    if (!ok) {
      setError('Account not recognized. Use one of the authorized demo accounts below.');
      return;
    }
    navigate('/dashboard');
  };

  return (
    <AuthLayout
      title="Sign in to SustainaCare"
      subtitle="Login → Authentication → Role & device assignment verification → Authorized dashboard."
      badge="AUTH-01"
    >
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {error && (
          <div
            role="alert"
            className="sc-badge sc-badge-error"
            style={{ borderRadius: 'var(--radius-md)', padding: '10px 12px', whiteSpace: 'normal' }}
          >
            <AlertCircle size={16} style={{ flexShrink: 0 }} />
            <span>{error}</span>
          </div>
        )}

        <div className="sc-field">
          <label className="sc-label" htmlFor="login-email">
            Email or Username
          </label>
          <input
            id="login-email"
            type="email"
            className="sc-input"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setError('');
            }}
            aria-invalid={Boolean(error)}
            required
          />
        </div>

        <div className="sc-field">
          <label className="sc-label" htmlFor="login-password">
            Password
          </label>
          <div style={{ position: 'relative' }}>
            <input
              id="login-password"
              type={showPwd ? 'text' : 'password'}
              className="sc-input"
              style={{ paddingRight: 44 }}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setError('');
              }}
              required
            />
            <button
              type="button"
              aria-label={showPwd ? 'Hide password' : 'Show password'}
              onClick={() => setShowPwd((v) => !v)}
              style={{
                position: 'absolute',
                right: 6,
                top: '50%',
                transform: 'translateY(-50%)',
                background: 'transparent',
                border: 'none',
                color: 'var(--color-text-secondary)',
                cursor: 'pointer',
                padding: 8,
              }}
            >
              {showPwd ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
              style={{ width: 16, height: 16 }}
            />
            Remember session (where permitted)
          </label>
          <Link to="/forgot-password" style={{ fontSize: 13, fontWeight: 600 }}>
            Forgot password?
          </Link>
        </div>

        <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%' }}>
          <Lock size={16} />
          Sign In
        </button>
      </form>

      <div className="sc-card-alt" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--color-text-secondary)' }}>
          AUTHORIZED DEMO ACCOUNTS (RBAC VERIFICATION)
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8 }}>
          {(Object.keys(DEMO_USERS) as UserRole[]).map((role) => (
            <button
              key={role}
              type="button"
              className="btn btn-outline btn-sm"
              style={{ justifyContent: 'flex-start' }}
              onClick={() => {
                loginAsRole(role);
                navigate('/dashboard');
              }}
            >
              <ShieldCheck size={14} />
              {ROLE_MATRIX[role].shortLabel}
            </button>
          ))}
        </div>
        <div style={{ fontSize: 11.5, color: 'var(--color-text-secondary)' }}>
          Self-registration is omitted per SRS v1.2 policy until confirmed by the authentication service.
        </div>
      </div>
    </AuthLayout>
  );
};

export const ForgotPasswordPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  return (
    <AuthLayout
      title="Password Recovery"
      subtitle="Enter your registered email address to request a recovery link (subject to organization policy)."
      badge="AUTH-02"
    >
      {submitted ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="sc-badge sc-badge-success" style={{ padding: '12px 14px', borderRadius: 'var(--radius-md)', whiteSpace: 'normal' }}>
            <CheckCircle2 size={18} style={{ flexShrink: 0 }} />
            <span>If {email} is registered and recovery is enabled, instructions have been sent.</span>
          </div>
          <Link to="/reset-password" className="btn btn-primary" style={{ width: '100%' }}>
            Proceed to Reset Password (AUTH-03)
          </Link>
        </div>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (email.trim()) setSubmitted(true);
          }}
          style={{ display: 'flex', flexDirection: 'column', gap: 14 }}
        >
          <div className="sc-field">
            <label className="sc-label" htmlFor="forgot-email">
              Registered Email
            </label>
            <input
              id="forgot-email"
              type="email"
              className="sc-input"
              placeholder="name@hospital.org"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <button type="submit" className="btn btn-primary btn-lg">
            Send Recovery Request
          </button>
        </form>
      )}
      <Link to="/login" className="btn btn-ghost btn-sm" style={{ alignSelf: 'flex-start' }}>
        <ArrowLeft size={15} /> Back to Login
      </Link>
    </AuthLayout>
  );
};

export const ResetPasswordPage: React.FC = () => {
  const [pwd, setPwd] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pwd.length < 10) {
      setError('Password must be at least 10 characters.');
      return;
    }
    if (pwd !== confirm) {
      setError('Passwords do not match.');
      return;
    }
    setError('');
    setDone(true);
  };

  return (
    <AuthLayout
      title="Reset Password"
      subtitle="Create a strong new password meeting SustainaCare security requirements."
      badge="AUTH-03"
    >
      {done ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="sc-badge sc-badge-success" style={{ padding: '12px 14px', borderRadius: 'var(--radius-md)' }}>
            <CheckCircle2 size={18} /> Password updated successfully.
          </div>
          <Link to="/login" className="btn btn-primary">
            Return to Sign In
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {error && (
            <div className="sc-field-error" role="alert">
              <AlertCircle size={15} /> {error}
            </div>
          )}
          <div className="sc-field">
            <label className="sc-label" htmlFor="new-pwd">New Password</label>
            <input
              id="new-pwd"
              type="password"
              className="sc-input"
              value={pwd}
              onChange={(e) => setPwd(e.target.value)}
              required
            />
          </div>
          <div className="sc-field">
            <label className="sc-label" htmlFor="confirm-pwd">Confirm Password</label>
            <input
              id="confirm-pwd"
              type="password"
              className="sc-input"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              required
            />
          </div>
          <div className="sc-card-alt" style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>
            <strong>Password rules:</strong> Minimum 10 characters, include uppercase, lowercase, number, and symbol.
          </div>
          <button type="submit" className="btn btn-primary btn-lg">
            Update Password
          </button>
        </form>
      )}
    </AuthLayout>
  );
};

export const SessionExpiredPage: React.FC = () => {
  const { setSessionExpired } = useApp();
  const navigate = useNavigate();
  return (
    <AuthLayout
      title="Session Expired"
      subtitle="Your authenticated session has timed out to protect patient and device information."
      badge="AUTH-04 / STATE-13"
    >
      <div className="sc-badge sc-badge-warning" style={{ padding: '12px 14px', borderRadius: 'var(--radius-md)', whiteSpace: 'normal' }}>
        <Clock size={18} style={{ flexShrink: 0 }} />
        <span>For security, inactive sessions expire automatically. Please sign in again to continue monitoring.</span>
      </div>
      <button
        type="button"
        className="btn btn-primary btn-lg"
        onClick={() => {
          setSessionExpired(false);
          navigate('/login');
        }}
      >
        Sign In Again
      </button>
    </AuthLayout>
  );
};
