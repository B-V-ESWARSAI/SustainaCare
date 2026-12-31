import React from 'react';
import { Lock, Plug } from 'lucide-react';

export const IntegrationsPage: React.FC = () => (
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
      <Lock size={18} style={{ flexShrink: 0, marginTop: 1 }} />
      <div>
        <strong>Security Boundary (INT-001..015):</strong> Private Blynk tokens and IoT
        credentials must be held exclusively by backend services and are never exposed in the
        browser.
      </div>
    </div>

    <div className="sc-grid-3">
      {[
        { name: 'Blynk IoT Pipeline (GAP-029 TBC)', status: 'Simulated / Demo', detail: 'Method (REST polling vs webhook) pending confirmation.' },
        { name: 'Backend REST API Gateway', status: 'Mock Adapter Active', detail: 'VITE_USE_MOCK_API=true; ready for backend base URL.' },
        { name: 'Notification Delivery Service', status: 'In-App Demo', detail: 'Push/SMS/Email providers pending backend integration.' },
      ].map((item) => (
        <div key={item.name} className="sc-card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Plug size={18} style={{ color: 'var(--color-primary)' }} />
            <h3>{item.name}</h3>
          </div>
          <span className="sc-badge sc-badge-warning" style={{ alignSelf: 'flex-start' }}>{item.status}</span>
          <p style={{ fontSize: 13, color: 'var(--color-text-secondary)' }}>{item.detail}</p>
        </div>
      ))}
    </div>
  </div>
);
