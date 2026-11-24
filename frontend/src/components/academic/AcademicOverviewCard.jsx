import React from 'react';
import {
  Calendar,
  Award,
  CheckSquare,
  AlertTriangle,
  CheckCircle,
  Clock,
  BookOpen
} from 'lucide-react';

export default function AcademicOverviewCard({ progress }) {
  if (!progress) {
    return (
      <div className="bg-white dark:bg-[#1C201E] border border-[#E5E1D8] dark:border-[#2C3330] rounded-xl p-8 text-center text-[#73716B] dark:text-[#9DA39F] text-xs">
        No academic progress records available yet.
      </div>
    );
  }

  const getAttendanceTheme = (status) => {
    switch (status) {
      case 'GOOD':
        return {
          text: 'text-[#3F7D5A] dark:text-[#74D5A4]',
          bg: 'bg-[#F0F5F2] dark:bg-[#1A3326]',
          border: 'border-[#C2D9CD] dark:border-[#2C5242]',
          bar: 'bg-[#3F7D5A] dark:bg-[#74D5A4]'
        };
      case 'WARNING':
        return {
          text: 'text-[#C58A2A] dark:text-[#F2BE63]',
          bg: 'bg-[#FAF4E8] dark:bg-[#332A18]',
          border: 'border-[#ECD09D] dark:border-[#5C451F]',
          bar: 'bg-[#C58A2A] dark:bg-[#F2BE63]'
        };
      case 'CRITICAL':
        return {
          text: 'text-[#B84A4A] dark:text-[#FFA3A3]',
          bg: 'bg-[#FAF0F0] dark:bg-[#381E1E]',
          border: 'border-[#EABBBB] dark:border-[#6B2F2F]',
          bar: 'bg-[#B84A4A] dark:bg-[#FFA3A3]'
        };
      default:
        return {
          text: 'text-[#73716B] dark:text-[#9DA39F]',
          bg: 'bg-[#FAF9F5] dark:bg-[#232926]',
          border: 'border-[#E5E1D8] dark:border-[#2C3330]',
          bar: 'bg-[#E5E1D8] dark:bg-[#2C3330]'
        };
    }
  };

  const att = getAttendanceTheme(progress.attendanceStatus);

  const getResultStatusTheme = (status) => {
    switch (status) {
      case 'FAIL':
        return {
          text: 'text-[#B84A4A] dark:text-[#FFA3A3]',
          bg: 'bg-[#FAF0F0] dark:bg-[#381E1E]',
          border: 'border-[#EABBBB] dark:border-[#6B2F2F]',
          cardBorder: 'border-rose-300 dark:border-rose-900/60'
        };
      case 'ATKT':
        return {
          text: 'text-[#C58A2A] dark:text-[#F2BE63]',
          bg: 'bg-[#FBF6EC] dark:bg-[#332A18]',
          border: 'border-[#F2DEB5] dark:border-[#5C451F]',
          cardBorder: 'border-amber-300 dark:border-amber-900/60'
        };
      case 'PASS':
      default:
        return {
          text: 'text-[#3F7D5A] dark:text-[#74D5A4]',
          bg: 'bg-[#F0F5F2] dark:bg-[#1A3326]',
          border: 'border-[#C2D9CD] dark:border-[#2C5242]',
          cardBorder: 'border-green-300 dark:border-green-900/60'
        };
    }
  };

  const resultTheme = progress.latestResultStatus ? getResultStatusTheme(progress.latestResultStatus) : null;

  return (
    <div className="space-y-6 font-sans">
      {/* Top Academic Placement Ribbon */}
      <div className="bg-white dark:bg-[#1C201E] border border-[#E5E1D8] dark:border-[#2C3330] rounded-2xl p-5 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center space-x-3.5">
            <div className="w-11 h-11 rounded-xl bg-[#174A3A] text-white flex items-center justify-center font-extrabold text-base shadow-xs shrink-0">
              {progress.semesterNumber ? `S${progress.semesterNumber}` : 'AC'}
            </div>
            <div>
              <h3 className="font-bold text-[#252525] dark:text-white text-base">{progress.studentName}</h3>
              <p className="text-xs text-[#73716B] dark:text-[#9DA39F]">
                {progress.departmentName} &bull; {progress.courseName} {progress.divisionName && `(Div ${progress.divisionName})`}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold px-3 py-1 bg-[#FAF9F5] dark:bg-[#151817] border border-[#E5E1D8] dark:border-[#2C3330] rounded-lg text-[#252525] dark:text-[#EBE8E1] font-mono">
              Enrollment: {progress.enrollmentNumber}
            </span>
            <span className={`text-xs font-bold px-3 py-1 rounded-lg border ${
              progress.feeStatus === 'PAID' ? 'bg-[#F0F5F2] dark:bg-[#1A3326] text-[#3F7D5A] dark:text-[#74D5A4] border-[#C2D9CD] dark:border-[#2C5242]' :
              progress.feeStatus === 'PARTIAL' ? 'bg-[#FAF4E8] dark:bg-[#332A18] text-[#C58A2A] dark:text-[#F2BE63] border-[#ECD09D] dark:border-[#5C451F]' :
              'bg-[#FAF0F0] dark:bg-[#381E1E] text-[#B84A4A] dark:text-[#FFA3A3] border-[#EABBBB] dark:border-[#6B2F2F]'
            }`}>
              Fee: {progress.feeStatus || 'PENDING'}
            </span>
          </div>
        </div>
      </div>

      {/* Grid of 4 Clean KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* Attendance Card */}
        <div className="bg-white dark:bg-[#1C201E] border border-[#E5E1D8] dark:border-[#2C3330] rounded-2xl p-4 sm:p-5 flex flex-col justify-between min-w-0 group cursor-default shadow-xs">
          <div className="flex items-center justify-between gap-2 mb-3">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#73716B] dark:text-[#9DA39F] group-hover:text-[#174A3A] dark:group-hover:text-[#74D5A4] transition-colors truncate flex-1 min-w-0">
              Attendance
            </span>
            <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full border shrink-0 transition-transform group-hover:scale-105 shadow-2xs ${att.border} ${att.text} ${att.bg}`}>
              {progress.attendanceStatus}
            </span>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-[#252525] dark:text-white truncate">
            {progress.overallAttendancePercentage || 0}%
          </div>
          <div className="w-full bg-[#FAF9F5] dark:bg-[#151817] rounded-full h-2 mt-3 overflow-hidden border border-[#E5E1D8] dark:border-[#2C3330]">
            <div
              className={`h-full rounded-full ${att.bar} transition-all duration-500`}
              style={{ width: `${Math.min(progress.overallAttendancePercentage || 0, 100)}%` }}
            />
          </div>
          <p className="text-[11px] text-[#73716B] dark:text-[#9DA39F] mt-2 font-medium truncate">Compliance Target &ge; 75%</p>
        </div>

        {/* Continuous Assessments Average */}
        <div className="bg-white dark:bg-[#1C201E] border border-[#E5E1D8] dark:border-[#2C3330] rounded-2xl p-4 sm:p-5 flex flex-col justify-between min-w-0 group cursor-default shadow-xs">
          <div className="flex items-center justify-between gap-2 mb-3">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#73716B] dark:text-[#9DA39F] group-hover:text-[#174A3A] dark:group-hover:text-[#74D5A4] transition-colors truncate flex-1 min-w-0">
              Internal Marks Avg
            </span>
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#EBF2EE] dark:bg-[#1A3326] text-[#174A3A] dark:text-[#74D5A4] border border-[#D5E3DB] dark:border-[#2C5242] shrink-0 transition-transform group-hover:scale-105 shadow-2xs">
              Exam & UT
            </span>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-[#252525] dark:text-white truncate">
            {progress.averageInternalMarks || 0}%
          </div>
          <div className="w-full bg-[#FAF9F5] dark:bg-[#151817] rounded-full h-2 mt-3 overflow-hidden border border-[#E5E1D8] dark:border-[#2C3330]">
            <div
              className="h-full rounded-full bg-[#174A3A] dark:bg-[#74D5A4] transition-all duration-500"
              style={{ width: `${Math.min(progress.averageInternalMarks || 0, 100)}%` }}
            />
          </div>
          <p className="text-[11px] text-[#73716B] dark:text-[#9DA39F] mt-2 font-medium truncate">Unit Test Avg: {progress.averageUnitTestMarks || 0}%</p>
        </div>

        {/* Assignments Completion Rate */}
        <div className="bg-white dark:bg-[#1C201E] border border-[#E5E1D8] dark:border-[#2C3330] rounded-2xl p-4 sm:p-5 flex flex-col justify-between min-w-0 group cursor-default shadow-xs">
          <div className="flex items-center justify-between gap-2 mb-3">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#73716B] dark:text-[#9DA39F] group-hover:text-[#D97757] dark:group-hover:text-[#FFA382] transition-colors truncate flex-1 min-w-0">
              Assignments
            </span>
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#FDF6F3] dark:bg-[#3D231B] text-[#D97757] dark:text-[#FFA382] border border-[#F3CFC4] dark:border-[#5E3225] shrink-0 transition-transform group-hover:scale-105 shadow-2xs">
              Submitted
            </span>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-[#252525] dark:text-white truncate">
            {progress.assignmentCompletionRate || 0}%
          </div>
          <div className="w-full bg-[#FAF9F5] dark:bg-[#151817] rounded-full h-2 mt-3 overflow-hidden border border-[#E5E1D8] dark:border-[#2C3330]">
            <div
              className="h-full rounded-full bg-[#D97757] dark:bg-[#FFA382] transition-all duration-500"
              style={{ width: `${Math.min(progress.assignmentCompletionRate || 0, 100)}%` }}
            />
          </div>
          <p className="text-[11px] text-[#73716B] dark:text-[#9DA39F] mt-2 font-medium truncate">
            {progress.totalAssignmentsRecorded || 0} Total submissions logged
          </p>
        </div>

        {/* Academic Backlogs & CGPA */}
        <div className={`bg-white dark:bg-[#1C201E] border border-[#E5E1D8] dark:border-[#2C3330] rounded-2xl p-4 sm:p-5 flex flex-col justify-between min-w-0 group cursor-default shadow-xs ${(progress.activeBacklogsCount || 0) > 0 ? 'border-rose-300 dark:border-rose-900/60' : ''}`}>
          <div className="flex items-center justify-between gap-2 mb-3">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#73716B] dark:text-[#9DA39F] truncate flex-1 min-w-0">
              Active Backlogs
            </span>
            <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full border shrink-0 transition-transform group-hover:scale-105 shadow-2xs ${
              (progress.activeBacklogsCount || 0) > 0
                ? 'bg-[#FAF0F0] dark:bg-[#381E1E] text-[#B84A4A] dark:text-[#FFA3A3] border-[#EABBBB] dark:border-[#6B2F2F]'
                : 'bg-[#F0F5F2] dark:bg-[#1A3326] text-[#3F7D5A] dark:text-[#74D5A4] border-[#C2D9CD] dark:border-[#2C5242]'
            }`}>
              {(progress.activeBacklogsCount || 0) > 0 ? 'ACTION NEEDED' : 'CLEAR'}
            </span>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-[#252525] dark:text-white truncate">
            {progress.activeBacklogsCount || 0}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 mt-3 text-xs text-[#73716B] dark:text-[#9DA39F] font-medium">
            <span className="truncate">Cleared: <strong className="text-[#252525] dark:text-white">{progress.clearedBacklogsCount || 0}</strong></span>
            <span className="truncate">CGPA: <strong className="text-[#174A3A] dark:text-[#74D5A4] font-bold">{progress.currentCgpa || 'N/A'}</strong></span>
          </div>
          <p className="text-[11px] text-[#73716B] dark:text-[#9DA39F] mt-1 truncate">Latest SGPA: {progress.latestSgpa || 'N/A'}</p>
        </div>
      </div>

      {/* Semester Result Status */}
      {progress.latestResultStatus && resultTheme && (
        <div className={`bg-white dark:bg-[#1C201E] rounded-2xl p-4 sm:p-5 flex flex-col justify-between min-w-0 group cursor-default shadow-xs border ${resultTheme.cardBorder}`}>
          <div className="flex items-center justify-between gap-2 mb-3">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#73716B] dark:text-[#9DA39F] truncate flex-1 min-w-0">
              Semester Result
            </span>
            <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full border shrink-0 transition-transform group-hover:scale-105 shadow-2xs ${resultTheme.border} ${resultTheme.text} ${resultTheme.bg}`}>
              {progress.latestResultStatus}
            </span>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-[#252525] dark:text-white truncate">
            {progress.latestResultStatus}
          </div>
        </div>
      )}
    </div>
  );
}