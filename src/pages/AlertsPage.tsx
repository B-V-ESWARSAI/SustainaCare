import React, { useState } from 'react';
import { CheckCircle2, Eye, Info } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { FAULT_HISTORY } from '../data/mockData';
import { ROLE_MATRIX } from '../data/rbac';
import type { AlertRecord } from '../types/sustainacare';
import { LifecycleBadge, SeverityBadge } from '../components/StatusBadges';
import { EmptyStateCard, LoadingSkeletonView, SystemStateScreen } from '../components/SystemStates';

type AlertTab =
  | 'active'
  | 'emergency'
  | 'critical'
  | 'warning'
  | 'notifications'
  | 'resolutions';

export const AlertsPage: React.FC = () => {
  const { user, authorizedAlerts, markAlertViewed, acknowledgeAlert, simState } = useApp();
  const [tab, setTab] = useState<AlertTab>('active');
  const [selectedAlert, setSelectedAlert] = useState<AlertRecord | null>(null);
  const [ackTarget, setAckTarget] = useState<AlertRecord | null>(null);
  const [ackNote, setAckNote] = useState('');

  if (!user) return null;
  if (simState === 'loading') return <LoadingSkeletonView />;
  if (simState === 'backend-unavailable') return <SystemStateScreen kind="backend-unavailable" />;

  const canAck = ROLE_MATRIX[user.role].permissions.acknowledgeAlerts;

  const filteredAlerts = authorizedAlerts.filter((a) => {
    if (tab === 'active') return a.lifecycleState !== 'Resolved';
    if (tab === 'emergency') return a.severity === 'Emergency' && a.lifecycleState !== 'Resolved';
    if (tab === 'critical') return a.severity === 'Critical' && a.lifecycleState !== 'Resolved';
    if (tab === 'warning') return a.severity === 'Warning' && a.lifecycleState !== 'Resolved';
    if (tab === 'notifications') return true;
    return false;
  });

  const handleSelectAlert = (a: AlertRecord) => {
    markAlertViewed(a.id);
    setSelectedAlert(a);
  };

  const tabs: { id: AlertTab; label: string; code: string }[] = [
    { id: 'active', label: 'Active Alerts', code: 'ALERT-01' },
    { id: 'emergency', label: 'Emergency', code: 'ALERT-03' },
    { id: 'critical', label: 'Critical', code: 'ALERT-04' },
    { id: 'warning', label: 'Warning', code: 'ALERT-05' },
    { id: 'notifications', label: 'Notification History', code: 'ALERT-07' },
    { id: 'resolutions', label: 'Fault Resolution History', code: 'ALERT-08' },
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
          <strong>Alert Lifecycle Policy (SRS v1.2):</strong> Viewing an alert does not
          acknowledge it. Acknowledging an alert does not resolve or clear the underlying device
          fault.
        </div>
      </div>

      <div className="sc-tabs" role="tablist" aria-label="Alert categories">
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

      {tab === 'resolutions' ? (
        <div className="sc-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <h2>Fault Resolution History (ALERT-08)</h2>
          <div className="sc-table-wrap">
            <table className="sc-table">
              <thead>
                <tr>
                  <th>Fault Code</th>
                  <th>Device</th>
                  <th>Subsystem</th>
                  <th>Status</th>
                  <th>Detected</th>
                  <th>Recovered</th>
                  <th>Summary</th>
                </tr>
              </thead>
              <tbody>
                {FAULT_HISTORY.map((f) => (
                  <tr key={f.id}>
                    <td><strong>{f.code}</strong></td>
                    <td>{f.deviceId}</td>
                    <td>{f.subsystem}</td>
                    <td>
                      <span className={`sc-badge ${f.status === 'Recovered' ? 'sc-badge-success' : 'sc-badge-error'}`}>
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
        </div>
      ) : (
        <div className="sc-grid-2" style={{ alignItems: 'start' }}>
          <div className="sc-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <h2>
              {tabs.find((t) => t.id === tab)?.label} ({filteredAlerts.length})
            </h2>
            {filteredAlerts.length === 0 ? (
              <EmptyStateCard
                title="No Active Alerts (STATE-04)"
                description="There are no alerts matching this severity or filter in your authorized scope."
              />
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {filteredAlerts.map((a) => (
                  <div
                    key={a.id}
                    className="sc-card-alt"
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 8,
                      borderColor:
                        selectedAlert?.id === a.id ? 'var(--color-primary)' : 'var(--color-border)',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
                      <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                        <SeverityBadge severity={a.severity} />
                        <LifecycleBadge state={a.lifecycleState} />
                      </div>
                      <span className="tabular-nums" style={{ fontSize: 11.5, color: 'var(--color-text-secondary)' }}>
                        {a.timestamp}
                      </span>
                    </div>
                    <div style={{ fontWeight: 700, fontSize: 14 }}>
                      {a.id} · {a.category} ({a.deviceId})
                    </div>
                    <div style={{ fontSize: 13, color: 'var(--color-text-secondary)' }}>
                      {a.description}
                    </div>
                    <div style={{ display: 'flex', gap: 8, marginTop: 4, flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => handleSelectAlert(a)}
                      >
                        <Eye size={14} /> View Details (ALERT-02)
                      </button>
                      {canAck &&
                        a.lifecycleState !== 'Acknowledged' &&
                        a.lifecycleState !== 'Resolved' && (
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            onClick={() => {
                              setAckTarget(a);
                              setAckNote('');
                            }}
                          >
                            <CheckCircle2 size={14} /> Acknowledge (ALERT-06)
                          </button>
                        )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* ALERT-02: Alert Details Panel */}
          <div className="sc-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <h3>Alert Details (ALERT-02)</h3>
            {!selectedAlert ? (
              <div style={{ padding: 20, color: 'var(--color-text-secondary)', fontSize: 13 }}>
                Select an alert on the left to inspect its full lifecycle, delivery state, and acknowledgement/resolution details.
              </div>
            ) : (
              (() => {
                const live = authorizedAlerts.find((x) => x.id === selectedAlert.id) ?? selectedAlert;
                return (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 13 }}>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      <SeverityBadge severity={live.severity} />
                      <LifecycleBadge state={live.lifecycleState} />
                    </div>
                    <div className="sc-card-alt" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                      <div><span style={{ color: 'var(--color-text-secondary)' }}>Alert ID:</span><br /><strong>{live.id}</strong></div>
                      <div><span style={{ color: 'var(--color-text-secondary)' }}>Category:</span><br /><strong>{live.category}</strong></div>
                      <div><span style={{ color: 'var(--color-text-secondary)' }}>Device ID:</span><br /><strong>{live.deviceId}</strong></div>
                      <div><span style={{ color: 'var(--color-text-secondary)' }}>Timestamp:</span><br /><strong className="tabular-nums">{live.timestamp}</strong></div>
                      <div><span style={{ color: 'var(--color-text-secondary)' }}>Delivery:</span><br /><strong>{live.deliveryStatus}</strong></div>
                      <div><span style={{ color: 'var(--color-text-secondary)' }}>Underlying Fault:</span><br /><strong>{live.underlyingFaultActive ? 'Still Active' : 'Cleared'}</strong></div>
                    </div>
                    <div>
                      <strong>Description</strong>
                      <p style={{ color: 'var(--color-text-secondary)', marginTop: 4 }}>{live.description}</p>
                    </div>
                    {live.acknowledgedBy && (
                      <div className="sc-card-alt">
                        <strong>Acknowledgement Details</strong>
                        <div>By: {live.acknowledgedBy} at {live.acknowledgedAt}</div>
                        {live.acknowledgementNote && <div>Note: {live.acknowledgementNote}</div>}
                      </div>
                    )}
                    {live.resolvedBy && (
                      <div className="sc-card-alt">
                        <strong>Resolution Details</strong>
                        <div>By: {live.resolvedBy} at {live.resolvedAt}</div>
                        {live.resolutionNote && <div>Note: {live.resolutionNote}</div>}
                      </div>
                    )}
                  </div>
                );
              })()
            )}
          </div>
        </div>
      )}

      {/* ALERT-06: Acknowledge Alert Modal */}
      {ackTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="ack-dialog-title"
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(20,18,16,0.55)',
            display: 'grid',
            placeItems: 'center',
            padding: 16,
            zIndex: 'var(--z-modal)',
          }}
        >
          <div className="sc-card" style={{ maxWidth: 460, width: '100%', display: 'flex', flexDirection: 'column', gap: 14 }}>
            <h3 id="ack-dialog-title">Acknowledge Alert {ackTarget.id} (ALERT-06)</h3>
            <p style={{ fontSize: 13, color: 'var(--color-text-secondary)' }}>
              Acknowledging confirms you have seen and are responding to this alert. It does not clear any active hardware fault.
            </p>
            <div className="sc-field">
              <label className="sc-label" htmlFor="ack-note">
                Acknowledgement Note
              </label>
              <textarea
                id="ack-note"
                className="sc-textarea"
                rows={3}
                placeholder="e.g., Attending bedside unit, checking sensor placement..."
                value={ackNote}
                onChange={(e) => setAckNote(e.target.value)}
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => setAckTarget(null)}>
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => {
                  acknowledgeAlert(ackTarget.id, ackNote);
                  setAckTarget(null);
                }}
              >
                Confirm Acknowledgement
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
