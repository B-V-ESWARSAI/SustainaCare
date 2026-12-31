import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AlertTriangle } from 'lucide-react';
import { useAuth } from '../../app/providers/AuthProvider';
import { canAccessDevice } from '../../permissions/access-control';

interface TechIssue {
  id: string;
  deviceId: string;
  reportedBy: string;
  description: string;
  priority: 'High' | 'Medium' | 'Low';
  status: 'Open' | 'In Progress' | 'Closed';
  createdAt: string;
}

export const TechnicalIssuesPage: React.FC = () => {
  const { user, devices, familyLinks, recordAudit, pushToast } = useAuth();
  const [searchParams] = useSearchParams();
  const isReportMode = searchParams.get('tab') === 'report';
  const [issues, setIssues] = useState<TechIssue[]>([
    {
      id: 'ISS-401',
      deviceId: 'SC-UNIT-201',
      reportedBy: 'Karthik Subramanian',
      description: 'Gateway heartbeat timeout (>45m offline) in Wing C.',
      priority: 'High',
      status: 'In Progress',
      createdAt: '2026-12-29 16:10 IST',
    },
  ]);
  const [deviceId, setDeviceId] = useState('');
  const [priority, setPriority] = useState<'High' | 'Medium' | 'Low'>('Medium');
  const [description, setDescription] = useState('');

  if (!user) return null;
  const scopedDevices = devices.filter((d) => canAccessDevice(user, d, familyLinks));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim()) return;
    const targetDev = deviceId || scopedDevices[0]?.id || 'SC-UNIT-101';
    const newIss: TechIssue = {
      id: `ISS-${400 + issues.length + 1}`,
      deviceId: targetDev,
      reportedBy: user.name,
      description: description.trim(),
      priority,
      status: 'Open',
      createdAt: new Date().toISOString().slice(0, 16).replace('T', ' ') + ' UTC',
    };
    setIssues((prev) => [newIss, ...prev]);
    recordAudit({
      facilityId: user.assignedFacilityIds[0] ?? 'FAC-01',
      action: 'TECH_ISSUE_REPORTED',
      module: 'Technical Issues',
      recordType: 'TechnicalIssue',
      recordId: newIss.id,
      result: 'Success',
      detail: `Reported ${newIss.priority} issue for ${newIss.deviceId}.`,
    });
    pushToast({ type: 'success', title: 'Technical Issue Reported', message: `${newIss.id} escalated to Technical Support.` });
    setDescription('');
  };

  const advanceStatus = (id: string) => {
    setIssues((prev) =>
      prev.map((iss) =>
        iss.id === id
          ? { ...iss, status: iss.status === 'Open' ? 'In Progress' : 'Closed' }
          : iss
      )
    );
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <form onSubmit={handleSubmit} className="sc-card" style={{ display: 'flex', flexDirection: 'column', gap: 12, maxWidth: 640 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <AlertTriangle size={18} style={{ color: 'var(--color-warning)' }} />
          <h2>{isReportMode ? 'Report Technical Issue to Support' : 'Report or Track Technical Issue'}</h2>
        </div>
        <div className="sc-grid-2">
          <label className="sc-field">
            <span className="sc-label">Device</span>
            <select className="sc-select" value={deviceId || scopedDevices[0]?.id || ''} onChange={(e) => setDeviceId(e.target.value)}>
              {scopedDevices.map((d) => <option key={d.id} value={d.id}>{d.id} — {d.name}</option>)}
            </select>
          </label>
          <label className="sc-field">
            <span className="sc-label">Priority</span>
            <select className="sc-select" value={priority} onChange={(e) => setPriority(e.target.value as typeof priority)}>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </label>
        </div>
        <label className="sc-field">
          <span className="sc-label">Issue Description *</span>
          <textarea className="sc-textarea" rows={3} value={description} onChange={(e) => setDescription(e.target.value)} required placeholder="Describe sensor, battery, or connectivity issue..." />
        </label>
        <div><button type="submit" className="btn btn-primary">Submit Technical Issue</button></div>
      </form>

      <div className="sc-card">
        <h3 style={{ marginBottom: 12 }}>Technical Issue Queue ({issues.length})</h3>
        <div className="sc-table-wrap">
          <table className="sc-table">
            <thead><tr><th>ID</th><th>Device</th><th>Priority</th><th>Status</th><th>Reported By</th><th>Description</th>{user.role === 'technical_support' && <th>Action</th>}</tr></thead>
            <tbody>
              {issues.map((iss) => (
                <tr key={iss.id}>
                  <td><strong>{iss.id}</strong></td>
                  <td>{iss.deviceId}</td>
                  <td>{iss.priority}</td>
                  <td><span className={`sc-badge ${iss.status === 'Closed' ? 'sc-badge-success' : iss.status === 'In Progress' ? 'sc-badge-info' : 'sc-badge-warning'}`}>{iss.status}</span></td>
                  <td>{iss.reportedBy}</td>
                  <td>{iss.description}</td>
                  {user.role === 'technical_support' && (
                    <td>
                      {iss.status !== 'Closed' && (
                        <button type="button" className="btn btn-secondary btn-sm" onClick={() => advanceStatus(iss.id)}>
                          {iss.status === 'Open' ? 'Start Work' : 'Close'}
                        </button>
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
