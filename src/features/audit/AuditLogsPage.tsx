import React from 'react';
import { useSearchParams } from 'react-router-dom';
import { FileClock } from 'lucide-react';
import { useAuth } from '../../app/providers/AuthProvider';

export const AuditLogsPage: React.FC = () => {
  const { user, auditLogs } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const tab = (searchParams.get('tab') as 'user' | 'system' | 'access') || 'user';

  if (!user) return null;

  const scopedLogs =
    user.role === 'super_admin'
      ? auditLogs
      : auditLogs.filter((l) => !l.facilityId || user.assignedFacilityIds.includes(l.facilityId));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div className="sc-tabs" role="tablist">
        <button type="button" role="tab" aria-selected={tab === 'user'} className="sc-tab" onClick={() => setSearchParams({ tab: 'user' })}>
          User Activity
        </button>
        <button type="button" role="tab" aria-selected={tab === 'system'} className="sc-tab" onClick={() => setSearchParams({ tab: 'system' })}>
          System Activity
        </button>
        <button type="button" role="tab" aria-selected={tab === 'access'} className="sc-tab" onClick={() => setSearchParams({ tab: 'access' })}>
          Access History
        </button>
      </div>

      <div className="sc-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <FileClock size={18} style={{ color: 'var(--color-primary)' }} />
          <h2>Audit &amp; Activity Logs ({scopedLogs.length})</h2>
        </div>
        <div className="sc-table-wrap">
          <table className="sc-table">
            <thead>
              <tr><th>Timestamp</th><th>Actor</th><th>Action</th><th>Module</th><th>Result</th><th>Detail</th></tr>
            </thead>
            <tbody>
              {scopedLogs.map((l) => (
                <tr key={l.id}>
                  <td className="tabular-nums">{l.timestamp}</td>
                  <td><strong>{l.userName}</strong> ({l.role})</td>
                  <td><code>{l.action}</code></td>
                  <td>{l.module}</td>
                  <td><span className={`sc-badge ${l.result === 'Success' ? 'sc-badge-success' : 'sc-badge-error'}`}>{l.result}</span></td>
                  <td>{l.detail}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
