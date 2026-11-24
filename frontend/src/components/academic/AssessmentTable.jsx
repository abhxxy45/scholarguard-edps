import React, { useState } from 'react';

export default function AssessmentTable({ assessments = [], onEdit, isStaff = false }) {
  const [activeTab, setActiveTab] = useState('ALL');

  const tabs = [
    { key: 'ALL', label: 'All Evaluations' },
    { key: 'INTERNAL_EXAM', label: 'Internal Exams' },
    { key: 'UNIT_TEST', label: 'Unit Tests' },
    { key: 'PRACTICAL', label: 'Practicals' },
    { key: 'ASSIGNMENT', label: 'Assignments' },
  ];

  const filtered = activeTab === 'ALL'
    ? assessments
    : (assessments || []).filter((a) => a.assessmentType === activeTab);

  const getTypeBadge = (type) => {
    switch (type) {
      case 'INTERNAL_EXAM':
        return <span className="px-2 py-0.5 text-[11px] font-bold rounded-full bg-[#EBF2EE] dark:bg-[#1A3326] text-[#174A3A] dark:text-[#74D5A4] border border-[#D5E3DB] dark:border-[#2C5242]">Internal Exam</span>;
      case 'UNIT_TEST':
        return <span className="px-2 py-0.5 text-[11px] font-bold rounded-full bg-[#FDF6F3] dark:bg-[#3D231B] text-[#D97757] dark:text-[#FFA382] border border-[#F3CFC4] dark:border-[#5E3225]">Unit Test</span>;
      case 'PRACTICAL':
        return <span className="px-2 py-0.5 text-[11px] font-bold rounded-full bg-[#F0F5F2] dark:bg-[#1A3326] text-[#3F7D5A] dark:text-[#74D5A4] border border-[#C2D9CD] dark:border-[#2C5242]">Practical</span>;
      case 'ASSIGNMENT':
        return <span className="px-2 py-0.5 text-[11px] font-bold rounded-full bg-[#FAF9F5] dark:bg-[#232926] text-[#2F6B57] dark:text-[#A3E5C2] border border-[#E5E1D8] dark:border-[#2C3330]">Assignment</span>;
      default:
        return <span className="px-2 py-0.5 text-[11px] font-bold rounded-full bg-[#FAF9F5] dark:bg-[#232926] text-[#73716B] dark:text-[#9DA39F] border border-[#E5E1D8] dark:border-[#2C3330]">{type}</span>;
    }
  };

  const isCleared = (assessment, percentage) => {
    if (typeof assessment.isPassed === 'boolean') {
      return assessment.isPassed;
    }
    return percentage >= 40;
  };

  const getClearanceBadge = (assessment, percentage) => {
    if (isCleared(assessment, percentage)) {
      return <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-[#F0F5F2] dark:bg-[#1A3326] text-[#3F7D5A] dark:text-[#74D5A4] border border-[#C2D9CD] dark:border-[#2C5242]">Cleared</span>;
    }
    return <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-[#FAF0F0] dark:bg-[#381E1E] text-[#B84A4A] dark:text-[#FFA3A3] border border-[#F0D5D5] dark:border-[#6B2F2F]">Not Cleared</span>;
  };

  return (
    <div className="bg-white dark:bg-[#1C201E] rounded-xl border border-[#E5E1D8] dark:border-[#2C3330] shadow-xs overflow-hidden text-[#252525] dark:text-[#EBE8E1] font-sans">
      {/* Category Sub-Tabs */}
      <div className="px-4 sm:px-6 pt-3 border-b border-[#E5E1D8] dark:border-[#2C3330] flex flex-wrap items-center justify-between gap-3 bg-[#FAF9F5] dark:bg-[#232926]">
        <div className="flex space-x-1 sm:space-x-1.5 overflow-x-auto pb-2 no-scrollbar max-w-full">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`px-3 py-1.5 text-xs font-bold rounded-xl transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                activeTab === tab.key
                  ? 'bg-[#174A3A] text-white shadow-xs'
                  : 'text-[#73716B] dark:text-[#9DA39F] hover:text-[#174A3A] dark:hover:text-white hover:bg-white dark:hover:bg-[#1C201E] border border-transparent hover:border-[#E5E1D8] dark:hover:border-[#2C3330]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <span className="text-[11px] font-bold px-2.5 py-0.5 bg-[#FAF9F5] dark:bg-[#151817] text-[#174A3A] dark:text-[#74D5A4] border border-[#E5E1D8] dark:border-[#2C3330] rounded-full mb-2">
          {filtered.length} Evaluated
        </span>
      </div>

      {filtered.length === 0 ? (
        <div className="p-8 text-center text-[#73716B] dark:text-[#9DA39F] text-xs">
          No evaluations found for the selected category.
        </div>
      ) : (
        <>
          {/* Mobile Cards (Below sm breakpoint) */}
          <div className="block sm:hidden divide-y divide-[#E5E1D8] dark:divide-[#2C3330] p-3 space-y-3">
            {filtered.map((a) => {
              const marks = parseFloat(a.obtainedMarks || 0);
              const max = parseFloat(a.maxMarks || 100);
              const pct = max > 0 ? (marks / max) * 100 : 0;

              return (
                <div key={a.id} className="pt-3 first:pt-0 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="font-bold text-xs text-[#252525] dark:text-white truncate">
                        {a.subjectName}
                      </div>
                    </div>
                    {getTypeBadge(a.assessmentType)}
                  </div>

                  <div className="flex items-center justify-between text-xs bg-[#FAF9F5] dark:bg-[#151817] p-2.5 rounded-xl border border-[#E5E1D8] dark:border-[#2C3330]">
                    <div>
                      <span className="text-[10px] text-[#73716B] dark:text-[#9DA39F] block">Score</span>
                      <span className="font-mono font-bold text-[#252525] dark:text-white">{marks} / {max}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-[#73716B] dark:text-[#9DA39F] block">Percentage</span>
                      <span className={`font-black ${
                        pct >= 75 ? 'text-[#3F7D5A] dark:text-[#74D5A4]' : pct >= 50 ? 'text-[#C58A2A] dark:text-[#F2BE63]' : 'text-[#B84A4A] dark:text-[#FFA3A3]'
                      }`}>
                        {pct.toFixed(1)}%
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] text-[#73716B] dark:text-[#9DA39F] block mb-0.5">Clearance</span>
                      {getClearanceBadge(a, pct)}
                    </div>
                  </div>

                  {isStaff && onEdit && (
                    <button
                      onClick={() => onEdit(a)}
                      className="w-full py-2 rounded-xl text-xs font-bold text-[#174A3A] dark:text-[#74D5A4] bg-[#EBF2EE] dark:bg-[#1A3326] border border-[#D5E3DB] dark:border-[#2C5242] cursor-pointer min-h-[44px] flex items-center justify-center"
                    >
                      Edit Marks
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
                  <th className="py-3 px-6">Evaluation Category</th>
                  <th className="py-3 px-6">Score / Max</th>
                  <th className="py-3 px-6">Percentage</th>
                  <th className="py-3 px-6">Clearance</th>
                  {isStaff && <th className="py-3 px-6 text-right">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E1D8] dark:divide-[#2C3330] bg-white dark:bg-[#1C201E]">
                {filtered.map((a) => {
                  const marks = parseFloat(a.obtainedMarks || 0);
                  const max = parseFloat(a.maxMarks || 100);
                  const pct = max > 0 ? (marks / max) * 100 : 0;
                  return (
                    <tr key={a.id} className="hover:bg-[#FAF9F5] dark:hover:bg-[#232926] transition-colors group">
                      <td className="py-3 px-6">
                        <div className="font-bold text-[#252525] dark:text-white group-hover:text-[#174A3A] dark:group-hover:text-[#74D5A4] transition-colors">{a.subjectName}</div>
                      </td>
                      <td className="py-3 px-6">
                        {getTypeBadge(a.assessmentType)}
                      </td>
                      <td className="py-3 px-6 font-mono font-bold text-[#252525] dark:text-white">
                        {marks} / {max}
                      </td>
                      <td className="py-3 px-6">
                        <span className={`font-black text-xs ${
                          pct >= 75 ? 'text-[#3F7D5A] dark:text-[#74D5A4]' : pct >= 50 ? 'text-[#C58A2A] dark:text-[#F2BE63]' : 'text-[#B84A4A] dark:text-[#FFA3A3]'
                        }`}>
                          {pct.toFixed(1)}%
                        </span>
                      </td>
                      <td className="py-3 px-6">
                        {getClearanceBadge(a, pct)}
                      </td>
                      {isStaff && (
                        <td className="py-3 px-6 text-right">
                          {onEdit && (
                            <button
                              onClick={() => onEdit(a)}
                              className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-bold text-[#174A3A] dark:text-[#74D5A4] bg-[#EBF2EE] dark:bg-[#1A3326] hover:bg-[#D9E6DF] border border-[#D5E3DB] dark:border-[#2C5242] hover:-translate-y-0.5 active:translate-y-0.5 transition-all shadow-2xs hover:shadow-xs cursor-pointer min-h-[32px]"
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
        </>
      )}
    </div>
  );
}
