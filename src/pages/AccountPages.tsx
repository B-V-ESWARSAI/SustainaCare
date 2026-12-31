import React from 'react';
import { useNavigate } from 'react-router-dom';
import { HelpCircle, Lock, ShieldCheck, UserRound } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ROLE_MATRIX } from '../data/rbac';

export const ProfilePage: React.FC = () => {
  const { user, setSessionExpired } = useApp();
  const navigate = useNavigate();

  if (!user) return null;
  const roleInfo = ROLE_MATRIX[user.role];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div className="sc-grid-2">
        <div className="sc-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <UserRound size={20} style={{ color: 'var(--color-primary)' }} />
            <h2>My Profile &amp; Account (ACC-01 / ACC-02)</h2>
          </div>
          <div className="sc-card-alt" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, fontSize: 13 }}>
            <div><span style={{ color: 'var(--color-text-secondary)' }}>Full Name:</span><br /><strong>{user.name}</strong></div>
            <div><span style={{ color: 'var(--color-text-secondary)' }}>User ID:</span><br /><strong>{user.id}</strong></div>
            <div><span style={{ color: 'var(--color-text-secondary)' }}>Email:</span><br /><strong>{user.email}</strong></div>
            <div><span style={{ color: 'var(--color-text-secondary)' }}>Department:</span><br /><strong>{user.department}</strong></div>
            <div><span style={{ color: 'var(--color-text-secondary)' }}>Assigned Role:</span><br /><strong>{roleInfo.label}</strong></div>
            <div><span style={{ color: 'var(--color-text-secondary)' }}>Account Status:</span><br /><span className="sc-badge sc-badge-success">{user.status}</span></div>
          </div>
          <div style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>
            Account identity and role assignments are managed per organization authentication policy.
          </div>
        </div>

        <div className="sc-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Lock size={20} style={{ color: 'var(--color-primary)' }} />
            <h2>Security &amp; Session (ACC-03)</h2>
          </div>
          <div className="sc-card-alt" style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 13 }}>
            <div><strong>Multi-Factor Authentication:</strong> {user.mfaEnabled ? 'Enabled' : 'Not configured'}</div>
            <div><strong>Last Authenticated Login:</strong> <span className="tabular-nums">{user.lastLogin}</span></div>
            <div><strong>Authorized Device Scope:</strong> {user.assignedDeviceIds.join(', ')}</div>
          </div>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            style={{ alignSelf: 'flex-start' }}
            onClick={() => {
              setSessionExpired(true);
              navigate('/session-expired');
            }}
          >
            Simulate Session Timeout (AUTH-04 / STATE-13)
          </button>
        </div>
      </div>

      <div className="sc-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <ShieldCheck size={20} style={{ color: 'var(--color-primary)' }} />
          <h3>Health-Data Privacy Information (ACC-04)</h3>
        </div>
        <p style={{ fontSize: 13, color: 'var(--color-text-secondary)' }}>
          Access to patient health telemetry is strictly scoped by role-based access control (RBAC) and explicit user-to-device assignments. All exports require privacy verification and are logged for auditability.
        </p>
      </div>
    </div>
  );
};

export const SupportPage: React.FC = () => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
    <div className="sc-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <HelpCircle size={20} style={{ color: 'var(--color-primary)' }} />
        <h2>Help &amp; Support (ACC-05)</h2>
      </div>
      <div className="sc-grid-2">
        <div className="sc-card-alt">
          <strong>Monitoring vs. Device Control</strong>
          <p style={{ fontSize: 13, color: 'var(--color-text-secondary)', marginTop: 4 }}>
            The SustainaCare website is a monitoring and information platform. Bed-to-wheelchair conversion, motor movement, speed, brakes, and physical emergency stop are restricted to on-device hardware and authorized mobile controls.
          </p>
        </div>
        <div className="sc-card-alt">
          <strong>Alert Acknowledgement vs. Fault Resolution</strong>
          <p style={{ fontSize: 13, color: 'var(--color-text-secondary)', marginTop: 4 }}>
            Viewing an alert does not acknowledge it, and acknowledging an alert does not clear the underlying hardware fault.
          </p>
        </div>
      </div>
    </div>

    <div className="sc-card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <h3>About SustainaCare (ACC-06)</h3>
      <p style={{ fontSize: 13, color: 'var(--color-text-secondary)' }}>
        SustainaCare Website Monitoring Platform · Baseline aligned with Website SRS v1.2 and Design System v3.0 (Emerald Cream Light &amp; Burgundy Maroon Dark themes).
      </p>
    </div>
  </div>
);
