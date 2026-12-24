import React, { useEffect, useState } from 'react';
import { Activity, RefreshCw } from 'lucide-react';
import { adminFetch, API_BASE_URL } from '../services/adminApi';

type ActivityRow = Record<string, any>;

export const ActivityPage: React.FC = () => {
  const [rows, setRows] = useState<ActivityRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await adminFetch(`${API_BASE_URL}/admin/activity?limit=100`);
      if (!response.ok) throw new Error(`Activity request failed (${response.status}).`);
      const result = await response.json();
      setRows(Array.isArray(result.data) ? result.data : []);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Activity could not be loaded.');
    } finally { setLoading(false); }
  };
  useEffect(() => { void load(); }, []);

  return <div className="max-w-7xl mx-auto px-4 py-6 sm:px-6">
    <div className="mb-5 flex items-center justify-between gap-4">
      <div><h1 className="text-2xl font-semibold text-gray-900">Activity</h1><p className="mt-1 text-sm text-gray-500">Read-only admin and stock change history.</p></div>
      <button onClick={() => void load()} className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"><RefreshCw className="h-4 w-4" /> Refresh</button>
    </div>
    {error && <div role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>}
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
      {loading ? <p className="p-6 text-sm text-gray-500">Loading activity…</p> : rows.length ? <div className="divide-y divide-gray-100">
        {rows.map((row) => <div key={`${row.type}-${row._id}`} className="grid gap-1 px-4 py-3 text-sm sm:grid-cols-[180px_1fr_220px] sm:items-center">
          <time className="text-xs text-gray-500">{row.timestamp ? new Date(row.timestamp).toLocaleString() : '—'}</time>
          <span className="font-medium text-gray-900">{row.type === 'stock' ? `Stock ${row.reason}: ${row.productId} ${row.size || ''} (${row.before} → ${row.after})` : `${row.action} ${row.resourceId || ''}`}</span>
          <span className="truncate text-xs text-gray-500">{row.type === 'stock' ? `Order ${row.order || '—'}` : `By ${row.actor || 'admin-console'} · ${row.changedFields?.join(', ') || 'no fields'}`}</span>
        </div>)}
      </div> : <div className="flex items-center gap-3 p-8 text-sm text-gray-500"><Activity className="h-5 w-5" />No activity has been recorded yet.</div>}
    </div>
  </div>;
};
