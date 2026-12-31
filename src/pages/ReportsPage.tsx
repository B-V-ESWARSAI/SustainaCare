import React, { useState } from 'react';
import { CheckCircle2, Download, Eye, FileText, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ROLE_MATRIX } from '../data/rbac';
import type { ExportRecord } from '../types/sustainacare';

type ReportTab = 'overview' | 'generate' | 'history';

export const ReportsPage: React.FC = () => {
  const { user, authorizedDevices, authorizedAlerts, exportsList, addExportRecord, showToast } = useApp();
  const [tab, setTab] = useState<ReportTab>('overview');
  const [reportType, setReportType] = useState<ExportRecord['reportType']>('Device Report');
  const [deviceId, setDeviceId] = useState<string>('All Assigned');
  const [dateRange, setDateRange] = useState('2026-12-08 to 2026-12-15');
  const [format, setFormat] = useState<'CSV' | 'PDF'>('CSV');
  const [privacyChecked, setPrivacyChecked] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);

  if (!user) return null;
  const perms = ROLE_MATRIX[user.role].permissions;

  const handleGenerate = () => {
    if (reportType === 'Health Report' && !perms.exportHealth) {
      showToast({
        type: 'error',
        title: 'Export blocked (RBAC)',
        message: 'Your role is not authorized to export patient health telemetry.',
      });
      return;
    }
    if (!privacyChecked) {
      showToast({
        type: 'error',
        title: 'Privacy check required',
        message: 'Confirm patient/device data privacy compliance before exporting.',
      });
      return;
    }

    addExportRecord({
      reportType,
      deviceId,
      dateRange,
      format,
      requestedBy: user.name,
      privacyVerified: true,
      status: 'Completed',
    });

    if (format === 'CSV') {
      const csvRows = [
        ['ReportType', 'DeviceID', 'DateRange', 'GeneratedBy', 'Timestamp'],
        [reportType, deviceId, dateRange, user.name, '2026-12-15 21:04:20 IST'],
      ];
      const blob = new Blob([csvRows.map((r) => r.join(',')).join('\n')], {
        type: 'text/csv;charset=utf-8;',
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `sustainacare-${reportType.toLowerCase().replace(/\s+/g, '-')}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div className="sc-tabs" role="tablist" aria-label="Reports sections">
        <button type="button" role="tab" aria-selected={tab === 'overview'} className="sc-tab" onClick={() => setTab('overview')}>
          Reports Overview <span style={{ fontSize: 10.5, opacity: 0.7 }}>REPORT-01</span>
        </button>
        <button type="button" role="tab" aria-selected={tab === 'generate'} className="sc-tab" onClick={() => setTab('generate')}>
          Generate &amp; Export <span style={{ fontSize: 10.5, opacity: 0.7 }}>REPORT-02..07</span>
        </button>
        <button type="button" role="tab" aria-selected={tab === 'history'} className="sc-tab" onClick={() => setTab('history')}>
          Export History <span style={{ fontSize: 10.5, opacity: 0.7 }}>REPORT-08</span>
        </button>
      </div>

      {tab === 'overview' && (
        <div className="sc-grid-3">
          {[
            {
              code: 'REPORT-04',
              title: 'Health Report',
              desc: 'Telemetry summary for Heart Rate, SpO₂, Temperature, and Presence/Load (non-clinical).',
              allowed: perms.exportHealth,
            },
            {
              code: 'REPORT-05',
              title: 'Device Report',
              desc: 'Connectivity, battery health, operating state, and conversion transition summary.',
              allowed: true,
            },
            {
              code: 'REPORT-06',
              title: 'Alert Report',
              desc: 'Emergency, Critical, and Warning alert volumes, acknowledgements, and fault recovery.',
              allowed: true,
            },
          ].map((r) => (
            <div key={r.code} className="sc-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <FileText size={20} style={{ color: 'var(--color-primary)' }} />
                <span className="sc-badge sc-badge-neutral">{r.code}</span>
              </div>
              <h3>{r.title}</h3>
              <p style={{ fontSize: 13, color: 'var(--color-text-secondary)', flex: 1 }}>{r.desc}</p>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                disabled={!r.allowed}
                onClick={() => {
                  setReportType(r.title as ExportRecord['reportType']);
                  setTab('generate');
                }}
              >
                {r.allowed ? 'Configure Report' : 'Restricted for Role'}
              </button>
            </div>
          ))}
        </div>
      )}

      {tab === 'generate' && (
        <div className="sc-grid-2" style={{ alignItems: 'start' }}>
          <div className="sc-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <h2>Generate Report (REPORT-02)</h2>
            <div className="sc-field">
              <label className="sc-label" htmlFor="rep-type">Report Type</label>
              <select
                id="rep-type"
                className="sc-select"
                value={reportType}
                onChange={(e) => setReportType(e.target.value as ExportRecord['reportType'])}
              >
                {perms.exportHealth && <option value="Health Report">Health Report (REPORT-04)</option>}
                <option value="Device Report">Device Report (REPORT-05)</option>
                <option value="Alert Report">Alert Report (REPORT-06)</option>
                {perms.diagnostics && <option value="Technical Diagnostics">Technical Diagnostics</option>}
              </select>
            </div>

            <div className="sc-field">
              <label className="sc-label" htmlFor="rep-dev">Device Scope</label>
              <select
                id="rep-dev"
                className="sc-select"
                value={deviceId}
                onChange={(e) => setDeviceId(e.target.value)}
              >
                <option value="All Assigned">All Assigned Devices ({authorizedDevices.length})</option>
                {authorizedDevices.map((d) => (
                  <option key={d.id} value={d.id}>{d.id} — {d.name}</option>
                ))}
              </select>
            </div>

            <div className="sc-field">
              <label className="sc-label" htmlFor="rep-range">Date Range</label>
              <input
                id="rep-range"
                type="text"
                className="sc-input"
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value)}
              />
            </div>

            <div className="sc-field">
              <label className="sc-label" htmlFor="rep-format">Output Format</label>
              <select
                id="rep-format"
                className="sc-select"
                value={format}
                onChange={(e) => setFormat(e.target.value as 'CSV' | 'PDF')}
              >
                <option value="CSV">CSV (Spreadsheet Data)</option>
                <option value="PDF">PDF (Formatted Summary)</option>
              </select>
            </div>

            <label
              className="sc-card-alt"
              style={{ display: 'flex', gap: 10, alignItems: 'flex-start', cursor: 'pointer', fontSize: 13 }}
            >
              <input
                type="checkbox"
                checked={privacyChecked}
                onChange={(e) => setPrivacyChecked(e.target.checked)}
                style={{ width: 18, height: 18, marginTop: 2 }}
              />
              <span>
                <strong>Privacy Verification (SRS v1.2):</strong> I confirm this export is authorized for clinical/operational review and will be handled according to patient-data privacy policy.
              </span>
            </label>

            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button type="button" className="btn btn-secondary" onClick={() => setPreviewOpen(true)}>
                <Eye size={16} /> Preview (REPORT-03)
              </button>
              <button type="button" className="btn btn-primary" onClick={handleGenerate}>
                <Download size={16} /> Generate &amp; Download
              </button>
            </div>
          </div>

          <div className="sc-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <h3>Report Preview (REPORT-03)</h3>
            {!previewOpen ? (
              <div style={{ color: 'var(--color-text-secondary)', fontSize: 13, padding: '16px 0' }}>
                Click <strong>Preview</strong> to inspect the report structure before exporting.
              </div>
            ) : (
              <div className="sc-card-alt" style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 13 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <strong>{reportType}</strong>
                  <span className="sc-badge sc-badge-info">{format}</span>
                </div>
                <div>Scope: {deviceId} · Period: {dateRange}</div>
                <div>Authorized Devices Included: {authorizedDevices.length}</div>
                <div>Alerts Summarized: {authorizedAlerts.length}</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--color-success-fg)' }}>
                  <ShieldCheck size={15} /> Privacy Check: {privacyChecked ? 'Verified' : 'Pending confirmation'}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'history' && (
        <div className="sc-card">
          <h2 style={{ marginBottom: 12 }}>Export History (REPORT-08)</h2>
          <div className="sc-table-wrap">
            <table className="sc-table">
              <thead>
                <tr>
                  <th>Export ID</th>
                  <th>Report Type</th>
                  <th>Device</th>
                  <th>Format</th>
                  <th>Requested By</th>
                  <th>Timestamp</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {exportsList.map((ex) => (
                  <tr key={ex.id}>
                    <td><strong>{ex.id}</strong></td>
                    <td>{ex.reportType}</td>
                    <td>{ex.deviceId}</td>
                    <td>{ex.format}</td>
                    <td>{ex.requestedBy}</td>
                    <td className="tabular-nums">{ex.requestedAt}</td>
                    <td>
                      <span className="sc-badge sc-badge-success">
                        <CheckCircle2 size={13} /> {ex.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
