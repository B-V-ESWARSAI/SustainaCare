import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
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
import { useAuth } from '../../app/providers/AuthProvider';
import { mockAuthService } from '../../services/auth/authService';
import { ROLE_CONFIG } from '../../permissions/role-config';
import type { RoleId } from '../../types/domain';
import { DEMO_PERSONAS } from '../../services/device/mockDataset';

const signInSchema = z.object({
  email: z.string().email('Enter a valid email address.'),
  password: z.string().min(6, 'Password must be at least 6 characters.'),
});

type SignInForm = z.infer<typeof signInSchema>;

const AuthCardShell: React.FC<{
  title: string;
  subtitle: string;
  children: React.ReactNode;
}> = ({ title, subtitle, children }) => (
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
        padding: 28,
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
          <Activity size={22} aria-hidden="true" />
        </div>
        <div>
          <div style={{ fontFamily: 'var(--font-family-heading)', fontWeight: 700, fontSize: 17 }}>
            SustainaCare
          </div>
          <div style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>
            Healthcare IoT Platform · SIMULATED / DEMO
          </div>
        </div>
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

export const SignInScreen: React.FC = () => {
  const { signIn, signInWithOAuth, switchDemoRole } = useAuth();
  const navigate = useNavigate();
  const [showPwd, setShowPwd] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [oauthPending, setOauthPending] = useState<'google' | 'outlook' | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignInForm>({
    resolver: zodResolver(signInSchema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (values: SignInForm) => {
    setAuthError(null);
    const err = await signIn(values.email, values.password);
    if (err) {
      setAuthError(err);
      return;
    }
    navigate('/overview');
  };

  return (
    <AuthCardShell
      title="Sign in to SustainaCare"
      subtitle="Authenticate to verify your role and authorized device/patient scope."
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {authError && (
          <div role="alert" className="sc-badge sc-badge-error" style={{ padding: '10px 12px', borderRadius: 'var(--radius-md)', whiteSpace: 'normal' }}>
            <AlertCircle size={16} style={{ flexShrink: 0 }} />
            <span>{authError}</span>
          </div>
        )}

        <div className="sc-field">
          <label className="sc-label" htmlFor="auth-email">Email</label>
          <input
            id="auth-email"
            type="email"
            className="sc-input"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? 'auth-email-err' : undefined}
            {...register('email')}
          />
          {errors.email && (
            <span id="auth-email-err" className="sc-field-error">{errors.email.message}</span>
          )}
        </div>

        <div className="sc-field">
          <label className="sc-label" htmlFor="auth-password">Password</label>
          <div style={{ position: 'relative' }}>
            <input
              id="auth-password"
              type={showPwd ? 'text' : 'password'}
              className="sc-input"
              style={{ paddingRight: 44 }}
              aria-invalid={Boolean(errors.password)}
              aria-describedby={errors.password ? 'auth-pwd-err' : undefined}
              {...register('password')}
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
          {errors.password && (
            <span id="auth-pwd-err" className="sc-field-error">{errors.password.message}</span>
          )}
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 13, flexWrap: 'wrap', gap: 8 }}>
          <Link to="/recovery">Forgot password?</Link>
          <Link to="/activate">Activate Account</Link>
          <Link to="/otp-verify">OTP (TBC)</Link>
        </div>

        <button type="submit" className="btn btn-primary btn-lg" disabled={isSubmitting || Boolean(oauthPending)}>
          <Lock size={16} /> {isSubmitting ? 'Verifying...' : 'Sign In'}
        </button>
      </form>

      {/* OAuth Providers (Google & Outlook / Microsoft) */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 12, color: 'var(--color-text-secondary)' }}>
          <div style={{ flex: 1, height: 1, backgroundColor: 'var(--color-divider)' }} />
          <span>Or continue with</span>
          <div style={{ flex: 1, height: 1, backgroundColor: 'var(--color-divider)' }} />
        </div>

        <div className="sc-kv-grid">
          <button
            type="button"
            className="btn btn-outline"
            disabled={isSubmitting || Boolean(oauthPending)}
            onClick={async () => {
              setAuthError(null);
              setOauthPending('google');
              const err = await signInWithOAuth('google');
              setOauthPending(null);
              if (err) setAuthError(err);
              else navigate('/overview');
            }}
          >
            <svg width="17" height="17" viewBox="0 0 24 24" aria-hidden="true">
              <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z" />
              <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z" />
              <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z" />
              <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.91 6.72-4.91Z" />
            </svg>
            {oauthPending === 'google' ? 'Connecting...' : 'Continue with Google'}
          </button>

          <button
            type="button"
            className="btn btn-outline"
            disabled={isSubmitting || Boolean(oauthPending)}
            onClick={async () => {
              setAuthError(null);
              setOauthPending('outlook');
              const err = await signInWithOAuth('outlook');
              setOauthPending(null);
              if (err) setAuthError(err);
              else navigate('/overview');
            }}
          >
            <svg width="17" height="17" viewBox="0 0 24 24" aria-hidden="true">
              <path fill="#0078D4" d="M1 3.5 10.5 2v9.5H1V3.5Zm10.5-1.7L23 0v11.5H11.5V1.8ZM1 12.5h9.5V22L1 20.5v-8Zm10.5 0H23V24l-11.5-1.8v-9.7Z" />
            </svg>
            {oauthPending === 'outlook' ? 'Connecting...' : 'Continue with Outlook'}
          </button>
        </div>
        <div style={{ fontSize: 11.5, color: 'var(--color-text-secondary)', textAlign: 'center' }}>
          OAuth runs in Simulated Demo Mode until backend OIDC client configuration is connected.
        </div>
      </div>

      <div className="sc-card-alt" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--color-text-secondary)' }}>
          DEMO ROLE SWITCHER (NO PRODUCTION SECRETS)
        </div>
        <div className="sc-kv-grid">
          {(
            [
              'super_admin',
              'facility_admin',
              'doctor',
              'nurse',
              'technical_support',
              'patient',
              'family_member',
            ] as RoleId[]
          ).map((role) => (
            <button
              key={role}
              type="button"
              className="btn btn-outline btn-sm"
              style={{ justifyContent: 'flex-start' }}
              title={DEMO_PERSONAS[role].email}
              onClick={() => {
                switchDemoRole(role);
                navigate('/overview');
              }}
            >
              <ShieldCheck size={14} /> {ROLE_CONFIG[role].code}: {ROLE_CONFIG[role].shortLabel}
            </button>
          ))}
        </div>
      </div>
    </AuthCardShell>
  );
};

export const RecoveryScreen: React.FC = () => {
  const [email, setEmail] = useState('');
  const [msg, setMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await mockAuthService.requestRecovery(email);
    setMsg(res.data?.message ?? null);
  };

  return (
    <AuthCardShell
      title="Account Recovery"
      subtitle="Request password recovery instructions (subject to identity provider policy)."
    >
      {msg ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className="sc-badge sc-badge-success" style={{ padding: '12px 14px', borderRadius: 'var(--radius-md)', whiteSpace: 'normal' }}>
            <CheckCircle2 size={18} style={{ flexShrink: 0 }} />
            <span>{msg}</span>
          </div>
          <Link to="/reset-password" className="btn btn-primary">
            Continue to Password Reset
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="sc-field">
            <label className="sc-label" htmlFor="rec-email">Email Address</label>
            <input
              id="rec-email"
              type="email"
              className="sc-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <button type="submit" className="btn btn-primary btn-lg">
            Request Recovery
          </button>
        </form>
      )}
      <Link to="/login" className="btn btn-ghost btn-sm" style={{ alignSelf: 'flex-start' }}>
        <ArrowLeft size={15} /> Back to Sign In
      </Link>
    </AuthCardShell>
  );
};

export const OtpVerifyScreen: React.FC = () => {
  const [code, setCode] = useState('');
  const [err, setErr] = useState<string | null>(null);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await mockAuthService.verifyOtp(code);
    if (!res.ok) {
      setErr(res.error?.message ?? 'Verification failed.');
      return;
    }
    navigate('/overview');
  };

  return (
    <AuthCardShell
      title="Two-Factor Verification (TBC)"
      subtitle="Enter the 6-digit verification code if required by your identity provider."
    >
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {err && <div className="sc-field-error" role="alert">{err}</div>}
        <div className="sc-field">
          <label className="sc-label" htmlFor="otp-code">6-Digit Code</label>
          <input
            id="otp-code"
            type="text"
            inputMode="numeric"
            maxLength={6}
            className="sc-input"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            required
          />
        </div>
        <button type="submit" className="btn btn-primary btn-lg">Verify Code</button>
      </form>
      <Link to="/login" className="btn btn-ghost btn-sm" style={{ alignSelf: 'flex-start' }}>
        <ArrowLeft size={15} /> Back to Sign In
      </Link>
    </AuthCardShell>
  );
};

export const ResetPasswordScreen: React.FC = () => {
  const [pwd, setPwd] = useState('');
  const [confirm, setConfirm] = useState('');
  const [err, setErr] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pwd !== confirm) {
      setErr('Passwords do not match.');
      return;
    }
    const res = await mockAuthService.resetPassword(pwd);
    if (!res.ok) {
      setErr(res.error?.message ?? 'Unable to reset password.');
      return;
    }
    setErr(null);
    setDone(true);
  };

  return (
    <AuthCardShell
      title="Reset Password"
      subtitle="Minimum 10 characters with mixed case, number, and symbol."
    >
      {done ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className="sc-badge sc-badge-success" style={{ padding: '12px 14px', borderRadius: 'var(--radius-md)' }}>
            <CheckCircle2 size={18} /> Password updated (Demo).
          </div>
          <Link to="/login" className="btn btn-primary">Return to Sign In</Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {err && <div className="sc-field-error" role="alert">{err}</div>}
          <div className="sc-field">
            <label className="sc-label" htmlFor="reset-pwd">New Password</label>
            <input id="reset-pwd" type="password" className="sc-input" value={pwd} onChange={(e) => setPwd(e.target.value)} required />
          </div>
          <div className="sc-field">
            <label className="sc-label" htmlFor="reset-confirm">Confirm Password</label>
            <input id="reset-confirm" type="password" className="sc-input" value={confirm} onChange={(e) => setConfirm(e.target.value)} required />
          </div>
          <button type="submit" className="btn btn-primary btn-lg">Update Password</button>
        </form>
      )}
    </AuthCardShell>
  );
};

export const AccountActivationScreen: React.FC = () => {
  const [token, setToken] = useState('');
  const [activated, setActivated] = useState(false);

  return (
    <AuthCardShell
      title="Account Activation (SUP-002)"
      subtitle="Enter your facility-issued activation code to enable your SustainaCare account."
    >
      {activated ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className="sc-badge sc-badge-success" style={{ padding: '12px 14px', borderRadius: 'var(--radius-md)' }}>
            <CheckCircle2 size={18} /> Account activated (Demo). You may now sign in.
          </div>
          <Link to="/login" className="btn btn-primary">Go to Sign In</Link>
        </div>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (token.trim().length >= 4) setActivated(true);
          }}
          style={{ display: 'flex', flexDirection: 'column', gap: 14 }}
        >
          <div className="sc-field">
            <label className="sc-label" htmlFor="act-code">Activation Code</label>
            <input
              id="act-code"
              type="text"
              className="sc-input"
              placeholder="e.g., SC-ACT-2026"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              required
            />
          </div>
          <button type="submit" className="btn btn-primary btn-lg">Activate Account</button>
        </form>
      )}
      <Link to="/login" className="btn btn-ghost btn-sm" style={{ alignSelf: 'flex-start' }}>
        <ArrowLeft size={15} /> Back to Sign In
      </Link>
    </AuthCardShell>
  );
};

export const SessionExpiredScreen: React.FC = () => {
  const { setSessionExpired } = useAuth();
  const navigate = useNavigate();

  return (
    <AuthCardShell
      title="Session Expired"
      subtitle="Your session timed out for security. Please sign in again."
    >
      <div className="sc-badge sc-badge-warning" style={{ padding: '12px 14px', borderRadius: 'var(--radius-md)', whiteSpace: 'normal' }}>
        <Clock size={18} style={{ flexShrink: 0 }} />
        <span>Inactive sessions are terminated automatically to protect patient and device data.</span>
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
    </AuthCardShell>
  );
};
