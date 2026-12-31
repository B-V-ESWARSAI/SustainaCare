import React from 'react';
import { useSearchParams } from 'react-router-dom';
import { CheckCircle2, Info } from 'lucide-react';
import { useAuth } from '../../app/providers/AuthProvider';
import { canAccessAlert, hasPermission } from '../../permissions/access-control';
import { EmptyState } from '../../components/feedback/SystemStates';

export const AlertsPage: React.FC = () => {
  const { user, alerts, familyLinks, acknowledgeAlert } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const tab =
    (searchParams.get('tab') as 'active' | 'acknowledged' | 'resolved' | 'history') ||
    'active';

  if (!user) return null;

  const scopedAlerts = alerts.filter((a) => canAccessAlert(user, a, familyLinks));
  const filteredAlerts = scopedAlerts.filter((a) => {
    if (tab === 'active') return a.status === 'Active';
    if (tab === 'acknowledged') return a.status === 'Acknowledged';
    if (tab === 'resolved') return a.status === 'Resolved';
    return true;
  });

  const canAck = hasPermission(user, 'alerts.acknowledge');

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
          <strong>Alert Lifecycle Rule:</strong> Acknowledging an alert only indicates that the
          alert has been seen. It never automatically marks the underlying clinical or device issue
          as resolved.
        </div>
      </div>

      <div className="sc-tabs" role="tablist">
        <button type="button" role="tab" aria-selected={tab === 'active'} className="sc-tab" onClick={() => setSearchParams({ tab: 'active' })}>
          Active Alerts ({scopedAlerts.filter((a) => a.status === 'Active').length})
        </button>
        <button type="button" role="tab" aria-selected={tab === 'acknowledged'} className="sc-tab" onClick={() => setSearchParams({ tab: 'acknowledged' })}>
          Acknowledged ({scopedAlerts.filter((a) => a.status === 'Acknowledged').length})
        </button>
        <button type="button" role="tab" aria-selected={tab === 'resolved'} className="sc-tab" onClick={() => setSearchParams({ tab: 'resolved' })}>
          Resolved ({scopedAlerts.filter((a) => a.status === 'Resolved').length})
        </button>
        <button type="button" role="tab" aria-selected={tab === 'history'} className="sc-tab" onClick={() => setSearchParams({ tab: 'history' })}>
          Alert History ({scopedAlerts.length})
        </button>
      </div>

      {filteredAlerts.length === 0 ? (
        <EmptyState
          title="No Alerts in This View"
          description="There are no alerts matching this status in your authorized scope."
        />
      ) : (
        <div className="sc-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {filteredAlerts.map((a) => (
            <div key={a.id} className="sc-card-alt" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                  <span className={`sc-badge ${a.severity === 'Emergency' ? 'sc-badge-critical' : a.severity === 'Critical' ? 'sc-badge-error' : 'sc-badge-warning'}`}>
                    {a.severity}
                  </span>
                  <span className="sc-badge sc-badge-neutral">{a.category}</span>
                  <span className={`sc-badge ${a.status === 'Acknowledged' ? 'sc-badge-info' : a.status === 'Resolved' ? 'sc-badge-success' : 'sc-badge-warning'}`}>
                    {a.status}
                  </span>
                </div>
                <span className="tabular-nums" style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>
                  {a.deviceId} · {a.timestamp}
                </span>
              </div>
              <p style={{ fontSize: 13.5 }}>{a.description}</p>
              {a.acknowledgedBy && (
                <div style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>
                  Acknowledged by {a.acknowledgedBy} at {a.acknowledgedAt} (Underlying issue: {a.underlyingIssueActive ? 'Active' : 'Resolved'})
                </div>
              )}
              {canAck && a.status === 'Active' && (
                <div>
                  <button type="button" className="btn btn-primary btn-sm" onClick={() => acknowledgeAlert(a.id)}>
                    <CheckCircle2 size={14} /> Acknowledge Alert
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
