import React from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Info,
  ShieldAlert,
  Wifi,
  WifiOff,
  XCircle,
} from 'lucide-react';
import type {
  AlertLifecycle,
  AlertSeverity,
  ConnectivityStatus,
  DataValidity,
} from '../types/sustainacare';

export const ConnectivityBadge: React.FC<{ status: ConnectivityStatus }> = ({ status }) => {
  if (status === 'Connected') {
    return (
      <span className="sc-badge sc-badge-success">
        <Wifi size={13} aria-hidden="true" />
        Connected
      </span>
    );
  }
  if (status === 'Intermittent') {
    return (
      <span className="sc-badge sc-badge-warning">
        <AlertTriangle size={13} aria-hidden="true" />
        Intermittent
      </span>
    );
  }
  return (
    <span className="sc-badge sc-badge-error">
      <WifiOff size={13} aria-hidden="true" />
      Disconnected
    </span>
  );
};

export const ValidityBadge: React.FC<{ validity: DataValidity }> = ({ validity }) => {
  switch (validity) {
    case 'Valid':
      return (
        <span className="sc-badge sc-badge-success">
          <CheckCircle2 size={13} aria-hidden="true" />
          Valid
        </span>
      );
    case 'Stale':
      return (
        <span className="sc-badge sc-badge-warning">
          <Clock size={13} aria-hidden="true" />
          Stale Data
        </span>
      );
    case 'Invalid / Motion Artifact':
      return (
        <span className="sc-badge sc-badge-warning">
          <AlertTriangle size={13} aria-hidden="true" />
          Invalid · Motion Artifact
        </span>
      );
    case 'Sensor Unavailable':
      return (
        <span className="sc-badge sc-badge-neutral">
          <Info size={13} aria-hidden="true" />
          Sensor Unavailable
        </span>
      );
    case 'Sensor Fault':
      return (
        <span className="sc-badge sc-badge-error">
          <XCircle size={13} aria-hidden="true" />
          Sensor Fault
        </span>
      );
  }
};

export const SeverityBadge: React.FC<{ severity: AlertSeverity }> = ({ severity }) => {
  if (severity === 'Emergency') {
    return (
      <span className="sc-badge sc-badge-critical">
        <AlertOctagon size={13} aria-hidden="true" />
        Emergency
      </span>
    );
  }
  if (severity === 'Critical') {
    return (
      <span className="sc-badge sc-badge-error">
        <ShieldAlert size={13} aria-hidden="true" />
        Critical
      </span>
    );
  }
  return (
    <span className="sc-badge sc-badge-warning">
      <AlertTriangle size={13} aria-hidden="true" />
      Warning
    </span>
  );
};

export const LifecycleBadge: React.FC<{ state: AlertLifecycle }> = ({ state }) => {
  switch (state) {
    case 'Resolved':
      return <span className="sc-badge sc-badge-success">Resolved</span>;
    case 'Acknowledged':
      return <span className="sc-badge sc-badge-info">Acknowledged</span>;
    case 'Viewed':
      return <span className="sc-badge sc-badge-warning">Viewed (Unacknowledged)</span>;
    case 'Delivered':
      return <span className="sc-badge sc-badge-error">Delivered (Unviewed)</span>;
    default:
      return <span className="sc-badge sc-badge-neutral">{state}</span>;
  }
};

export const ReadOnlyControlNotice: React.FC<{ compact?: boolean }> = ({ compact }) => (
  <div
    role="note"
    style={{
      display: 'flex',
      alignItems: 'flex-start',
      gap: 10,
      padding: compact ? '10px 14px' : '12px 16px',
      borderRadius: 'var(--radius-md)',
      backgroundColor: 'var(--color-info-bg)',
      color: 'var(--color-info-fg)',
      border: '1px solid color-mix(in srgb, var(--color-info) 35%, transparent)',
      fontSize: 13,
    }}
  >
    <Info size={18} style={{ flexShrink: 0, marginTop: 1 }} aria-hidden="true" />
    <div>
      <strong>Read-Only Monitoring Boundary (SRS v1.2):</strong> Operating mode and
      bed-to-wheelchair conversion states are displayed for monitoring only. Motor movement,
      conversion, speed, direction, brakes, and physical emergency-stop controls are disabled on
      the website and restricted to on-device hardware / authorized mobile control.
    </div>
  </div>
);

export const NonClinicalDisclaimer: React.FC = () => (
  <div
    role="note"
    style={{
      display: 'flex',
      alignItems: 'flex-start',
      gap: 10,
      padding: '12px 16px',
      borderRadius: 'var(--radius-md)',
      backgroundColor: 'var(--color-warning-bg)',
      color: 'var(--color-warning-fg)',
      border: '1px solid color-mix(in srgb, var(--color-warning) 35%, transparent)',
      fontSize: 13,
    }}
  >
    <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: 1 }} aria-hidden="true" />
    <div>
      <strong>Prototype / Non-Clinical Telemetry Notice:</strong> Heart rate, SpO₂, temperature,
      presence/load, motion/orientation, and fall/abnormal-movement indications are assistive
      monitoring signals and are not clinically validated diagnostic measurements. Do not use as
      the sole basis for clinical decisions.
    </div>
  </div>
);
