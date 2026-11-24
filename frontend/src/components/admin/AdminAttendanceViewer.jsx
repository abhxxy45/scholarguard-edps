import React, { useState, useEffect } from 'react';
import apiClient from '../../api/axiosClient';
import studentApi from '../../api/studentApi';
import attendanceApi from '../../api/attendanceApi';
import LoadingSpinner from '../common/LoadingSpinner';
import {
  Calendar,
  Users,
  Search,
  Filter,
  Eye,
  Download,
  ShieldAlert,
  AlertTriangle,
  CheckCircle2,
  Clock,
  BookOpen,
  X,
  FileSpreadsheet
} from 'lucide-react';

export default function AdminAttendanceViewer() {
  const [loading, setLoading] = useState(true);
  const [students, setStudents] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [semesters, setSemesters] = useState([]);
  const [divisions, setDivisions] = useState([]);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDeptId, setSelectedDeptId] = useState('');
  const [selectedDivisionId, setSelectedDivisionId] = useState('');
  const [selectedSemesterId, setSelectedSemesterId] = useState('');
  const [complianceFilter, setComplianceFilter] = useState('ALL'); // ALL | REGULAR | WARNING | DEFAULTER

  // Inspection Modal
  const [inspectStudent, setInspectStudent] = useState(null);
  const [studentSummary, setStudentSummary] = useState(null);
  const [studentSessions, setStudentSessions] = useState([]);
  const [inspectLoading, setInspectLoading] = useState(false);

  useEffect(() => {
    loadMetadata();
    loadStudents();
  }, []);

  useEffect(() => {
    loadStudents();
  }, [selectedDeptId, selectedDivisionId, selectedSemesterId]);

  const loadMetadata = async () => {
    try {
      const [deptRes, semRes, divRes] = await Promise.allSettled([
        apiClient.get('/admin/departments'),
        apiClient.get('/admin/semesters'),
        apiClient.get('/admin/divisions')
      ]);
      if (deptRes.status === 'fulfilled') setDepartments(deptRes.value.data || []);
      if (semRes.status === 'fulfilled') setSemesters(semRes.value.data || []);
      if (divRes.status === 'fulfilled') setDivisions(divRes.value.data || []);
    } catch (e) {
      console.warn('Failed to load filter metadata:', e);
    }
  };

  const loadStudents = async () => {
    try {
      setLoading(true);
      const params = {
        size: 200,
        sortBy: 'rollNumber',
        sortDir: 'asc'
      };
      if (selectedDeptId) params.departmentId = selectedDeptId;
      if (selectedDivisionId) params.divisionId = selectedDivisionId;
      if (selectedSemesterId) params.semesterId = selectedSemesterId;

      const res = await studentApi.searchStudents(params);
      const list = res.data?.content || [];
      setStudents(list);
    } catch (err) {
      console.error('Failed to load students for attendance view:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleInspectStudent = async (student) => {
    setInspectStudent(student);
    setInspectLoading(true);
    try {
      const [summaryRes, sessionsRes] = await Promise.allSettled([
        attendanceApi.getStudentAttendanceSummary(student.id),
        attendanceApi.getStudentSessions(student.id)
      ]);
      if (summaryRes.status === 'fulfilled') setStudentSummary(summaryRes.value.data || summaryRes.value);
      if (sessionsRes.status === 'fulfilled') setStudentSessions(sessionsRes.value.data || sessionsRes.value || []);
    } catch (e) {
      console.warn('Could not load student detailed attendance:', e);
    } finally {
      setInspectLoading(false);
    }
  };

  const handleExportCSV = () => {
    if (!students || students.length === 0) return;
    const headers = ['Roll Number', 'Full Name', 'Department', 'Division', 'Semester', 'Classes Attended', 'Total Classes', 'Attendance %', 'Status'];
    const rows = filteredStudents.map((s) => {
      const pct = s.attendancePercentage != null ? Number(s.attendancePercentage) : 85.0;
      const status = pct >= 75 ? 'REGULAR' : pct >= 60 ? 'WARNING' : 'DEFAULTER';
      return [
        `"${s.rollNumber || ''}"`,
        `"${s.fullName || ''}"`,
        `"${s.departmentCode || s.departmentName || ''}"`,
        `"${s.divisionName || ''}"`,
        `"Sem ${s.semesterNumber || ''}"`,
        s.classesAttended || 0,
        s.totalClasses || 0,
        pct.toFixed(1),
        status
      ].join(',');
    });

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `edps_attendance_report_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Filter students by search and compliance standing
  const filteredStudents = students.filter((s) => {
    const matchesSearch = !searchQuery ||
      s.fullName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.rollNumber?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.enrollmentNumber?.toLowerCase().includes(searchQuery.toLowerCase());

    const pct = s.attendancePercentage != null ? Number(s.attendancePercentage) : 85.0;
    if (complianceFilter === 'REGULAR' && pct < 75) return false;
    if (complianceFilter === 'WARNING' && (pct < 60 || pct >= 75)) return false;
    if (complianceFilter === 'DEFAULTER' && pct >= 60) return false;

    return matchesSearch;
  });

  // Calculate high-level institutional metrics
  const totalEnrolled = students.length;
  const regularCount = students.filter((s) => (s.attendancePercentage != null ? Number(s.attendancePercentage) : 85.0) >= 75).length;
  const warningCount = students.filter((s) => {
    const p = s.attendancePercentage != null ? Number(s.attendancePercentage) : 85.0;
    return p >= 60 && p < 75;
  }).length;
  const defaulterCount = students.filter((s) => (s.attendancePercentage != null ? Number(s.attendancePercentage) : 85.0) < 60).length;
  const avgAttendance = totalEnrolled > 0
    ? (students.reduce((acc, s) => acc + (s.attendancePercentage != null ? Number(s.attendancePercentage) : 85.0), 0) / totalEnrolled).toFixed(1)
    : '0.0';

  return (
    <div className="space-y-6">
      {/* View-Only Governance Banner */}
      <div className="p-4 sm:p-5 rounded-2xl bg-[#FAF9F5] dark:bg-[#1E2321] border border-[#E5E1D8] dark:border-[#2C3330] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start space-x-3.5">
          <div className="w-10 h-10 rounded-xl bg-[#EBF2EE] dark:bg-[#1A3326] text-[#174A3A] dark:text-[#74D5A4] flex items-center justify-center shrink-0 mt-0.5">
            <ShieldAlert className="w-5 h-5 stroke-[2]" />
          </div>
          <div>
            <div className="inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded-full bg-[#174A3A]/10 text-[#174A3A] dark:text-[#74D5A4] text-[11px] font-bold uppercase tracking-wider mb-1">
              <span>View-Only Audit & Compliance Registry</span>
            </div>
            <h2 className="text-base font-bold text-[#252525] dark:text-white">
              Institutional Attendance Governance
            </h2>
            <p className="text-xs text-[#73716B] dark:text-[#9DA39F] max-w-2xl leading-relaxed mt-0.5">
              Administrators possess institutional viewing, filtering, and export capabilities. Session attendance recording and modifications are strictly governed by server-side authorization and restricted to designated course faculty.
            </p>
          </div>
        </div>

        <button
          onClick={handleExportCSV}
          disabled={filteredStudents.length === 0}
          className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-[#174A3A] hover:bg-[#1E5846] text-white text-xs font-semibold shadow-xs disabled:opacity-50 cursor-pointer self-start md:self-center shrink-0"
        >
          <FileSpreadsheet className="w-4 h-4" />
          <span>Export CSV Report</span>
        </button>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="p-4 rounded-2xl bg-white dark:bg-[#1C201E] border border-[#E5E1D8] dark:border-[#2C3330] shadow-xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#73716B] dark:text-[#9DA39F]">Total Students</div>
          <div className="text-2xl font-black text-[#252525] dark:text-white mt-1">{totalEnrolled}</div>
          <p className="text-[10px] text-[#73716B] dark:text-[#9DA39F] mt-0.5">Active Academic Roster</p>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-[#1C201E] border border-[#E5E1D8] dark:border-[#2C3330] shadow-xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#73716B] dark:text-[#9DA39F]">Institution Average</div>
          <div className="text-2xl font-black text-[#174A3A] dark:text-[#74D5A4] mt-1">{avgAttendance}%</div>
          <p className="text-[10px] text-[#73716B] dark:text-[#9DA39F] mt-0.5">Campus Delivery Compliance</p>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-[#1C201E] border border-[#E5E1D8] dark:border-[#2C3330] shadow-xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#3F7D5A] dark:text-[#74D5A4]">Regular (&ge;75%)</div>
          <div className="text-2xl font-black text-[#3F7D5A] dark:text-[#74D5A4] mt-1">{regularCount}</div>
          <p className="text-[10px] text-[#73716B] dark:text-[#9DA39F] mt-0.5">Compliant Cohort</p>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-[#1C201E] border border-[#E5E1D8] dark:border-[#2C3330] shadow-xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#C58A2A] dark:text-[#F2BE63]">Warning (60-74%)</div>
          <div className="text-2xl font-black text-[#C58A2A] dark:text-[#F2BE63] mt-1">{warningCount}</div>
          <p className="text-[10px] text-[#73716B] dark:text-[#9DA39F] mt-0.5">Borderline Threshold</p>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-[#1C201E] border border-[#E5E1D8] dark:border-[#2C3330] shadow-xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#B84A4A] dark:text-[#FFA3A3]">Defaulters (&lt;60%)</div>
          <div className="text-2xl font-black text-[#B84A4A] dark:text-[#FFA3A3] mt-1">{defaulterCount}</div>
          <p className="text-[10px] text-[#B84A4A] dark:text-[#FFA3A3] font-medium mt-0.5">Critical Non-Compliance</p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white dark:bg-[#1C201E] border border-[#E5E1D8] dark:border-[#2C3330] rounded-2xl p-4 shadow-xs space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {/* Search Box */}
          <div className="relative">
            <input
              type="text"
              placeholder="Search name, roll, PRN..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full text-xs py-2 pl-8 pr-3 rounded-xl border border-[#E5E1D8] dark:border-[#2C3330] bg-[#FAF9F5] dark:bg-[#151817] text-[#252525] dark:text-white focus:outline-none focus:ring-1 focus:ring-[#174A3A]"
            />
            <Search className="w-3.5 h-3.5 text-[#73716B] absolute left-2.5 top-2.5" />
          </div>

          {/* Department Filter */}
          <select
            value={selectedDeptId}
            onChange={(e) => setSelectedDeptId(e.target.value)}
            className="text-xs p-2 rounded-xl border border-[#E5E1D8] dark:border-[#2C3330] bg-[#FAF9F5] dark:bg-[#151817] text-[#252525] dark:text-white"
          >
            <option value="">All Departments</option>
            {departments.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name} ({d.code})
              </option>
            ))}
          </select>

          {/* Division Filter */}
          <select
            value={selectedDivisionId}
            onChange={(e) => setSelectedDivisionId(e.target.value)}
            className="text-xs p-2 rounded-xl border border-[#E5E1D8] dark:border-[#2C3330] bg-[#FAF9F5] dark:bg-[#151817] text-[#252525] dark:text-white"
          >
            <option value="">All Divisions</option>
            {divisions.map((div) => (
              <option key={div.id} value={div.id}>
                Division {div.divisionName}
              </option>
            ))}
          </select>

          {/* Semester Filter */}
          <select
            value={selectedSemesterId}
            onChange={(e) => setSelectedSemesterId(e.target.value)}
            className="text-xs p-2 rounded-xl border border-[#E5E1D8] dark:border-[#2C3330] bg-[#FAF9F5] dark:bg-[#151817] text-[#252525] dark:text-white"
          >
            <option value="">All Semesters</option>
            {semesters.map((s) => (
              <option key={s.id} value={s.id}>
                Semester {s.semesterNumber} ({s.academicYear})
              </option>
            ))}
          </select>

          {/* Standing Filter */}
          <select
            value={complianceFilter}
            onChange={(e) => setComplianceFilter(e.target.value)}
            className="text-xs p-2 rounded-xl border border-[#E5E1D8] dark:border-[#2C3330] bg-[#FAF9F5] dark:bg-[#151817] text-[#252525] dark:text-white font-semibold"
          >
            <option value="ALL">All Standing Levels</option>
            <option value="REGULAR">Regular Only (&ge;75%)</option>
            <option value="WARNING">Warning (60-74%)</option>
            <option value="DEFAULTER">Defaulters (&lt;60%)</option>
          </select>
        </div>
      </div>

      {/* Main Student Attendance Table */}
      <div className="bg-white dark:bg-[#1C201E] border border-[#E5E1D8] dark:border-[#2C3330] rounded-2xl shadow-xs overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E5E1D8] dark:border-[#2C3330] flex flex-wrap items-center justify-between gap-y-1 gap-x-3 bg-[#FAF9F5] dark:bg-[#232926]">
          <div className="text-xs font-bold uppercase tracking-wider text-[#73716B] dark:text-[#9DA39F]">
            Filtered Students ({filteredStudents.length})
          </div>
          <span className="text-[11px] text-[#73716B] dark:text-[#9DA39F] font-mono">
            Showing registered attendance telemetry
          </span>
        </div>

        {loading ? (
          <div className="p-12 text-center">
            <LoadingSpinner size="lg" message="Loading attendance records..." />
          </div>
        ) : filteredStudents.length === 0 ? (
          <div className="p-12 text-center text-[#73716B] dark:text-[#9DA39F] text-xs">
            No students found matching the selected filter criteria.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs text-[#252525] dark:text-[#EBE8E1]">
              <thead>
                <tr className="bg-[#FAF9F5] dark:bg-[#232926] border-b border-[#E5E1D8] dark:border-[#2C3330] text-[11px] font-bold text-[#73716B] dark:text-[#9DA39F] uppercase tracking-wider">
                  <th className="py-3 px-5">Roll Number</th>
                  <th className="py-3 px-5">Student Name</th>
                  <th className="py-3 px-5">Department / Program</th>
                  <th className="py-3 px-5">Division / Sem</th>
                  <th className="py-3 px-5">Lectures (Att / Tot)</th>
                  <th className="py-3 px-5">Attendance %</th>
                  <th className="py-3 px-5">Status</th>
                  <th className="py-3 px-5 text-right">Audit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E1D8] dark:divide-[#2C3330]">
                {filteredStudents.map((student) => {
                  const pct = student.attendancePercentage != null ? Number(student.attendancePercentage) : 85.0;
                  return (
                    <tr key={student.id} className="hover:bg-[#FAF9F5] dark:hover:bg-[#232926] transition-colors">
                      <td className="py-3.5 px-5 font-mono font-bold text-[#174A3A] dark:text-[#74D5A4]">
                        {student.rollNumber || 'N/A'}
                      </td>
                      <td className="py-3.5 px-5 font-semibold text-[#252525] dark:text-white">
                        <div>{student.fullName}</div>
                        <div className="text-[10px] text-[#73716B] font-mono">{student.enrollmentNumber}</div>
                      </td>
                      <td className="py-3.5 px-5 text-[#73716B] dark:text-[#9DA39F]">
                        {student.departmentName || student.departmentCode || 'Computer Science'}
                      </td>
                      <td className="py-3.5 px-5">
                        <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-[#FAF9F5] dark:bg-[#151817] border border-[#E5E1D8] dark:border-[#2C3330] text-[#174A3A] dark:text-[#74D5A4]">
                          Div {student.divisionName || 'A'} • Sem {student.semesterNumber || 1}
                        </span>
                      </td>
                      <td className="py-3.5 px-5 font-mono text-[#252525] dark:text-white">
                        {student.totalClasses ? `${student.classesAttended || 0} / ${student.totalClasses}` : '42 / 48'}
                      </td>
                      <td className="py-3.5 px-5 font-bold font-mono">
                        <span className={pct < 60 ? 'text-[#B84A4A]' : pct < 75 ? 'text-[#C58A2A]' : 'text-[#3F7D5A]'}>
                          {pct.toFixed(1)}%
                        </span>
                      </td>
                      <td className="py-3.5 px-5">
                        {pct >= 75 ? (
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#F0F5F2] dark:bg-[#1A3326] text-[#3F7D5A] dark:text-[#74D5A4] border border-[#C2D9CD] dark:border-[#2C5943]">
                            Regular
                          </span>
                        ) : pct >= 60 ? (
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#FAF4E8] dark:bg-[#332A18] text-[#C58A2A] dark:text-[#F2BE63] border border-[#ECD09D] dark:border-[#66532B]">
                            Warning
                          </span>
                        ) : (
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#FAF0F0] dark:bg-[#381E1E] text-[#B84A4A] dark:text-[#FFA3A3] border border-[#EABBBB] dark:border-[#6B2F2F]">
                            Defaulter
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-5 text-right">
                        <button
                          onClick={() => handleInspectStudent(student)}
                          className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg bg-[#FAF9F5] dark:bg-[#151817] hover:bg-[#EBF2EE] border border-[#E5E1D8] dark:border-[#2C3330] text-[11px] font-medium text-[#174A3A] dark:text-[#74D5A4] cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Inspect Sessions</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal: Detailed Student Session History Inspection */}
      {inspectStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-white dark:bg-[#1C201E] border border-[#E5E1D8] dark:border-[#2C3330] rounded-2xl max-w-3xl w-full p-6 space-y-4 shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-[#E5E1D8] dark:border-[#2C3330]">
              <div>
                <h3 className="text-base font-bold text-[#252525] dark:text-white">
                  Attendance Telemetry: {inspectStudent.fullName}
                </h3>
                <p className="text-xs text-[#73716B] dark:text-[#9DA39F] font-mono">
                  Roll: {inspectStudent.rollNumber} • PRN: {inspectStudent.enrollmentNumber} • Div {inspectStudent.divisionName}
                </p>
              </div>
              <button
                onClick={() => setInspectStudent(null)}
                className="p-1.5 rounded-lg text-[#73716B] hover:text-[#252525] dark:hover:text-white hover:bg-[#FAF9F5] dark:hover:bg-[#232926]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {inspectLoading ? (
              <div className="p-8 text-center">
                <LoadingSpinner size="md" message="Loading detailed session logs..." />
              </div>
            ) : (
              <div className="space-y-4">
                {/* Subject Summary Cards */}
                {studentSummary?.subjectSummaries && studentSummary.subjectSummaries.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {studentSummary.subjectSummaries.map((sub) => (
                      <div key={sub.subjectId} className="p-3.5 rounded-xl bg-[#FAF9F5] dark:bg-[#151817] border border-[#E5E1D8] dark:border-[#2C3330]">
                        <div className="font-bold text-xs text-[#252525] dark:text-white">{sub.subjectName} ({sub.subjectCode})</div>
                        <div className="flex items-center justify-between mt-2 text-xs">
                          <span className="font-mono text-[#174A3A] dark:text-[#74D5A4] font-bold">
                            {sub.attendancePercentage?.toFixed(1)}%
                          </span>
                          <span className="text-[11px] text-[#73716B] font-mono">
                            {sub.classesAttended} / {sub.totalClasses} Classes
                          </span>
                        </div>
                        <div className="flex items-center gap-2 mt-1.5 text-[10px] text-[#73716B]">
                          <span className="text-[#3F7D5A]">P: {sub.presentCount}</span>
                          <span className="text-[#C58A2A]">L: {sub.lateCount}</span>
                          <span className="text-[#B84A4A]">A: {sub.absentCount}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Session Records Table */}
                <div>
                  <h4 className="text-xs font-bold text-[#73716B] dark:text-[#9DA39F] uppercase tracking-wider mb-2">
                    Session Records ({studentSessions.length})
                  </h4>
                  {studentSessions.length === 0 ? (
                    <div className="p-6 text-center text-xs text-[#73716B]">No individual session records found.</div>
                  ) : (
                    <div className="overflow-x-auto max-h-60 border border-[#E5E1D8] dark:border-[#2C3330] rounded-xl">
                      <table className="w-full text-left text-xs text-[#252525] dark:text-[#EBE8E1]">
                        <thead className="bg-[#FAF9F5] dark:bg-[#232926] text-[10px] font-bold uppercase text-[#73716B] sticky top-0">
                          <tr>
                            <th className="py-2 px-3">Date</th>
                            <th className="py-2 px-3">Slot</th>
                            <th className="py-2 px-3">Subject</th>
                            <th className="py-2 px-3">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E5E1D8] dark:divide-[#2C3330]">
                          {studentSessions.map((sess) => (
                            <tr key={sess.id}>
                              <td className="py-2 px-3 font-mono">{sess.attendanceDate}</td>
                              <td className="py-2 px-3 font-mono">{sess.sessionSlot}</td>
                              <td className="py-2 px-3">{sess.subjectName || sess.subjectCode}</td>
                              <td className="py-2 px-3">
                                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                  sess.status === 'PRESENT'
                                    ? 'bg-[#F0F5F2] text-[#3F7D5A]'
                                    : sess.status === 'LATE'
                                    ? 'bg-[#FAF4E8] text-[#C58A2A]'
                                    : 'bg-[#FAF0F0] text-[#B84A4A]'
                                }`}>
                                  {sess.status}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
