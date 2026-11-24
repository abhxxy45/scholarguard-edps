import React, { useState } from 'react';
import {
  Calendar,
  Clock,
  CheckCircle2,
  AlertCircle,
  Edit2,
  TrendingUp,
  User,
  Users
} from 'lucide-react';

export default function InterventionTable({
  interventions = [],
  onUpdateProgress = null,
  canEdit = false
}) {
  const [filterStatus, setFilterStatus] = useState('');
  const [filterType, setFilterType] = useState('');

  const filtered = interventions.filter((i) => {
    if (filterStatus && i.status !== filterStatus) return false;
    if (filterType && i.interventionType !== filterType) return false;
    return true;
  });

  const getStatusBadge = (status) => {
    switch (status) {
      case 'SCHEDULED':
        return <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#FBF6EC] dark:bg-[#332A18] text-[#C58A2A] dark:text-[#F2BE63] border border-[#F2DEB5] dark:border-[#5C451F]">Scheduled</span>;
      case 'IN_PROGRESS':
        return <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#EBF2EE] dark:bg-[#1A3326] text-[#174A3A] dark:text-[#74D5A4] border border-[#D5E3DB] dark:border-[#2C5242]">In Progress</span>;
      case 'FOLLOW_UP_REQUIRED':
        return <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#FAF0F0] dark:bg-[#381E1E] text-[#B84A4A] dark:text-[#FFA3A3] border border-[#F0D5D5] dark:border-[#6B2F2F]">Follow-up Needed</span>;
      case 'COMPLETED':
        return <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#F0F5F2] dark:bg-[#1A3326] text-[#3F7D5A] dark:text-[#74D5A4] border border-[#C2D9CD] dark:border-[#2C5242]">Completed</span>;
      case 'CANCELLED':
        return <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#FAF9F5] dark:bg-[#232926] text-[#73716B] dark:text-[#9DA39F] border border-[#E5E1D8] dark:border-[#2C3330]">Cancelled</span>;
      default:
        return <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-[#FAF9F5] dark:bg-[#232926] text-[#73716B] dark:text-[#9DA39F] border border-[#E5E1D8] dark:border-[#2C3330]">{status}</span>;
    }
  };

  const getImprovementBadge = (imp) => {
    switch (imp) {
      case 'SIGNIFICANT_IMPROVEMENT':
        return <span className="text-[11px] font-bold text-[#3F7D5A] dark:text-[#74D5A4]">Significant Improvement</span>;
      case 'MODERATE_IMPROVEMENT':
        return <span className="text-[11px] font-bold text-[#2F6B57] dark:text-[#74D5A4]">Moderate Improvement</span>;
      case 'NO_CHANGE':
        return <span className="text-[11px] font-medium text-[#73716B] dark:text-[#9DA39F]">No Measurable Change</span>;
      case 'FURTHER_DETERIORATION':
        return <span className="text-[11px] font-bold text-[#B84A4A] dark:text-[#FFA3A3]">Deteriorating</span>;
      default:
        return <span className="text-[11px] text-[#73716B] dark:text-[#9DA39F] italic">Pending Evaluation</span>;
    }
  };

  return (
    <div className="space-y-4">
      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-[#1C201E] p-4 rounded-xl border border-[#E5E1D8] dark:border-[#2C3330] text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-3 py-1.5 rounded-lg border border-[#E5E1D8] dark:border-[#2C3330] text-[#252525] dark:text-white font-medium bg-white dark:bg-[#151817]"
          >
            <option value="">All Statuses</option>
            <option value="SCHEDULED">Scheduled</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="FOLLOW_UP_REQUIRED">Follow-up Required</option>
            <option value="COMPLETED">Completed</option>
            <option value="CANCELLED">Cancelled</option>
          </select>

          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="px-3 py-1.5 rounded-lg border border-[#E5E1D8] dark:border-[#2C3330] text-[#252525] dark:text-white font-medium bg-white dark:bg-[#151817]"
          >
            <option value="">All Intervention Types</option>
            <option value="COUNSELING">Counseling</option>
            <option value="ACADEMIC_MENTORING">Academic Mentoring</option>
            <option value="ATTENDANCE_PLAN">Attendance Plan</option>
            <option value="PARENT_MEETING">Parent Meeting</option>
            <option value="FINANCIAL_ASSISTANCE">Financial Assistance</option>
            <option value="ACTION_PLAN">Action Plan</option>
          </select>

          {(filterStatus || filterType) && (
            <button
              onClick={() => { setFilterStatus(''); setFilterType(''); }}
              className="text-[#D97757] hover:text-[#C86646] font-semibold px-2 py-1 cursor-pointer"
            >
              Reset
            </button>
          )}
        </div>

        <span className="text-[#73716B] dark:text-[#9DA39F]">
          Showing <strong>{filtered.length}</strong> of <strong>{interventions.length}</strong> cases
        </span>
      </div>

      {/* Table & Mobile Cards Container */}
      <div className="bg-white dark:bg-[#1C201E] rounded-xl border border-[#E5E1D8] dark:border-[#2C3330] shadow-xs overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-16 text-center">
            <Users className="w-12 h-12 text-[#73716B]/40 mx-auto mb-3" />
            <h4 className="text-base font-bold text-[#252525] dark:text-white">No Intervention Cases Found</h4>
            <p className="text-xs text-[#73716B] dark:text-[#9DA39F] mt-1 max-w-sm mx-auto">
              No mentoring or counseling intervention cases match the selected filters.
            </p>
          </div>
        ) : (
          <>
            {/* Mobile Cards (Below sm breakpoint) */}
            <div className="block sm:hidden divide-y divide-[#E5E1D8] dark:divide-[#2C3330] p-3 space-y-3">
              {filtered.map((item) => (
                <div key={item.id} className="pt-3 first:pt-0 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-bold text-xs text-[#252525] dark:text-white">{item.studentName || 'Student'}</p>
                      <p className="text-[10px] text-[#73716B] dark:text-[#9DA39F] font-mono">
                        {item.enrollmentNumber} • Sem {item.semesterNumber || 'N/A'}
                      </p>
                    </div>
                    {getStatusBadge(item.status)}
                  </div>

                  <div className="p-2.5 rounded-xl bg-[#FAF9F5] dark:bg-[#151817] border border-[#E5E1D8] dark:border-[#2C3330] space-y-1.5 text-xs">
                    <span className="inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-white dark:bg-[#232926] text-[#174A3A] dark:text-[#74D5A4] border border-[#E5E1D8] dark:border-[#2C3330]">
                      {item.interventionType?.replace('_', ' ')}
                    </span>
                    <p className="font-semibold text-[#252525] dark:text-white">{item.title}</p>
                    {item.actionPlan && (
                      <p className="text-[11px] text-[#73716B] dark:text-[#9DA39F]">{item.actionPlan}</p>
                    )}
                    <div className="flex items-center justify-between text-[11px] pt-1 border-t border-[#E5E1D8] dark:border-[#2C3330]">
                      <span className="text-[#73716B] dark:text-[#9DA39F]">Date: {item.scheduledDate || 'Not set'}</span>
                      {getImprovementBadge(item.improvementStatus)}
                    </div>
                  </div>

                  {canEdit && onUpdateProgress && (
                    <button
                      onClick={() => onUpdateProgress(item)}
                      className="w-full py-2 rounded-xl border border-[#D5E3DB] dark:border-[#2C5242] bg-[#EBF2EE] dark:bg-[#1A3326] text-[#174A3A] dark:text-[#74D5A4] font-bold text-xs cursor-pointer min-h-[44px] flex items-center justify-center space-x-1"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                      <span>Update Progress</span>
                    </button>
                  )}
                </div>
              ))}
            </div>

            {/* Desktop Table (sm and above) */}
            <div className="hidden sm:block overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs text-[#252525] dark:text-[#EBE8E1]">
                <thead>
                  <tr className="border-b border-[#E5E1D8] dark:border-[#2C3330] bg-[#FAF9F5] dark:bg-[#232926] text-[11px] font-bold text-[#73716B] dark:text-[#9DA39F] uppercase tracking-wider">
                    <th className="py-3.5 px-4 sm:px-6">Student</th>
                    <th className="py-3.5 px-4">Type & Title</th>
                    <th className="py-3.5 px-4">Scheduled Date</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4">Outcome</th>
                    {canEdit && <th className="py-3.5 px-4 sm:px-6 text-right">Actions</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E1D8] dark:divide-[#2C3330] bg-white dark:bg-[#1C201E]">
                  {filtered.map((item) => (
                    <tr key={item.id} className="hover:bg-[#FAF9F5] dark:hover:bg-[#232926] transition-colors group">
                      <td className="py-4 px-4 sm:px-6">
                        <p className="font-bold text-[#252525] dark:text-white group-hover:text-[#174A3A] dark:group-hover:text-[#74D5A4] transition-colors">{item.studentName || 'Student'}</p>
                        <p className="text-[11px] text-[#73716B] dark:text-[#9DA39F] font-mono mt-0.5">
                          {item.enrollmentNumber} • Sem {item.semesterNumber || 'N/A'}
                        </p>
                      </td>

                      <td className="py-4 px-4">
                        <span className="inline-block px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-[#FAF9F5] dark:bg-[#232926] text-[#174A3A] dark:text-[#74D5A4] border border-[#E5E1D8] dark:border-[#2C3330] mb-1">
                          {item.interventionType?.replace('_', ' ')}
                        </span>
                        <p className="font-semibold text-[#252525] dark:text-white line-clamp-1">{item.title}</p>
                        <p className="text-[11px] text-[#73716B] dark:text-[#9DA39F] line-clamp-1 mt-0.5">{item.actionPlan}</p>
                      </td>

                      <td className="py-4 px-4 whitespace-nowrap">
                        <div className="flex items-center space-x-1.5 text-[#252525] dark:text-white font-medium">
                          <Calendar className="w-3.5 h-3.5 text-[#73716B] dark:text-[#9DA39F]" />
                          <span>{item.scheduledDate || 'Not set'}</span>
                        </div>
                        {item.followUpDate && (
                          <p className="text-[10px] text-[#D97757] font-semibold mt-1">
                            Follow-up: {item.followUpDate}
                          </p>
                        )}
                      </td>

                      <td className="py-4 px-4 whitespace-nowrap">
                        {getStatusBadge(item.status)}
                      </td>

                      <td className="py-4 px-4">
                        {getImprovementBadge(item.improvementStatus)}
                        {item.facultyRemarks && (
                          <p className="text-[10px] text-[#73716B] dark:text-[#9DA39F] italic mt-0.5 line-clamp-1">
                            "{item.facultyRemarks}"
                          </p>
                        )}
                      </td>

                      {canEdit && (
                        <td className="py-4 px-4 sm:px-6 text-right whitespace-nowrap">
                          <button
                            onClick={() => onUpdateProgress && onUpdateProgress(item)}
                            className="inline-flex items-center space-x-1 px-3 py-1.5 rounded-lg border border-[#D5E3DB] dark:border-[#2C5242] bg-[#EBF2EE] dark:bg-[#1A3326] text-[#174A3A] dark:text-[#74D5A4] font-bold text-[11px] cursor-pointer min-h-[32px]"
                          >
                            <Edit2 className="w-3 h-3" />
                            <span>Update</span>
                          </button>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
