import React, { useState, useEffect } from 'react';
import {
  X,
  BookOpen,
  Calendar,
  Clock,
  Award,
  Layers,
  FileText,
  ChevronDown,
  ChevronUp,
  AlertCircle,
  CheckCircle,
  ExternalLink,
  Printer
} from 'lucide-react';
import syllabusApi from '../../api/syllabusApi';

/**
 * SyllabusViewModal
 * Displays detailed syllabus breakdown for a course subject.
 * Strict Source Accuracy: Displays unavailable state if official syllabus units have not been added yet.
 */
export default function SyllabusViewModal({ subjectId, syllabusData = null, onClose }) {
  const [syllabus, setSyllabus] = useState(syllabusData);
  const [loading, setLoading] = useState(!syllabusData && Boolean(subjectId));
  const [error, setError] = useState('');
  const [expandedUnits, setExpandedUnits] = useState({});

  useEffect(() => {
    if (syllabusData) {
      setSyllabus(syllabusData);
      // Auto-expand all units by default
      if (syllabusData.units) {
        const expanded = {};
        syllabusData.units.forEach((_, idx) => { expanded[idx] = true; });
        setExpandedUnits(expanded);
      }
    } else if (subjectId) {
      fetchSyllabus();
    }
  }, [subjectId, syllabusData]);

  const fetchSyllabus = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await syllabusApi.getSyllabusBySubjectId(subjectId);
      setSyllabus(data);
      if (data && data.units) {
        const expanded = {};
        data.units.forEach((_, idx) => { expanded[idx] = true; });
        setExpandedUnits(expanded);
      }
    } catch (err) {
      console.error('Failed to fetch syllabus:', err);
      const msg = err.response?.data?.message || 'Unable to load syllabus information.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const toggleUnit = (idx) => {
    setExpandedUnits(prev => ({ ...prev, [idx]: !prev[idx] }));
  };

  const hasUnits = syllabus && Array.isArray(syllabus.units) && syllabus.units.length > 0;
  const isAvailable = syllabus && (syllabus.status === 'AVAILABLE' || syllabus.status === 'ACTIVE') && hasUnits;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs overflow-y-auto animate-in fade-in duration-200">
      <div className="relative w-full max-w-3xl bg-[#FAF9F5] dark:bg-[#1A1F1D] text-[#252525] dark:text-[#FAF9F5] rounded-3xl shadow-2xl border border-[#E5E1D8] dark:border-[#2C3330] overflow-hidden flex flex-col max-h-[92vh]">
        
        {/* Top Header */}
        <div className="p-5 sm:p-6 bg-white dark:bg-[#202623] border-b border-[#E5E1D8] dark:border-[#2C3330] flex items-start justify-between gap-4">
          <div className="space-y-1.5 flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full font-mono text-xs font-bold bg-[#174A3A]/10 text-[#174A3A] dark:bg-[#74D5A4]/15 dark:text-[#74D5A4] border border-[#174A3A]/20">
                {syllabus?.subjectCode || 'CURRICULUM'}
              </span>
              {syllabus?.category && (
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#E5E1D8]/60 dark:bg-[#2C3330] text-[#73716B] dark:text-[#C5CCC8]">
                  {syllabus.category}
                </span>
              )}
              {syllabus?.credits !== undefined && (
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/20">
                  {syllabus.credits} {syllabus.credits === 1 ? 'Credit' : 'Credits'}
                </span>
              )}
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                isAvailable
                  ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25'
                  : 'bg-stone-500/15 text-stone-600 dark:text-stone-300 border border-stone-500/25'
              }`}>
                {isAvailable ? 'Syllabus Available' : 'Syllabus Pending'}
              </span>
            </div>

            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#252525] dark:text-[#FAF9F5] leading-snug break-words">
              {syllabus?.subjectName || 'Course Syllabus'}
            </h2>

            <div className="text-xs text-[#73716B] dark:text-[#9DA39F] flex flex-wrap items-center gap-y-1 gap-x-3">
              {syllabus?.courseName && (
                <span>Program: <strong className="text-[#252525] dark:text-[#FAF9F5]">{syllabus.courseName}</strong></span>
              )}
              {syllabus?.semesterNumber && (
                <span>• Semester: <strong className="text-[#252525] dark:text-[#FAF9F5]">{syllabus.semesterNumber}</strong></span>
              )}
              {syllabus?.academicYear && (
                <span>• Academic Year: <strong className="text-[#252525] dark:text-[#FAF9F5]">{syllabus.academicYear}</strong></span>
              )}
              {syllabus?.version && (
                <span>• Ver: <strong className="text-[#252525] dark:text-[#FAF9F5]">{syllabus.version}</strong></span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => window.print()}
              title="Print Syllabus"
              className="p-2 text-[#73716B] dark:text-[#9DA39F] hover:text-[#174A3A] dark:hover:text-[#74D5A4] hover:bg-[#FAF9F5] dark:hover:bg-[#2C3330] rounded-xl transition-colors cursor-pointer"
            >
              <Printer className="w-5 h-5 stroke-[1.75]" />
            </button>
            <button
              type="button"
              onClick={onClose}
              title="Close"
              className="p-2 text-[#73716B] dark:text-[#9DA39F] hover:text-[#252525] dark:hover:text-white hover:bg-[#FAF9F5] dark:hover:bg-[#2C3330] rounded-xl transition-colors cursor-pointer"
            >
              <X className="w-5 h-5 stroke-[2]" />
            </button>
          </div>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-6 flex-1">
          {loading ? (
            <div className="py-16 text-center text-[#73716B] dark:text-[#9DA39F] space-y-3">
              <div className="w-8 h-8 border-3 border-[#174A3A] dark:border-[#74D5A4] border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="text-xs font-semibold">Loading official course syllabus...</p>
            </div>
          ) : error ? (
            <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-700 dark:text-rose-300 text-xs font-medium flex items-start gap-3">
              <AlertCircle className="w-5 h-5 shrink-0 text-rose-600 dark:text-rose-400 mt-0.5" />
              <div>
                <p className="font-bold">Access Notification</p>
                <p className="mt-0.5">{error}</p>
              </div>
            </div>
          ) : !hasUnits ? (
            /* Clear Source Accuracy Empty State */
            <div className="py-12 px-6 text-center bg-white dark:bg-[#202623] rounded-2xl border border-[#E5E1D8] dark:border-[#2C3330] space-y-4">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-[#174A3A]/10 dark:bg-[#74D5A4]/15 text-[#174A3A] dark:text-[#74D5A4] flex items-center justify-center">
                <BookOpen className="w-7 h-7 stroke-[1.75]" />
              </div>
              <div className="max-w-md mx-auto space-y-1.5">
                <h3 className="text-base font-bold text-[#252525] dark:text-[#FAF9F5]">
                  Detailed syllabus has not been added yet
                </h3>
                <p className="text-xs text-[#73716B] dark:text-[#9DA39F] leading-relaxed">
                  The curriculum structure, course credits, and category for <strong>{syllabus?.subjectName}</strong> are officially registered. The detailed unit-wise syllabus content is currently unavailable and will appear once uploaded by the academic administrator.
                </p>
              </div>
              <div className="pt-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#FAF9F5] dark:bg-[#1A1F1D] border border-[#E5E1D8] dark:border-[#2C3330] text-[#73716B] dark:text-[#9DA39F]">
                  <Clock className="w-3.5 h-3.5" />
                  <span>Status: Pending official unit entry</span>
                </span>
              </div>
            </div>
          ) : (
            /* Official Syllabus Details */
            <div className="space-y-6">
              {/* Course Overview / Description */}
              {syllabus?.description && (
                <div className="p-4 sm:p-5 bg-white dark:bg-[#202623] rounded-2xl border border-[#E5E1D8] dark:border-[#2C3330] space-y-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#174A3A] dark:text-[#74D5A4] flex items-center gap-1.5">
                    <FileText className="w-4 h-4 stroke-[2]" />
                    <span>Course Overview</span>
                  </h3>
                  <p className="text-xs text-[#252525] dark:text-[#EBE8E1] leading-relaxed whitespace-pre-line">
                    {syllabus.description}
                  </p>
                </div>
              )}

              {/* Units & Topics List */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#73716B] dark:text-[#9DA39F] flex items-center gap-1.5">
                    <Layers className="w-4 h-4 stroke-[2]" />
                    <span>Curriculum Units ({syllabus.units.length})</span>
                  </h3>
                  <button
                    type="button"
                    onClick={() => {
                      const allExpanded = syllabus.units.every((_, i) => expandedUnits[i]);
                      const next = {};
                      syllabus.units.forEach((_, i) => { next[i] = !allExpanded; });
                      setExpandedUnits(next);
                    }}
                    className="text-xs font-semibold text-[#174A3A] dark:text-[#74D5A4] hover:underline cursor-pointer"
                  >
                    {syllabus.units.every((_, i) => expandedUnits[i]) ? 'Collapse All' : 'Expand All'}
                  </button>
                </div>

                <div className="space-y-3">
                  {syllabus.units.map((unit, uIdx) => {
                    const isOpen = Boolean(expandedUnits[uIdx]);
                    const topics = unit.topics || [];

                    return (
                      <div
                        key={unit.id || uIdx}
                        className="bg-white dark:bg-[#202623] rounded-2xl border border-[#E5E1D8] dark:border-[#2C3330] overflow-hidden transition-all duration-200"
                      >
                        {/* Unit Accordion Header */}
                        <button
                          type="button"
                          onClick={() => toggleUnit(uIdx)}
                          className="w-full p-4 sm:p-5 flex items-center justify-between gap-3 text-left hover:bg-[#FAF9F5] dark:hover:bg-[#272E2A] transition-colors cursor-pointer"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span className="w-8 h-8 rounded-xl font-bold text-xs bg-[#174A3A]/10 text-[#174A3A] dark:bg-[#74D5A4]/15 dark:text-[#74D5A4] flex items-center justify-center shrink-0">
                              {unit.unitNumber || uIdx + 1}
                            </span>
                            <div className="min-w-0">
                              <h4 className="text-sm font-bold text-[#252525] dark:text-[#FAF9F5] truncate">
                                {unit.unitTitle || `Unit ${unit.unitNumber || uIdx + 1}`}
                              </h4>
                              {unit.hours && (
                                <p className="text-[11px] text-[#73716B] dark:text-[#9DA39F] flex items-center gap-1 mt-0.5">
                                  <Clock className="w-3 h-3" />
                                  <span>{unit.hours} Hours</span>
                                  {topics.length > 0 && <span>• {topics.length} Topics</span>}
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="text-[#73716B] dark:text-[#9DA39F] shrink-0">
                            {isOpen ? <ChevronUp className="w-4 h-4 stroke-[2]" /> : <ChevronDown className="w-4 h-4 stroke-[2]" />}
                          </div>
                        </button>

                        {/* Unit Accordion Content */}
                        {isOpen && (
                          <div className="px-4 pb-4 sm:px-5 sm:pb-5 pt-0 border-t border-[#E5E1D8]/60 dark:border-[#2C3330]/60 space-y-3.5 animate-in fade-in duration-150">
                            {unit.description && (
                              <p className="text-xs text-[#73716B] dark:text-[#C5CCC8] leading-relaxed mt-3">
                                {unit.description}
                              </p>
                            )}

                            {topics.length > 0 && (
                              <div className="space-y-2 mt-2">
                                <span className="text-[11px] font-bold uppercase tracking-wider text-[#73716B] dark:text-[#9DA39F]">
                                  Key Topics
                                </span>
                                <ul className="space-y-1.5">
                                  {topics.map((t, tIdx) => (
                                    <li
                                      key={t.id || tIdx}
                                      className="flex items-start gap-2.5 text-xs text-[#252525] dark:text-[#EBE8E1]"
                                    >
                                      <span className="w-1.5 h-1.5 rounded-full bg-[#174A3A] dark:bg-[#74D5A4] mt-1.5 shrink-0" />
                                      <div className="space-y-0.5">
                                        <span className="font-semibold">{t.topicTitle}</span>
                                        {t.description && (
                                          <p className="text-[11px] text-[#73716B] dark:text-[#9DA39F]">
                                            {t.description}
                                          </p>
                                        )}
                                      </div>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-white dark:bg-[#202623] border-t border-[#E5E1D8] dark:border-[#2C3330] flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="text-[#73716B] dark:text-[#9DA39F]">
            Educational Data Prediction System (EDPS)
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-[#174A3A] hover:bg-[#1E5846] text-white font-semibold rounded-xl transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
