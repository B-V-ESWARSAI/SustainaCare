import React, { useState } from 'react';
import { Download, Search } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  CONVERSION_HISTORY,
  FAULT_HISTORY,
  HEALTH_HISTORY,
  RECENT_ACTIVITY,
} from '../data/mockData';
import { ROLE_MATRIX } from '../data/rbac';
import { LifecycleBadge, SeverityBadge, ValidityBadge } from '../components/StatusBadges';
import { EmptyStateCard, LoadingSkeletonView } from '../components/SystemStates';

type HistTab =
  | 'overview'
  | 'health'
  | 'device'
  | 'alerts'
  | 'faults'
  | 'events'
  | 'conversions';

export const HistoryPage: React.FC = () => {
  const { user, authorizedDevices, authorizedAlerts, addExportRecord, simState } = useApp();
  const [tab, setTab] = useState<HistTab>('overview');
  const [deviceFilter, setDeviceFilter] = useState<string>('ALL');
  const [search, setSearch] = useState('');
  const [dateRange, setDateRange] = useState('2026-12-15');

  if (!user) return null;
  if (simState === 'loading') return <LoadingSkeletonView />;

  const perms = ROLE_MATRIX[user.role].permissions;

  const tabs: { id: HistTab; label: string; code: string; visible: boolean }[] = [
    { id: 'overview', label: 'History Overview', code: 'HIST-01', visible: true },
    { id: 'health', label: 'Health History', code: 'HIST-02', visible: perms.healthMonitoring },
    { id: 'device', label: 'Device History', code: 'HIST-03', visible: true },
    { id: 'alerts', label: 'Alert History', code: 'HIST-04', visible: true },
    { id: 'faults', label: 'Fault History', code: 'HIST-05', visible: true },
    { id: 'events', label: 'Event History', code: 'HIST-06', visible: true },
    { id: 'conversions', label: 'Conversion History', code: 'HIST-07', visible: true },
  ];

  const authorizedIds = new Set(authorizedDevices.map((d) => d.id));
  const matchDev = (id: string) =>
    authorizedIds.has(id) && (deviceFilter === 'ALL' || id === deviceFilter);

  const healthRows = HEALTH_HISTORY.filter((h) => matchDev(h.deviceId));
  const alertRows = authorizedAlerts.filter((a) => matchDev(a.deviceId));
  const faultRows = FAULT_HISTORY.filter((f) => matchDev(f.deviceId));
  const convRows = CONVERSION_HISTORY.filter((c) => matchDev(c.deviceId));
  const eventRows = RECENT_ACTIVITY.filter(
    (e) =>
      matchDev(e.deviceId) &&
      (!search.trim() || e.summary.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* Common History Filter Bar */}
      <div className="sc-card" style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'flex-end' }}>
          <label className="sc-field" style={{ minWidth: 180 }}>
            <span className="sc-label">Device</span>
            <select
              className="sc-select"
              style={{ minHeight: 40 }}
              value={deviceFilter}
              onChange={(e) => setDeviceFilter(e.target.value)}
            >
              <option value="ALL">All Assigned Devices</option>
              {authorizedDevices.map((d) => (
                <option key={d.id} value={d.id}>{d.id} — {d.name}</option>
              ))}
            </select>
          </label>

          <label className="sc-field">
            <span className="sc-label">Date</span>
            <input
              type="date"
              className="sc-input"
              style={{ minHeight: 40 }}
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
            />
          </label>

          <label className="sc-field" style={{ minWidth: 200 }}>
            <span className="sc-label">Search Events</span>
            <div style={{ position: 'relative' }}>
              <Search size={15} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-secondary)' }} />
              <input
                type="search"
                className="sc-input"
                style={{ minHeight: 40, paddingLeft: 32 }}
                placeholder="Filter records..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </label>
        </div>

        {perms.reports && (
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              addExportRecord({
                reportType: 'Device Report',
                deviceId: deviceFilter,
                dateRange,
                format: 'CSV',
                requestedBy: user.name,
                privacyVerified: true,
                status: 'Completed',
              })
            }
          >
            <Download size={15} /> Export History CSV
          </button>
        )}
      </div>

      <div className="sc-tabs" role="tablist" aria-label="History categories">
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

      {tab === 'overview' && (
        <div className="sc-grid-3">
          <div className="sc-card">
            <div style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>Historical Events</div>
            <div style={{ fontSize: 26, fontWeight: 700, marginTop: 6 }} className="tabular-nums">{eventRows.length}</div>
          </div>
          <div className="sc-card">
            <div style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>Alert Records</div>
            <div style={{ fontSize: 26, fontWeight: 700, marginTop: 6 }} className="tabular-nums">{alertRows.length}</div>
          </div>
          <div className="sc-card">
            <div style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>Conversion Transitions</div>
            <div style={{ fontSize: 26, fontWeight: 700, marginTop: 6 }} className="tabular-nums">{convRows.length}</div>
          </div>
        </div>
      )}

      {tab === 'health' && perms.healthMonitoring && (
        <div className="sc-card">
          <h3 style={{ marginBottom: 12 }}>Health Telemetry History (HIST-02)</h3>
          {healthRows.length === 0 ? (
            <EmptyStateCard title="No Health Records (STATE-03)" description="No telemetry records found for the selected device/date." />
          ) : (
            <div className="sc-table-wrap">
              <table className="sc-table">
                <thead>
                  <tr>
                    <th>Timestamp</th>
                    <th>Device</th>
                    <th>Heart Rate</th>
                    <th>SpO₂</th>
                    <th>Temperature</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {healthRows.map((r, i) => (
                    <tr key={`${r.deviceId}-${i}`}>
                      <td className="tabular-nums">{r.timestamp}</td>
                      <td><strong>{r.deviceId}</strong></td>
                      <td className="tabular-nums">{r.heartRate ?? '—'} BPM</td>
                      <td className="tabular-nums">{r.spo2 ?? '—'}%</td>
                      <td className="tabular-nums">{r.temperature ?? '—'} °C</td>
                      <td><ValidityBadge validity={r.spo2Status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {(tab === 'device' || tab === 'events') && (
        <div className="sc-card">
          <h3 style={{ marginBottom: 12 }}>
            {tab === 'device' ? 'Device Status & Connectivity History (HIST-03)' : 'System & Device Events (HIST-06)'}
          </h3>
          {eventRows.length === 0 ? (
            <EmptyStateCard
              title="No Matching Events (STATE-03 / STATE-05)"
              description="Clear your search filter or choose another device."
              actionLabel="Clear Search"
              onAction={() => setSearch('')}
            />
          ) : (
            <div className="sc-table-wrap">
              <table className="sc-table">
                <thead>
                  <tr>
                    <th>Timestamp</th>
                    <th>Type</th>
                    <th>Device</th>
                    <th>Summary</th>
                    <th>Source / Actor</th>
                  </tr>
                </thead>
                <tbody>
                  {eventRows.map((e) => (
                    <tr key={e.id}>
                      <td className="tabular-nums">{e.timestamp}</td>
                      <td><span className="sc-badge sc-badge-neutral">{e.type}</span></td>
                      <td><strong>{e.deviceId}</strong></td>
                      <td>{e.summary}</td>
                      <td>{e.actor}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {tab === 'alerts' && (
        <div className="sc-card">
          <h3 style={{ marginBottom: 12 }}>Alert History (HIST-04)</h3>
          <div className="sc-table-wrap">
            <table className="sc-table">
              <thead>
                <tr>
                  <th>Alert ID</th>
                  <th>Severity</th>
                  <th>Device</th>
                  <th>Lifecycle</th>
                  <th>Timestamp</th>
                  <th>Description</th>
                </tr>
              </thead>
              <tbody>
                {alertRows.map((a) => (
                  <tr key={a.id}>
                    <td><strong>{a.id}</strong></td>
                    <td><SeverityBadge severity={a.severity} /></td>
                    <td>{a.deviceId}</td>
                    <td><LifecycleBadge state={a.lifecycleState} /></td>
                    <td className="tabular-nums">{a.timestamp}</td>
                    <td>{a.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'faults' && (
        <div className="sc-card">
          <h3 style={{ marginBottom: 12 }}>Fault &amp; Recovery History (HIST-05)</h3>
          <div className="sc-table-wrap">
            <table className="sc-table">
              <thead>
                <tr>
                  <th>Fault Code</th>
                  <th>Device</th>
                  <th>Subsystem</th>
                  <th>Status</th>
                  <th>Detected</th>
                  <th>Recovered</th>
                </tr>
              </thead>
              <tbody>
                {faultRows.map((f) => (
                  <tr key={f.id}>
                    <td><strong>{f.code}</strong></td>
                    <td>{f.deviceId}</td>
                    <td>{f.subsystem}</td>
                    <td><span className={`sc-badge ${f.status === 'Active' ? 'sc-badge-error' : 'sc-badge-success'}`}>{f.status}</span></td>
                    <td className="tabular-nums">{f.detectedAt}</td>
                    <td className="tabular-nums">{f.recoveredAt ?? 'Active'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'conversions' && (
        <div className="sc-card">
          <h3 style={{ marginBottom: 12 }}>Conversion Transition History (HIST-07)</h3>
          <div className="sc-table-wrap">
            <table className="sc-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Device</th>
                  <th>Transition</th>
                  <th>Outcome</th>
                  <th>Initiated By</th>
                  <th>Timestamp</th>
                </tr>
              </thead>
              <tbody>
                {convRows.map((c) => (
                  <tr key={c.id}>
                    <td><strong>{c.id}</strong></td>
                    <td>{c.deviceId}</td>
                    <td>{c.fromState} → {c.toState}</td>
                    <td><span className={`sc-badge ${c.outcome === 'Completed' ? 'sc-badge-success' : 'sc-badge-error'}`}>{c.outcome}</span></td>
                    <td>{c.initiatedBy}</td>
                    <td className="tabular-nums">{c.timestamp}</td>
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
