import React from 'react';

export default function SemesterPerformanceTable({ semesterResults = [], onEdit, isStaff = false }) {
  if (!semesterResults || semesterResults.length === 0) {
    return (
      <div className="bg-white dark:bg-[#1C201E] border border-[#E5E1D8] dark:border-[#2C3330] rounded-xl p-8 text-center text-[#73716B] dark:text-[#9DA39F] text-xs font-sans">
        No semester examination results declared yet.
      </div>
    );
  }

  const getStatusBadge = (status) => {
    switch (status) {
      case 'PASS':
        return <span className="px-2.5 py-0.5 text-xs font-bold rounded-full bg-[#F0F5F2] dark:bg-[#1A3326] text-[#3F7D5A] dark:text-[#74D5A4] border border-[#C2D9CD] dark:border-[#2C5242]">PASS</span>;
      case 'ATKT':
        return <span className="px-2.5 py-0.5 text-xs font-bold rounded-full bg-[#FBF6EC] dark:bg-[#332A18] text-[#C58A2A] dark:text-[#F2BE63] border border-[#F2DEB5] dark:border-[#5C451F]">ATKT</span>;
      case 'FAIL':
        return <span className="px-2.5 py-0.5 text-xs font-bold rounded-full bg-[#FAF0F0] dark:bg-[#381E1E] text-[#B84A4A] dark:text-[#FFA3A3] border border-[#F0D5D5] dark:border-[#6B2F2F]">FAIL</span>;
      default:
        return <span className="px-2.5 py-0.5 text-xs font-bold rounded-full bg-[#FAF9F5] dark:bg-[#232926] text-[#73716B] dark:text-[#9DA39F] border border-[#E5E1D8] dark:border-[#2C3330]">{status}</span>;
    }
  };

  return (
    <div className="bg-white dark:bg-[#1C201E] rounded-xl border border-[#E5E1D8] dark:border-[#2C3330] shadow-xs overflow-hidden text-[#252525] dark:text-[#EBE8E1] font-sans">
      <div className="px-4 sm:px-6 py-4 border-b border-[#E5E1D8] dark:border-[#2C3330] flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-[#FAF9F5] dark:bg-[#232926]">
        <div>
          <h3 className="font-bold text-[#252525] dark:text-white text-xs">Semester Academic Progression</h3>
          <p className="text-[11px] text-[#73716B] dark:text-[#9DA39F]">Cumulative GPA (CGPA), SGPA, earned credits, and university examination results</p>
        </div>
        <span className="self-start sm:self-auto text-xs font-bold px-2.5 py-0.5 bg-[#FAF9F5] dark:bg-[#151817] text-[#174A3A] dark:text-[#74D5A4] border border-[#E5E1D8] dark:border-[#2C3330] rounded-full">
          {semesterResults.length} Semesters Declared
        </span>
      </div>

      {/* Mobile Card Layout (Below sm breakpoint) */}
      <div className="block sm:hidden divide-y divide-[#E5E1D8] dark:divide-[#2C3330] p-3 space-y-3">
        {semesterResults.map((res) => (
          <div key={res.id} className="pt-3 first:pt-0 space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-[#EBF2EE] dark:bg-[#1A3326] text-[#174A3A] dark:text-[#74D5A4] border border-[#D5E3DB] dark:border-[#2C5242] font-bold text-xs">
                  S{res.semesterNumber}
                </span>
                <span className="font-bold text-xs text-[#252525] dark:text-white">Semester {res.semesterNumber}</span>
              </div>
              {getStatusBadge(res.resultStatus)}
            </div>

            <div className="grid grid-cols-4 gap-2 text-center p-2.5 rounded-xl bg-[#FAF9F5] dark:bg-[#151817] border border-[#E5E1D8] dark:border-[#2C3330]">
              <div>
                <span className="text-[10px] text-[#73716B] dark:text-[#9DA39F] block font-semibold">SGPA</span>
                <span className="text-sm font-black text-[#252525] dark:text-white font-mono">
                  {res.sgpa ? parseFloat(res.sgpa).toFixed(2) : '—'}
                </span>
              </div>
              <div>
                <span className="text-[10px] text-[#73716B] dark:text-[#9DA39F] block font-semibold">CGPA</span>
                <span className="text-sm font-black text-[#D97757] dark:text-[#FFA382] font-mono">
                  {res.cgpa ? parseFloat(res.cgpa).toFixed(2) : '—'}
                </span>
              </div>
              <div>
                <span className="text-[10px] text-[#73716B] dark:text-[#9DA39F] block font-semibold">Credits</span>
                <span className="text-sm font-bold text-[#252525] dark:text-white font-mono">
                  {res.creditsEarned || '0'}
                </span>
              </div>
              <div>
                <span className="text-[10px] text-[#73716B] dark:text-[#9DA39F] block font-semibold">Backlogs</span>
                <span className={`text-sm font-bold font-mono ${res.backlogCount > 0 ? 'text-[#B84A4A]' : 'text-[#73716B]'}`}>
                  {res.backlogCount || 0}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between text-[11px] text-[#73716B] dark:text-[#9DA39F]">
              <span>Declared: {res.declarationDate || 'N/A'}</span>
              {isStaff && onEdit && (
                <button
                  onClick={() => onEdit(res)}
                  className="px-3 py-1 rounded-lg text-xs font-bold text-[#174A3A] dark:text-[#74D5A4] bg-[#EBF2EE] dark:bg-[#1A3326] cursor-pointer"
                >
                  Edit
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Desktop Table (sm and above) */}
      <div className="hidden sm:block overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs text-[#252525] dark:text-[#EBE8E1]">
          <thead>
            <tr className="bg-[#FAF9F5] dark:bg-[#232926] border-b border-[#E5E1D8] dark:border-[#2C3330] text-[11px] font-bold text-[#73716B] dark:text-[#9DA39F] uppercase tracking-wider">
              <th className="py-3 px-6">Semester</th>
              <th className="py-3 px-6">SGPA</th>
              <th className="py-3 px-6">Cumulative CGPA</th>
              <th className="py-3 px-6">Credits Earned</th>
              <th className="py-3 px-6">Backlogs</th>
              <th className="py-3 px-6">Result Status</th>
              <th className="py-3 px-6">Declaration Date</th>
              {isStaff && <th className="py-3 px-6 text-right">Actions</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E1D8] dark:divide-[#2C3330] bg-white dark:bg-[#1C201E]">
            {semesterResults.map((res) => (
              <tr key={res.id} className="hover:bg-[#FAF9F5] dark:hover:bg-[#232926] transition-colors">
                <td className="py-3.5 px-6">
                  <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-[#EBF2EE] dark:bg-[#1A3326] text-[#174A3A] dark:text-[#74D5A4] border border-[#D5E3DB] dark:border-[#2C5242] font-bold text-xs mr-2">
                    S{res.semesterNumber}
                  </span>
                  <span className="font-bold text-[#252525] dark:text-white">Semester {res.semesterNumber}</span>
                </td>
                <td className="py-3.5 px-6 font-black text-[#252525] dark:text-white text-sm font-mono">
                  {res.sgpa ? parseFloat(res.sgpa).toFixed(2) : 'N/A'}
                </td>
                <td className="py-3.5 px-6 font-black text-[#D97757] dark:text-[#FFA382] text-sm font-mono">
                  {res.cgpa ? parseFloat(res.cgpa).toFixed(2) : 'N/A'}
                </td>
                <td className="py-3.5 px-6 font-medium text-[#252525] dark:text-white font-mono">
                  {res.creditsEarned || '0'}
                </td>
                <td className="py-3.5 px-6 font-mono">
                  <span className={`font-bold ${res.backlogCount > 0 ? 'text-[#B84A4A]' : 'text-[#73716B] dark:text-[#9DA39F]'}`}>
                    {res.backlogCount || 0}
                  </span>
                </td>
                <td className="py-3.5 px-6">
                  {getStatusBadge(res.resultStatus)}
                </td>
                <td className="py-3.5 px-6 text-[#73716B] dark:text-[#9DA39F]">
                  {res.declarationDate || 'N/A'}
                </td>
                {isStaff && (
                  <td className="py-3.5 px-6 text-right">
                    {onEdit && (
                      <button
                        onClick={() => onEdit(res)}
                        className="text-xs font-bold text-[#174A3A] dark:text-[#74D5A4] hover:underline cursor-pointer"
                      >
                        Edit
                      </button>
                    )}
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
