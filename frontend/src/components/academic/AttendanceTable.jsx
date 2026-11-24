import React from 'react';
import { BookOpen } from 'lucide-react';

export default function AttendanceTable({ attendanceRecords = [], onEdit, isStaff = false, onViewSyllabus }) {
  if (!attendanceRecords || attendanceRecords.length === 0) {
    return (
      <div className="bg-white dark:bg-[#1C201E] border border-[#E5E1D8] dark:border-[#2C3330] rounded-xl p-8 text-center text-[#73716B] dark:text-[#9DA39F] text-xs">
        No attendance records found for this period.
      </div>
    );
  }

  const getStatusBadge = (pct) => {
    if (pct >= 75) {
      return <span className="px-2.5 py-0.5 text-xs font-bold rounded-full bg-[#F0F5F2] dark:bg-[#1A3326] text-[#3F7D5A] dark:text-[#74D5A4] border border-[#C2D9CD] dark:border-[#2C5242]">Regular (&ge;75%)</span>;
    } else if (pct >= 60) {
      return <span className="px-2.5 py-0.5 text-xs font-bold rounded-full bg-[#FBF6EC] dark:bg-[#332A18] text-[#C58A2A] dark:text-[#F2BE63] border border-[#F2DEB5] dark:border-[#5C451F]">Warning (60-74%)</span>;
    } else {
      return <span className="px-2.5 py-0.5 text-xs font-bold rounded-full bg-[#FAF0F0] dark:bg-[#381E1E] text-[#B84A4A] dark:text-[#FFA3A3] border border-[#F0D5D5] dark:border-[#6B2F2F]">Defaulter (&lt;60%)</span>;
    }
  };

  return (
    <div className="bg-white dark:bg-[#1C201E] rounded-xl border border-[#E5E1D8] dark:border-[#2C3330] shadow-xs overflow-hidden text-[#252525] dark:text-[#EBE8E1]">
      <div className="px-4 sm:px-6 py-4 border-b border-[#E5E1D8] dark:border-[#2C3330] flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-[#FAF9F5] dark:bg-[#232926]">
        <div>
          <h3 className="font-bold text-[#252525] dark:text-white text-xs">Course Attendance Log</h3>
          <p className="text-[11px] text-[#73716B] dark:text-[#9DA39F]">Subject-wise lecture delivery and student attendance compliance</p>
        </div>
        <span className="self-start sm:self-auto text-xs font-bold px-2.5 py-0.5 bg-[#FAF9F5] dark:bg-[#151817] text-[#174A3A] dark:text-[#74D5A4] border border-[#E5E1D8] dark:border-[#2C3330] rounded-full">
          {attendanceRecords.length} Records
        </span>
      </div>

      {/* Mobile Card Layout (Below sm breakpoint) */}
      <div className="block sm:hidden divide-y divide-[#E5E1D8] dark:divide-[#2C3330] p-3 space-y-3">
        {attendanceRecords.map((r) => {
          const pct = parseFloat(r.attendancePercentage || 0);

          return (
            <div key={r.id} className="pt-3 first:pt-0 space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="font-bold text-xs text-[#252525] dark:text-white truncate">{r.subjectName}</div>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-[10px] text-[#73716B] dark:text-[#9DA39F]">Sem {r.semesterNumber}</span>
                    {onViewSyllabus && r.subjectId && (
                      <button
                        type="button"
                        onClick={() => onViewSyllabus(r)}
                        className="inline-flex items-center gap-0.5 text-[10px] text-[#174A3A] dark:text-[#74D5A4] hover:underline font-semibold cursor-pointer"
                      >
                        <BookOpen className="w-2.5 h-2.5" />
                        <span>Syllabus</span>
                      </button>
                    )}
                  </div>
                </div>
                {getStatusBadge(pct)}
              </div>

              <div className="flex items-center justify-between text-xs bg-[#FAF9F5] dark:bg-[#151817] p-2.5 rounded-xl border border-[#E5E1D8] dark:border-[#2C3330]">
                <div>
                  <span className="text-[10px] text-[#73716B] dark:text-[#9DA39F] block">Month</span>
                  <span className="font-medium text-[#252525] dark:text-white">{r.recordMonth || 'Overall'}</span>
                </div>
                <div>
                  <span className="text-[10px] text-[#73716B] dark:text-[#9DA39F] block">Attended / Total</span>
                  <span className="font-mono font-bold text-[#252525] dark:text-white">{r.classesAttended} / {r.totalClasses}</span>
                </div>
                <div>
                  <span className="text-[10px] text-[#73716B] dark:text-[#9DA39F] block">Percentage</span>
                  <span className="font-mono font-black text-xs text-[#252525] dark:text-white">{pct.toFixed(1)}%</span>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="w-full bg-[#E5E1D8] dark:bg-[#2C3330] rounded-full h-1.5 overflow-hidden">
                <div
                  className={`h-full rounded-full ${
                    pct >= 75 ? 'bg-[#3F7D5A]' : pct >= 60 ? 'bg-[#C58A2A]' : 'bg-[#B84A4A]'
                  }`}
                  style={{ width: `${Math.min(pct, 100)}%` }}
                />
              </div>

              {isStaff && onEdit && (
                <button
                  onClick={() => onEdit(r)}
                  className="w-full py-2 rounded-xl text-xs font-bold text-[#174A3A] dark:text-[#74D5A4] bg-[#EBF2EE] dark:bg-[#1A3326] cursor-pointer min-h-[44px] flex items-center justify-center"
                >
                  Edit Attendance Entry
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* Desktop Table (sm and above) */}
      <div className="hidden sm:block overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs text-[#252525] dark:text-[#EBE8E1]">
          <thead>
            <tr className="bg-[#FAF9F5] dark:bg-[#232926] border-b border-[#E5E1D8] dark:border-[#2C3330] text-[11px] font-bold text-[#73716B] dark:text-[#9DA39F] uppercase tracking-wider">
              <th className="py-3 px-6">Subject</th>
              <th className="py-3 px-6">Semester</th>
              <th className="py-3 px-6">Month</th>
              <th className="py-3 px-6">Attended / Total</th>
              <th className="py-3 px-6">Percentage</th>
              <th className="py-3 px-6">Compliance Status</th>
              {isStaff && <th className="py-3 px-6 text-right">Actions</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E1D8] dark:divide-[#2C3330] bg-white dark:bg-[#1C201E]">
            {attendanceRecords.map((r) => {
              const pct = parseFloat(r.attendancePercentage || 0);
              return (
                <tr key={r.id} className="hover:bg-[#FAF9F5] dark:hover:bg-[#232926] transition-colors">
                  <td className="py-3 px-6">
                    <div className="font-bold text-[#252525] dark:text-white">{r.subjectName}</div>
                    <div className="flex items-center gap-2 mt-0.5">
                      {onViewSyllabus && r.subjectId && (
                        <button
                          type="button"
                          onClick={() => onViewSyllabus(r)}
                          className="inline-flex items-center gap-0.5 text-[10px] text-[#174A3A] dark:text-[#74D5A4] hover:underline font-semibold cursor-pointer"
                        >
                          <BookOpen className="w-2.5 h-2.5" />
                          <span>Syllabus</span>
                        </button>
                      )}
                    </div>
                  </td>
                  <td className="py-3 px-6 font-semibold text-[#252525] dark:text-white">
                    Sem {r.semesterNumber}
                  </td>
                  <td className="py-3 px-6 text-[#73716B] dark:text-[#9DA39F]">
                    {r.recordMonth}
                  </td>
                  <td className="py-3 px-6 font-mono font-medium text-[#252525] dark:text-white">
                    {r.classesAttended} / {r.totalClasses}
                  </td>
                  <td className="py-3 px-6">
                    <div className="flex items-center space-x-2">
                      <span className="font-bold text-[#252525] dark:text-white text-xs font-mono">{pct.toFixed(1)}%</span>
                      <div className="w-16 bg-[#FAF9F5] dark:bg-[#151817] border border-[#E5E1D8] dark:border-[#2C3330] rounded-full h-1.5 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            pct >= 75 ? 'bg-[#3F7D5A]' : pct >= 60 ? 'bg-[#C58A2A]' : 'bg-[#B84A4A]'
                          }`}
                          style={{ width: `${Math.min(pct, 100)}%` }}
                        />
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-6">
                    {getStatusBadge(pct)}
                  </td>
                  {isStaff && (
                    <td className="py-3 px-6 text-right">
                      {onEdit && (
                        <button
                          onClick={() => onEdit(r)}
                          className="text-xs font-bold text-[#174A3A] dark:text-[#74D5A4] hover:underline cursor-pointer"
                        >
                          Edit
                        </button>
                      )}
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
