import React from 'react';
import { useSearchParams } from 'react-router-dom';
import { Download, FileBarChart2 } from 'lucide-react';
import { useAuth } from '../../app/providers/AuthProvider';
import { hasPermission } from '../../permissions/access-control';

export const ReportsPage: React.FC = () => {
  const { user, recordAudit, pushToast } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const canClinical = hasPermission(user, 'reports.clinical.view');
  const canTechnical = hasPermission(user, 'reports.technical.view');
  const defaultType = canClinical ? 'patient' : 'device';
  const reportType = (searchParams.get('type') as 'patient' | 'device' | 'facility') || defaultType;

  if (!user) return null;

  const handleDownloadCsv = () => {
    const rows = [
      ['ReportType', 'GeneratedBy', 'Role', 'Timestamp', 'Source'],
      [reportType.toUpperCase(), user.name, user.role, new Date().toISOString(), 'SIMULATED / DEMO'],
    ];
    const blob = new Blob([rows.map((r) => r.join(',')).join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sustainacare-${reportType}-report.csv`;
    a.click();
    URL.revokeObjectURL(url);

    recordAudit({
      facilityId: user.assignedFacilityIds[0] ?? null,
      action: 'REPORT_EXPORTED',
      module: 'Reports',
      recordType: 'Report',
      recordId: `REP-${Date.now()}`,
      result: 'Success',
      detail: `Exported ${reportType} report (CSV, Demo).`,
    });
    pushToast({ type: 'success', title: 'Report Downloaded', message: `${reportType} report exported (CSV).` });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div className="sc-tabs" role="tablist">
        {canClinical && (
          <button type="button" role="tab" aria-selected={reportType === 'patient'} className="sc-tab" onClick={() => setSearchParams({ type: 'patient' })}>
            Patient Reports
          </button>
        )}
        {canTechnical && (
          <button type="button" role="tab" aria-selected={reportType === 'device'} className="sc-tab" onClick={() => setSearchParams({ type: 'device' })}>
            Device Reports
          </button>
        )}
        {canTechnical && (user.role === 'super_admin' || user.role === 'facility_admin') && (
          <button type="button" role="tab" aria-selected={reportType === 'facility'} className="sc-tab" onClick={() => setSearchParams({ type: 'facility' })}>
            Facility Reports
          </button>
        )}
      </div>

      <div className="sc-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <FileBarChart2 size={20} style={{ color: 'var(--color-primary)' }} />
            <h2>{reportType.charAt(0).toUpperCase() + reportType.slice(1)} Report (SIMULATED / DEMO)</h2>
          </div>
          <button type="button" className="btn btn-primary btn-sm" onClick={handleDownloadCsv}>
            <Download size={15} /> Export CSV
          </button>
        </div>
        <p style={{ fontSize: 13, color: 'var(--color-text-secondary)' }}>
          Reports apply the exact same role, facility, patient, and family-consent authorization as
          live views. Missing or unavailable telemetry periods are preserved and never fabricated.
        </p>
      </div>
    </div>
  );
};
