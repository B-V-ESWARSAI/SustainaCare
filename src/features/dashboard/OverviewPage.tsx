import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Activity,
  ArrowRight,
  Bell,
  Building2,
  HeartPulse,
  Info,
  MonitorSmartphone,
  ShieldCheck,
  Users,
  WifiOff,
} from 'lucide-react';
import { useAuth } from '../../app/providers/AuthProvider';
import { fetchAuthorizedDevices } from '../../services/device/deviceService';
import {
  canAccessAlert,
  getActiveFamilyLinks,
  hasPermission,
} from '../../permissions/access-control';
import { ROLE_CONFIG } from '../../permissions/role-config';
import { ConnectivityBadge, ValidityBadge } from '../../components/ui/Primitives';
import {
  EmptyState,
  ErrorState,
  LoadingSkeleton,
  OfflineState,
} from '../../components/feedback/SystemStates';

export const OverviewPage: React.FC = () => {
  const {
    user,
    demoState,
    setDemoState,
    facilities,
    managedUsers,
    familyLinks,
    alerts,
  } = useAuth();

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['devices', user?.id, user?.role, familyLinks],
    queryFn: ({ signal }) => fetchAuthorizedDevices(user, familyLinks, signal),
    enabled: Boolean(user),
  });

  if (!user) return null;
  if (demoState === 'loading' || isLoading) return <LoadingSkeleton />;
  if (demoState === 'offline') return <OfflineState onRetry={() => setDemoState('normal')} />;
  if (demoState === 'error') return <ErrorState onRetry={() => { setDemoState('normal'); refetch(); }} />;

  const roleMeta = ROLE_CONFIG[user.role] ?? ROLE_CONFIG.unknown;
  const devices = demoState === 'empty' ? [] : data?.data ?? [];
  const visibleAlerts = alerts.filter((a) => canAccessAlert(user, a, familyLinks));
  const activeAlerts = visibleAlerts.filter((a) => a.status !== 'Resolved');

  const canViewHealth = hasPermission(user, 'health.view');
  const canViewAdmin = hasPermission(user, 'user.view') || hasPermission(user, 'facility.manage');
  const primary = devices[0];

  const scopedFacilities =
    user.role === 'super_admin'
      ? facilities
      : facilities.filter((f) => user.assignedFacilityIds.includes(f.id));

  const scopedUsers =
    user.role === 'super_admin'
      ? managedUsers
      : managedUsers.filter((u) => user.assignedFacilityIds.includes(u.facilityId));

  const activeFamilyLinks = getActiveFamilyLinks(user, familyLinks);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* Mobility Exclusion Banner (WEB-SEC-014 / WEB-AT-010) */}
      <div
        role="note"
        style={{
          display: 'flex',
          gap: 10,
          alignItems: 'flex-start',
          padding: '10px 14px',
          borderRadius: 'var(--radius-md)',
          backgroundColor: 'var(--color-info-bg)',
          color: 'var(--color-info-fg)',
          fontSize: 13,
        }}
      >
        <Info size={18} style={{ flexShrink: 0, marginTop: 1 }} />
        <div>
          <strong>{roleMeta.code} · {roleMeta.dashboardTitle}:</strong> {roleMeta.description}{' '}
          Physical bed movement and wheelchair conversion controls are excluded from the website
          for all seven roles.
        </div>
      </div>

      {/* Role-Aware Welcome Card */}
      <div className="sc-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h2>Welcome, {user.name}</h2>
          <p style={{ color: 'var(--color-text-secondary)', fontSize: 13.5, marginTop: 4 }}>
            {roleMeta.label} · {user.department}
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {canViewHealth && (
            <Link to="/health" className="btn btn-secondary btn-sm">
              <HeartPulse size={15} /> Health Monitoring
            </Link>
          )}
          {hasPermission(user, 'alerts.view') && (
            <Link to="/alerts" className="btn btn-outline btn-sm">
              <Bell size={15} /> Alerts ({activeAlerts.length})
            </Link>
          )}
          {canViewAdmin && (
            <Link to="/administration" className="btn btn-primary btn-sm">
              <ShieldCheck size={15} /> Administration
            </Link>
          )}
        </div>
      </div>

      {/* Family Member Revoked-Link Warning (WEB-AT-008) */}
      {user.role === 'family_member' && activeFamilyLinks.length === 0 && (
        <EmptyState
          title="No Active Family Sharing Link"
          description="Your family access link has been revoked or expired. You cannot view patient health information without active consent."
        />
      )}

      {/* Super Admin & Facility Admin KPIs */}
      {(user.role === 'super_admin' || user.role === 'facility_admin') && (
        <div className="sc-grid-4">
          <div className="sc-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, color: 'var(--color-text-secondary)', fontWeight: 600 }}>
              <span>{user.role === 'super_admin' ? 'Registered Facilities' : 'Assigned Facility'}</span>
              <Building2 size={18} />
            </div>
            <div style={{ fontSize: 28, fontWeight: 700, marginTop: 8 }} className="tabular-nums">
              {scopedFacilities.length}
            </div>
          </div>
          <div className="sc-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, color: 'var(--color-text-secondary)', fontWeight: 600 }}>
              <span>Scoped Users</span>
              <Users size={18} />
            </div>
            <div style={{ fontSize: 28, fontWeight: 700, marginTop: 8 }} className="tabular-nums">
              {scopedUsers.length}
            </div>
          </div>
          <div className="sc-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, color: 'var(--color-success-fg)', fontWeight: 600 }}>
              <span>Online Devices</span>
              <Activity size={18} />
            </div>
            <div style={{ fontSize: 28, fontWeight: 700, marginTop: 8 }} className="tabular-nums">
              {devices.filter((d) => d.connectivity === 'Connected').length} / {devices.length}
            </div>
          </div>
          <div className="sc-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, color: 'var(--color-critical-fg)', fontWeight: 600 }}>
              <span>Active Alerts</span>
              <Bell size={18} />
            </div>
            <div style={{ fontSize: 28, fontWeight: 700, marginTop: 8 }} className="tabular-nums">
              {activeAlerts.length}
            </div>
          </div>
        </div>
      )}

      {/* Clinical / Tech / Patient / Family KPIs */}
      {user.role !== 'super_admin' && user.role !== 'facility_admin' && (
        <div className="sc-grid-4">
          <div className="sc-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, color: 'var(--color-text-secondary)', fontWeight: 600 }}>
              <span>Scoped Devices</span>
              <MonitorSmartphone size={18} />
            </div>
            <div style={{ fontSize: 28, fontWeight: 700, marginTop: 8 }} className="tabular-nums">
              {devices.length}
            </div>
          </div>
          <div className="sc-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, color: 'var(--color-success-fg)', fontWeight: 600 }}>
              <span>Connected</span>
              <Activity size={18} />
            </div>
            <div style={{ fontSize: 28, fontWeight: 700, marginTop: 8 }} className="tabular-nums">
              {devices.filter((d) => d.connectivity === 'Connected').length}
            </div>
          </div>
          <div className="sc-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, color: 'var(--color-error-fg)', fontWeight: 600 }}>
              <span>Offline</span>
              <WifiOff size={18} />
            </div>
            <div style={{ fontSize: 28, fontWeight: 700, marginTop: 8 }} className="tabular-nums">
              {devices.filter((d) => d.connectivity === 'Disconnected').length}
            </div>
          </div>
          <div className="sc-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, color: 'var(--color-critical-fg)', fontWeight: 600 }}>
              <span>Active Alerts</span>
              <Bell size={18} />
            </div>
            <div style={{ fontSize: 28, fontWeight: 700, marginTop: 8 }} className="tabular-nums">
              {activeAlerts.length}
            </div>
          </div>
        </div>
      )}

      {/* Health Summary (Only for Doctor, Nurse, Patient, and authorized Family Member) */}
      {canViewHealth && primary && (
        <div className="sc-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            <div>
              <h3>Health Summary — {primary.patientName ?? primary.name}</h3>
              <div style={{ fontSize: 12.5, color: 'var(--color-text-secondary)' }}>
                Device {primary.id} · Units, timestamps, and validity shown below
              </div>
            </div>
            <Link to="/health" className="btn btn-ghost btn-sm">
              View Health Monitoring <ArrowRight size={14} />
            </Link>
          </div>
          <div className="sc-grid-4">
            {Object.values(primary.measurements).map((m) => (
              <div key={m.id} className="sc-card-alt" style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <span style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--color-text-secondary)' }}>
                  {m.label}
                </span>
                <div style={{ fontSize: 22, fontWeight: 700 }} className="tabular-nums">
                  {m.value ?? '—'} {typeof m.value === 'number' ? m.unit : ''}
                </div>
                <ValidityBadge validity={m.validity} />
                <span style={{ fontSize: 11.5, color: 'var(--color-text-secondary)' }}>{m.timestamp}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Scoped Device Status Table */}
      {devices.length > 0 && (
        <div className="sc-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <h3>Authorized Device Status</h3>
          <div className="sc-table-wrap">
            <table className="sc-table">
              <thead>
                <tr>
                  <th>Device</th>
                  <th>Location</th>
                  <th>Connectivity</th>
                  <th>Operating Mode (Read-Only)</th>
                  <th>Battery</th>
                </tr>
              </thead>
              <tbody>
                {devices.map((d) => (
                  <tr key={d.id}>
                    <td><strong>{d.id}</strong> · {d.name}</td>
                    <td>{d.location}</td>
                    <td><ConnectivityBadge status={d.connectivity} /></td>
                    <td>{d.operatingMode} ({d.positionLabel})</td>
                    <td className="tabular-nums">{d.batteryPercent}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
