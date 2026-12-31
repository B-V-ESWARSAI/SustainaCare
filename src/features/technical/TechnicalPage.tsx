import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Info } from 'lucide-react';
import { useAuth } from '../../app/providers/AuthProvider';
import { canAccessDevice } from '../../permissions/access-control';
import { ConnectivityBadge, ValidityBadge } from '../../components/ui/Primitives';

export const TechnicalPage: React.FC = () => {
  const { user, devices, familyLinks, alerts } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const tab =
    (searchParams.get('tab') as
      | 'connectivity'
      | 'sensors'
      | 'battery'
      | 'health'
      | 'logs'
      | 'firmware') || 'connectivity';
  const [logFilter, setLogFilter] = useState<'ALL' | 'Technical' | 'Connectivity'>('ALL');

  if (!user) return null;

  const scopedDevices = devices.filter((d) => canAccessDevice(user, d, familyLinks));
  const techLogs = alerts.filter(
    (a) =>
      (a.category === 'Technical' || a.category === 'Connectivity') &&
      (logFilter === 'ALL' || a.category === logFilter)
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div
        role="note"
        style={{
          display: 'flex',
          gap: 10,
          alignItems: 'flex-start',
          padding: '12px 16px',
          borderRadius: 'var(--radius-md)',
          backgroundColor: 'var(--color-info-bg)',
          color: 'var(--color-info-fg)',
          fontSize: 13,
        }}
      >
        <Info size={18} style={{ flexShrink: 0, marginTop: 1 }} />
        <div>
          <strong>Technical &amp; IoT Scope (WEB-SEC-005):</strong> Displays connectivity, sensor
          availability, battery, firmware, and fault logs without unrestricted clinical patient
          records.
        </div>
      </div>

      <div className="sc-tabs" role="tablist">
        <button type="button" role="tab" aria-selected={tab === 'connectivity'} className="sc-tab" onClick={() => setSearchParams({ tab: 'connectivity' })}>Connectivity</button>
        <button type="button" role="tab" aria-selected={tab === 'sensors'} className="sc-tab" onClick={() => setSearchParams({ tab: 'sensors' })}>Sensor Status</button>
        <button type="button" role="tab" aria-selected={tab === 'battery'} className="sc-tab" onClick={() => setSearchParams({ tab: 'battery' })}>Battery &amp; Charging</button>
        <button type="button" role="tab" aria-selected={tab === 'health'} className="sc-tab" onClick={() => setSearchParams({ tab: 'health' })}>Device Health</button>
        <button type="button" role="tab" aria-selected={tab === 'logs'} className="sc-tab" onClick={() => setSearchParams({ tab: 'logs' })}>Fault &amp; Error Logs</button>
        <button type="button" role="tab" aria-selected={tab === 'firmware'} className="sc-tab" onClick={() => setSearchParams({ tab: 'firmware' })}>Firmware</button>
      </div>

      {tab === 'connectivity' && (
        <div className="sc-card">
          <h3 style={{ marginBottom: 12 }}>Device Connectivity &amp; Last Seen</h3>
          <div className="sc-table-wrap">
            <table className="sc-table">
              <thead><tr><th>Device</th><th>Facility</th><th>Status</th><th>Last Communication</th><th>Freshness</th></tr></thead>
              <tbody>
                {scopedDevices.map((d) => (
                  <tr key={d.id}>
                    <td><strong>{d.id}</strong></td>
                    <td>{d.facilityId}</td>
                    <td><ConnectivityBadge status={d.connectivity} /></td>
                    <td className="tabular-nums">{d.lastCommunication}</td>
                    <td className="tabular-nums">{d.dataFreshnessMinutes}m</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'sensors' && (
        <div className="sc-card">
          <h3 style={{ marginBottom: 12 }}>Sensor Availability (Non-Clinical)</h3>
          <div className="sc-table-wrap">
            <table className="sc-table">
              <thead><tr><th>Device</th><th>HR Sensor</th><th>SpO₂ Sensor</th><th>Temp Sensor</th><th>Load Cell</th></tr></thead>
              <tbody>
                {scopedDevices.map((d) => (
                  <tr key={d.id}>
                    <td><strong>{d.id}</strong></td>
                    <td><ValidityBadge validity={d.measurements.heartRate.validity} /></td>
                    <td><ValidityBadge validity={d.measurements.spo2.validity} /></td>
                    <td><ValidityBadge validity={d.measurements.temperature.validity} /></td>
                    <td><ValidityBadge validity={d.measurements.presenceLoad.validity} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'battery' && (
        <div className="sc-card">
          <h3 style={{ marginBottom: 12 }}>Battery &amp; Power Telemetry</h3>
          <div className="sc-table-wrap">
            <table className="sc-table">
              <thead><tr><th>Device</th><th>Battery Level</th><th>Power Source</th><th>Last Updated</th></tr></thead>
              <tbody>
                {scopedDevices.map((d) => (
                  <tr key={d.id}>
                    <td><strong>{d.id}</strong></td>
                    <td className="tabular-nums">{d.batteryPercent}%</td>
                    <td>{d.powerSource}</td>
                    <td className="tabular-nums">{d.lastCommunication}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'health' && (
        <div className="sc-card">
          <h3 style={{ marginBottom: 12 }}>Overall Device Technical Health</h3>
          <div className="sc-table-wrap">
            <table className="sc-table">
              <thead><tr><th>Device</th><th>Operating Mode (Read-Only)</th><th>Active Fault</th></tr></thead>
              <tbody>
                {scopedDevices.map((d) => (
                  <tr key={d.id}>
                    <td><strong>{d.id}</strong></td>
                    <td>{d.operatingMode}</td>
                    <td>{d.activeFault ?? 'Healthy'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'logs' && (
        <div className="sc-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3>Fault &amp; Error Logs</h3>
            <select className="sc-select" style={{ width: 'auto', minHeight: 38 }} value={logFilter} onChange={(e) => setLogFilter(e.target.value as typeof logFilter)}>
              <option value="ALL">All Technical Logs</option>
              <option value="Technical">Technical</option>
              <option value="Connectivity">Connectivity</option>
            </select>
          </div>
          <div className="sc-table-wrap">
            <table className="sc-table">
              <thead><tr><th>ID</th><th>Device</th><th>Severity</th><th>Timestamp</th><th>Description</th></tr></thead>
              <tbody>
                {techLogs.map((l) => (
                  <tr key={l.id}>
                    <td><strong>{l.id}</strong></td>
                    <td>{l.deviceId}</td>
                    <td>{l.severity}</td>
                    <td className="tabular-nums">{l.timestamp}</td>
                    <td>{l.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'firmware' && (
        <div className="sc-card">
          <h3 style={{ marginBottom: 12 }}>Firmware Information (Read-Only)</h3>
          <div className="sc-table-wrap">
            <table className="sc-table">
              <thead><tr><th>Device</th><th>Model</th><th>Serial Number</th><th>Firmware Version</th></tr></thead>
              <tbody>
                {scopedDevices.map((d) => (
                  <tr key={d.id}>
                    <td><strong>{d.id}</strong></td>
                    <td>{d.model}</td>
                    <td className="tabular-nums">{d.serialNumber}</td>
                    <td><code>{d.firmwareVersion}</code></td>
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
