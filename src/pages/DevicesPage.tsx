import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  BatteryCharging,
  BatteryWarning,
  Search,
  ShieldAlert,
  Wifi,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CONVERSION_HISTORY, FAULT_HISTORY, RECENT_ACTIVITY } from '../data/mockData';
import { ROLE_MATRIX } from '../data/rbac';
import {
  ConnectivityBadge,
  ReadOnlyControlNotice,
  ValidityBadge,
} from '../components/StatusBadges';
import { EmptyStateCard, LoadingSkeletonView, SystemStateScreen } from '../components/SystemStates';

export const DeviceListPage: React.FC = () => {
  const { user, authorizedDevices, simState } = useApp();
  const [query, setQuery] = useState('');
  const [connFilter, setConnFilter] = useState<string>('ALL');

  if (!user) return null;
  if (simState === 'loading') return <LoadingSkeletonView />;
  if (simState === 'backend-unavailable') return <SystemStateScreen kind="backend-unavailable" />;

  const perms = ROLE_MATRIX[user.role].permissions;

  const filtered = authorizedDevices.filter((d) => {
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      d.id.toLowerCase().includes(q) ||
      d.name.toLowerCase().includes(q) ||
      (perms.viewPatientNames && d.assignedPatientName?.toLowerCase().includes(q));
    const matchesConn = connFilter === 'ALL' || d.connectivity === connFilter;
    return matchesQuery && matchesConn;
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <ReadOnlyControlNotice />

      <div className="sc-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <h2>Authorized Device List (DEV-01)</h2>
            <div style={{ fontSize: 12.5, color: 'var(--color-text-secondary)' }}>
              Showing {filtered.length} of {authorizedDevices.length} assigned device(s)
            </div>
          </div>

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
            <div style={{ position: 'relative', minWidth: 230 }}>
              <Search
                size={16}
                style={{
                  position: 'absolute',
                  left: 12,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--color-text-secondary)',
                }}
              />
              <input
                type="search"
                aria-label="Search devices"
                className="sc-input"
                style={{ paddingLeft: 36, minHeight: 40 }}
                placeholder="Search ID, name, patient..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>

            <select
              aria-label="Filter by connectivity"
              className="sc-select"
              style={{ width: 'auto', minHeight: 40 }}
              value={connFilter}
              onChange={(e) => setConnFilter(e.target.value)}
            >
              <option value="ALL">All Connectivity</option>
              <option value="Connected">Connected</option>
              <option value="Intermittent">Intermittent</option>
              <option value="Disconnected">Disconnected</option>
            </select>
          </div>
        </div>

        {authorizedDevices.length === 0 ? (
          <EmptyStateCard
            title="No Assigned Devices (STATE-02)"
            description="No devices are assigned to your account."
          />
        ) : filtered.length === 0 ? (
          <EmptyStateCard
            title="No Matching Devices (STATE-05)"
            description="No devices match your current search or connectivity filter."
            actionLabel="Clear Filters"
            onAction={() => {
              setQuery('');
              setConnFilter('ALL');
            }}
          />
        ) : (
          <>
            {/* Desktop / Tablet Table */}
            <div className="sc-table-wrap sc-desktop-only-table">
              <table className="sc-table">
                <thead>
                  <tr>
                    <th>Device ID</th>
                    <th>Device Name</th>
                    <th>Assigned Patient / Location</th>
                    <th>Connectivity</th>
                    <th>Battery Status</th>
                    <th>Operating State</th>
                    <th>Active Fault</th>
                    <th>Last Updated</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((d) => (
                    <tr key={d.id}>
                      <td><strong>{d.id}</strong></td>
                      <td>{d.name}</td>
                      <td>
                        {perms.viewPatientNames ? d.assignedPatientName ?? 'Unassigned' : 'Restricted'}
                        <div style={{ fontSize: 11.5, color: 'var(--color-text-secondary)' }}>
                          {d.wardOrLocation}
                        </div>
                      </td>
                      <td><ConnectivityBadge status={d.connectivity} /></td>
                      <td className="tabular-nums">
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                          {d.batteryPercent <= 20 ? (
                            <BatteryWarning size={15} style={{ color: 'var(--color-error)' }} />
                          ) : (
                            <BatteryCharging size={15} style={{ color: 'var(--color-success)' }} />
                          )}
                          {d.batteryPercent}% ({d.powerSource})
                        </span>
                      </td>
                      <td>
                        <div>{d.operatingState}</div>
                        <div style={{ fontSize: 11.5, color: 'var(--color-text-secondary)' }}>
                          {d.conversionState}
                        </div>
                      </td>
                      <td>
                        {d.activeFault ? (
                          <span className="sc-badge sc-badge-error">
                            <ShieldAlert size={13} /> Fault Active
                          </span>
                        ) : (
                          <span className="sc-badge sc-badge-success">None</span>
                        )}
                      </td>
                      <td className="tabular-nums">{d.lastUpdated}</td>
                      <td>
                        <Link to={`/devices/${d.id}`} className="btn btn-secondary btn-sm">
                          View details
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Responsive Data Cards (375-390px) */}
            <div className="sc-mobile-only-cards">
              {filtered.map((d) => (
                <div key={d.id} className="sc-card-alt" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                    <div>
                      <strong>{d.name}</strong>
                      <div style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>
                        {d.id} · {perms.viewPatientNames ? d.assignedPatientName ?? 'Unassigned' : d.wardOrLocation}
                      </div>
                    </div>
                    <ConnectivityBadge status={d.connectivity} />
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, fontSize: 12.5 }}>
                    <div>Battery: <strong className="tabular-nums">{d.batteryPercent}%</strong></div>
                    <div>Mode: <strong>{d.operatingState}</strong></div>
                    <div>Fault: <strong>{d.activeFault ? 'Active' : 'None'}</strong></div>
                    <div className="tabular-nums">Updated: {d.lastUpdated}</div>
                  </div>
                  <Link to={`/devices/${d.id}`} className="btn btn-secondary btn-sm" style={{ width: '100%' }}>
                    View details
                  </Link>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

type DevDetailTab = 'details' | 'connectivity' | 'battery' | 'operating' | 'conversions' | 'faults';

export const DeviceDetailPage: React.FC = () => {
  const { deviceId } = useParams<{ deviceId: string }>();
  const { user, authorizedDevices } = useApp();
  const navigate = useNavigate();
  const [tab, setTab] = useState<DevDetailTab>('details');

  if (!user) return null;
  const device = authorizedDevices.find((d) => d.id === deviceId);
  const perms = ROLE_MATRIX[user.role].permissions;

  if (!device) {
    return (
      <SystemStateScreen
        kind="permission-denied"
        title="Device Not Found or Unauthorized"
        message="This device is either not assigned to your account or does not exist."
        primaryLabel="Back to Device List"
        onPrimaryAction={() => navigate('/devices')}
      />
    );
  }

  const deviceConversions = CONVERSION_HISTORY.filter((c) => c.deviceId === device.id);
  const deviceFaults = FAULT_HISTORY.filter((f) => f.deviceId === device.id);
  const deviceActivity = RECENT_ACTIVITY.filter((a) => a.deviceId === device.id);

  const tabs: { id: DevDetailTab; label: string; code: string }[] = [
    { id: 'details', label: 'Device Details', code: 'DEV-02 / DEV-03' },
    { id: 'connectivity', label: 'Connectivity', code: 'DEV-04' },
    { id: 'battery', label: 'Battery & Power', code: 'DEV-05' },
    { id: 'operating', label: 'Operating State (Read-Only)', code: 'DEV-06' },
    { id: 'conversions', label: 'Conversion History', code: 'DEV-07' },
    { id: 'faults', label: 'Fault Details', code: 'DEV-08' },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <Link to="/devices" className="btn btn-outline btn-sm">
            <ArrowLeft size={15} /> Back
          </Link>
          <div>
            <h2>{device.name} ({device.id})</h2>
            <div style={{ fontSize: 12.5, color: 'var(--color-text-secondary)' }}>
              Serial: {device.serialNumber} · Model: {device.model} · Firmware: {device.firmwareVersion}
            </div>
          </div>
        </div>
        <ConnectivityBadge status={device.connectivity} />
      </div>

      <ReadOnlyControlNotice compact />

      {device.connectivity === 'Disconnected' && (
        <div className="sc-badge sc-badge-error" style={{ padding: '10px 14px', borderRadius: 'var(--radius-md)', whiteSpace: 'normal' }}>
          <strong>Device Offline (STATE-06):</strong> Last communication at {device.lastCommunication}. Displayed telemetry is {device.dataFreshnessMinutes} minutes old (Stale).
        </div>
      )}

      <div className="sc-tabs" role="tablist" aria-label="Device detail sections">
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

      {tab === 'details' && (
        <div className="sc-grid-2">
          <div className="sc-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <h3>Device Identification &amp; Assignment (DEV-02)</h3>
            <div className="sc-card-alt" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, fontSize: 13 }}>
              <div><span style={{ color: 'var(--color-text-secondary)' }}>Device ID:</span><br /><strong>{device.id}</strong></div>
              <div><span style={{ color: 'var(--color-text-secondary)' }}>Location:</span><br /><strong>{device.wardOrLocation}</strong></div>
              <div>
                <span style={{ color: 'var(--color-text-secondary)' }}>Assigned Patient:</span><br />
                <strong>{perms.viewPatientNames ? device.assignedPatientName : 'Restricted (RBAC)'}</strong>
              </div>
              <div><span style={{ color: 'var(--color-text-secondary)' }}>Last Received Data:</span><br /><strong className="tabular-nums">{device.lastUpdated}</strong></div>
            </div>

            <h3 style={{ marginTop: 8 }}>Current Sensor Status</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 13 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>Heart Rate ({device.sensors.heartRate.value ?? '—'} {device.sensors.heartRate.unit})</span>
                <ValidityBadge validity={device.sensors.heartRate.validity} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>SpO₂ ({device.sensors.spo2.value ?? '—'} {device.sensors.spo2.unit})</span>
                <ValidityBadge validity={device.sensors.spo2.validity} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>Temperature ({device.sensors.temperature.value ?? '—'} {device.sensors.temperature.unit})</span>
                <ValidityBadge validity={device.sensors.temperature.validity} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>Presence / Load ({device.sensors.presenceLoad.value})</span>
                <ValidityBadge validity={device.sensors.presenceLoad.validity} />
              </div>
            </div>
          </div>

          <div className="sc-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <h3>Operational &amp; Conversion State (Read-Only)</h3>
            <div className="sc-card-alt" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, fontSize: 13 }}>
              <div><span style={{ color: 'var(--color-text-secondary)' }}>Operating Mode:</span><br /><strong>{device.operatingState}</strong></div>
              <div><span style={{ color: 'var(--color-text-secondary)' }}>Conversion State:</span><br /><strong>{device.conversionState}</strong></div>
              <div><span style={{ color: 'var(--color-text-secondary)' }}>Battery / Power:</span><br /><strong className="tabular-nums">{device.batteryPercent}% ({device.powerSource})</strong></div>
              <div><span style={{ color: 'var(--color-text-secondary)' }}>Active Fault:</span><br /><strong>{device.activeFault ?? 'None'}</strong></div>
            </div>

            <h3>Historical Activity</h3>
            {deviceActivity.length === 0 ? (
              <div style={{ fontSize: 13, color: 'var(--color-text-secondary)' }}>No recent activity logged for this device.</div>
            ) : (
              deviceActivity.map((ev) => (
                <div key={ev.id} style={{ fontSize: 12.5, paddingBottom: 8, borderBottom: '1px solid var(--color-divider)' }}>
                  <strong>{ev.type}</strong> · {ev.summary}
                  <div style={{ fontSize: 11.5, color: 'var(--color-text-secondary)' }}>{ev.timestamp}</div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {tab === 'connectivity' && (
        <div className="sc-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <h3>Device Connectivity (DEV-04)</h3>
          <div className="sc-grid-3">
            <div className="sc-card-alt">
              <div style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>Status</div>
              <div style={{ marginTop: 6 }}><ConnectivityBadge status={device.connectivity} /></div>
            </div>
            <div className="sc-card-alt">
              <div style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>Signal Strength (RSSI)</div>
              <div style={{ fontSize: 22, fontWeight: 700, marginTop: 4 }} className="tabular-nums">
                <Wifi size={16} style={{ marginRight: 6 }} />
                {device.signalStrengthDbm} dBm
              </div>
            </div>
            <div className="sc-card-alt">
              <div style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>Last Communication</div>
              <div style={{ fontSize: 15, fontWeight: 700, marginTop: 6 }} className="tabular-nums">
                {device.lastCommunication}
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'battery' && (
        <div className="sc-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <h3>Battery &amp; Power Telemetry (DEV-05)</h3>
          <div className="sc-grid-3">
            <div className="sc-card-alt">
              <div style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>Charge Level</div>
              <div style={{ fontSize: 26, fontWeight: 700 }} className="tabular-nums">{device.batteryPercent}%</div>
            </div>
            <div className="sc-card-alt">
              <div style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>Pack Voltage</div>
              <div style={{ fontSize: 26, fontWeight: 700 }} className="tabular-nums">{device.batteryVoltage} V</div>
            </div>
            <div className="sc-card-alt">
              <div style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>Active Power Source</div>
              <div style={{ fontSize: 22, fontWeight: 700 }}>{device.powerSource}</div>
            </div>
          </div>
        </div>
      )}

      {tab === 'operating' && (
        <div className="sc-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <h3>Operating &amp; Conversion State — Read-Only (DEV-06)</h3>
          <p style={{ fontSize: 13, color: 'var(--color-text-secondary)' }}>
            Physical actuation (bed-to-wheelchair conversion, motor drive, speed, brakes, and emergency stop) is strictly controlled by on-device hardware and authorized mobile control.
          </p>
          <div className="sc-grid-2">
            <div className="sc-card-alt">
              <div style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>Current Operating Mode</div>
              <div style={{ fontSize: 20, fontWeight: 700, marginTop: 4 }}>{device.operatingState}</div>
            </div>
            <div className="sc-card-alt">
              <div style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>Conversion Geometry</div>
              <div style={{ fontSize: 20, fontWeight: 700, marginTop: 4 }}>{device.conversionState}</div>
            </div>
          </div>
        </div>
      )}

      {tab === 'conversions' && (
        <div className="sc-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <h3>Conversion Transition History (DEV-07)</h3>
          {deviceConversions.length === 0 ? (
            <EmptyStateCard title="No Conversion Records" description="No bed-to-chair or chair-to-bed transitions recorded for this device." />
          ) : (
            <div className="sc-table-wrap">
              <table className="sc-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Transition</th>
                    <th>Duration</th>
                    <th>Outcome</th>
                    <th>Initiated By</th>
                    <th>Timestamp</th>
                  </tr>
                </thead>
                <tbody>
                  {deviceConversions.map((c) => (
                    <tr key={c.id}>
                      <td><strong>{c.id}</strong></td>
                      <td>{c.fromState} → {c.toState}</td>
                      <td className="tabular-nums">{c.durationSec}s</td>
                      <td>
                        <span className={`sc-badge ${c.outcome === 'Completed' ? 'sc-badge-success' : 'sc-badge-error'}`}>
                          {c.outcome}
                        </span>
                      </td>
                      <td>{c.initiatedBy}</td>
                      <td className="tabular-nums">{c.timestamp}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {tab === 'faults' && (
        <div className="sc-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <h3>Device Fault &amp; Recovery Details (DEV-08)</h3>
          {deviceFaults.length === 0 ? (
            <EmptyStateCard title="No Faults Recorded" description="This device has no active or historical fault records." />
          ) : (
            <div className="sc-table-wrap">
              <table className="sc-table">
                <thead>
                  <tr>
                    <th>Fault Code</th>
                    <th>Subsystem</th>
                    <th>Status</th>
                    <th>Detected At</th>
                    <th>Recovered At</th>
                    <th>Summary</th>
                  </tr>
                </thead>
                <tbody>
                  {deviceFaults.map((f) => (
                    <tr key={f.id}>
                      <td><strong>{f.code}</strong></td>
                      <td>{f.subsystem}</td>
                      <td>
                        <span className={`sc-badge ${f.status === 'Active' ? 'sc-badge-error' : 'sc-badge-success'}`}>
                          {f.status}
                        </span>
                      </td>
                      <td className="tabular-nums">{f.detectedAt}</td>
                      <td className="tabular-nums">{f.recoveredAt ?? 'Active'}</td>
                      <td>{f.summary}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
