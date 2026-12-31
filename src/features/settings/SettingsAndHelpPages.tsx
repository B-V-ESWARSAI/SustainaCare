import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { HelpCircle, Lock, Moon, Settings, Sun } from 'lucide-react';
import { useAuth } from '../../app/providers/AuthProvider';

export const SettingsPage: React.FC = () => {
  const { user, theme, toggleTheme, setSessionExpired, pushToast } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const tab = (searchParams.get('tab') as 'account' | 'preferences' | 'security') || 'account';
  const [timezone, setTimezone] = useState('Asia/Kolkata (IST)');

  if (!user) return null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div className="sc-tabs" role="tablist">
        <button type="button" role="tab" aria-selected={tab === 'account'} className="sc-tab" onClick={() => setSearchParams({ tab: 'account' })}>
          Account Settings
        </button>
        <button type="button" role="tab" aria-selected={tab === 'preferences'} className="sc-tab" onClick={() => setSearchParams({ tab: 'preferences' })}>
          Preferences
        </button>
        <button type="button" role="tab" aria-selected={tab === 'security'} className="sc-tab" onClick={() => setSearchParams({ tab: 'security' })}>
          Security
        </button>
      </div>

      {tab === 'account' && (
        <div className="sc-card" style={{ display: 'flex', flexDirection: 'column', gap: 12, maxWidth: 560 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Settings size={18} style={{ color: 'var(--color-primary)' }} />
            <h3>Account Settings</h3>
          </div>
          <div className="sc-kv-grid" style={{ fontSize: 13 }}>
            <div className="sc-card-alt"><span>Name</span><div style={{ fontWeight: 700 }}>{user.name}</div></div>
            <div className="sc-card-alt"><span>Email</span><div style={{ fontWeight: 700 }}>{user.email}</div></div>
            <div className="sc-card-alt"><span>Department</span><div style={{ fontWeight: 700 }}>{user.department}</div></div>
            <div className="sc-card-alt"><span>Account Status</span><div style={{ fontWeight: 700 }}>{user.status}</div></div>
          </div>
        </div>
      )}

      {tab === 'preferences' && (
        <div className="sc-card" style={{ display: 'flex', flexDirection: 'column', gap: 14, maxWidth: 560 }}>
          <h3>Display &amp; Timezone Preferences</h3>
          <div className="sc-card-alt" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <strong>Theme</strong>
              <div style={{ fontSize: 12.5, color: 'var(--color-text-secondary)' }}>
                {theme === 'light' ? 'Emerald Cream (Light)' : 'Burgundy Maroon (Dark)'}
              </div>
            </div>
            <button type="button" className="btn btn-secondary btn-sm" onClick={toggleTheme}>
              {theme === 'light' ? <Moon size={15} /> : <Sun size={15} />} Toggle
            </button>
          </div>
          <label className="sc-field">
            <span className="sc-label">Timezone (SUP-020)</span>
            <select className="sc-select" value={timezone} onChange={(e) => setTimezone(e.target.value)}>
              <option value="Asia/Kolkata (IST)">Asia/Kolkata (IST)</option>
              <option value="UTC">UTC</option>
            </select>
          </label>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            style={{ alignSelf: 'flex-start' }}
            onClick={() => pushToast({ type: 'success', title: 'Preferences Saved (Demo)', message: `Timezone set to ${timezone}.` })}
          >
            Save Preferences
          </button>
        </div>
      )}

      {tab === 'security' && (
        <div className="sc-card" style={{ display: 'flex', flexDirection: 'column', gap: 12, maxWidth: 560 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Lock size={18} style={{ color: 'var(--color-primary)' }} />
            <h3>Security &amp; Session Management</h3>
          </div>
          <p style={{ fontSize: 13, color: 'var(--color-text-secondary)' }}>
            Multi-Factor Authentication: <strong>{user.mfaEnabled ? 'Enabled' : 'Not configured (GAP-044 TBC)'}</strong>
          </p>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => {
                setSessionExpired(true);
                navigate('/session-expired');
              }}
            >
              Test Session Timeout
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => navigate('/reset-password')}
            >
              Change Password
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export const HelpPage: React.FC = () => {
  const { pushToast } = useAuth();
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div className="sc-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <HelpCircle size={20} style={{ color: 'var(--color-primary)' }} />
          <h2>Help &amp; Support</h2>
        </div>
        <div className="sc-grid-2">
          <div className="sc-card-alt">
            <strong>Why are bed/wheelchair movement controls not on the website?</strong>
            <p style={{ fontSize: 13, color: 'var(--color-text-secondary)', marginTop: 4 }}>
              Per SRS safety rules (WEB-SEC-014), physical mobility and bed-to-wheelchair conversion
              are excluded from the website and restricted to on-device hardware and authorized
              mobile control.
            </p>
          </div>
          <div className="sc-card-alt">
            <strong>Why does an alert stay open after acknowledgement?</strong>
            <p style={{ fontSize: 13, color: 'var(--color-text-secondary)', marginTop: 4 }}>
              Acknowledging an alert only records that it was seen; resolution happens separately
              once the underlying condition is addressed.
            </p>
          </div>
        </div>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!subject.trim() || !message.trim()) return;
          pushToast({ type: 'success', title: 'Support Request Logged (Demo)', message: `Subject: ${subject}` });
          setSubject('');
          setMessage('');
        }}
        className="sc-card"
        style={{ display: 'flex', flexDirection: 'column', gap: 12, maxWidth: 600 }}
      >
        <h3>Submit Support Request</h3>
        <label className="sc-field">
          <span className="sc-label">Subject *</span>
          <input className="sc-input" value={subject} onChange={(e) => setSubject(e.target.value)} required />
        </label>
        <label className="sc-field">
          <span className="sc-label">Description *</span>
          <textarea className="sc-textarea" rows={3} value={message} onChange={(e) => setMessage(e.target.value)} required />
        </label>
        <div><button type="submit" className="btn btn-primary">Send Request</button></div>
      </form>
    </div>
  );
};
