import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Search } from 'lucide-react';
import { useAuth } from '../../app/providers/AuthProvider';
import { fetchAuthorizedHistory } from '../../services/device/deviceService';
import { Pagination } from '../../components/ui/Primitives';
import {
  EmptyState,
  ErrorState,
  LoadingSkeleton,
  OfflineState,
} from '../../components/feedback/SystemStates';

export const HistoryPage: React.FC = () => {
  const { user, demoState, setDemoState, familyLinks } = useAuth();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('ALL');
  const [page, setPage] = useState(1);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['history', user?.id, user?.role, familyLinks],
    queryFn: () => fetchAuthorizedHistory(user, familyLinks),
    enabled: Boolean(user),
  });

  if (!user) return null;
  if (demoState === 'loading' || isLoading) return <LoadingSkeleton />;
  if (demoState === 'offline') return <OfflineState onRetry={() => setDemoState('normal')} />;
  if (demoState === 'error') return <ErrorState onRetry={() => { setDemoState('normal'); refetch(); }} />;

  const allRecords = demoState === 'empty' ? [] : data?.data ?? [];
  const filtered = allRecords.filter((r) => {
    const matchCat = category === 'ALL' || r.category === category;
    const matchQ =
      !search.trim() ||
      r.summary.toLowerCase().includes(search.toLowerCase()) ||
      r.deviceId.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchQ;
  });

  const pageSize = 5;
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div className="sc-card" style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ position: 'relative', minWidth: 220, flex: '1 1 240px', maxWidth: 360 }}>
          <Search size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-secondary)' }} />
          <input
            type="search"
            aria-label="Search history"
            className="sc-input"
            style={{ paddingLeft: 36, minHeight: 40 }}
            placeholder="Search device ID or summary..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>

        <select
          aria-label="Filter by category"
          className="sc-select"
          style={{ width: 'auto', minHeight: 40 }}
          value={category}
          onChange={(e) => {
            setCategory(e.target.value);
            setPage(1);
          }}
        >
          <option value="ALL">All Categories</option>
          <option value="Health">Health</option>
          <option value="Command">Command</option>
          <option value="Connectivity">Connectivity</option>
          <option value="Device">Device</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No History Records"
          description="No authorized activity or device records match your current filters."
          actionLabel={search || category !== 'ALL' ? 'Clear Filters' : undefined}
          onAction={() => {
            setSearch('');
            setCategory('ALL');
          }}
        />
      ) : (
        <div className="sc-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="sc-table-wrap">
            <table className="sc-table">
              <thead>
                <tr>
                  <th>Timestamp</th>
                  <th>Category</th>
                  <th>Device</th>
                  <th>Summary</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {paged.map((r) => (
                  <tr key={r.id}>
                    <td className="tabular-nums">{r.timestamp}</td>
                    <td><span className="sc-badge sc-badge-neutral">{r.category}</span></td>
                    <td><strong>{r.deviceId}</strong></td>
                    <td>{r.summary}</td>
                    <td>
                      <span
                        className={`sc-badge ${
                          r.status === 'Completed'
                            ? 'sc-badge-success'
                            : r.status === 'Warning'
                            ? 'sc-badge-warning'
                            : r.status === 'Failed'
                            ? 'sc-badge-error'
                            : 'sc-badge-info'
                        }`}
                      >
                        {r.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
        </div>
      )}
    </div>
  );
};
