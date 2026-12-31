import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Info, Plus, ShieldAlert } from 'lucide-react';
import { useAuth } from '../../app/providers/AuthProvider';
import { canAccessDevice, hasPermission } from '../../permissions/access-control';
import type { DeviceRecord } from '../../types/domain';
import { ConnectivityBadge } from '../../components/ui/Primitives';
import { EmptyState, ErrorState, LoadingSkeleton, OfflineState } from '../../components/feedback/SystemStates';

export const DeviceControlPage: React.FC = () => {
  const {
    user,
    devices,
    setDevices,
    facilities,
    familyLinks,
    selectedIds,
    setSelectedIds,
    recordAudit,
    pushToast,
    demoState,
    setDemoState,
  } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const tab = (searchParams.get('tab') as 'all' | 'register' | 'details') || 'all';
  const [name, setName] = useState('');
  const [serialNumber, setSerialNumber] = useState('');
  const [model, setModel] = useState('SC-Convertible Pro v2');
  const [facilityId, setFacilityId] = useState(user?.assignedFacilityIds[0] ?? 'FAC-01');

  if (!user) return null;
  if (demoState === 'loading') return <LoadingSkeleton />;
  if (demoState === 'offline') return <OfflineState onRetry={() => setDemoState('normal')} />;
  if (demoState === 'error') return <ErrorState onRetry={() => setDemoState('normal')} />;

  const canManageDevices = hasPermission(user, 'device.manage');
  const visibleDevices = (demoState === 'empty' ? [] : devices).filter((d) =>
    canAccessDevice(user, d, familyLinks)
  );
  const selectedDevice =
    visibleDevices.find((d) => d.id === selectedIds.deviceId) ?? visibleDevices[0] ?? null;

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !serialNumber.trim()) return;
    const newDev: DeviceRecord = {
      id: `SC-UNIT-${100 + devices.length + 1}`,
      name: name.trim(),
      serialNumber: serialNumber.trim(),
      model,
      firmwareVersion: 'fw-2.4.1',
      facilityId,
      location: `${facilityId} · Unassigned`,
      patientId: null,
      patientName: null,
      connectivity: 'Disconnected',
      lastCommunication: 'Never',
      batteryPercent: 100,
      powerSource: 'AC Mains',
      operatingMode: 'Standby',
      positionLabel: 'Flat Bed (0°)',
      activeFault: null,
      dataFreshnessMinutes: 0,
      measurements: {
        heartRate: { id: `hr-${Date.now()}`, label: 'Heart Rate', value: null, unit: 'BPM', timestamp: '—', validity: 'Unavailable' },
        spo2: { id: `spo2-${Date.now()}`, label: 'SpO₂', value: null, unit: '%', timestamp: '—', validity: 'Unavailable' },
        temperature: { id: `temp-${Date.now()}`, label: 'Temperature', value: null, unit: '°C', timestamp: '—', validity: 'Unavailable' },
        presenceLoad: { id: `load-${Date.now()}`, label: 'Presence / Load', value: 'Unoccupied', unit: 'kg', timestamp: '—', validity: 'Unavailable' },
      },
    };
    setDevices((prev) => [newDev, ...prev]);
    setSelectedIds((prev) => ({ ...prev, deviceId: newDev.id }));
    recordAudit({
      facilityId,
      action: 'DEVICE_REGISTERED',
      module: 'Device Management',
      recordType: 'Device',
      recordId: newDev.id,
      result: 'Success',
      detail: `Registered device ${newDev.id} (${newDev.serialNumber}).`,
    });
    pushToast({ type: 'success', title: 'Device Registered', message: `${newDev.id} added to registry.` });
    setName('');
    setSerialNumber('');
    setSearchParams({ tab: 'all' });
  };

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
          <strong>Physical Mobility Controls Excluded (WEB-SEC-014 / WEB-AT-010):</strong> No
          website role can issue physical bed movement, motor speed, braking, or bed-to-wheelchair
          conversion commands. Device status and operating modes are strictly read-only.
        </div>
      </div>

      {canManageDevices && (
        <div className="sc-tabs" role="tablist">
          <button type="button" role="tab" aria-selected={tab === 'all'} className="sc-tab" onClick={() => setSearchParams({ tab: 'all' })}>
            All Devices ({visibleDevices.length})
          </button>
          <button type="button" role="tab" aria-selected={tab === 'register'} className="sc-tab" onClick={() => setSearchParams({ tab: 'register' })}>
            <Plus size={15} /> Register Device
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'details'}
            className="sc-tab"
            disabled={!selectedIds.deviceId}
            onClick={() => selectedIds.deviceId && setSearchParams({ tab: 'details' })}
          >
            Device Details
          </button>
        </div>
      )}

      {tab === 'register' && canManageDevices ? (
        <form onSubmit={handleRegister} className="sc-card" style={{ display: 'flex', flexDirection: 'column', gap: 14, maxWidth: 560 }}>
          <h2>Register Device (DEV-001)</h2>
          <label className="sc-field">
            <span className="sc-label">Device Name *</span>
            <input className="sc-input" value={name} onChange={(e) => setName(e.target.value)} required />
          </label>
          <label className="sc-field">
            <span className="sc-label">Serial Number *</span>
            <input className="sc-input" value={serialNumber} onChange={(e) => setSerialNumber(e.target.value)} required />
          </label>
          <label className="sc-field">
            <span className="sc-label">Model</span>
            <input className="sc-input" value={model} onChange={(e) => setModel(e.target.value)} />
          </label>
          <label className="sc-field">
            <span className="sc-label">Facility</span>
            <select className="sc-select" value={facilityId} onChange={(e) => setFacilityId(e.target.value)}>
              {facilities
                .filter((f) => user.role === 'super_admin' || user.assignedFacilityIds.includes(f.id))
                .map((f) => <option key={f.id} value={f.id}>{f.id} — {f.name}</option>)}
            </select>
          </label>
          <div><button type="submit" className="btn btn-primary">Register Device</button></div>
        </form>
      ) : tab === 'details' && selectedDevice ? (
        <div className="sc-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            <h2>{selectedDevice.name} ({selectedDevice.id})</h2>
            <ConnectivityBadge status={selectedDevice.connectivity} />
          </div>
          <div className="sc-kv-grid" style={{ fontSize: 13 }}>
            <div className="sc-card-alt"><span>Operating Mode (Read-Only)</span><div style={{ fontWeight: 700, marginTop: 4 }}>{selectedDevice.operatingMode}</div></div>
            <div className="sc-card-alt"><span>Position (Read-Only)</span><div style={{ fontWeight: 700, marginTop: 4 }}>{selectedDevice.positionLabel}</div></div>
            <div className="sc-card-alt"><span>Battery / Power</span><div style={{ fontWeight: 700, marginTop: 4 }} className="tabular-nums">{selectedDevice.batteryPercent}% ({selectedDevice.powerSource})</div></div>
            <div className="sc-card-alt"><span>Firmware &amp; Serial</span><div style={{ fontWeight: 700, marginTop: 4 }} className="tabular-nums">{selectedDevice.firmwareVersion} · {selectedDevice.serialNumber}</div></div>
          </div>
          {selectedDevice.activeFault && (
            <div className="sc-badge sc-badge-error" style={{ padding: '10px 12px', borderRadius: 'var(--radius-md)', whiteSpace: 'normal' }}>
              <ShieldAlert size={16} style={{ flexShrink: 0 }} /> <span>{selectedDevice.activeFault}</span>
            </div>
          )}
        </div>
      ) : visibleDevices.length === 0 ? (
        <EmptyState title="No Authorized Devices" description="No devices are assigned to your role or linked patient scope." />
      ) : (
        <div className="sc-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <h2>Authorized Devices ({visibleDevices.length})</h2>
          <div className="sc-table-wrap">
            <table className="sc-table">
              <thead>
                <tr><th>Device ID</th><th>Name</th><th>Location</th><th>Connectivity</th><th>Mode (Read-Only)</th><th>Battery</th><th>Action</th></tr>
              </thead>
              <tbody>
                {visibleDevices.map((d) => (
                  <tr key={d.id}>
                    <td><strong>{d.id}</strong></td>
                    <td>{d.name}</td>
                    <td>{d.location}</td>
                    <td><ConnectivityBadge status={d.connectivity} /></td>
                    <td>{d.operatingMode} ({d.positionLabel})</td>
                    <td className="tabular-nums">{d.batteryPercent}%</td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => {
                          setSelectedIds((prev) => ({ ...prev, deviceId: d.id }));
                          setSearchParams({ tab: 'details' });
                        }}
                      >
                        Details
                      </button>
                    </td>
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
