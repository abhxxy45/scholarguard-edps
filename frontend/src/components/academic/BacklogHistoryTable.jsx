import React from 'react';
import { CheckCircle2 } from 'lucide-react';

export default function BacklogHistoryTable({ backlogs = [], onEdit, isStaff = false }) {
  if (!backlogs || backlogs.length === 0) {
    return (
      <div className="bg-white dark:bg-[#1C201E] rounded-xl border border-[#E5E1D8] dark:border-[#2C3330] shadow-xs p-8 text-center font-sans">
        <div className="w-12 h-12 rounded-xl bg-[#F0F5F2] dark:bg-[#1A3326] text-[#3F7D5A] dark:text-[#74D5A4] border border-[#C2D9CD] dark:border-[#2C5242] flex items-center justify-center mx-auto mb-3 text-lg font-bold">
          <CheckCircle2 className="w-6 h-6 text-[#3F7D5A] dark:text-[#74D5A4]" />
        </div>
        <h4 className="font-bold text-[#252525] dark:text-white text-sm">Clean Academic Standing</h4>
        <p className="text-xs text-[#73716B] dark:text-[#9DA39F] mt-1">Zero backlog records registered for this student.</p>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-[#1C201E] rounded-xl border border-[#E5E1D8] dark:border-[#2C3330] shadow-xs overflow-hidden text-[#252525] dark:text-[#EBE8E1] font-sans">
      <div className="px-4 sm:px-6 py-4 border-b border-[#E5E1D8] dark:border-[#2C3330] flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-[#FAF9F5] dark:bg-[#232926]">
        <div>
          <h3 className="font-bold text-[#252525] dark:text-white text-xs">Subject Backlog & Remedial History</h3>
        </div>
        <span className="self-start sm:self-auto text-xs font-bold px-2.5 py-0.5 bg-[#FAF9F5] dark:bg-[#151817] text-[#174A3A] dark:text-[#74D5A4] border border-[#E5E1D8] dark:border-[#2C3330] rounded-full">
          {backlogs.length} Total Records
        </span>
      </div>

      {/* Mobile Card Layout (Below sm breakpoint) */}
      <div className="block sm:hidden divide-y divide-[#E5E1D8] dark:divide-[#2C3330] p-3 space-y-3">
        {backlogs.map((b) => (
          <div key={b.id} className="pt-3 first:pt-0 space-y-2">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="font-bold text-xs text-[#252525] dark:text-white truncate">{b.subjectName}</div>
                <div className="text-[10px] text-[#73716B] dark:text-[#9DA39F] mt-0.5">
                  Sem {b.semesterNumber}
                </div>
              </div>
              {b.backlogStatus === 'CLEARED' ? (
                <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-[#F0F5F2] dark:bg-[#1A3326] text-[#3F7D5A] dark:text-[#74D5A4] border border-[#C2D9CD] dark:border-[#2C5242] shrink-0">
                  CLEARED
                </span>
              ) : (
                <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-[#FAF0F0] dark:bg-[#381E1E] text-[#B84A4A] dark:text-[#FFA3A3] border border-[#F0D5D5] dark:border-[#6B2F2F] shrink-0">
                  PENDING
                </span>
              )}
            </div>

            <div className="flex items-center justify-between text-xs bg-[#FAF9F5] dark:bg-[#151817] p-2.5 rounded-xl border border-[#E5E1D8] dark:border-[#2C3330]">
              <div>
                <span className="text-[10px] text-[#73716B] dark:text-[#9DA39F] block">Session</span>
                <span className="font-medium text-[#252525] dark:text-white">{b.examSession || 'N/A'}</span>
              </div>
              <div>
                <span className="text-[10px] text-[#73716B] dark:text-[#9DA39F] block">Attempts</span>
                <span className="font-mono font-bold text-[#252525] dark:text-white">{b.attemptsCount || 1}</span>
              </div>
              <div>
                <span className="text-[10px] text-[#73716B] dark:text-[#9DA39F] block">Clearance</span>
                <span className={`text-[11px] font-semibold ${b.clearedDate ? 'text-[#3F7D5A] dark:text-[#74D5A4]' : 'text-[#73716B] dark:text-[#9DA39F]'}`}>
                  {b.clearedDate || 'Pending'}
                </span>
              </div>
            </div>

            {b.remarks && (
              <div className="text-[11px] text-[#73716B] dark:text-[#9DA39F] bg-gray-50 dark:bg-black/20 p-2 rounded-lg italic">
                {b.remarks}
              </div>
            )}

            {isStaff && onEdit && (
              <button
                onClick={() => onEdit(b)}
                className="w-full py-2 rounded-xl text-xs font-bold text-[#174A3A] dark:text-[#74D5A4] bg-[#EBF2EE] dark:bg-[#1A3326] cursor-pointer min-h-[44px] flex items-center justify-center"
              >
                Edit Backlog Record
              </button>
            )}
          </div>
        ))}
      </div>

      {/* Desktop Table (sm and above) */}
      <div className="hidden sm:block overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs text-[#252525] dark:text-[#EBE8E1]">
          <thead>
            <tr className="bg-[#FAF9F5] dark:bg-[#232926] border-b border-[#E5E1D8] dark:border-[#2C3330] text-[11px] font-bold text-[#73716B] dark:text-[#9DA39F] uppercase tracking-wider">
              <th className="py-3 px-6">Subject</th>
              <th className="py-3 px-6">Semester</th>
              <th className="py-3 px-6">Exam Session</th>
              <th className="py-3 px-6">Attempts</th>
              <th className="py-3 px-6">Status</th>
              <th className="py-3 px-6">Cleared Date / Notes</th>
              {isStaff && <th className="py-3 px-6 text-right">Actions</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E1D8] dark:divide-[#2C3330] bg-white dark:bg-[#1C201E]">
            {backlogs.map((b) => (
              <tr key={b.id} className="hover:bg-[#FAF9F5] dark:hover:bg-[#232926] transition-colors">
                <td className="py-3 px-6">
                  <div className="font-bold text-[#252525] dark:text-white">{b.subjectName}</div>
                </td>
                <td className="py-3 px-6 font-semibold text-[#252525] dark:text-white">
                  Sem {b.semesterNumber}
                </td>
                <td className="py-3 px-6 text-[#73716B] dark:text-[#9DA39F]">
                  {b.examSession}
                </td>
                <td className="py-3 px-6 font-medium text-[#252525] dark:text-white font-mono">
                  {b.attemptsCount} {b.attemptsCount === 1 ? 'Attempt' : 'Attempts'}
                </td>
                <td className="py-3 px-6">
                  {b.backlogStatus === 'CLEARED' ? (
                    <span className="px-2.5 py-0.5 text-xs font-bold rounded-full bg-[#F0F5F2] dark:bg-[#1A3326] text-[#3F7D5A] dark:text-[#74D5A4] border border-[#C2D9CD] dark:border-[#2C5242]">
                      CLEARED
                    </span>
                  ) : (
                    <span className="px-2.5 py-0.5 text-xs font-bold rounded-full bg-[#FAF0F0] dark:bg-[#381E1E] text-[#B84A4A] dark:text-[#FFA3A3] border border-[#F0D5D5] dark:border-[#6B2F2F]">
                      PENDING
                    </span>
                  )}
                </td>
                <td className="py-3 px-6 text-xs text-[#73716B] dark:text-[#9DA39F]">
                  {b.clearedDate ? (
                    <span className="font-bold text-[#3F7D5A] dark:text-[#74D5A4]">Cleared: {b.clearedDate}</span>
                  ) : (
                    <span className="text-[#73716B] dark:text-[#9DA39F] italic">Pending remedial exam</span>
                  )}
                  {b.remarks && <div className="text-[11px] text-[#73716B] dark:text-[#9DA39F] mt-0.5">{b.remarks}</div>}
                </td>
                {isStaff && (
                  <td className="py-3 px-6 text-right">
                    <button
                      onClick={() => onEdit && onEdit(b)}
                      className="text-xs font-bold text-[#174A3A] dark:text-[#74D5A4] hover:underline cursor-pointer"
                    >
                      Edit
                    </button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
