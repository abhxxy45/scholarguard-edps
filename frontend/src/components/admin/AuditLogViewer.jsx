import React, { useState, useEffect } from 'react';
import { adminApi } from '../../api/adminApi';
import { RotateCcw, Loader2 } from 'lucide-react';

/**
 * AuditLogViewer Component
 * Real-time monitoring feed of system events, predictions, user changes, and report generations.
 */
const AuditLogViewer = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterAction, setFilterAction] = useState('');
  const [search, setSearch] = useState('');
  const [limit, setLimit] = useState(100);

  useEffect(() => {
    fetchLogs();
  }, [limit]);

  const fetchLogs = async () => {
    try {
      setLoading(true);
      const data = await adminApi.getAuditLogs(limit);
      setLogs(Array.isArray(data) ? data : []);
    } catch (err) {
      console.warn('Failed to load audit logs:', err);
    } finally {
      setLoading(false);
    }
  };

  const filteredLogs = logs.filter((log) => {
    if (filterAction && log.action !== filterAction) return false;
    if (search) {
      const q = search.toLowerCase();
      const username = (log.username || '').toLowerCase();
      const details = (log.details || '').toLowerCase();
      const entity = (log.entityName || '').toLowerCase();
      return username.includes(q) || details.includes(q) || entity.includes(q);
    }
    return true;
  });

  const getActionBadge = (action) => {
    if (action.includes('CREATE') || action.includes('INSERT')) {
      return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#F0F5F2] dark:bg-[#1D3629] text-[#3F7D5A] dark:text-[#74D5A4] border border-[#C2D9CD] dark:border-[#2F6B57]">{action}</span>;
    }
    if (action.includes('UPDATE') || action.includes('EDIT')) {
      return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#EBF2EE] dark:bg-[#192F26] text-[#174A3A] dark:text-[#8EE2B8] border border-[#D5E3DB] dark:border-[#274D3D]">{action}</span>;
    }
    if (action.includes('DELETE') || action.includes('DROP')) {
      return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#FAF0F0] dark:bg-[#3D1A1A] text-[#B84A4A] dark:text-[#FFA3A3] border border-[#F0D5D5] dark:border-[#5C2A2A]">{action}</span>;
    }
    if (action.includes('PREDICTION') || action.includes('ML')) {
      return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#FDF6F3] dark:bg-[#3A2218] text-[#D97757] dark:text-[#F6A388] border border-[#F3CFC4] dark:border-[#5E3424]">{action}</span>;
    }
    if (action.includes('REPORT')) {
      return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#FBF6EC] dark:bg-[#382B14] text-[#C58A2A] dark:text-[#F3C474] border border-[#F2DEB5] dark:border-[#59421A]">{action}</span>;
    }
    return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#FAF9F5] dark:bg-[#232926] text-[#73716B] dark:text-[#9DA39F] border border-[#E5E1D8] dark:border-[#38423E]">{action}</span>;
  };

  return (
    <div className="bg-white dark:bg-[#1A1F1D] rounded-xl shadow-sm border border-[#E5E1D8] dark:border-[#2C3330] overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 border-b border-[#E5E1D8] dark:border-[#2C3330] bg-[#FAF9F5] dark:bg-[#202623] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-[#252525] dark:text-[#FAF9F5]">System Activity & Audit Logs</h3>
          <p className="text-xs text-[#73716B] dark:text-[#9DA39F]">Live operational log of all user activities, machine learning invocations, and data modifications.</p>
        </div>
        <button
          type="button"
          onClick={fetchLogs}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#174A3A] hover:bg-[#1E5846] text-white text-xs font-semibold rounded-lg shadow-xs transition-all cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#174A3A]/40"
        >
          <RotateCcw className={`w-3.5 h-3.5 stroke-[2] ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Feed</span>
        </button>
      </div>

      {/* Filter Bar */}
      <div className="p-4 border-b border-[#E5E1D8] dark:border-[#2C3330] bg-white dark:bg-[#1A1F1D] flex flex-wrap items-center gap-3 text-xs">
        <div className="flex-1 min-w-[200px]">
          <input
            type="text"
            placeholder="Search by user, entity, or activity details..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full border border-[#E5E1D8] dark:border-[#2C3330] rounded-lg p-2 bg-white dark:bg-[#202623] text-[#252525] dark:text-[#FAF9F5] placeholder-[#73716B] dark:placeholder-[#6C7571] focus:ring-1 focus:ring-[#174A3A] focus:border-[#174A3A] transition-colors"
          />
        </div>

        <div className="w-48">
          <select
            value={filterAction}
            onChange={(e) => setFilterAction(e.target.value)}
            className="w-full border border-[#E5E1D8] dark:border-[#2C3330] rounded-lg p-2 bg-white dark:bg-[#202623] text-[#252525] dark:text-[#FAF9F5] focus:ring-1 focus:ring-[#174A3A] focus:border-[#174A3A] transition-colors"
          >
            <option value="">All Action Types</option>
            <option value="USER_STATUS_UPDATE">User Status Update</option>
            <option value="CREATE_FACULTY">Create Faculty</option>
            <option value="REPORT_GENERATED">Report Generated</option>
            <option value="UPDATE_SETTINGS">Update Settings</option>
            <option value="CREATE_DEPARTMENT">Create Department</option>
            <option value="CREATE_COURSE">Create Course</option>
            <option value="ML_PREDICTION">ML Prediction</option>
          </select>
        </div>

        <div className="w-28">
          <select
            value={limit}
            onChange={(e) => setLimit(Number(e.target.value))}
            className="w-full border border-[#E5E1D8] dark:border-[#2C3330] rounded-lg p-2 bg-white dark:bg-[#202623] text-[#252525] dark:text-[#FAF9F5] focus:ring-1 focus:ring-[#174A3A] focus:border-[#174A3A] transition-colors"
          >
            <option value="50">Last 50</option>
            <option value="100">Last 100</option>
            <option value="200">Last 200</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto max-h-[500px]">
        <table className="w-full text-left text-xs text-[#252525] dark:text-[#EBE8E1]">
          <thead className="bg-[#FAF9F5] dark:bg-[#202623] text-[#73716B] dark:text-[#9DA39F] font-bold uppercase tracking-wider border-b border-[#E5E1D8] dark:border-[#2C3330] sticky top-0">
            <tr>
              <th className="py-3 px-4 w-12 text-center">ID</th>
              <th className="py-3 px-4 w-40">Timestamp</th>
              <th className="py-3 px-4 w-32">User</th>
              <th className="py-3 px-4 w-36">Action</th>
              <th className="py-3 px-4 w-32">Target Entity</th>
              <th className="py-3 px-4">Event Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E1D8] dark:divide-[#2C3330] font-sans">
            {loading ? (
              <tr>
                <td colSpan="6" className="py-8 text-center text-[#73716B] dark:text-[#9DA39F]">
                  <Loader2 className="w-5 h-5 animate-spin inline-block mr-2 text-[#174A3A] dark:text-[#74D5A4] stroke-[2]" /> Loading audit logs...
                </td>
              </tr>
            ) : filteredLogs.length > 0 ? (
              filteredLogs.map((log) => (
                <tr key={log.id} className="hover:bg-[#FAF9F5] dark:hover:bg-[#232926] transition-colors">
                  <td className="py-2.5 px-4 text-center font-mono text-[#73716B] dark:text-[#9DA39F]">#{log.id}</td>
                  <td className="py-2.5 px-4 text-[#73716B] dark:text-[#9DA39F] whitespace-nowrap">
                    {log.timestamp ? new Date(log.timestamp).toLocaleString() : '—'}
                  </td>
                  <td className="py-2.5 px-4 font-semibold text-[#252525] dark:text-[#FAF9F5]">
                    {log.username || 'SYSTEM'}
                  </td>
                  <td className="py-2.5 px-4">{getActionBadge(log.action || 'INFO')}</td>
                  <td className="py-2.5 px-4 text-[#73716B] dark:text-[#9DA39F]">
                    {log.entityName || '—'} {log.entityId ? `(#${log.entityId})` : ''}
                  </td>
                  <td className="py-2.5 px-4 text-[#252525] dark:text-[#EBE8E1]">
                    {log.details || '—'}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="6" className="py-8 text-center text-[#73716B] dark:text-[#9DA39F]">
                  No activity events found matching filter.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="px-6 py-3 bg-[#FAF9F5] dark:bg-[#202623] border-t border-[#E5E1D8] dark:border-[#2C3330] text-xs text-[#73716B] dark:text-[#9DA39F] flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <span>Displaying {filteredLogs.length} events</span>
        <span>Immutable activity journal</span>
      </div>
    </div>
  );
};

export default AuditLogViewer;
