import React, { useState, useEffect } from 'react';
import academicApi from '../../api/academicApi';
import academicPerformanceApi from '../../api/academicPerformanceApi';
import {
  BookOpen,
  Calendar,
  Award,
  Layers,
  CheckCircle,
  Clock,
  Sparkles,
  Info,
  Loader2,
  FileText,
  AlertCircle
} from 'lucide-react';
import SyllabusViewModal from './SyllabusViewModal';

const CATEGORY_COLORS = {
  'Major': 'bg-[#EBF2EE] dark:bg-[#1A3326] text-[#174A3A] dark:text-[#74D5A4] border-[#C2D9CD] dark:border-[#2C5943]',
  'Minor': 'bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800',
  'Generic Elective': 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800',
  'VSC/SEC': 'bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-800',
  'SEC': 'bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-800',
  'VSC': 'bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-800',
  'Ability Enhancement Course': 'bg-teal-50 dark:bg-teal-950/40 text-teal-700 dark:text-teal-300 border-teal-200 dark:border-teal-800',
  'Value Education Course': 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800',
  'Indian Knowledge System': 'bg-orange-50 dark:bg-orange-950/40 text-orange-700 dark:text-orange-300 border-orange-200 dark:border-orange-800',
  'Life Skills': 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
  'EVLS': 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
  'Research Project': 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800',
  'Co-Curricular': 'bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 border-stone-200 dark:border-stone-700'
};

export default function CurriculumViewer({
  courseId,
  courseName = 'Degree Program',
  departmentCode = 'DEPT',
  currentSemesterNumber = 1,
  currentSemesterId = null
}) {
  const [semesters, setSemesters] = useState([]);
  const [selectedSemester, setSelectedSemester] = useState(null);
  const [subjects, setSubjects] = useState([]);
  const [loadingSemesters, setLoadingSemesters] = useState(false);
  const [loadingSubjects, setLoadingSubjects] = useState(false);
  const [error, setError] = useState('');
  const [selectedSyllabusSubjectId, setSelectedSyllabusSubjectId] = useState(null);

  // 1. Fetch semesters for the student's program
  useEffect(() => {
    if (!courseId) return;
    loadSemesters();
  }, [courseId]);

  const loadSemesters = async () => {
    try {
      setLoadingSemesters(true);
      setError('');
      const data = await academicApi.getSemestersByCourse(courseId);
      const sorted = (Array.isArray(data) ? data : []).sort((a, b) => a.semesterNumber - b.semesterNumber);
      setSemesters(sorted);

      // Default to student's current semester or Semester 1
      const initialSem = sorted.find(s => s.semesterNumber === currentSemesterNumber) || sorted[0];
      if (initialSem) {
        setSelectedSemester(initialSem);
      }
    } catch (err) {
      console.error('Failed to load semesters:', err);
      setError('Could not load course semesters.');
    } finally {
      setLoadingSemesters(false);
    }
  };

  // 2. Fetch subjects for selected semester
  useEffect(() => {
    if (!selectedSemester?.id) return;
    loadSubjects(selectedSemester.id);
  }, [selectedSemester?.id]);

  const loadSubjects = async (semId) => {
    try {
      setLoadingSubjects(true);
      const data = await academicPerformanceApi.getSubjectsBySemester(semId);
      setSubjects(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Failed to load subjects:', err);
      setSubjects([]);
    } finally {
      setLoadingSubjects(false);
    }
  };

  const isCurrentActiveSemester = selectedSemester?.semesterNumber === currentSemesterNumber;
  const isPastSemester = selectedSemester ? selectedSemester.semesterNumber < currentSemesterNumber : false;
  const isFutureSemester = selectedSemester ? selectedSemester.semesterNumber > currentSemesterNumber : false;

  const totalCredits = subjects.reduce((sum, s) => sum + (s.credits || 0), 0);

  // Group subjects with same electiveGroup
  const electiveGroups = {};
  subjects.forEach(sub => {
    if (sub.electiveGroup) {
      if (!electiveGroups[sub.electiveGroup]) {
        electiveGroups[sub.electiveGroup] = [];
      }
      electiveGroups[sub.electiveGroup].push(sub);
    }
  });

  return (
    <div className="space-y-6">
      {/* Header Program Info Banner */}
      <div className="p-5 rounded-2xl bg-white dark:bg-[#1C201E] border border-[#E5E1D8] dark:border-[#2C3330] shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-2 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#EBF2EE] dark:bg-[#1A3326] text-[#174A3A] dark:text-[#74D5A4] border border-[#C2D9CD] dark:border-[#2C5943] mb-2">
            <BookOpen className="w-3.5 h-3.5" />
            <span>Official Approved Academic Curriculum</span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-[#252525] dark:text-white">
            {courseName}
          </h2>
          <p className="text-xs text-[#73716B] dark:text-[#9DA39F] mt-1">
            Program Code: <span className="font-mono font-semibold text-[#174A3A] dark:text-[#74D5A4]">{departmentCode}</span> • 6-Semester Standard Degree Curriculum Model
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="px-4 py-2.5 rounded-xl bg-[#FAF9F5] dark:bg-[#151817] border border-[#E5E1D8] dark:border-[#2C3330] text-center">
            <div className="text-[10px] uppercase font-bold text-[#73716B] dark:text-[#9DA39F]">Semester Credits</div>
            <div className="text-xl font-black text-[#174A3A] dark:text-[#74D5A4]">{totalCredits}</div>
          </div>
          <div className="px-4 py-2.5 rounded-xl bg-[#FAF9F5] dark:bg-[#151817] border border-[#E5E1D8] dark:border-[#2C3330] text-center">
            <div className="text-[10px] uppercase font-bold text-[#73716B] dark:text-[#9DA39F]">Total Courses</div>
            <div className="text-xl font-black text-[#252525] dark:text-white">{subjects.length}</div>
          </div>
        </div>
      </div>

      {/* Semester Navigation Bar (Pills 1 to 6) */}
      <div className="space-y-2">
        <div className="text-xs font-bold uppercase tracking-wider text-[#73716B] dark:text-[#9DA39F]">
          Select Academic Semester:
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2">
          {semesters.map((sem) => {
            const isSelected = selectedSemester?.id === sem.id;
            const isCurrent = sem.semesterNumber === currentSemesterNumber;
            const isPast = sem.semesterNumber < currentSemesterNumber;

            return (
              <button
                key={sem.id}
                onClick={() => setSelectedSemester(sem)}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer relative ${
                  isSelected
                    ? 'bg-[#174A3A] text-white border-[#174A3A] shadow-md'
                    : isCurrent
                    ? 'bg-[#FAFDFB] dark:bg-[#14231C] border-[#174A3A] text-[#174A3A] dark:text-[#74D5A4] hover:bg-[#EBF2EE] dark:hover:bg-[#1A3326]'
                    : 'bg-white dark:bg-[#1C201E] border-[#E5E1D8] dark:border-[#2C3330] text-[#252525] dark:text-white hover:bg-[#FAF9F5] dark:hover:bg-[#232926]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className={`text-xs font-bold ${isSelected ? 'text-white' : ''}`}>
                    Semester {sem.semesterNumber}
                  </span>
                  {isCurrent && (
                    <span className={`w-2 h-2 rounded-full ${isSelected ? 'bg-[#74D5A4]' : 'bg-[#174A3A]'}`} title="Current Semester" />
                  )}
                </div>

                <div className={`text-[10px] mt-1 ${isSelected ? 'text-[#DFECE5]' : 'text-[#73716B] dark:text-[#9DA39F]'}`}>
                  {isCurrent ? (
                    <span className="font-semibold text-emerald-500">● Current Term</span>
                  ) : isPast ? (
                    'Historical'
                  ) : (
                    'Upcoming Term'
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Semester Context Banner */}
      {selectedSemester && (
        <div className={`p-4 rounded-xl border flex items-center justify-between gap-3 text-xs ${
          isCurrentActiveSemester
            ? 'bg-[#F0F7F4] dark:bg-[#152B20] border-[#C2D9CD] dark:border-[#2C5943] text-[#174A3A] dark:text-[#74D5A4]'
            : isPastSemester
            ? 'bg-stone-50 dark:bg-stone-900 border-stone-200 dark:border-stone-800 text-stone-700 dark:text-stone-300'
            : 'bg-blue-50/50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-900/50 text-blue-800 dark:text-blue-300'
        }`}>
          <div className="flex items-center space-x-2">
            <Info className="w-4 h-4 shrink-0" />
            <div>
              <span className="font-bold">Semester {selectedSemester.semesterNumber} Curriculum</span>
              {isCurrentActiveSemester && ' — Currently active term subjects for this student cohort.'}
              {isPastSemester && ' — Completed prior semester courses (historical record).'}
              {isFutureSemester && ' — Advance syllabus preview (future term subjects are not active for current evaluations).'}
            </div>
          </div>
          <div className="font-semibold uppercase tracking-wider text-[10px] px-2 py-0.5 rounded bg-white/70 dark:bg-black/30">
            Term: {selectedSemester.term || (selectedSemester.semesterNumber % 2 === 1 ? 'ODD' : 'EVEN')}
          </div>
        </div>
      )}

      {/* Subjects Grid / List */}
      {loadingSubjects ? (
        <div className="flex items-center justify-center p-12 text-[#73716B] dark:text-[#9DA39F]">
          <Loader2 className="w-6 h-6 animate-spin mr-2 text-[#174A3A] dark:text-[#74D5A4]" />
          <span>Loading semester curriculum courses...</span>
        </div>
      ) : subjects.length === 0 ? (
        <div className="p-8 text-center bg-white dark:bg-[#1C201E] border border-[#E5E1D8] dark:border-[#2C3330] rounded-2xl text-xs text-[#73716B] dark:text-[#9DA39F]">
          No courses recorded for this semester yet.
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {subjects.map((sub) => {
              const catClass = CATEGORY_COLORS[sub.category] || CATEGORY_COLORS['Major'];
              const isElective = Boolean(sub.electiveGroup);

              return (
                <div
                  key={sub.id}
                  className="p-4 rounded-2xl bg-white dark:bg-[#1C201E] border border-[#E5E1D8] dark:border-[#2C3330] shadow-xs hover:border-[#174A3A]/40 transition-colors flex flex-col justify-between"
                >
                  <div>
                    {/* Top Row: Code & Category */}
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-[#FAF9F5] dark:bg-[#151817] border border-[#E5E1D8] dark:border-[#2C3330] text-[#174A3A] dark:text-[#74D5A4]">
                        {sub.subjectCode}
                      </span>
                      <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${catClass}`}>
                        {sub.category || 'Major'}
                      </span>
                    </div>

                    {/* Course Title */}
                    <h3 className="text-sm font-bold text-[#252525] dark:text-white leading-snug">
                      {sub.subjectName}
                    </h3>

                    {/* Elective Notice if applicable */}
                    {isElective && (
                      <div className="mt-2 inline-flex items-center text-[10px] text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 px-2 py-0.5 rounded border border-amber-200 dark:border-amber-800/60 font-medium">
                        <Sparkles className="w-3 h-3 mr-1" />
                        Elective Choice (Any One)
                      </div>
                    )}
                  </div>

                  {/* Bottom Row: Credits & Mode */}
                  <div className="mt-4 pt-3 border-t border-[#E5E1D8]/60 dark:border-[#2C3330]/60 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex items-center space-x-2">
                      <span className="font-black text-[#174A3A] dark:text-[#74D5A4]">
                        {sub.credits} {sub.credits === 1 ? 'Credit' : 'Credits'}
                      </span>
                      <span className="text-[#73716B] dark:text-[#9DA39F]">•</span>
                      <span className="text-[#73716B] dark:text-[#9DA39F]">
                        {sub.isPractical ? 'Lab Practical' : 'Theory Lecture'}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-[10px] text-[#73716B] dark:text-[#9DA39F] font-mono">
                        Sem {selectedSemester?.semesterNumber}
                      </span>
                      <button
                        type="button"
                        onClick={() => setSelectedSyllabusSubjectId(sub.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold text-[#174A3A] dark:text-[#74D5A4] bg-[#174A3A]/10 hover:bg-[#174A3A]/20 dark:bg-[#74D5A4]/15 dark:hover:bg-[#74D5A4]/25 transition-colors cursor-pointer"
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>View Syllabus</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* SYLLABUS VIEW MODAL */}
      {selectedSyllabusSubjectId && (
        <SyllabusViewModal
          subjectId={selectedSyllabusSubjectId}
          onClose={() => setSelectedSyllabusSubjectId(null)}
        />
      )}
    </div>
  );
}
