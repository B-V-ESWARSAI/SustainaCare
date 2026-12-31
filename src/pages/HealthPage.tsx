import React, { useState } from 'react';
import {
  Activity,
  Download,
  HeartPulse,
  Move,
  ShieldAlert,
  Thermometer,
  UserCheck,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useApp } from '../context/AppContext';
import { HEALTH_HISTORY } from '../data/mockData';
import { ROLE_MATRIX } from '../data/rbac';
import { NonClinicalDisclaimer, ValidityBadge } from '../components/StatusBadges';
import { EmptyStateCard, LoadingSkeletonView, SystemStateScreen } from '../components/SystemStates';

type HealthTab =
  | 'overview'
  | 'hr'
  | 'spo2'
  | 'temp'
  | 'presence'
  | 'motion'
  | 'falls';

export const HealthPage: React.FC = () => {
  const { user, authorizedDevices, authorizedAlerts, addExportRecord, simState } = useApp();
  const [selectedDeviceId, setSelectedDeviceId] = useState<string>(
    authorizedDevices[0]?.id ?? ''
  );
  const [tab, setTab] = useState<HealthTab>('overview');
  const [timeWindow, setTimeWindow] = useState<'6h' | '24h' | '7d'>('6h');

  if (!user) return null;
  if (!ROLE_MATRIX[user.role].permissions.healthMonitoring) {
    return (
      <SystemStateScreen
        kind="permission-denied"
        title="Health Monitoring Restricted (RBAC)"
        message="Technical Support roles do not have automatic access to patient health telemetry. Switch to Clinical Staff, Caregiver, or Admin to view authorized health monitoring."
      />
    );
  }

  if (simState === 'loading') return <LoadingSkeletonView />;
  if (simState === 'backend-unavailable') return <SystemStateScreen kind="backend-unavailable" />;
  if (authorizedDevices.length === 0) {
    return (
      <EmptyStateCard
        title="No Assigned Devices (STATE-02)"
        description="Assign a SustainaCare device to view health monitoring telemetry."
      />
    );
  }

  const device =
    authorizedDevices.find((d) => d.id === selectedDeviceId) ?? authorizedDevices[0];
  const history = HEALTH_HISTORY.filter((h) => h.deviceId === device.id);
  const fallAlerts = authorizedAlerts.filter(
    (a) => a.deviceId === device.id && a.category === 'Fall / Movement'
  );
  const canExport = ROLE_MATRIX[user.role].permissions.exportHealth;

  const tabs: { id: HealthTab; label: string; code: string }[] = [
    { id: 'overview', label: 'Overview', code: 'HEALTH-01' },
    { id: 'hr', label: 'Heart Rate', code: 'HEALTH-02' },
    { id: 'spo2', label: 'SpO₂', code: 'HEALTH-03' },
    { id: 'temp', label: 'Temperature', code: 'HEALTH-04' },
    { id: 'presence', label: 'Presence / Load', code: 'HEALTH-05' },
    { id: 'motion', label: 'Motion & Orientation', code: 'HEALTH-06' },
    { id: 'falls', label: 'Fall / Abnormal Events', code: 'HEALTH-07' },
  ];

  const handleExport = () => {
    addExportRecord({
      reportType: 'Health Report',
      deviceId: device.id,
      dateRange: `Last ${timeWindow}`,
      format: 'CSV',
      requestedBy: user.name,
      privacyVerified: true,
      status: 'Completed',
    });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <NonClinicalDisclaimer />

      {/* Context & Filter Bar */}
      <div
        className="sc-card"
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 12,
        }}
      >
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
          <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 12 }}>
            <span style={{ fontWeight: 600, color: 'var(--color-text-secondary)' }}>
              Device / Patient Context
            </span>
            <select
              className="sc-select"
              style={{ minHeight: 40, width: 'auto' }}
              value={device.id}
              onChange={(e) => setSelectedDeviceId(e.target.value)}
            >
              {authorizedDevices.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.id} — {d.assignedPatientName ?? 'Unassigned'}
                </option>
              ))}
            </select>
          </label>

          <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 12 }}>
            <span style={{ fontWeight: 600, color: 'var(--color-text-secondary)' }}>
              Date / Time Window
            </span>
            <select
              className="sc-select"
              style={{ minHeight: 40, width: 'auto' }}
              value={timeWindow}
              onChange={(e) => setTimeWindow(e.target.value as '6h' | '24h' | '7d')}
            >
              <option value="6h">Last 6 Hours</option>
              <option value="24h">Last 24 Hours</option>
              <option value="7d">Last 7 Days</option>
            </select>
          </label>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>
            Last updated: <strong className="tabular-nums">{device.lastUpdated}</strong>
          </span>
          {canExport && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={handleExport}>
              <Download size={15} /> Export History
            </button>
          )}
        </div>
      </div>

      {/* Sub-tabs */}
      <div className="sc-tabs" role="tablist" aria-label="Health monitoring parameters">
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
          <div className="sc-card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ fontWeight: 600 }}>Heart Rate</span>
              <HeartPulse size={18} style={{ color: 'var(--color-rose)' }} />
            </div>
            <div style={{ fontSize: 28, fontWeight: 700 }} className="tabular-nums">
              {device.sensors.heartRate.value ?? '—'} {device.sensors.heartRate.unit}
            </div>
            <ValidityBadge validity={device.sensors.heartRate.validity} />
            <div style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>
              {device.sensors.heartRate.timestamp}
            </div>
          </div>

          <div className="sc-card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ fontWeight: 600 }}>SpO₂</span>
              <Activity size={18} style={{ color: 'var(--color-info)' }} />
            </div>
            <div style={{ fontSize: 28, fontWeight: 700 }} className="tabular-nums">
              {device.sensors.spo2.value ?? '—'} {device.sensors.spo2.unit}
            </div>
            <ValidityBadge validity={device.sensors.spo2.validity} />
            <div style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>
              {device.sensors.spo2.note ?? device.sensors.spo2.timestamp}
            </div>
          </div>

          <div className="sc-card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ fontWeight: 600 }}>Temperature</span>
              <Thermometer size={18} style={{ color: 'var(--color-warm-accent)' }} />
            </div>
            <div style={{ fontSize: 28, fontWeight: 700 }} className="tabular-nums">
              {device.sensors.temperature.value ?? '—'} {device.sensors.temperature.unit}
            </div>
            <ValidityBadge validity={device.sensors.temperature.validity} />
            <div style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>
              {device.sensors.temperature.note ?? device.sensors.temperature.timestamp}
            </div>
          </div>

          <div className="sc-card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ fontWeight: 600 }}>Patient Presence / Load</span>
              <UserCheck size={18} style={{ color: 'var(--color-success)' }} />
            </div>
            <div style={{ fontSize: 20, fontWeight: 700 }}>
              {device.sensors.presenceLoad.value}
            </div>
            <ValidityBadge validity={device.sensors.presenceLoad.validity} />
          </div>

          <div className="sc-card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ fontWeight: 600 }}>Motion &amp; Orientation</span>
              <Move size={18} style={{ color: 'var(--color-secondary)' }} />
            </div>
            <div style={{ fontSize: 20, fontWeight: 700 }}>
              {device.sensors.motionOrientation.value}
            </div>
            <ValidityBadge validity={device.sensors.motionOrientation.validity} />
          </div>

          <div className="sc-card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ fontWeight: 600 }}>Fall / Abnormal Movement</span>
              <ShieldAlert size={18} style={{ color: 'var(--color-warning)' }} />
            </div>
            <div style={{ fontSize: 16, fontWeight: 700 }}>
              {device.sensors.fallIndication.value}
            </div>
            <ValidityBadge validity={device.sensors.fallIndication.validity} />
          </div>
        </div>
      )}

      {(tab === 'hr' || tab === 'spo2' || tab === 'temp' || tab === 'presence') && (
        <div className="sc-card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            <h3>
              {tab === 'hr' && 'Heart Rate Trend (HEALTH-02 · BPM)'}
              {tab === 'spo2' && 'SpO₂ Trend (HEALTH-03 · %)'}
              {tab === 'temp' && 'Temperature Trend (HEALTH-04 · °C)'}
              {tab === 'presence' && 'Patient Load Trend (HEALTH-05 · kg)'}
            </h3>
            <ValidityBadge
              validity={
                tab === 'hr'
                  ? device.sensors.heartRate.validity
                  : tab === 'spo2'
                  ? device.sensors.spo2.validity
                  : tab === 'temp'
                  ? device.sensors.temperature.validity
                  : device.sensors.presenceLoad.validity
              }
            />
          </div>

          {history.length === 0 ? (
            <EmptyStateCard
              title="No Historical Readings (STATE-03)"
              description="No telemetry points recorded for this device in the selected window."
            />
          ) : (
            <div style={{ width: '100%', height: 280 }}>
              <ResponsiveContainer>
                {tab === 'presence' ? (
                  <AreaChart data={history}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--color-divider)" />
                    <XAxis dataKey="time" stroke="var(--color-text-secondary)" fontSize={12} />
                    <YAxis stroke="var(--color-text-secondary)" fontSize={12} />
                    <Tooltip />
                    <Area
                      type="monotone"
                      dataKey="loadKg"
                      name="Load (kg)"
                      stroke="var(--color-primary)"
                      fill="var(--color-accent)"
                      strokeWidth={2}
                    />
                  </AreaChart>
                ) : (
                  <LineChart data={history}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--color-divider)" />
                    <XAxis dataKey="time" stroke="var(--color-text-secondary)" fontSize={12} />
                    <YAxis stroke="var(--color-text-secondary)" fontSize={12} domain={['auto', 'auto']} />
                    <Tooltip />
                    <Line
                      type="monotone"
                      dataKey={
                        tab === 'hr'
                          ? 'heartRate'
                          : tab === 'spo2'
                          ? 'spo2'
                          : 'temperature'
                      }
                      name={
                        tab === 'hr'
                          ? 'Heart Rate (BPM)'
                          : tab === 'spo2'
                          ? 'SpO₂ (%)'
                          : 'Temperature (°C)'
                      }
                      stroke="var(--color-primary)"
                      strokeWidth={2.5}
                      dot={{ r: 4 }}
                      connectNulls={false}
                    />
                  </LineChart>
                )}
              </ResponsiveContainer>
            </div>
          )}
        </div>
      )}

      {tab === 'motion' && (
        <div className="sc-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <h3>Device-Reported Motion &amp; Orientation (HEALTH-06)</h3>
          <div className="sc-grid-2">
            <div className="sc-card-alt">
              <div style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>Current Orientation</div>
              <div style={{ fontSize: 22, fontWeight: 700, marginTop: 4 }}>
                {device.sensors.motionOrientation.value}
              </div>
              <div style={{ marginTop: 8 }}>
                <ValidityBadge validity={device.sensors.motionOrientation.validity} />
              </div>
            </div>
            <div className="sc-card-alt">
              <div style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>Physical Frame Position (Read-Only)</div>
              <div style={{ fontSize: 22, fontWeight: 700, marginTop: 4 }}>{device.conversionState}</div>
              <div style={{ fontSize: 12, color: 'var(--color-text-secondary)', marginTop: 6 }}>
                Updated: {device.sensors.motionOrientation.timestamp}
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'falls' && (
        <div className="sc-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <h3>Fall / Abnormal Movement Events (HEALTH-07)</h3>
          {fallAlerts.length === 0 ? (
            <EmptyStateCard
              title="No Fall or Abnormal Movement Events"
              description="No fall or abnormal lateral-shift indications have been reported for this device."
            />
          ) : (
            fallAlerts.map((a) => (
              <div key={a.id} className="sc-card-alt" style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <strong>{a.id} — {a.category}</strong>
                  <span className="tabular-nums" style={{ fontSize: 12 }}>{a.timestamp}</span>
                </div>
                <p style={{ fontSize: 13 }}>{a.description}</p>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};
