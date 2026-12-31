import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Bell, CheckCheck } from 'lucide-react';
import { useAuth } from '../../app/providers/AuthProvider';
import { canAccessAlert } from '../../permissions/access-control';
import { EmptyState } from '../../components/feedback/SystemStates';

export const NotificationsPage: React.FC = () => {
  const { user, alerts, familyLinks, pushToast } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const tab = (searchParams.get('tab') as 'all' | 'unread' | 'preferences') || 'all';
  const [readIds, setReadIds] = useState<Record<string, boolean>>({});
  const [inAppEnabled, setInAppEnabled] = useState(true);
  const [emailEnabled, setEmailEnabled] = useState(false);

  if (!user) return null;

  const scopedNotifs = alerts
    .filter((a) => canAccessAlert(user, a, familyLinks))
    .map((a) => ({
      id: `NTF-${a.id}`,
      title: `${a.severity} ${a.category} Notice`,
      message: `${a.deviceId}: ${a.description}`,
      timestamp: a.timestamp,
      read: Boolean(readIds[a.id]) || a.status !== 'Active',
      rawAlertId: a.id,
    }));

  const visible = tab === 'unread' ? scopedNotifs.filter((n) => !n.read) : scopedNotifs;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div className="sc-tabs" role="tablist">
        <button type="button" role="tab" aria-selected={tab === 'all'} className="sc-tab" onClick={() => setSearchParams({ tab: 'all' })}>
          All Notifications ({scopedNotifs.length})
        </button>
        <button type="button" role="tab" aria-selected={tab === 'unread'} className="sc-tab" onClick={() => setSearchParams({ tab: 'unread' })}>
          Unread ({scopedNotifs.filter((n) => !n.read).length})
        </button>
        <button type="button" role="tab" aria-selected={tab === 'preferences'} className="sc-tab" onClick={() => setSearchParams({ tab: 'preferences' })}>
          Notification Preferences
        </button>
      </div>

      {tab === 'preferences' ? (
        <div className="sc-card" style={{ display: 'flex', flexDirection: 'column', gap: 12, maxWidth: 520 }}>
          <h3>Notification Preferences</h3>
          <label style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 14 }}>
            <input type="checkbox" checked={inAppEnabled} onChange={(e) => setInAppEnabled(e.target.checked)} />
            In-App Alert Notifications
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 14 }}>
            <input type="checkbox" checked={emailEnabled} onChange={(e) => setEmailEnabled(e.target.checked)} />
            Email Digest (TBC — requires backend mail service)
          </label>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            style={{ alignSelf: 'flex-start' }}
            onClick={() => pushToast({ type: 'success', title: 'Preferences Saved (Demo)', message: 'Notification preferences updated.' })}
          >
            Save Preferences
          </button>
        </div>
      ) : visible.length === 0 ? (
        <EmptyState title="No Notifications" description="You have no notifications matching this filter." />
      ) : (
        <div className="sc-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3><Bell size={16} style={{ marginRight: 6 }} /> Notifications</h3>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => {
                const next: Record<string, boolean> = {};
                scopedNotifs.forEach((n) => { next[n.rawAlertId] = true; });
                setReadIds(next);
              }}
            >
              <CheckCheck size={15} /> Mark All Read
            </button>
          </div>
          {visible.map((n) => (
            <div key={n.id} className="sc-card-alt" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: 13.5 }}>
                  {n.title} {!n.read && <span className="sc-badge sc-badge-info" style={{ marginLeft: 6 }}>Unread</span>}
                </div>
                <div style={{ fontSize: 13, color: 'var(--color-text-secondary)' }}>{n.message}</div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span className="tabular-nums" style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>{n.timestamp}</span>
                {!n.read && (
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => setReadIds((prev) => ({ ...prev, [n.rawAlertId]: true }))}
                  >
                    Mark Read
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
