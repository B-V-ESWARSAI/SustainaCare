import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, Moon, Sun, UserRound } from 'lucide-react';
import { useAuth } from '../../app/providers/AuthProvider';
import { ROLE_CONFIG } from '../../permissions/role-config';
import { getEffectivePermissions } from '../../permissions/access-control';

export const ProfilePage: React.FC = () => {
  const { user, theme, toggleTheme, setSessionExpired } = useAuth();
  const navigate = useNavigate();

  if (!user) return null;
  const roleMeta = ROLE_CONFIG[user.role] ?? ROLE_CONFIG.unknown;
  const perms = Array.from(getEffectivePermissions(user));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div className="sc-grid-2">
        <div className="sc-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <UserRound size={20} style={{ color: 'var(--color-primary)' }} />
            <h2>Profile &amp; Account</h2>
          </div>
          <div className="sc-kv-grid" style={{ fontSize: 13 }}>
            <div className="sc-card-alt">
              <span style={{ color: 'var(--color-text-secondary)' }}>Name</span>
              <div style={{ fontWeight: 700, marginTop: 2 }}>{user.name}</div>
            </div>
            <div className="sc-card-alt">
              <span style={{ color: 'var(--color-text-secondary)' }}>Email</span>
              <div style={{ fontWeight: 700, marginTop: 2 }}>{user.email}</div>
            </div>
            <div className="sc-card-alt">
              <span style={{ color: 'var(--color-text-secondary)' }}>Role</span>
              <div style={{ fontWeight: 700, marginTop: 2 }}>{roleMeta.label}</div>
            </div>
            <div className="sc-card-alt">
              <span style={{ color: 'var(--color-text-secondary)' }}>Department</span>
              <div style={{ fontWeight: 700, marginTop: 2 }}>{user.department}</div>
            </div>
          </div>
        </div>

        <div className="sc-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Lock size={20} style={{ color: 'var(--color-primary)' }} />
            <h2>Preferences &amp; Security</h2>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }} className="sc-card-alt">
            <div>
              <strong>Theme Preference</strong>
              <div style={{ fontSize: 12.5, color: 'var(--color-text-secondary)' }}>
                {theme === 'light' ? 'Emerald Cream (Light)' : 'Burgundy Maroon (Dark)'}
              </div>
            </div>
            <button type="button" className="btn btn-secondary btn-sm" onClick={toggleTheme}>
              {theme === 'light' ? <Moon size={15} /> : <Sun size={15} />} Switch
            </button>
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
            Test Session Expiration Flow
          </button>
        </div>
      </div>

      <div className="sc-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <h3>Effective Permissions ({perms.length})</h3>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {perms.length === 0 ? (
            <span className="sc-badge sc-badge-error">No permissions (Deny-by-Default)</span>
          ) : (
            perms.map((p) => (
              <span key={p} className="sc-badge sc-badge-neutral">
                <code>{p}</code>
              </span>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
