import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  Bell,
  CheckCircle2,
  HeartPulse,
  MonitorSmartphone,
  ShieldAlert,
  Thermometer,
  UserCheck,
  WifiOff,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { RECENT_ACTIVITY, SERVICE_STATUS } from '../data/mockData';
import { ROLE_MATRIX } from '../data/rbac';
import {
  ConnectivityBadge,
  NonClinicalDisclaimer,
  ReadOnlyControlNotice,
  SeverityBadge,
  ValidityBadge,
} from '../components/StatusBadges';
import { EmptyStateCard, LoadingSkeletonView, SystemStateScreen } from '../components/SystemStates';

type DashTab = 'overview' | 'devices' | 'health' | 'alerts' | 'activity' | 'system';

export const DashboardPage: React.FC = () => {
  const { user, authorizedDevices, authorizedAlerts, simState, lastSyncTime } = useApp();
  const [tab, setTab] = useState<DashTab>('overview');

  if (!user) return null;
  if (simState === 'loading') return <LoadingSkeletonView />;
  if (simState === 'backend-unavailable') {
    return <SystemStateScreen kind="backend-unavailable" />;
  }
  if (simState === 'maintenance') {
    return <SystemStateScreen kind="maintenance" />;
  }

  const perms = ROLE_MATRIX[user.role].permissions;
  const connectedCount = authorizedDevices.filter((d) => d.connectivity === 'Connected').length;
  const disconnectedCount = authorizedDevices.filter((d) => d.connectivity === 'Disconnected').length;
  const activeAlerts = authorizedAlerts.filter((a) => a.lifecycleState !== 'Resolved');

  const primaryDevice = authorizedDevices[0];

  const tabs: { id: DashTab; label: string; code: string; visible: boolean }[] = [
    { id: 'overview', label: 'Main Dashboard', code: 'DASH-01', visible: true },
    { id: 'devices', label: 'Device Overview', code: 'DASH-02', visible: true },
    { id: 'health', label: 'Health Overview', code: 'DASH-03', visible: perms.healthMonitoring },
    { id: 'alerts', label: 'Active Alert Overview', code: 'DASH-04', visible: true },
    { id: 'activity', label: 'Recent Activity', code: 'DASH-05', visible: true },
    { id: 'system', label: 'System Status Overview', code: 'DASH-06', visible: true },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <ReadOnlyControlNotice compact />

      {/* Sub-screen Tabs */}
      <div className="sc-tabs" role="tablist" aria-label="Dashboard sections">
        {tabs
          .filter((t) => t.visible)
          .map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              className="sc-tab"
              onClick={() => setTab(t.id)}
            >
              <span>{t.label}</span>
              <span style={{ fontSize: 10.5, opacity: 0.7 }}>{t.code}</span>
            </button>
          ))}
      </div>

      {authorizedDevices.length === 0 ? (
        <EmptyStateCard
          title="No Assigned Devices (STATE-02)"
          description="There are currently no SustainaCare devices assigned to your account. Contact a Hospital Administrator to verify your device assignments."
        />
      ) : (
        <>
          {/* DASH-01: Main Dashboard */}
          {tab === 'overview' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              {/* KPI Summary Cards */}
              <div className="sc-grid-4">
                <div className="sc-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--color-text-secondary)', fontSize: 12.5, fontWeight: 600 }}>
                    <span>Total Assigned Devices</span>
                    <MonitorSmartphone size={18} />
                  </div>
                  <div style={{ fontSize: 28, fontWeight: 700, marginTop: 8 }} className="tabular-nums">
                    {authorizedDevices.length}
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--color-text-secondary)', marginTop: 4 }}>
                    Role-authorized scope
                  </div>
                </div>

                <div className="sc-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--color-success-fg)', fontSize: 12.5, fontWeight: 600 }}>
                    <span>Connected Devices</span>
                    <CheckCircle2 size={18} />
                  </div>
                  <div style={{ fontSize: 28, fontWeight: 700, marginTop: 8 }} className="tabular-nums">
                    {connectedCount}
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--color-text-secondary)', marginTop: 4 }}>
                    Live telemetry streaming
                  </div>
                </div>

                <div className="sc-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--color-error-fg)', fontSize: 12.5, fontWeight: 600 }}>
                    <span>Disconnected Devices</span>
                    <WifiOff size={18} />
                  </div>
                  <div style={{ fontSize: 28, fontWeight: 700, marginTop: 8 }} className="tabular-nums">
                    {disconnectedCount}
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--color-text-secondary)', marginTop: 4 }}>
                    Telemetry marked stale
                  </div>
                </div>

                <div className="sc-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--color-critical-fg)', fontSize: 12.5, fontWeight: 600 }}>
                    <span>Active Alerts</span>
                    <Bell size={18} />
                  </div>
                  <div style={{ fontSize: 28, fontWeight: 700, marginTop: 8 }} className="tabular-nums">
                    {activeAlerts.length}
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--color-text-secondary)', marginTop: 4 }}>
                    {activeAlerts.filter((a) => a.severity === 'Emergency').length} Emergency ·{' '}
                    {activeAlerts.filter((a) => a.severity === 'Critical').length} Critical
                  </div>
                </div>
              </div>

              {/* Health Summary Cards (Authorized roles only) */}
              {perms.healthMonitoring && primaryDevice && (
                <section aria-label="Latest Health Summary">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, flexWrap: 'wrap', gap: 8 }}>
                    <div>
                      <h2>Health Summary — {primaryDevice.name}</h2>
                      <div style={{ fontSize: 12.5, color: 'var(--color-text-secondary)' }}>
                        Patient: {primaryDevice.assignedPatientName} · Non-clinical monitoring telemetry
                      </div>
                    </div>
                    <Link to="/health" className="btn btn-ghost btn-sm">
                      Open Health Monitoring <ArrowRight size={15} />
                    </Link>
                  </div>

                  <div className="sc-grid-4">
                    <div className="sc-card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--color-text-secondary)' }}>
                          Heart Rate
                        </span>
                        <HeartPulse size={18} style={{ color: 'var(--color-rose)' }} />
                      </div>
                      <div style={{ fontSize: 26, fontWeight: 700 }} className="tabular-nums">
                        {primaryDevice.sensors.heartRate.value ?? '—'}{' '}
                        <span style={{ fontSize: 14, fontWeight: 500 }}>
                          {primaryDevice.sensors.heartRate.unit}
                        </span>
                      </div>
                      <ValidityBadge validity={primaryDevice.sensors.heartRate.validity} />
                      <div style={{ fontSize: 11.5, color: 'var(--color-text-secondary)' }}>
                        Updated: {primaryDevice.sensors.heartRate.timestamp}
                      </div>
                    </div>

                    <div className="sc-card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--color-text-secondary)' }}>
                          SpO₂
                        </span>
                        <Activity size={18} style={{ color: 'var(--color-info)' }} />
                      </div>
                      <div style={{ fontSize: 26, fontWeight: 700 }} className="tabular-nums">
                        {primaryDevice.sensors.spo2.value ?? '—'}
                        <span style={{ fontSize: 14, fontWeight: 500 }}>
                          {primaryDevice.sensors.spo2.unit}
                        </span>
                      </div>
                      <ValidityBadge validity={primaryDevice.sensors.spo2.validity} />
                      <div style={{ fontSize: 11.5, color: 'var(--color-text-secondary)' }}>
                        Updated: {primaryDevice.sensors.spo2.timestamp}
                      </div>
                    </div>

                    <div className="sc-card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--color-text-secondary)' }}>
                          Temperature
                        </span>
                        <Thermometer size={18} style={{ color: 'var(--color-warm-accent)' }} />
                      </div>
                      <div style={{ fontSize: 26, fontWeight: 700 }} className="tabular-nums">
                        {primaryDevice.sensors.temperature.value ?? '—'}{' '}
                        <span style={{ fontSize: 14, fontWeight: 500 }}>
                          {primaryDevice.sensors.temperature.unit}
                        </span>
                      </div>
                      <ValidityBadge validity={primaryDevice.sensors.temperature.validity} />
                      <div style={{ fontSize: 11.5, color: 'var(--color-text-secondary)' }}>
                        Updated: {primaryDevice.sensors.temperature.timestamp}
                      </div>
                    </div>

                    <div className="sc-card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--color-text-secondary)' }}>
                          Patient Presence / Load
                        </span>
                        <UserCheck size={18} style={{ color: 'var(--color-success)' }} />
                      </div>
                      <div style={{ fontSize: 18, fontWeight: 700 }} className="tabular-nums">
                        {primaryDevice.sensors.presenceLoad.value}
                      </div>
                      <ValidityBadge validity={primaryDevice.sensors.presenceLoad.validity} />
                      <div style={{ fontSize: 11.5, color: 'var(--color-text-secondary)' }}>
                        Updated: {primaryDevice.sensors.presenceLoad.timestamp}
                      </div>
                    </div>
                  </div>
                </section>
              )}

              {/* Device Table + Active Alerts Panel */}
              <div className="sc-grid-2" style={{ alignItems: 'start' }}>
                <div className="sc-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h3>Assigned Devices</h3>
                    <Link to="/devices" className="btn btn-ghost btn-sm">
                      View all <ArrowRight size={14} />
                    </Link>
                  </div>
                  <div className="sc-table-wrap">
                    <table className="sc-table">
                      <thead>
                        <tr>
                          <th>Device</th>
                          <th>Connectivity</th>
                          <th>Operating State</th>
                          <th>Battery</th>
                        </tr>
                      </thead>
                      <tbody>
                        {authorizedDevices.map((d) => (
                          <tr key={d.id}>
                            <td>
                              <Link to={`/devices/${d.id}`} style={{ fontWeight: 600 }}>
                                {d.id}
                              </Link>
                              <div style={{ fontSize: 11.5, color: 'var(--color-text-secondary)' }}>
                                {perms.viewPatientNames ? d.assignedPatientName : d.wardOrLocation}
                              </div>
                            </td>
                            <td>
                              <ConnectivityBadge status={d.connectivity} />
                            </td>
                            <td>{d.operatingState}</td>
                            <td className="tabular-nums">{d.batteryPercent}%</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="sc-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h3>Active Alerts</h3>
                    <Link to="/alerts" className="btn btn-ghost btn-sm">
                      View all alerts <ArrowRight size={14} />
                    </Link>
                  </div>
                  {activeAlerts.length === 0 ? (
                    <div style={{ padding: 16, color: 'var(--color-text-secondary)', fontSize: 13 }}>
                      No active alerts in your authorized scope (STATE-04).
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                      {activeAlerts.slice(0, 4).map((a) => (
                        <div
                          key={a.id}
                          className="sc-card-alt"
                          style={{ display: 'flex', flexDirection: 'column', gap: 6 }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                            <SeverityBadge severity={a.severity} />
                            <span style={{ fontSize: 11.5, color: 'var(--color-text-secondary)' }}>
                              {a.deviceId} · {a.timestamp}
                            </span>
                          </div>
                          <div style={{ fontSize: 13, fontWeight: 600 }}>{a.category}</div>
                          <div style={{ fontSize: 12.5, color: 'var(--color-text-secondary)' }}>
                            {a.description}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Recent Activity Timeline */}
              <div className="sc-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h3>Recent Activity Timeline</h3>
                  <span style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>
                    Last sync: {lastSyncTime}
                  </span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {RECENT_ACTIVITY.slice(0, 4).map((ev) => (
                    <div
                      key={ev.id}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        gap: 12,
                        padding: '8px 0',
                        borderBottom: '1px solid var(--color-divider)',
                        flexWrap: 'wrap',
                      }}
                    >
                      <div>
                        <span className="sc-badge sc-badge-neutral" style={{ marginRight: 8 }}>
                          {ev.type}
                        </span>
                        <strong>{ev.deviceId}</strong> — {ev.summary}
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--color-text-secondary)' }} className="tabular-nums">
                        {ev.timestamp}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* DASH-02: Device Overview */}
          {tab === 'devices' && (
            <div className="sc-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <h2>Authorized Devices Overview (DASH-02)</h2>
              <div className="sc-grid-3">
                {authorizedDevices.map((d) => (
                  <div key={d.id} className="sc-card-alt" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <strong>{d.name}</strong>
                      <ConnectivityBadge status={d.connectivity} />
                    </div>
                    <div style={{ fontSize: 12.5, color: 'var(--color-text-secondary)' }}>
                      {d.id} · {d.wardOrLocation}
                    </div>
                    <div style={{ fontSize: 13 }}>
                      Mode: <strong>{d.operatingState}</strong> · Position: {d.conversionState}
                    </div>
                    {d.activeFault && (
                      <div className="sc-badge sc-badge-error" style={{ whiteSpace: 'normal' }}>
                        <ShieldAlert size={13} /> {d.activeFault}
                      </div>
                    )}
                    <Link to={`/devices/${d.id}`} className="btn btn-secondary btn-sm" style={{ marginTop: 4 }}>
                      View Device Details
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* DASH-03: Health Overview */}
          {tab === 'health' && perms.healthMonitoring && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <NonClinicalDisclaimer />
              <div className="sc-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <h2>Latest Health Telemetry Across Assigned Devices (DASH-03)</h2>
                <div className="sc-table-wrap">
                  <table className="sc-table">
                    <thead>
                      <tr>
                        <th>Device / Patient</th>
                        <th>Heart Rate</th>
                        <th>SpO₂</th>
                        <th>Temperature</th>
                        <th>Presence / Load</th>
                        <th>Last Updated</th>
                      </tr>
                    </thead>
                    <tbody>
                      {authorizedDevices.map((d) => (
                        <tr key={d.id}>
                          <td>
                            <strong>{d.id}</strong>
                            <div style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>
                              {d.assignedPatientName}
                            </div>
                          </td>
                          <td>
                            <div className="tabular-nums">
                              {d.sensors.heartRate.value ?? '—'} {d.sensors.heartRate.unit}
                            </div>
                            <ValidityBadge validity={d.sensors.heartRate.validity} />
                          </td>
                          <td>
                            <div className="tabular-nums">
                              {d.sensors.spo2.value ?? '—'} {d.sensors.spo2.unit}
                            </div>
                            <ValidityBadge validity={d.sensors.spo2.validity} />
                          </td>
                          <td>
                            <div className="tabular-nums">
                              {d.sensors.temperature.value ?? '—'} {d.sensors.temperature.unit}
                            </div>
                            <ValidityBadge validity={d.sensors.temperature.validity} />
                          </td>
                          <td>{d.sensors.presenceLoad.value}</td>
                          <td className="tabular-nums">{d.lastUpdated}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* DASH-04: Active Alert Overview */}
          {tab === 'alerts' && (
            <div className="sc-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h2>Active Alert Summary (DASH-04)</h2>
                <Link to="/alerts" className="btn btn-primary btn-sm">
                  Manage &amp; Acknowledge Alerts
                </Link>
              </div>
              <div className="sc-grid-3">
                {(['Emergency', 'Critical', 'Warning'] as const).map((sev) => {
                  const count = activeAlerts.filter((a) => a.severity === sev).length;
                  return (
                    <div key={sev} className="sc-card-alt">
                      <SeverityBadge severity={sev} />
                      <div style={{ fontSize: 28, fontWeight: 700, marginTop: 8 }} className="tabular-nums">
                        {count}
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>
                        Active {sev.toLowerCase()} alerts
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* DASH-05: Recent Activity */}
          {tab === 'activity' && (
            <div className="sc-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <h2>Recent Events, Faults &amp; Status Changes (DASH-05)</h2>
              {RECENT_ACTIVITY.map((ev) => (
                <div
                  key={ev.id}
                  className="sc-card-alt"
                  style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}
                >
                  <div>
                    <span className="sc-badge sc-badge-neutral" style={{ marginRight: 8 }}>
                      {ev.type}
                    </span>
                    <strong>{ev.deviceName}</strong> — {ev.summary}
                    <div style={{ fontSize: 12, color: 'var(--color-text-secondary)', marginTop: 4 }}>
                      Actor: {ev.actor}
                    </div>
                  </div>
                  <div className="tabular-nums" style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>
                    {ev.timestamp}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* DASH-06: System Status Overview */}
          {tab === 'system' && (
            <div className="sc-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <h2>System Connectivity &amp; Data Freshness (DASH-06)</h2>
              <div className="sc-table-wrap">
                <table className="sc-table">
                  <thead>
                    <tr>
                      <th>Service</th>
                      <th>Status</th>
                      <th>Latency</th>
                      <th>Uptime</th>
                      <th>Last Checked</th>
                    </tr>
                  </thead>
                  <tbody>
                    {SERVICE_STATUS.map((s) => (
                      <tr key={s.id}>
                        <td><strong>{s.name}</strong></td>
                        <td>
                          <span className={`sc-badge ${s.status === 'Operational' ? 'sc-badge-success' : 'sc-badge-warning'}`}>
                            {s.status}
                          </span>
                        </td>
                        <td className="tabular-nums">{s.latencyMs} ms</td>
                        <td className="tabular-nums">{s.uptimePercent}%</td>
                        <td className="tabular-nums">{s.lastChecked}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};
