import React, { useState } from 'react';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useAuth } from '../../app/providers/AuthProvider';
import { DEMO_TREND_SERIES } from '../../services/device/mockDataset';
import { canAccessDevice } from '../../permissions/access-control';
import { EmptyState } from '../../components/feedback/SystemStates';

export const HealthTrendsPage: React.FC = () => {
  const { user, devices, familyLinks } = useAuth();
  const [param, setParam] = useState<'hr' | 'spo2' | 'temp'>('hr');

  if (!user) return null;
  const visibleDevices = devices.filter((d) => canAccessDevice(user, d, familyLinks));

  if (visibleDevices.length === 0) {
    return (
      <EmptyState
        title="No Trend Data Available"
        description="No authorized devices or active sharing links are available for health trends."
      />
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div className="sc-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h2>Health Trends (SIMULATED / DEMO)</h2>
          <p style={{ fontSize: 13, color: 'var(--color-text-secondary)' }}>
            Historical parameter trends with accessible tabular summary.
          </p>
        </div>
        <select aria-label="Select parameter" className="sc-select" style={{ width: 'auto', minHeight: 40 }} value={param} onChange={(e) => setParam(e.target.value as typeof param)}>
          <option value="hr">Heart Rate (BPM)</option>
          <option value="spo2">SpO₂ (%)</option>
          <option value="temp">Temperature (°C)</option>
        </select>
      </div>

      <div className="sc-card" style={{ height: 300 }}>
        <ResponsiveContainer>
          <LineChart data={DEMO_TREND_SERIES}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--color-divider)" />
            <XAxis dataKey="time" stroke="var(--color-text-secondary)" fontSize={12} />
            <YAxis stroke="var(--color-text-secondary)" fontSize={12} domain={['auto', 'auto']} />
            <Tooltip />
            <Legend />
            <Line
              type="monotone"
              dataKey={param}
              name={param === 'hr' ? 'Heart Rate (BPM)' : param === 'spo2' ? 'SpO₂ (%)' : 'Temperature (°C)'}
              stroke="var(--color-primary)"
              strokeWidth={2.5}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="sc-card">
        <h3 style={{ marginBottom: 10 }}>Accessible Data Summary</h3>
        <div className="sc-table-wrap">
          <table className="sc-table">
            <thead><tr><th>Time</th><th>Heart Rate (BPM)</th><th>SpO₂ (%)</th><th>Temperature (°C)</th></tr></thead>
            <tbody>
              {DEMO_TREND_SERIES.map((pt) => (
                <tr key={pt.time}>
                  <td className="tabular-nums">{pt.time}</td>
                  <td className="tabular-nums">{pt.hr}</td>
                  <td className="tabular-nums">{pt.spo2}</td>
                  <td className="tabular-nums">{pt.temp}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
