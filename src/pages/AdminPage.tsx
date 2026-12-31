import React, { useState } from 'react';
import { Info } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ALL_USERS, ASSIGNMENTS } from '../data/mockData';
import { ROLE_MATRIX } from '../data/rbac';
import type { AssignmentRecord, UserRecord, UserRole } from '../types/sustainacare';
import { SystemStateScreen } from '../components/SystemStates';

type AdminTab = 'overview' | 'users' | 'roles' | 'assignments' | 'registration' | 'config';

export const AdminPage: React.FC = () => {
  const { user, devices } = useApp();
  const [tab, setTab] = useState<AdminTab>('overview');
  const [selectedUser, setSelectedUser] = useState<UserRecord>(ALL_USERS[0]);
  const [selectedAssignment, setSelectedAssignment] = useState<AssignmentRecord>(ASSIGNMENTS[0]);

  if (!user) return null;
  if (!ROLE_MATRIX[user.role].permissions.userManagement) {
    return (
      <SystemStateScreen
        kind="permission-denied"
        title="Administration Restricted (RBAC)"
        message="Only Hospital Administrators can access User Management, Role Details, and Device Assignments."
      />
    );
  }

  const tabs: { id: AdminTab; label: string; code: string }[] = [
    { id: 'overview', label: 'Overview', code: 'ADMIN-01' },
    { id: 'users', label: 'Users & Details', code: 'ADMIN-02 / 03' },
    { id: 'roles', label: 'Role Matrix', code: 'ADMIN-04' },
    { id: 'assignments', label: 'Assignments', code: 'ADMIN-05 / 06' },
    { id: 'registration', label: 'Device Registration', code: 'ADMIN-07' },
    { id: 'config', label: 'Configuration', code: 'ADMIN-08' },
  ];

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
          <strong>SRS v1.2 Governance Boundary:</strong> Viewing users, roles, and device
          assignments is confirmed. Unrestricted user creation/deactivation and assignment
          mutations remain subject to backend policy confirmation and are displayed read-only here.
        </div>
      </div>

      <div className="sc-tabs" role="tablist" aria-label="Administration sections">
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
        <div className="sc-grid-4">
          <div className="sc-card">
            <div style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>Authorized Users</div>
            <div style={{ fontSize: 28, fontWeight: 700, marginTop: 6 }} className="tabular-nums">{ALL_USERS.length}</div>
          </div>
          <div className="sc-card">
            <div style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>Defined Roles</div>
            <div style={{ fontSize: 28, fontWeight: 700, marginTop: 6 }} className="tabular-nums">4</div>
          </div>
          <div className="sc-card">
            <div style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>Active Assignments</div>
            <div style={{ fontSize: 28, fontWeight: 700, marginTop: 6 }} className="tabular-nums">{ASSIGNMENTS.length}</div>
          </div>
          <div className="sc-card">
            <div style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>Registered Devices</div>
            <div style={{ fontSize: 28, fontWeight: 700, marginTop: 6 }} className="tabular-nums">{devices.length}</div>
          </div>
        </div>
      )}

      {tab === 'users' && (
        <div className="sc-grid-2" style={{ alignItems: 'start' }}>
          <div className="sc-card">
            <h3 style={{ marginBottom: 12 }}>User List (ADMIN-02)</h3>
            <div className="sc-table-wrap">
              <table className="sc-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Role</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {ALL_USERS.map((u) => (
                    <tr key={u.id}>
                      <td>
                        <strong>{u.name}</strong>
                        <div style={{ fontSize: 11.5, color: 'var(--color-text-secondary)' }}>{u.email}</div>
                      </td>
                      <td>{ROLE_MATRIX[u.role].shortLabel}</td>
                      <td><span className="sc-badge sc-badge-success">{u.status}</span></td>
                      <td>
                        <button type="button" className="btn btn-secondary btn-sm" onClick={() => setSelectedUser(u)}>
                          Details
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="sc-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <h3>User Details (ADMIN-03)</h3>
            <div className="sc-card-alt" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, fontSize: 13 }}>
              <div><span style={{ color: 'var(--color-text-secondary)' }}>User ID:</span><br /><strong>{selectedUser.id}</strong></div>
              <div><span style={{ color: 'var(--color-text-secondary)' }}>Role:</span><br /><strong>{ROLE_MATRIX[selectedUser.role].label}</strong></div>
              <div><span style={{ color: 'var(--color-text-secondary)' }}>Department:</span><br /><strong>{selectedUser.department}</strong></div>
              <div><span style={{ color: 'var(--color-text-secondary)' }}>MFA:</span><br /><strong>{selectedUser.mfaEnabled ? 'Enabled' : 'Disabled'}</strong></div>
              <div><span style={{ color: 'var(--color-text-secondary)' }}>Last Login:</span><br /><strong className="tabular-nums">{selectedUser.lastLogin}</strong></div>
              <div><span style={{ color: 'var(--color-text-secondary)' }}>Assigned Devices:</span><br /><strong>{selectedUser.assignedDeviceIds.join(', ')}</strong></div>
            </div>
          </div>
        </div>
      )}

      {tab === 'roles' && (
        <div className="sc-card">
          <h3 style={{ marginBottom: 12 }}>User Role &amp; Permission Matrix (ADMIN-04)</h3>
          <div className="sc-table-wrap">
            <table className="sc-table">
              <thead>
                <tr>
                  <th>Feature</th>
                  <th>Admin</th>
                  <th>Caregiver / Family</th>
                  <th>Clinical Staff</th>
                  <th>Technical Support</th>
                </tr>
              </thead>
              <tbody>
                {[
                  { label: 'Dashboard', key: 'dashboard' },
                  { label: 'Device Monitoring', key: 'deviceMonitoring' },
                  { label: 'Health Monitoring', key: 'healthMonitoring' },
                  { label: 'Alerts', key: 'alerts' },
                  { label: 'Acknowledge Alerts', key: 'acknowledgeAlerts' },
                  { label: 'History', key: 'history' },
                  { label: 'Reports', key: 'reports' },
                  { label: 'User Management', key: 'userManagement' },
                  { label: 'Device Assignments', key: 'deviceAssignments' },
                  { label: 'Diagnostics & Logs', key: 'diagnostics' },
                ].map((row) => (
                  <tr key={row.key}>
                    <td><strong>{row.label}</strong></td>
                    {(['admin', 'caregiver', 'clinical', 'technical'] as UserRole[]).map((r) => {
                      const val = ROLE_MATRIX[r].permissions[row.key as keyof typeof ROLE_MATRIX.admin.permissions];
                      return (
                        <td key={r}>
                          <span className={`sc-badge ${val ? 'sc-badge-success' : 'sc-badge-neutral'}`}>
                            {val ? 'Yes' : 'No'}
                          </span>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'assignments' && (
        <div className="sc-grid-2" style={{ alignItems: 'start' }}>
          <div className="sc-card">
            <h3 style={{ marginBottom: 12 }}>Device Assignment List (ADMIN-05)</h3>
            <div className="sc-table-wrap">
              <table className="sc-table">
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Device</th>
                    <th>Scope</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {ASSIGNMENTS.map((a) => (
                    <tr key={a.id}>
                      <td><strong>{a.userName}</strong></td>
                      <td>{a.deviceId}</td>
                      <td>{a.scope}</td>
                      <td>
                        <button type="button" className="btn btn-secondary btn-sm" onClick={() => setSelectedAssignment(a)}>
                          Inspect
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="sc-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <h3>Assignment Details (ADMIN-06)</h3>
            <div className="sc-card-alt" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, fontSize: 13 }}>
              <div><span style={{ color: 'var(--color-text-secondary)' }}>Assignment ID:</span><br /><strong>{selectedAssignment.id}</strong></div>
              <div><span style={{ color: 'var(--color-text-secondary)' }}>Status:</span><br /><strong>{selectedAssignment.status}</strong></div>
              <div><span style={{ color: 'var(--color-text-secondary)' }}>User:</span><br /><strong>{selectedAssignment.userName}</strong></div>
              <div><span style={{ color: 'var(--color-text-secondary)' }}>Device:</span><br /><strong>{selectedAssignment.deviceName}</strong></div>
              <div><span style={{ color: 'var(--color-text-secondary)' }}>Patient:</span><br /><strong>{selectedAssignment.patientName ?? 'N/A (Technical)'}</strong></div>
              <div><span style={{ color: 'var(--color-text-secondary)' }}>Assigned Date:</span><br /><strong>{selectedAssignment.assignedAt}</strong></div>
            </div>
          </div>
        </div>
      )}

      {tab === 'registration' && (
        <div className="sc-card">
          <h3 style={{ marginBottom: 12 }}>Device Registration Information (ADMIN-07)</h3>
          <div className="sc-table-wrap">
            <table className="sc-table">
              <thead>
                <tr>
                  <th>Device ID</th>
                  <th>Serial Number</th>
                  <th>Model</th>
                  <th>Firmware</th>
                  <th>Location</th>
                </tr>
              </thead>
              <tbody>
                {devices.map((d) => (
                  <tr key={d.id}>
                    <td><strong>{d.id}</strong></td>
                    <td className="tabular-nums">{d.serialNumber}</td>
                    <td>{d.model}</td>
                    <td>{d.firmwareVersion}</td>
                    <td>{d.wardOrLocation}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'config' && (
        <div className="sc-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <h3>Configuration Overview (ADMIN-08)</h3>
          <div className="sc-grid-2">
            <div className="sc-card-alt">
              <strong>Telemetry Freshness Threshold</strong>
              <div style={{ fontSize: 13, color: 'var(--color-text-secondary)', marginTop: 4 }}>
                Readings older than 5 minutes are automatically flagged as Stale Data (STATE-07).
              </div>
            </div>
            <div className="sc-card-alt">
              <strong>Physical Control Web Lock</strong>
              <div style={{ fontSize: 13, color: 'var(--color-text-secondary)', marginTop: 4 }}>
                Enforced: Website operates strictly in read-only monitoring mode per SRS v1.2.
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
