import React from 'react';
import {
  AlertOctagon,
  CheckCircle2,
  Inbox,
  RefreshCw,
  ServerCrash,
  ShieldOff,
  Wrench,
  X,
  XCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export const LoadingSkeletonView: React.FC = () => (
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
      <div className="sc-skeleton" style={{ height: 180, width: '100%' }} />
    </div>
  </div>
);

export const EmptyStateCard: React.FC<{
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}> = ({ title, description, actionLabel, onAction }) => (
  <div
    className="sc-card"
    style={{
      textAlign: 'center',
      padding: '44px 24px',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: 12,
    }}
  >
    <div
      style={{
        width: 52,
        height: 52,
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

export const SystemStateScreen: React.FC<{
  kind: 'backend-unavailable' | 'maintenance' | 'permission-denied' | 'not-found' | 'server-error';
  title?: string;
  message?: string;
  onPrimaryAction?: () => void;
  primaryLabel?: string;
}> = ({ kind, title, message, onPrimaryAction, primaryLabel }) => {
  const config = {
    'backend-unavailable': {
      icon: ServerCrash,
      defaultTitle: 'Backend Service Unavailable (STATE-11)',
      defaultMsg:
        'Unable to reach the SustainaCare Telemetry & API Gateway. Live device updates are paused; do not assume cached readings are current.',
      badge: 'Service Disconnected',
      badgeClass: 'sc-badge-error',
    },
    maintenance: {
      icon: Wrench,
      defaultTitle: 'Scheduled Platform Maintenance (STATE-20)',
      defaultMsg:
        'SustainaCare web monitoring is undergoing scheduled maintenance. On-device hardware safety controls remain fully operational.',
      badge: 'Maintenance Window',
      badgeClass: 'sc-badge-warning',
    },
    'permission-denied': {
      icon: ShieldOff,
      defaultTitle: 'Access Denied (AUTH-05 / STATE-12)',
      defaultMsg:
        'Your current role or device assignment does not permit access to this screen. Contact a Hospital Administrator if you require authorization.',
      badge: '403 · Insufficient Permission',
      badgeClass: 'sc-badge-critical',
    },
    'not-found': {
      icon: AlertOctagon,
      defaultTitle: 'Page Not Found (STATE-18)',
      defaultMsg: 'The requested SustainaCare route does not exist or has moved.',
      badge: '404 · Not Found',
      badgeClass: 'sc-badge-neutral',
    },
    'server-error': {
      icon: ServerCrash,
      defaultTitle: 'Unexpected Server Error (STATE-19)',
      defaultMsg: 'An internal error occurred while processing this request.',
      badge: '500 · Server Error',
      badgeClass: 'sc-badge-error',
    },
  }[kind];

  const Icon = config.icon;

  return (
    <div
      className="sc-card"
      role="alert"
      style={{
        maxWidth: 580,
        margin: '32px auto',
        padding: '36px 28px',
        textAlign: 'center',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 14,
      }}
    >
      <div
        style={{
          width: 56,
          height: 56,
          borderRadius: 'var(--radius-pill)',
          backgroundColor: 'var(--color-surface-alt)',
          display: 'grid',
          placeItems: 'center',
          color: 'var(--color-primary)',
        }}
      >
        <Icon size={28} aria-hidden="true" />
      </div>
      <span className={`sc-badge ${config.badgeClass}`}>{config.badge}</span>
      <h2>{title ?? config.defaultTitle}</h2>
      <p style={{ color: 'var(--color-text-secondary)', maxWidth: 460 }}>
        {message ?? config.defaultMsg}
      </p>
      {onPrimaryAction && (
        <button type="button" className="btn btn-primary" onClick={onPrimaryAction}>
          <RefreshCw size={16} aria-hidden="true" />
          {primaryLabel ?? 'Return to Dashboard'}
        </button>
      )}
    </div>
  );
};

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useApp();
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
      {toasts.map((t) => {
        const isSuccess = t.type === 'success';
        const isError = t.type === 'error';
        return (
          <div
            key={t.id}
            role="status"
            style={{
              backgroundColor: 'var(--color-surface)',
              border: `1.5px solid ${
                isSuccess
                  ? 'var(--color-success)'
                  : isError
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
            {isSuccess ? (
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
              style={{
                background: 'transparent',
                border: 'none',
                color: 'var(--color-text-secondary)',
                cursor: 'pointer',
                padding: 4,
              }}
            >
              <X size={16} />
            </button>
          </div>
        );
      })}
    </div>
  );
};

export const ConfirmModal: React.FC<{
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
      aria-labelledby="confirm-modal-title"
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
        <h3 id="confirm-modal-title">{title}</h3>
        <p style={{ color: 'var(--color-text-secondary)', fontSize: 14 }}>{description}</p>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 6 }}>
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
