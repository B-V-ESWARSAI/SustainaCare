import React, { useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Activity,
  Bell,
  FileBarChart2,
  HeartPulse,
  HelpCircle,
  History,
  LayoutDashboard,
  LogOut,
  Menu,
  MonitorSmartphone,
  Moon,
  ShieldCheck,
  Sun,
  UserRound,
  Wrench,
  X,
} from 'lucide-react';
import { type GlobalSimState, useApp } from '../context/AppContext';
import { ROLE_MATRIX } from '../data/rbac';
import type { UserRole } from '../types/sustainacare';
import { ConfirmModal } from './SystemStates';

interface NavItem {
  to: string;
  label: string;
  icon: React.ComponentType<{ size?: number }>;
  visible: boolean;
  badge?: number;
}

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    user,
    logout,
    theme,
    toggleTheme,
    loginAsRole,
    authorizedAlerts,
    simState,
    setSimState,
    lastSyncTime,
  } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  if (!user) return <>{children}</>;

  const perms = ROLE_MATRIX[user.role].permissions;
  const activeAlertCount = authorizedAlerts.filter(
    (a) => a.lifecycleState !== 'Resolved'
  ).length;

  const navItems: NavItem[] = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, visible: perms.dashboard },
    { to: '/devices', label: 'Device Monitoring', icon: MonitorSmartphone, visible: perms.deviceMonitoring },
    { to: '/health', label: 'Health Monitoring', icon: HeartPulse, visible: perms.healthMonitoring },
    {
      to: '/alerts',
      label: 'Alerts & Notifications',
      icon: Bell,
      visible: perms.alerts,
      badge: activeAlertCount,
    },
    { to: '/history', label: 'History', icon: History, visible: perms.history },
    { to: '/reports', label: 'Reports', icon: FileBarChart2, visible: perms.reports },
    { to: '/admin', label: 'Administration', icon: ShieldCheck, visible: perms.userManagement },
    { to: '/technical', label: 'Technical Monitoring', icon: Wrench, visible: perms.diagnostics },
    { to: '/support', label: 'Help & Support', icon: HelpCircle, visible: true },
    { to: '/profile', label: 'My Profile', icon: UserRound, visible: true },
  ];

  const pageTitleMap: Record<string, string> = {
    '/dashboard': 'Monitoring Dashboard',
    '/devices': 'Device Monitoring',
    '/health': 'Health Monitoring',
    '/alerts': 'Alerts & Notifications',
    '/history': 'Historical Records',
    '/reports': 'Reports & Data Export',
    '/admin': 'Administration',
    '/technical': 'Technical Monitoring',
    '/support': 'Help & Support',
    '/profile': 'My Profile & Account',
  };

  const currentBase = '/' + (location.pathname.split('/')[1] || 'dashboard');
  const currentTitle = pageTitleMap[currentBase] ?? 'SustainaCare Platform';

  return (
    <div style={{ minHeight: '100vh', display: 'flex', backgroundColor: 'var(--color-bg)' }}>
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      {/* Mobile backdrop */}
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.45)',
            zIndex: 'var(--z-overlay)',
          }}
          className="mobile-only-backdrop"
        />
      )}

      {/* Sidebar */}
      <aside
        aria-label="Primary navigation"
        className={`sc-sidebar ${mobileOpen ? 'is-open' : ''}`}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '18px 16px 14px',
            borderBottom: '1px solid var(--color-divider)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--color-primary)',
                color: 'var(--color-primary-text)',
                display: 'grid',
                placeItems: 'center',
                fontWeight: 700,
              }}
            >
              <Activity size={20} aria-hidden="true" />
            </div>
            <div>
              <div
                className="sc-brand-text"
                style={{
                  fontFamily: 'var(--font-family-heading)',
                  fontWeight: 700,
                  fontSize: 15,
                  letterSpacing: '-0.01em',
                }}
              >
                SustainaCare
              </div>
              <div className="sc-brand-sub" style={{ fontSize: 11, color: 'var(--color-text-secondary)' }}>
                SRS v1.2 · Web Monitor
              </div>
            </div>
          </div>
          <button
            type="button"
            className="sc-mobile-close"
            aria-label="Close navigation menu"
            onClick={() => setMobileOpen(false)}
          >
            <X size={18} />
          </button>
        </div>

        <div style={{ padding: '12px 12px 6px' }} className="sc-role-box">
          <div
            style={{
              padding: '10px 12px',
              borderRadius: 'var(--radius-md)',
              backgroundColor: 'var(--color-surface-alt)',
              border: '1px solid var(--color-border)',
            }}
          >
            <div style={{ fontSize: 11, color: 'var(--color-text-secondary)', fontWeight: 600 }}>
              SIGNED IN ROLE
            </div>
            <div style={{ fontSize: 13, fontWeight: 700, marginTop: 2 }}>
              {ROLE_MATRIX[user.role].label}
            </div>
            <div style={{ fontSize: 11.5, color: 'var(--color-text-secondary)' }}>
              {user.assignedDeviceIds.length} assigned device(s)
            </div>
          </div>
        </div>

        <nav style={{ flex: 1, padding: '8px 10px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 3 }}>
          {navItems
            .filter((item) => item.visible)
            .map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  title={item.label}
                  aria-label={item.label}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `sc-nav-link ${isActive ? 'is-active' : ''}`
                  }
                >
                  <Icon size={18} />
                  <span className="sc-nav-label" style={{ flex: 1 }}>{item.label}</span>
                  {typeof item.badge === 'number' && item.badge > 0 && (
                    <span
                      className="sc-nav-badge"
                      style={{
                        backgroundColor: 'var(--color-critical)',
                        color: '#fff',
                        borderRadius: 'var(--radius-pill)',
                        padding: '1px 7px',
                        fontSize: 11,
                        fontWeight: 700,
                      }}
                    >
                      {item.badge}
                    </span>
                  )}
                </NavLink>
              );
            })}
        </nav>

        <div style={{ padding: '10px 10px 16px', borderTop: '1px solid var(--color-divider)' }}>
          <button
            type="button"
            title="Logout"
            aria-label="Logout"
            className="sc-nav-link"
            style={{ width: '100%', border: 'none', background: 'transparent', cursor: 'pointer', textAlign: 'left' }}
            onClick={() => setLogoutModalOpen(true)}
          >
            <LogOut size={18} />
            <span className="sc-nav-label">Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
        <header className="sc-topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
            <button
              type="button"
              className="btn btn-outline btn-sm sc-mobile-menu-btn"
              aria-label="Open navigation menu"
              onClick={() => setMobileOpen(true)}
            >
              <Menu size={18} />
            </button>
            <div style={{ minWidth: 0 }}>
              <h1 className="sc-topbar-title">{currentTitle}</h1>
              <div className="sc-topbar-sub">
                Last sync: <span className="tabular-nums">{lastSyncTime}</span> ·{' '}
                {ROLE_MATRIX[user.role].dashboardMode}
              </div>
            </div>
          </div>

          <div className="sc-topbar-actions">
            {/* Role Switcher for SRS RBAC Testing */}
            <label className="sc-topbar-select-wrap">
              <span className="sc-topbar-select-label">Role:</span>
              <select
                aria-label="Switch active role"
                className="sc-select sc-topbar-select"
                value={user.role}
                onChange={(e) => {
                  loginAsRole(e.target.value as UserRole);
                  navigate('/dashboard');
                }}
              >
                <option value="admin">Admin</option>
                <option value="clinical">Clinical Staff</option>
                <option value="caregiver">Caregiver / Family</option>
                <option value="technical">Technical Support</option>
              </select>
            </label>

            {/* System State Simulator (STATE-01..20) */}
            <label className="sc-topbar-select-wrap">
              <span className="sc-topbar-select-label">State:</span>
              <select
                aria-label="Simulate system state"
                className="sc-select sc-topbar-select"
                value={simState}
                onChange={(e) => setSimState(e.target.value as GlobalSimState)}
              >
                <option value="normal">Normal Live</option>
                <option value="loading">STATE-01: Loading</option>
                <option value="empty-devices">STATE-02: Empty Devices</option>
                <option value="backend-unavailable">STATE-11: Backend Down</option>
                <option value="maintenance">STATE-20: Maintenance</option>
              </select>
            </label>

            <div className="sc-topbar-icon-group">
              <button
                type="button"
                className="btn btn-outline btn-sm"
                aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
                onClick={toggleTheme}
                title={`Theme: ${theme === 'light' ? 'Emerald Cream' : 'Burgundy Maroon'}`}
              >
                {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
              </button>

              <button
                type="button"
                className="btn btn-outline btn-sm"
                aria-label="View alerts"
                onClick={() => navigate('/alerts')}
                style={{ position: 'relative' }}
              >
                <Bell size={16} />
                {activeAlertCount > 0 && (
                  <span
                    style={{
                      backgroundColor: 'var(--color-critical)',
                      color: '#fff',
                      borderRadius: 'var(--radius-pill)',
                      padding: '1px 6px',
                      fontSize: 11,
                      fontWeight: 700,
                    }}
                  >
                    {activeAlertCount}
                  </span>
                )}
              </button>

              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => navigate('/profile')}
              >
                <UserRound size={15} />
                <span>{user.name.split(' ')[0]}</span>
              </button>
            </div>
          </div>
        </header>

        <main id="main-content" className="sc-main-content">
          {children}
        </main>
      </div>

      <ConfirmModal
        open={logoutModalOpen}
        title="Confirm Logout (ACC-07)"
        description="Are you sure you want to end your current SustainaCare monitoring session? You will need to authenticate again to resume monitoring."
        confirmLabel="Logout"
        danger
        onCancel={() => setLogoutModalOpen(false)}
        onConfirm={() => {
          setLogoutModalOpen(false);
          logout();
          navigate('/login');
        }}
      />

      <style>{`
        .sc-topbar {
          position: sticky;
          top: 0;
          z-index: var(--z-sticky);
          background-color: var(--color-surface);
          border-bottom: 1px solid var(--color-border);
          padding: 12px 24px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          flex-wrap: wrap;
        }
        .sc-topbar-title {
          font-size: 20px;
          font-weight: 700;
          line-height: 1.25;
        }
        .sc-topbar-sub {
          font-size: 12.5px;
          color: var(--color-text-secondary);
        }
        .sc-topbar-actions {
          display: flex;
          align-items: center;
          gap: 8px;
          flex-wrap: wrap;
        }
        .sc-topbar-select-wrap {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 13px;
        }
        .sc-topbar-select-label {
          color: var(--color-text-secondary);
          font-weight: 600;
        }
        .sc-topbar-select {
          min-height: 38px !important;
          padding: 4px 10px !important;
          font-size: 13px !important;
          width: auto !important;
        }
        .sc-topbar-icon-group {
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .sc-main-content {
          flex: 1;
          width: 100%;
          padding: 20px 24px 48px;
        }
        .sc-sidebar {
          width: var(--sidebar-width);
          flex-shrink: 0;
          background-color: var(--color-surface);
          border-right: 1px solid var(--color-border);
          display: flex;
          flex-direction: column;
          position: sticky;
          top: 0;
          height: 100vh;
        }
        .sc-nav-link {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 10px 12px;
          min-height: 42px;
          border-radius: var(--radius-md);
          color: var(--color-text-primary);
          font-family: var(--font-family-heading);
          font-size: 13.5px;
          font-weight: 500;
          text-decoration: none;
          transition: background-color var(--motion-fast), color var(--motion-fast);
        }
        .sc-nav-link:hover {
          background-color: var(--color-surface-alt);
        }
        .sc-nav-link.is-active {
          background-color: var(--color-primary);
          color: var(--color-primary-text);
          font-weight: 600;
        }
        .sc-mobile-menu-btn,
        .sc-mobile-close {
          display: none;
        }
        /* Tablet (600px - 1023px): 72px compact navigation rail */
        @media (min-width: 600px) and (max-width: 1023px) {
          .sc-sidebar {
            width: var(--nav-rail-width);
            align-items: center;
          }
          .sc-brand-text,
          .sc-brand-sub,
          .sc-role-box,
          .sc-nav-label {
            display: none !important;
          }
          .sc-nav-link {
            justify-content: center;
            padding: 10px;
            position: relative;
          }
          .sc-nav-badge {
            position: absolute;
            top: 4px;
            right: 4px;
            padding: 0 5px !important;
            font-size: 10px !important;
          }
        }
        /* Mobile (< 600px): collapsible drawer navigation & clean stacked header */
        @media (max-width: 599px) {
          .sc-topbar {
            padding: 10px 12px;
            gap: 8px;
          }
          .sc-topbar-title {
            font-size: 16px;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
          }
          .sc-topbar-sub {
            font-size: 11.5px;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
          }
          .sc-topbar-actions {
            width: 100%;
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 8px;
          }
          .sc-topbar-select-wrap {
            width: 100%;
            min-width: 0;
          }
          .sc-topbar-select-label {
            display: none;
          }
          .sc-topbar-select {
            width: 100% !important;
            min-width: 0;
            min-height: 38px !important;
            font-size: 13px !important;
          }
          .sc-topbar-icon-group {
            grid-column: 1 / -1;
            justify-content: flex-end;
            gap: 8px;
          }
          .sc-main-content {
            padding: 12px 12px 32px;
            min-width: 0;
          }
          .sc-sidebar {
            position: fixed;
            left: 0;
            top: 0;
            z-index: var(--z-modal);
            transform: translateX(-100%);
            transition: transform var(--motion-standard);
            box-shadow: var(--shadow-modal);
          }
          .sc-sidebar.is-open {
            transform: translateX(0);
          }
          .sc-mobile-menu-btn,
          .sc-mobile-close {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            background: transparent;
            border: 1px solid var(--color-border);
            border-radius: var(--radius-sm);
            padding: 6px;
            color: var(--color-text-primary);
            cursor: pointer;
          }
        }
      `}</style>
    </div>
  );
};
