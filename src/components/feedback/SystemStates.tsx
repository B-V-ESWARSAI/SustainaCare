import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertOctagon,
  CheckCircle2,
  Inbox,
  RefreshCw,
  ServerCrash,
  ShieldOff,
  WifiOff,
  X,
  XCircle,
} from 'lucide-react';
import { useAuth } from '../../app/providers/AuthProvider';

export const LoadingSkeleton: React.FC = () => (
  <div aria-busy="true" aria-label="Loading content" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
    <div className="sc-grid-4">
      {[1, 2, 3, 4].map((i) => (
        <div key={i} className="sc-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div className="sc-skeleton" style={{ height: 14, width: '55%' }} />
          <div className="sc-skeleton" style={{ height: 28, width: '40%' }} />
          <div className="sc-skeleton" style={{ height: 12, width: '75%' }} />
        </div>
      ))}
    </div>
    <div className="sc-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div className="sc-skeleton" style={{ height: 20, width: '30%' }} />
      <div className="sc-skeleton" style={{ height: 160, width: '100%' }} />
    </div>
  </div>
);

export const EmptyState: React.FC<{
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}> = ({ title, description, actionLabel, onAction }) => (
  <div
    className="sc-card"
    style={{
      textAlign: 'center',
      padding: '40px 20px',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: 12,
    }}
  >
    <div
      style={{
        width: 50,
        height: 50,
        borderRadius: 'var(--radius-pill)',
        backgroundColor: 'var(--color-surface-alt)',
        display: 'grid',
        placeItems: 'center',
        color: 'var(--color-text-secondary)',
      }}
    >
      <Inbox size={24} aria-hidden="true" />
    </div>
    <h3>{title}</h3>
    <p style={{ color: 'var(--color-text-secondary)', maxWidth: 460 }}>{description}</p>
    {actionLabel && onAction && (
      <button type="button" className="btn btn-secondary btn-sm" onClick={onAction}>
        {actionLabel}
      </button>
    )}
  </div>
);

export const ErrorState: React.FC<{
  title?: string;
  message?: string;
  onRetry?: () => void;
}> = ({
  title = 'Unable to Load Data',
  message = 'An error occurred while fetching data. Cached or stale values are not displayed as current.',
  onRetry,
}) => (
  <div className="sc-card" role="alert" style={{ textAlign: 'center', padding: '36px 24px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
    <ServerCrash size={30} style={{ color: 'var(--color-error)' }} aria-hidden="true" />
    <h2>{title}</h2>
    <p style={{ color: 'var(--color-text-secondary)', maxWidth: 460 }}>{message}</p>
    {onRetry && (
      <button type="button" className="btn btn-primary btn-sm" onClick={onRetry}>
        <RefreshCw size={15} /> Retry
      </button>
    )}
  </div>
);

export const OfflineState: React.FC<{ onRetry?: () => void }> = ({ onRetry }) => (
  <div className="sc-card" role="alert" style={{ textAlign: 'center', padding: '36px 24px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
    <WifiOff size={30} style={{ color: 'var(--color-warning)' }} aria-hidden="true" />
    <h2>Connection Unavailable</h2>
    <p style={{ color: 'var(--color-text-secondary)', maxWidth: 460 }}>
      Unable to reach the SustainaCare backend gateway. Live monitoring and device commands are paused.
    </p>
    {onRetry && (
      <button type="button" className="btn btn-secondary btn-sm" onClick={onRetry}>
        <RefreshCw size={15} /> Reconnect
      </button>
    )}
  </div>
);

export const AccessDeniedState: React.FC<{
  title?: string;
  message?: string;
}> = ({
  title = 'Access Denied (403)',
  message = 'Your current role or resource assignment does not authorize access to this page. Deny-by-default security policy is active.',
}) => {
  const navigate = useNavigate();
  return (
    <div
      className="sc-card"
      role="alert"
      style={{
        maxWidth: 560,
        margin: '28px auto',
        padding: '36px 24px',
        textAlign: 'center',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 14,
      }}
    >
      <ShieldOff size={32} style={{ color: 'var(--color-critical)' }} aria-hidden="true" />
      <span className="sc-badge sc-badge-critical">403 · Forbidden</span>
      <h2>{title}</h2>
      <p style={{ color: 'var(--color-text-secondary)', maxWidth: 440 }}>{message}</p>
      <button type="button" className="btn btn-primary" onClick={() => navigate('/overview')}>
        Return to Overview
      </button>
    </div>
  );
};

export const NotFoundState: React.FC = () => {
  const navigate = useNavigate();
  return (
    <div
      className="sc-card"
      style={{
        maxWidth: 560,
        margin: '28px auto',
        padding: '36px 24px',
        textAlign: 'center',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 14,
      }}
    >
      <AlertOctagon size={32} style={{ color: 'var(--color-text-secondary)' }} aria-hidden="true" />
      <span className="sc-badge sc-badge-neutral">404 · Not Found</span>
      <h2>Page Not Found</h2>
      <p style={{ color: 'var(--color-text-secondary)' }}>
        The requested SustainaCare route does not exist.
      </p>
      <button type="button" className="btn btn-primary" onClick={() => navigate('/overview')}>
        Return to Overview
      </button>
    </div>
  );
};

export const ConfirmDialog: React.FC<{
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}> = ({
  open,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  danger = false,
  onConfirm,
  onCancel,
}) => {
  if (!open) return null;
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="sc-confirm-title"
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(20, 18, 16, 0.55)',
        display: 'grid',
        placeItems: 'center',
        padding: 16,
        zIndex: 'var(--z-modal)',
      }}
    >
      <div
        className="sc-card"
        style={{
          maxWidth: 440,
          width: '100%',
          borderRadius: 'var(--radius-dialog)',
          boxShadow: 'var(--shadow-modal)',
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
        }}
      >
        <h3 id="sc-confirm-title">{title}</h3>
        <p style={{ color: 'var(--color-text-secondary)', fontSize: 14 }}>{description}</p>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
          <button type="button" className="btn btn-outline btn-sm" onClick={onCancel}>
            {cancelLabel}
          </button>
          <button
            type="button"
            className={`btn btn-sm ${danger ? 'btn-danger' : 'btn-primary'}`}
            onClick={onConfirm}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};

export const ToastRegion: React.FC = () => {
  const { toasts, dismissToast } = useAuth();
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      style={{
        position: 'fixed',
        bottom: 20,
        right: 20,
        zIndex: 'var(--z-toast)',
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
        maxWidth: 380,
        width: 'calc(100vw - 40px)',
      }}
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          role="status"
          style={{
            backgroundColor: 'var(--color-surface)',
            border: `1.5px solid ${
              t.type === 'success'
                ? 'var(--color-success)'
                : t.type === 'error'
                ? 'var(--color-error)'
                : 'var(--color-border)'
            }`,
            borderRadius: 'var(--radius-md)',
            padding: '12px 14px',
            boxShadow: 'var(--shadow-popover)',
            display: 'flex',
            alignItems: 'flex-start',
            gap: 10,
          }}
        >
          {t.type === 'success' ? (
            <CheckCircle2 size={18} style={{ color: 'var(--color-success)', flexShrink: 0, marginTop: 2 }} />
          ) : (
            <XCircle size={18} style={{ color: 'var(--color-error)', flexShrink: 0, marginTop: 2 }} />
          )}
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontWeight: 700, fontSize: 13 }}>{t.title}</div>
            <div style={{ fontSize: 12.5, color: 'var(--color-text-secondary)' }}>{t.message}</div>
          </div>
          <button
            type="button"
            aria-label="Dismiss notification"
            onClick={() => dismissToast(t.id)}
            style={{ background: 'transparent', border: 'none', color: 'var(--color-text-secondary)', cursor: 'pointer', padding: 4 }}
          >
            <X size={16} />
          </button>
        </div>
      ))}
    </div>
  );
};
