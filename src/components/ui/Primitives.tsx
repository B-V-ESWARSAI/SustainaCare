import React from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Info,
  Wifi,
  WifiOff,
  XCircle,
} from 'lucide-react';
import type { ConnectivityStatus, DataValidity } from '../../types/domain';

export const Button: React.FC<
  React.ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: 'primary' | 'secondary' | 'outline' | 'danger' | 'ghost';
    size?: 'sm' | 'md' | 'lg';
  }
> = ({ variant = 'primary', size = 'md', className = '', children, ...rest }) => {
  const sizeClass = size === 'sm' ? 'btn-sm' : size === 'lg' ? 'btn-lg' : '';
  return (
    <button
      className={`btn btn-${variant} ${sizeClass} ${className}`.trim()}
      {...rest}
    >
      {children}
    </button>
  );
};

export const Card: React.FC<{
  alt?: boolean;
  className?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({ alt, className = '', style, children }) => (
  <div className={`${alt ? 'sc-card-alt' : 'sc-card'} ${className}`.trim()} style={style}>
    {children}
  </div>
);

export const ConnectivityBadge: React.FC<{ status: ConnectivityStatus }> = ({ status }) => {
  if (status === 'Connected') {
    return (
      <span className="sc-badge sc-badge-success">
        <Wifi size={13} aria-hidden="true" /> Connected
      </span>
    );
  }
  if (status === 'Intermittent') {
    return (
      <span className="sc-badge sc-badge-warning">
        <AlertTriangle size={13} aria-hidden="true" /> Intermittent
      </span>
    );
  }
  return (
    <span className="sc-badge sc-badge-error">
      <WifiOff size={13} aria-hidden="true" /> Disconnected
    </span>
  );
};

export const ValidityBadge: React.FC<{ validity: DataValidity }> = ({ validity }) => {
  switch (validity) {
    case 'Valid':
      return (
        <span className="sc-badge sc-badge-success">
          <CheckCircle2 size={13} aria-hidden="true" /> Valid
        </span>
      );
    case 'Stale':
      return (
        <span className="sc-badge sc-badge-warning">
          <Clock size={13} aria-hidden="true" /> Stale Data
        </span>
      );
    case 'Invalid':
      return (
        <span className="sc-badge sc-badge-warning">
          <AlertTriangle size={13} aria-hidden="true" /> Invalid Reading
        </span>
      );
    case 'Unavailable':
      return (
        <span className="sc-badge sc-badge-neutral">
          <Info size={13} aria-hidden="true" /> Unavailable
        </span>
      );
    case 'Fault':
      return (
        <span className="sc-badge sc-badge-error">
          <XCircle size={13} aria-hidden="true" /> Sensor Fault
        </span>
      );
  }
};

export const Breadcrumbs: React.FC<{
  items: { label: string; to?: string }[];
}> = ({ items }) => (
  <nav aria-label="Breadcrumb" style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13 }}>
    {items.map((item, idx) => {
      const isLast = idx === items.length - 1;
      return (
        <React.Fragment key={item.label}>
          {idx > 0 && <ChevronRight size={14} aria-hidden="true" style={{ color: 'var(--color-text-secondary)' }} />}
          {isLast || !item.to ? (
            <span aria-current={isLast ? 'page' : undefined} style={{ fontWeight: isLast ? 600 : 400 }}>
              {item.label}
            </span>
          ) : (
            <Link to={item.to}>{item.label}</Link>
          )}
        </React.Fragment>
      );
    })}
  </nav>
);

export const Pagination: React.FC<{
  page: number;
  totalPages: number;
  onPageChange: (p: number) => void;
}> = ({ page, totalPages, onPageChange }) => (
  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
    <span style={{ fontSize: 13, color: 'var(--color-text-secondary)' }}>
      Page {page} of {Math.max(1, totalPages)}
    </span>
    <div style={{ display: 'flex', gap: 8 }}>
      <Button
        variant="outline"
        size="sm"
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
      >
        <ChevronLeft size={15} /> Previous
      </Button>
      <Button
        variant="outline"
        size="sm"
        disabled={page >= totalPages}
        onClick={() => onPageChange(page + 1)}
      >
        Next <ChevronRight size={15} />
      </Button>
    </div>
  </div>
);
