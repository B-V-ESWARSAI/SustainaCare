import React, { useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { AlertTriangle } from 'lucide-react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useAuth } from '../../app/providers/AuthProvider';
import { fetchAuthorizedDevices } from '../../services/device/deviceService';
import { DEMO_TREND_SERIES } from '../../services/device/mockDataset';
import { canAccessPatient, getFamilyScopeForPatient } from '../../permissions/access-control';
import { ConnectivityBadge, ValidityBadge } from '../../components/ui/Primitives';
import {
  AccessDeniedState,
  EmptyState,
  ErrorState,
  LoadingSkeleton,
  OfflineState,
} from '../../components/feedback/SystemStates';

export const HealthPage: React.FC = () => {
  const { user, demoState, setDemoState, familyLinks } = useAuth();
  const { patientId: routePatientId } = useParams<{ patientId?: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const tab = (searchParams.get('tab') as 'live' | 'parameters' | 'status') || 'live';
  const [selectedDeviceId, setSelectedDeviceId] = useState<string>('');

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['devices', user?.id, user?.role, familyLinks],
    queryFn: ({ signal }) => fetchAuthorizedDevices(user, familyLinks, signal),
    enabled: Boolean(user),
  });

  if (!user) return null;

  if (routePatientId && !canAccessPatient(user, routePatientId, familyLinks)) {
    return (
      <AccessDeniedState
        title="Patient Resource Forbidden"
        message={`You are not authorized to access health records for patient ${routePatientId}.`}
      />
    );
  }

  if (demoState === 'loading' || isLoading) return <LoadingSkeleton />;
  if (demoState === 'offline') return <OfflineState onRetry={() => setDemoState('normal')} />;
  if (demoState === 'error') return <ErrorState onRetry={() => { setDemoState('normal'); refetch(); }} />;

  const devices = demoState === 'empty' ? [] : data?.data ?? [];
  if (devices.length === 0) {
    return (
      <EmptyState
        title="No Health Telemetry Available"
        description={
          user.role === 'family_member'
            ? 'No active family-sharing link permits health telemetry viewing.'
            : 'No authorized devices are available for health monitoring.'
        }
      />
    );
  }

  const device = devices.find((d) => d.id === selectedDeviceId) ?? devices[0];

  if (user.role === 'family_member') {
    const scope = getFamilyScopeForPatient(user, device.patientId, familyLinks);
    if (!scope?.health) {
      return (
        <AccessDeniedState
          title="Health Sharing Not Permitted"
          message="Health telemetry sharing is not enabled for your family link."
        />
      );
    }
  }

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
          backgroundColor: 'var(--color-warning-bg)',
          color: 'var(--color-warning-fg)',
          fontSize: 13,
        }}
      >
        <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: 1 }} />
        <div>
          <strong>SIMULATED / DEMO Notice:</strong> Sensor output is not a clinical diagnosis.
          Missing readings are never shown as zero; stale readings are explicitly flagged.
        </div>
      </div>

      <div className="sc-tabs" role="tablist">
        <button type="button" role="tab" aria-selected={tab === 'live'} className="sc-tab" onClick={() => setSearchParams({ tab: 'live' })}>
          Live Monitoring
        </button>
        <button type="button" role="tab" aria-selected={tab === 'parameters'} className="sc-tab" onClick={() => setSearchParams({ tab: 'parameters' })}>
          Health Parameters
        </button>
        <button type="button" role="tab" aria-selected={tab === 'status'} className="sc-tab" onClick={() => setSearchParams({ tab: 'status' })}>
          Monitoring Status
        </button>
      </div>

      <div className="sc-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 12.5 }}>
          <span style={{ fontWeight: 600, color: 'var(--color-text-secondary)' }}>Authorized Patient / Device</span>
          <select className="sc-select" style={{ width: 'auto', minHeight: 40 }} value={device.id} onChange={(e) => setSelectedDeviceId(e.target.value)}>
            {devices.map((d) => <option key={d.id} value={d.id}>{d.id} — {d.patientName ?? d.location}</option>)}
          </select>
        </label>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
          <ConnectivityBadge status={device.connectivity} />
          <span style={{ fontSize: 13, color: 'var(--color-text-secondary)' }}>
            Last seen: <strong className="tabular-nums">{device.lastCommunication}</strong>
          </span>
        </div>
      </div>

      {tab === 'live' && (
        <>
          <div className="sc-grid-4">
            {Object.values(device.measurements).map((m) => (
              <div key={m.id} className="sc-card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--color-text-secondary)' }}>{m.label}</span>
                <div style={{ fontSize: 26, fontWeight: 700 }} className="tabular-nums">
                  {m.value ?? '—'} {typeof m.value === 'number' ? m.unit : ''}
                </div>
                <ValidityBadge validity={m.validity} />
                <div style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>
                  {m.freshnessNote ?? m.timestamp}
                </div>
              </div>
            ))}
          </div>

          <div className="sc-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <h3>Live Trend Preview (SIMULATED / DEMO)</h3>
            <div style={{ width: '100%', height: 220 }}>
              <ResponsiveContainer>
                <LineChart data={DEMO_TREND_SERIES}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--color-divider)" />
                  <XAxis dataKey="time" stroke="var(--color-text-secondary)" fontSize={12} />
                  <YAxis stroke="var(--color-text-secondary)" fontSize={12} />
                  <Tooltip />
                  <Line type="monotone" dataKey="hr" name="Heart Rate (BPM)" stroke="var(--color-primary)" strokeWidth={2.5} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </>
      )}

      {tab === 'parameters' && (
        <div className="sc-card">
          <h3 style={{ marginBottom: 12 }}>Health Parameter Catalogue &amp; Quality</h3>
          <div className="sc-table-wrap">
            <table className="sc-table">
              <thead>
                <tr><th>Parameter</th><th>Value</th><th>Unit</th><th>Timestamp</th><th>Validity</th><th>Source</th></tr>
              </thead>
              <tbody>
                {Object.values(device.measurements).map((m) => (
                  <tr key={m.id}>
                    <td><strong>{m.label}</strong></td>
                    <td className="tabular-nums">{m.value ?? 'Unavailable'}</td>
                    <td>{m.unit || '—'}</td>
                    <td className="tabular-nums">{m.timestamp}</td>
                    <td><ValidityBadge validity={m.validity} /></td>
                    <td>{device.id} (Demo)</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'status' && (
        <div className="sc-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <h3>Monitoring &amp; Freshness Status</h3>
          <div className="sc-kv-grid" style={{ fontSize: 13 }}>
            <div className="sc-card-alt"><span>Device Connectivity</span><div style={{ marginTop: 4 }}><ConnectivityBadge status={device.connectivity} /></div></div>
            <div className="sc-card-alt"><span>Data Freshness Age</span><div style={{ fontWeight: 700, marginTop: 4 }} className="tabular-nums">{device.dataFreshnessMinutes} min(s)</div></div>
            <div className="sc-card-alt"><span>Operating Mode (Read-Only)</span><div style={{ fontWeight: 700, marginTop: 4 }}>{device.operatingMode}</div></div>
            <div className="sc-card-alt"><span>Active Fault</span><div style={{ fontWeight: 700, marginTop: 4 }}>{device.activeFault ?? 'None'}</div></div>
          </div>
        </div>
      )}
    </div>
  );
};
