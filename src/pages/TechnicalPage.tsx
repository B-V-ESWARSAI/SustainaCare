import React, { useState } from 'react';
import { Server, ShieldAlert, Terminal } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { FAULT_HISTORY, SERVICE_STATUS, SYSTEM_LOGS } from '../data/mockData';
import { ROLE_MATRIX } from '../data/rbac';
import { ConnectivityBadge } from '../components/StatusBadges';
import { SystemStateScreen } from '../components/SystemStates';

type TechTab = 'overview' | 'services' | 'connectivity' | 'firmware' | 'faults' | 'logs';

export const TechnicalPage: React.FC = () => {
  const { user, devices } = useApp();
  const [tab, setTab] = useState<TechTab>('overview');
  const [logLevel, setLogLevel] = useState<'ALL' | 'INFO' | 'WARN' | 'ERROR'>('ALL');

  if (!user) return null;
  if (!ROLE_MATRIX[user.role].permissions.diagnostics) {
    return (
      <SystemStateScreen
        kind="permission-denied"
        title="Technical Monitoring Restricted (RBAC)"
        message="Only Technical Support and authorized Administrators can inspect service connectivity, device diagnostics, and system logs."
      />
    );
  }

  const tabs: { id: TechTab; label: string; code: string }[] = [
    { id: 'overview', label: 'Technical Overview', code: 'TECH-01' },
    { id: 'services', label: 'Service Connectivity', code: 'TECH-02' },
    { id: 'connectivity', label: 'Device Diagnostics', code: 'TECH-03 / 05' },
    { id: 'firmware', label: 'Software & Firmware', code: 'TECH-04' },
    { id: 'faults', label: 'Fault & Error Details', code: 'TECH-06' },
    { id: 'logs', label: 'System & Event Logs', code: 'TECH-07 / 08' },
  ];

  const filteredLogs = SYSTEM_LOGS.filter(
    (l) => logLevel === 'ALL' || l.level === logLevel
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div className="sc-tabs" role="tablist" aria-label="Technical monitoring sections">
        {tabs.map((t) => (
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
            <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--color-text-secondary)', fontSize: 12.5 }}>
              <span>Backend Services</span>
              <Server size={18} />
            </div>
            <div style={{ fontSize: 24, fontWeight: 700, marginTop: 8 }}>
              {SERVICE_STATUS.filter((s) => s.status === 'Operational').length} / {SERVICE_STATUS.length} Operational
            </div>
          </div>
          <div className="sc-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--color-text-secondary)', fontSize: 12.5 }}>
              <span>Active Hardware Faults</span>
              <ShieldAlert size={18} />
            </div>
            <div style={{ fontSize: 24, fontWeight: 700, marginTop: 8 }} className="tabular-nums">
              {FAULT_HISTORY.filter((f) => f.status === 'Active').length}
            </div>
          </div>
          <div className="sc-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--color-text-secondary)', fontSize: 12.5 }}>
              <span>Recent Error Logs</span>
              <Terminal size={18} />
            </div>
            <div style={{ fontSize: 24, fontWeight: 700, marginTop: 8 }} className="tabular-nums">
              {SYSTEM_LOGS.filter((l) => l.level === 'ERROR').length}
            </div>
          </div>
        </div>
      )}

      {tab === 'services' && (
        <div className="sc-card">
          <h3 style={{ marginBottom: 12 }}>Backend &amp; IoT Service Connectivity (TECH-02)</h3>
          <div className="sc-table-wrap">
            <table className="sc-table">
              <thead>
                <tr>
                  <th>Service</th>
                  <th>Endpoint</th>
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
                    <td><code>{s.endpoint}</code></td>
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

      {tab === 'connectivity' && (
        <div className="sc-card">
          <h3 style={{ marginBottom: 12 }}>Device Connectivity &amp; Diagnostics (TECH-03 / TECH-05)</h3>
          <div className="sc-table-wrap">
            <table className="sc-table">
              <thead>
                <tr>
                  <th>Device ID</th>
                  <th>Connectivity</th>
                  <th>RSSI</th>
                  <th>Pack Voltage</th>
                  <th>Operating State</th>
                  <th>Last Communication</th>
                </tr>
              </thead>
              <tbody>
                {devices.map((d) => (
                  <tr key={d.id}>
                    <td><strong>{d.id}</strong></td>
                    <td><ConnectivityBadge status={d.connectivity} /></td>
                    <td className="tabular-nums">{d.signalStrengthDbm} dBm</td>
                    <td className="tabular-nums">{d.batteryVoltage} V</td>
                    <td>{d.operatingState}</td>
                    <td className="tabular-nums">{d.lastCommunication}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'firmware' && (
        <div className="sc-card">
          <h3 style={{ marginBottom: 12 }}>Application &amp; Firmware Versions (TECH-04)</h3>
          <div className="sc-table-wrap">
            <table className="sc-table">
              <thead>
                <tr>
                  <th>Device ID</th>
                  <th>Hardware Model</th>
                  <th>Firmware Version</th>
                  <th>Serial Number</th>
                </tr>
              </thead>
              <tbody>
                {devices.map((d) => (
                  <tr key={d.id}>
                    <td><strong>{d.id}</strong></td>
                    <td>{d.model}</td>
                    <td><code>{d.firmwareVersion}</code></td>
                    <td className="tabular-nums">{d.serialNumber}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'faults' && (
        <div className="sc-card">
          <h3 style={{ marginBottom: 12 }}>Fault &amp; Error Details (TECH-06)</h3>
          <div className="sc-table-wrap">
            <table className="sc-table">
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Device</th>
                  <th>Subsystem</th>
                  <th>Status</th>
                  <th>Summary</th>
                </tr>
              </thead>
              <tbody>
                {FAULT_HISTORY.map((f) => (
                  <tr key={f.id}>
                    <td><strong>{f.code}</strong></td>
                    <td>{f.deviceId}</td>
                    <td>{f.subsystem}</td>
                    <td><span className={`sc-badge ${f.status === 'Active' ? 'sc-badge-error' : 'sc-badge-success'}`}>{f.status}</span></td>
                    <td>{f.summary}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'logs' && (
        <div className="sc-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
            <h3>System &amp; Event Logs (TECH-07 / TECH-08)</h3>
            <select
              aria-label="Filter log level"
              className="sc-select"
              style={{ width: 'auto', minHeight: 38 }}
              value={logLevel}
              onChange={(e) => setLogLevel(e.target.value as typeof logLevel)}
            >
              <option value="ALL">All Levels</option>
              <option value="INFO">INFO</option>
              <option value="WARN">WARN</option>
              <option value="ERROR">ERROR</option>
            </select>
          </div>
          <div className="sc-table-wrap">
            <table className="sc-table">
              <thead>
                <tr>
                  <th>Timestamp</th>
                  <th>Level</th>
                  <th>Service</th>
                  <th>Device</th>
                  <th>Message</th>
                </tr>
              </thead>
              <tbody>
                {filteredLogs.map((l) => (
                  <tr key={l.id}>
                    <td className="tabular-nums">{l.timestamp}</td>
                    <td>
                      <span
                        className={`sc-badge ${
                          l.level === 'ERROR'
                            ? 'sc-badge-error'
                            : l.level === 'WARN'
                            ? 'sc-badge-warning'
                            : 'sc-badge-info'
                        }`}
                      >
                        {l.level}
                      </span>
                    </td>
                    <td>{l.service}</td>
                    <td>{l.deviceId ?? '—'}</td>
                    <td>{l.message}</td>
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
