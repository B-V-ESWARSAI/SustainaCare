import React, { useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  BatteryCharging,
  Bell,
  Building2,
  ChevronDown,
  ChevronRight,
  ClipboardList,
  Cpu,
  FileBarChart2,
  FileClock,
  HeartPulse,
  HelpCircle,
  History,
  House,
  Link2,
  LogOut,
  Menu,
  MonitorSmartphone,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Plug,
  Settings,
  ShieldCheck,
  Stethoscope,
  Sun,
  TrendingUp,
  UserCheck,
  UserRound,
  Users,
  Wifi,
  Wrench,
  X,
} from 'lucide-react';
import { type DemoViewState, useAuth } from '../providers/AuthProvider';
import { canAccessAlert, hasAnyPermission } from '../../permissions/access-control';
import { ROLE_CONFIG } from '../../permissions/role-config';
import {
  FEATURE_FLAGS,
  type MenuConfig,
  ROLE_NAVIGATION,
} from '../../permissions/navigation-config';
import type { RoleId } from '../../types/domain';
import { ConfirmDialog } from '../../components/feedback/SystemStates';

const ICON_MAP: Record<MenuConfig['icon'], React.ComponentType<{ size?: number }>> = {
  dashboard: House,
  facility: Building2,
  users: Users,
  roles: ShieldCheck,
  patients: UserCheck,
  staff: Stethoscope,
  devices: MonitorSmartphone,
  assignment: Link2,
  health: HeartPulse,
  history: History,
  trends: TrendingUp,
  alerts: Bell,
  notifications: Bell,
  observations: ClipboardList,
  reports: FileBarChart2,
  integrations: Plug,
  audit: FileClock,
  settings: Settings,
  profile: UserRound,
  help: HelpCircle,
  family: Users,
  connectivity: Wifi,
  sensors: Activity,
  battery: BatteryCharging,
  issues: AlertTriangle,
  logs: FileClock,
  maintenance: Wrench,
  firmware: Cpu,
};

export const AppLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    user,
    signOut,
    theme,
    toggleTheme,
    switchDemoRole,
    demoState,
    setDemoState,
    alerts,
    familyLinks,
    unreadNotificationsCount,
    selectedIds,
  } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [desktopCollapsed, setDesktopCollapsed] = useState(false);
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({});
  const [confirmLogout, setConfirmLogout] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  if (!user) return <>{children}</>;

  const roleMeta = ROLE_CONFIG[user.role] ?? ROLE_CONFIG.unknown;
  const activeAlertsCount = alerts.filter(
    (a) => a.status !== 'Resolved' && canAccessAlert(user, a, familyLinks)
  ).length;

  const rawMenus = ROLE_NAVIGATION[user.role] ?? [];
  const visibleMenus = rawMenus.filter((item) => {
    if (item.featureFlag && !FEATURE_FLAGS[item.featureFlag]) return false;
    if (item.requiredAny && !hasAnyPermission(user, item.requiredAny)) return false;
    return true;
  });

  const currentBase = '/' + (location.pathname.split('/')[1] || 'overview');
  const activeMenu = visibleMenus.find((m) => m.to.split('?')[0] === currentBase);
  const currentTitle = activeMenu?.label ?? roleMeta.dashboardTitle;

  const isDetailsDisabled = (menuTo: string): boolean => {
    if (menuTo.startsWith('/facilities')) return !selectedIds.facilityId;
    if (menuTo.startsWith('/patients')) return !selectedIds.patientId;
    if (menuTo.startsWith('/devices')) return !selectedIds.deviceId;
    return false;
  };

  const toggleGroup = (id: string) => {
    setExpandedGroups((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', backgroundColor: 'var(--color-bg)', width: '100%' }}>
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      {mobileOpen && (
        <div
          aria-hidden="true"
          onClick={() => setMobileOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.45)',
            zIndex: 'var(--z-overlay)',
          }}
        />
      )}

      <aside
        aria-label="Primary navigation"
        className={`sc-sidebar ${mobileOpen ? 'is-open' : ''} ${desktopCollapsed ? 'is-collapsed' : ''}`}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '14px 12px',
            borderBottom: '1px solid var(--color-divider)',
            width: '100%',
            gap: 8,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
            <div
              style={{
                width: 34,
                height: 34,
                flexShrink: 0,
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--color-primary)',
                color: 'var(--color-primary-text)',
                display: 'grid',
                placeItems: 'center',
              }}
            >
              <Activity size={19} aria-hidden="true" />
            </div>
            <div className="sc-brand-text">
              <div style={{ fontFamily: 'var(--font-family-heading)', fontWeight: 700, fontSize: 15 }}>
                SustainaCare
              </div>
              <div style={{ fontSize: 11, color: 'var(--color-text-secondary)' }}>
                DEMO MODE
              </div>
            </div>
          </div>

          <button
            type="button"
            className="sc-collapse-btn"
            aria-label={desktopCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            onClick={() => setDesktopCollapsed((c) => !c)}
            title={desktopCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {desktopCollapsed ? <PanelLeftOpen size={17} /> : <PanelLeftClose size={17} />}
          </button>

          <button
            type="button"
            className="sc-mobile-close"
            aria-label="Close navigation menu"
            onClick={() => setMobileOpen(false)}
          >
            <X size={18} />
          </button>
        </div>

        <div className="sc-role-box" style={{ padding: '10px 12px 4px', width: '100%' }}>
          <div className="sc-card-alt" style={{ padding: '8px 10px' }}>
            <div style={{ fontSize: 10.5, fontWeight: 700, color: 'var(--color-text-secondary)' }}>
              {roleMeta.code}
            </div>
            <div style={{ fontSize: 12.5, fontWeight: 700, marginTop: 2 }}>{roleMeta.label}</div>
          </div>
        </div>

        <nav style={{ flex: 1, width: '100%', padding: '8px 8px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 2 }}>
          {visibleMenus.map((item) => {
            const Icon = ICON_MAP[item.icon] ?? House;
            const hasSubs = Boolean(item.submenus && item.submenus.length > 0);
            const isActiveRoute = item.to.split('?')[0] === currentBase;
            const isExpanded = expandedGroups[item.id] ?? isActiveRoute;
            const badgeCount =
              item.badgeKey === 'activeAlerts'
                ? activeAlertsCount
                : item.badgeKey === 'unreadNotifications'
                ? unreadNotificationsCount
                : 0;

            return (
              <div key={item.id} style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <NavLink
                    to={item.to}
                    title={item.label}
                    aria-label={item.label}
                    onClick={() => setMobileOpen(false)}
                    className={`sc-nav-link ${isActiveRoute ? 'is-active' : ''}`}
                    style={{ flex: 1 }}
                  >
                    <Icon size={17} />
                    <span className="sc-nav-label" style={{ flex: 1 }}>{item.label}</span>
                    {badgeCount > 0 && (
                      <span
                        className="sc-nav-badge"
                        style={{
                          backgroundColor: 'var(--color-critical)',
                          color: '#fff',
                          borderRadius: 'var(--radius-pill)',
                          padding: '1px 6px',
                          fontSize: 11,
                          fontWeight: 700,
                        }}
                      >
                        {badgeCount}
                      </span>
                    )}
                  </NavLink>

                  {hasSubs && !desktopCollapsed && (
                    <button
                      type="button"
                      className="sc-submenu-toggle"
                      aria-expanded={isExpanded}
                      aria-label={`Toggle ${item.label} submenu`}
                      onClick={() => toggleGroup(item.id)}
                    >
                      {isExpanded ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
                    </button>
                  )}
                </div>

                {hasSubs && isExpanded && !desktopCollapsed && (
                  <div className="sc-submenu-list">
                    {item.submenus!.map((sub) => {
                      const disabled = Boolean(
                        sub.requiresSelectedRecord && isDetailsDisabled(sub.to)
                      );
                      if (disabled) {
                        return (
                          <span
                            key={sub.id}
                            aria-disabled="true"
                            title="Select a record first"
                            className="sc-submenu-link is-disabled"
                          >
                            {sub.label}
                          </span>
                        );
                      }
                      const isSubActive =
                        location.pathname + location.search === sub.to;
                      return (
                        <NavLink
                          key={sub.id}
                          to={sub.to}
                          onClick={() => setMobileOpen(false)}
                          className={`sc-submenu-link ${isSubActive ? 'is-active' : ''}`}
                        >
                          {sub.label}
                        </NavLink>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        <div style={{ width: '100%', padding: '10px 8px 14px', borderTop: '1px solid var(--color-divider)' }}>
          <button
            type="button"
            title="Logout"
            aria-label="Logout"
            className="sc-nav-link"
            style={{ width: '100%', border: 'none', background: 'transparent', cursor: 'pointer', textAlign: 'left' }}
            onClick={() => setConfirmLogout(true)}
          >
            <LogOut size={17} />
            <span className="sc-nav-label">Logout</span>
          </button>
        </div>
      </aside>

      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
        <header className="sc-topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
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
                {user.name} ·{' '}
                <span className="sc-badge sc-badge-warning" style={{ padding: '1px 7px', fontSize: 10.5 }}>
                  SIMULATED / DEMO
                </span>
              </div>
            </div>
          </div>

          <div className="sc-topbar-actions">
            <label className="sc-topbar-select-wrap">
              <span className="sc-topbar-select-label">Role:</span>
              <select
                aria-label="Switch demo role"
                className="sc-select sc-topbar-select"
                value={user.role}
                onChange={(e) => {
                  switchDemoRole(e.target.value as RoleId);
                  navigate('/overview');
                }}
              >
                <option value="super_admin">ROLE-01: Super Admin</option>
                <option value="facility_admin">ROLE-02: Facility Admin</option>
                <option value="doctor">ROLE-03: Doctor</option>
                <option value="nurse">ROLE-04: Nurse / Caregiver</option>
                <option value="technical_support">ROLE-05: Tech Support</option>
                <option value="patient">ROLE-06: Patient</option>
                <option value="family_member">ROLE-07: Family Member</option>
                <option value="unknown">Unknown Role (Deny)</option>
              </select>
            </label>

            <label className="sc-topbar-select-wrap">
              <span className="sc-topbar-select-label">State:</span>
              <select
                aria-label="Simulate view state"
                className="sc-select sc-topbar-select"
                value={demoState}
                onChange={(e) => setDemoState(e.target.value as DemoViewState)}
              >
                <option value="normal">Normal Live</option>
                <option value="loading">Loading</option>
                <option value="empty">Empty</option>
                <option value="offline">Offline</option>
                <option value="error">Error</option>
              </select>
            </label>

            <div className="sc-topbar-icon-group">
              <button
                type="button"
                className="btn btn-outline btn-sm"
                aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
                onClick={toggleTheme}
              >
                {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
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

      <ConfirmDialog
        open={confirmLogout}
        title="Confirm Logout"
        description="End your current SustainaCare session? You will need to sign in again to access protected views."
        confirmLabel="Logout"
        danger
        onCancel={() => setConfirmLogout(false)}
        onConfirm={async () => {
          setConfirmLogout(false);
          await signOut();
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
        .sc-topbar-title { font-size: 20px; font-weight: 700; line-height: 1.25; }
        .sc-topbar-sub { font-size: 12.5px; color: var(--color-text-secondary); display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
        .sc-topbar-actions { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
        .sc-topbar-select-wrap { display: flex; align-items: center; gap: 6px; font-size: 13px; }
        .sc-topbar-select-label { color: var(--color-text-secondary); font-weight: 600; }
        .sc-topbar-select { min-height: 38px !important; padding: 4px 10px !important; font-size: 13px !important; width: auto !important; }
        .sc-topbar-icon-group { display: flex; align-items: center; gap: 8px; }
        .sc-main-content { flex: 1; width: 100%; min-width: 0; padding: 20px 24px 48px; }
        .sc-sidebar {
          width: 264px;
          flex-shrink: 0;
          background-color: var(--color-surface);
          border-right: 1px solid var(--color-border);
          display: flex;
          flex-direction: column;
          position: sticky;
          top: 0;
          height: 100vh;
          transition: width var(--motion-standard);
        }
        .sc-sidebar.is-collapsed {
          width: 72px;
          align-items: center;
        }
        .sc-sidebar.is-collapsed .sc-brand-text,
        .sc-sidebar.is-collapsed .sc-role-box,
        .sc-sidebar.is-collapsed .sc-nav-label {
          display: none !important;
        }
        .sc-sidebar.is-collapsed .sc-nav-link {
          justify-content: center;
          padding: 10px;
          position: relative;
        }
        .sc-sidebar.is-collapsed .sc-nav-badge {
          position: absolute;
          top: 3px;
          right: 3px;
          padding: 0 5px !important;
          font-size: 10px !important;
        }
        .sc-nav-link {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 9px 10px;
          min-height: 40px;
          border-radius: var(--radius-md);
          color: var(--color-text-primary);
          font-family: var(--font-family-heading);
          font-size: 13px;
          font-weight: 500;
          text-decoration: none;
          transition: background-color var(--motion-fast), color var(--motion-fast);
        }
        .sc-nav-link:hover { background-color: var(--color-surface-alt); }
        .sc-nav-link.is-active {
          background-color: var(--color-primary);
          color: var(--color-primary-text);
          font-weight: 600;
        }
        .sc-submenu-toggle, .sc-collapse-btn {
          background: transparent;
          border: none;
          color: var(--color-text-secondary);
          cursor: pointer;
          padding: 6px;
          border-radius: var(--radius-sm);
          display: inline-flex;
          align-items: center;
          justify-content: center;
        }
        .sc-submenu-toggle:hover, .sc-collapse-btn:hover { background-color: var(--color-surface-alt); }
        .sc-submenu-list {
          display: flex;
          flex-direction: column;
          gap: 2px;
          padding-left: 26px;
          margin-bottom: 4px;
        }
        .sc-submenu-link {
          padding: 6px 10px;
          border-radius: var(--radius-sm);
          font-size: 12.5px;
          color: var(--color-text-secondary);
          text-decoration: none;
        }
        .sc-submenu-link:hover:not(.is-disabled) {
          background-color: var(--color-surface-alt);
          color: var(--color-text-primary);
        }
        .sc-submenu-link.is-active {
          color: var(--color-secondary-text);
          font-weight: 600;
          background-color: var(--color-surface-alt);
        }
        .sc-submenu-link.is-disabled {
          color: var(--color-text-disabled);
          cursor: not-allowed;
        }
        .sc-mobile-menu-btn, .sc-mobile-close { display: none; }
        @media (min-width: 600px) and (max-width: 1023px) {
          .sc-sidebar { width: var(--nav-rail-width); align-items: center; }
          .sc-brand-text, .sc-role-box, .sc-nav-label, .sc-collapse-btn, .sc-submenu-toggle, .sc-submenu-list { display: none !important; }
          .sc-nav-link { justify-content: center; padding: 10px; position: relative; }
        }
        @media (max-width: 599px) {
          .sc-topbar { padding: 10px 12px; gap: 8px; }
          .sc-topbar-title { font-size: 17px; }
          .sc-topbar-actions { width: 100%; display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
          .sc-topbar-select-wrap { width: 100%; min-width: 0; }
          .sc-topbar-select-label { display: none; }
          .sc-topbar-select { width: 100% !important; min-width: 0; }
          .sc-topbar-icon-group { grid-column: 1 / -1; justify-content: flex-end; }
          .sc-main-content { padding: 14px 12px 36px; }
          .sc-collapse-btn { display: none; }
          .sc-sidebar {
            position: fixed;
            left: 0;
            top: 0;
            width: 272px !important;
            z-index: var(--z-modal);
            transform: translateX(-100%);
            transition: transform var(--motion-standard);
            box-shadow: var(--shadow-modal);
          }
          .sc-sidebar.is-open { transform: translateX(0); }
          .sc-mobile-menu-btn, .sc-mobile-close {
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
