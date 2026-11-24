import React, { useState, useEffect } from 'react';
import { adminApi } from '../../api/adminApi';
import LoadingSpinner from '../common/LoadingSpinner';
import {
  Award,
  Search,
  Building2,
  CheckCircle2,
  AlertCircle,
  Edit2,
  RotateCcw,
  BookOpen,
  UserCheck,
  Plus,
  X
} from 'lucide-react';

export default function FacultyDirectory({ onOpenAddFaculty }) {
  const [facultyList, setFacultyList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  // Class Assignment Modal State
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [selectedFaculty, setSelectedFaculty] = useState(null);
  const [departments, setDepartments] = useState([]);
  const [courses, setCourses] = useState([]);
  const [semesters, setSemesters] = useState([]);
  const [divisions, setDivisions] = useState([]);

  const [assignmentForm, setAssignmentForm] = useState({
    departmentId: '',
    courseId: '',
    semesterNumber: '',
    divisionId: ''
  });
  const [submittingAssign, setSubmittingAssign] = useState(false);

  const [assignmentSummary, setAssignmentSummary] = useState(null);

  useEffect(() => {
    loadFaculty();
    loadStructureLookups();
  }, []);

  const loadFaculty = async () => {
    try {
      setLoading(true);
      setError('');
      const [facData, sumData] = await Promise.allSettled([
        adminApi.getAllFaculty(),
        adminApi.getFacultyAssignmentsSummary()
      ]);
      if (facData.status === 'fulfilled') {
        setFacultyList(Array.isArray(facData.value) ? facData.value : []);
      }
      if (sumData.status === 'fulfilled') {
        setAssignmentSummary(sumData.value);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load faculty directory.');
    } finally {
      setLoading(false);
    }
  };

  const loadStructureLookups = async () => {
    try {
      const [deptData, courseData, semData, divData] = await Promise.all([
        adminApi.getDepartments(),
        adminApi.getCourses(),
        adminApi.getSemesters(),
        adminApi.getDivisions()
      ]);
      setDepartments(Array.isArray(deptData) ? deptData : []);
      setCourses(Array.isArray(courseData) ? courseData : []);
      setSemesters(Array.isArray(semData) ? semData : []);
      setDivisions(Array.isArray(divData) ? divData : []);
    } catch (e) {
      console.warn('Failed to load academic structure lookups:', e);
    }
  };

  const handleOpenAssignModal = (faculty) => {
    setSelectedFaculty(faculty);
    setAssignmentForm({
      departmentId: faculty.departmentId || '',
      courseId: faculty.assignedCourseId || '',
      semesterNumber: faculty.assignedSemesterNumber || '',
      divisionId: faculty.assignedDivisionId || ''
    });
    setAssignModalOpen(true);
  };

  const handleAssignSubmit = async (e) => {
    e.preventDefault();
    if (!selectedFaculty) return;

    try {
      setSubmittingAssign(true);
      setError('');
      await adminApi.updateFacultyAssignment(selectedFaculty.id, {
        departmentId: assignmentForm.departmentId ? Number(assignmentForm.departmentId) : null,
        courseId: assignmentForm.courseId ? Number(assignmentForm.courseId) : null,
        semesterNumber: assignmentForm.semesterNumber ? Number(assignmentForm.semesterNumber) : null,
        divisionId: assignmentForm.divisionId ? Number(assignmentForm.divisionId) : null
      });

      setMessage(`Class responsibility assigned successfully for ${selectedFaculty.fullName || selectedFaculty.username}.`);
      setAssignModalOpen(false);
      loadFaculty();
      setTimeout(() => setMessage(''), 4000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to assign class responsibility.');
    } finally {
      setSubmittingAssign(false);
    }
  };

  const handleToggleStatus = async (faculty) => {
    const nextStatus = !faculty.active;
    const confirmMsg = `Are you sure you want to ${nextStatus ? 'ACTIVATE' : 'DEACTIVATE'} ${faculty.fullName || faculty.username}?`;
    if (!window.confirm(confirmMsg)) return;

    try {
      await adminApi.updateUserStatus(faculty.id, nextStatus);
      setMessage(`Faculty status updated to ${nextStatus ? 'Active' : 'Inactive'}.`);
      setFacultyList((prev) =>
        prev.map((f) => (f.id === faculty.id ? { ...f, active: nextStatus } : f))
      );
      setTimeout(() => setMessage(''), 4000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update faculty status.');
    }
  };

  const filteredFaculty = facultyList.filter((f) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      f.fullName?.toLowerCase().includes(q) ||
      f.username?.toLowerCase().includes(q) ||
      f.employeeId?.toLowerCase().includes(q) ||
      f.email?.toLowerCase().includes(q) ||
      f.departmentName?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="bg-white dark:bg-[#1C201E] border border-[#E5E1D8] dark:border-[#2C3330] rounded-2xl shadow-xs overflow-hidden transition-colors duration-200">
      {/* Top Header */}
      <div className="px-6 py-5 border-b border-[#E5E1D8] dark:border-[#2C3330] bg-[#FAF9F5] dark:bg-[#232926] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-[#252525] dark:text-white flex items-center space-x-2">
            <Award className="w-5 h-5 text-[#D97757]" />
            <span>Faculty Mentors & Class Assignments</span>
          </h2>
          <p className="text-xs text-[#73716B] dark:text-[#9DA39F]">
            Authorized faculty directory with class-based access control and division responsibility mappings.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={loadFaculty}
            className="p-2 rounded-xl border border-[#E5E1D8] dark:border-[#2C3330] bg-white dark:bg-[#1C201E] text-[#73716B] hover:text-[#252525] dark:hover:text-white"
            title="Reload Directory"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          {onOpenAddFaculty && (
            <button
              onClick={onOpenAddFaculty}
              className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-[#174A3A] hover:bg-[#1E5846] text-white text-xs font-semibold shadow-xs"
            >
              <Plus className="w-4 h-4" />
              <span>Add Faculty Mentor</span>
            </button>
          )}
        </div>
      </div>

      {message && (
        <div className="mx-6 mt-4 p-3 rounded-xl bg-[#F0F5F2] dark:bg-[#1A3326] border border-[#C2D9CD] dark:border-[#2C5943] text-[#3F7D5A] dark:text-[#74D5A4] text-xs font-semibold">
          {message}
        </div>
      )}

      {error && (
        <div className="mx-6 mt-4 p-3 rounded-xl bg-[#FAF0F0] dark:bg-[#381E1E] border border-[#EABBBB] dark:border-[#6B2F2F] text-[#B84A4A] dark:text-[#FFA3A3] text-xs font-semibold">
          {error}
        </div>
      )}

      {/* Institutional Teaching Assignments Matrix */}
      <div className="p-5 border-b border-[#E5E1D8] dark:border-[#2C3330] bg-[#FAF9F5]/60 dark:bg-[#181C1A] space-y-4">
        {/* Top Metric Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div className="p-3.5 rounded-xl bg-white dark:bg-[#1C201E] border border-[#E5E1D8] dark:border-[#2C3330] shadow-2xs">
            <div className="text-[11px] text-[#73716B] dark:text-[#9DA39F] font-semibold uppercase">Departments</div>
            <div className="text-xl font-black text-[#174A3A] dark:text-[#74D5A4] mt-1">4 Departments</div>
            <div className="text-[10px] text-[#73716B] dark:text-[#9DA39F]">IT, CS, AIML, DS</div>
          </div>

          <div className="p-3.5 rounded-xl bg-white dark:bg-[#1C201E] border border-[#E5E1D8] dark:border-[#2C3330] shadow-2xs">
            <div className="text-[11px] text-[#73716B] dark:text-[#9DA39F] font-semibold uppercase">Divisions</div>
            <div className="text-xl font-black text-[#2F6B57] dark:text-[#74D5A4] mt-1">8 Divisions</div>
            <div className="text-[10px] text-[#73716B] dark:text-[#9DA39F]">IT, CS, AIML, DS (A & B)</div>
          </div>

          <div className="p-3.5 rounded-xl bg-white dark:bg-[#1C201E] border border-[#E5E1D8] dark:border-[#2C3330] shadow-2xs">
            <div className="text-[11px] text-[#73716B] dark:text-[#9DA39F] font-semibold uppercase">Total Students</div>
            <div className="text-xl font-black text-[#252525] dark:text-white mt-1">180 Students</div>
            <div className="text-[10px] text-[#3F7D5A] dark:text-[#74D5A4] font-medium">100% Assigned</div>
          </div>

          <div className="p-3.5 rounded-xl bg-white dark:bg-[#1C201E] border border-[#E5E1D8] dark:border-[#2C3330] shadow-2xs">
            <div className="text-[11px] text-[#73716B] dark:text-[#9DA39F] font-semibold uppercase">Teaching Faculty</div>
            <div className="text-xl font-black text-[#D97757] mt-1">12 Faculty</div>
            <div className="text-[10px] text-[#73716B] dark:text-[#9DA39F]">2 assigned classes each</div>
          </div>
        </div>

        {/* 3 Teaching Groups Matrix */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div className="p-3.5 rounded-xl bg-white dark:bg-[#1C201E] border-l-4 border-l-[#174A3A] border border-[#E5E1D8] dark:border-[#2C3330] shadow-2xs">
            <div className="flex justify-between items-center mb-1">
              <span className="font-bold text-xs text-[#174A3A] dark:text-[#74D5A4]">GROUP 1 (F001 – F004)</span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#EBF2EE] dark:bg-[#1A3326] text-[#174A3A] dark:text-[#74D5A4]">4 Mentors</span>
            </div>
            <div className="font-semibold text-[#252525] dark:text-white">IT-A & AIML-A</div>
            <p className="text-[11px] text-[#73716B] dark:text-[#9DA39F] mt-1">
              Dr. Rajesh Iyer, Prof. Sunita Rao, Dr. Amit Patel, Prof. Priya Nair
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-white dark:bg-[#1C201E] border-l-4 border-l-[#2F6B57] border border-[#E5E1D8] dark:border-[#2C3330] shadow-2xs">
            <div className="flex justify-between items-center mb-1">
              <span className="font-bold text-xs text-[#2F6B57] dark:text-[#74D5A4]">GROUP 2 (F005 – F008)</span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#EBF2EE] dark:bg-[#1A3326] text-[#2F6B57] dark:text-[#74D5A4]">4 Mentors</span>
            </div>
            <div className="font-semibold text-[#252525] dark:text-white">IT-B & CS-B</div>
            <p className="text-[11px] text-[#73716B] dark:text-[#9DA39F] mt-1">
              Dr. Vikram Malhotra, Prof. Ananya Sen, Dr. Sanjay Kulkarni, Prof. Meera Joshi
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-white dark:bg-[#1C201E] border-l-4 border-l-[#D97757] border border-[#E5E1D8] dark:border-[#2C3330] shadow-2xs">
            <div className="flex justify-between items-center mb-1">
              <span className="font-bold text-xs text-[#D97757]">GROUP 3 (F009 – F012)</span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#FDF6F3] dark:bg-[#3D231B] text-[#D97757]">4 Mentors</span>
            </div>
            <div className="font-semibold text-[#252525] dark:text-white">AIML-B & CS-A</div>
            <p className="text-[11px] text-[#73716B] dark:text-[#9DA39F] mt-1">
              Dr. Arvind Swaminathan, Prof. Kavita Reddy, Dr. Deepak Verma, Prof. Neha Gupta
            </p>
          </div>
        </div>
      </div>

      {/* Search Bar */}
      <div className="p-4 border-b border-[#E5E1D8] dark:border-[#2C3330]">
        <div className="relative max-w-md">
          <input
            type="text"
            placeholder="Search by faculty name, ID, email, or department..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full text-xs py-2.5 pl-9 pr-3 rounded-xl border border-[#E5E1D8] dark:border-[#2C3330] bg-[#FAF9F5] dark:bg-[#151817] text-[#252525] dark:text-white"
          />
          <Search className="w-4 h-4 text-[#73716B] absolute left-3 top-3" />
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <LoadingSpinner size="md" message="Loading faculty directory..." />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-[#252525] dark:text-[#EBE8E1]">
            <thead>
              <tr className="bg-[#FAF9F5] dark:bg-[#232926] border-b border-[#E5E1D8] dark:border-[#2C3330] text-[11px] font-bold text-[#73716B] dark:text-[#9DA39F] uppercase tracking-wider">
                <th className="py-3 px-4">Faculty Member</th>
                <th className="py-3 px-4">Faculty ID</th>
                <th className="py-3 px-4">Department</th>
                <th className="py-3 px-4">Assigned Class Responsibility</th>
                <th className="py-3 px-4">Account Status</th>
                <th className="py-3 px-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E1D8] dark:divide-[#2C3330]">
              {filteredFaculty.map((faculty) => (
                <tr key={faculty.id} className="hover:bg-[#FAF9F5] dark:hover:bg-[#232926] transition-colors">
                  <td className="py-3 px-4">
                    <div className="font-bold text-[#252525] dark:text-white">
                      {faculty.fullName || faculty.username}
                    </div>
                    <div className="text-[11px] text-[#73716B] dark:text-[#9DA39F]">
                      {faculty.email} • {faculty.designation || 'Mentor'}
                    </div>
                  </td>
                  <td className="py-3 px-4 font-mono font-bold text-[#174A3A] dark:text-[#74D5A4]">
                    {faculty.facultyIdNumber || faculty.employeeId || `FAC${faculty.id}`}
                  </td>
                  <td className="py-3 px-4 font-medium text-[#252525] dark:text-white">
                    {faculty.departmentName || faculty.assignedDepartmentName || 'Cross-Department'}
                  </td>
                  <td className="py-3 px-4">
                    {faculty.assignments && faculty.assignments.length > 0 ? (
                      <div className="flex flex-col gap-1.5">
                        {faculty.assignments.map((a, idx) => (
                          <div
                            key={idx}
                            className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-lg bg-[#EBF2EE] dark:bg-[#1A3326] text-[#174A3A] dark:text-[#74D5A4] border border-[#C2D9CD] dark:border-[#2C5943]"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                            <span className="font-semibold text-xs">
                              {a.departmentCode || 'Dept'} • Div {a.divisionName}
                            </span>
                          </div>
                        ))}
                      </div>
                    ) : faculty.assignedDivisionName ? (
                      <div className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-lg bg-[#EBF2EE] dark:bg-[#1A3326] text-[#174A3A] dark:text-[#74D5A4] border border-[#C2D9CD] dark:border-[#2C5943]">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span className="font-semibold text-xs">
                          {faculty.assignedCourseName || 'B.Sc.'} (Div {faculty.assignedDivisionName})
                        </span>
                      </div>
                    ) : (
                      <span className="text-[11px] text-[#C58A2A] font-semibold bg-[#FAF4E8] dark:bg-[#332A18] px-2.5 py-0.5 rounded-full border border-[#ECD09D] dark:border-[#66532B]">
                        Unassigned Class
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    {faculty.active ? (
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-[#F0F5F2] dark:bg-[#1A3326] text-[#3F7D5A] dark:text-[#74D5A4] border border-[#C2D9CD] dark:border-[#2C5943]">
                        Active
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-[#FAF0F0] dark:bg-[#381E1E] text-[#B84A4A] dark:text-[#FFA3A3] border border-[#EABBBB] dark:border-[#6B2F2F]">
                        Inactive
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-center">
                    <div className="flex items-center justify-center space-x-2">
                      <button
                        onClick={() => handleOpenAssignModal(faculty)}
                        className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg bg-[#174A3A] hover:bg-[#1E5846] text-white text-[11px] font-semibold shadow-xs"
                      >
                        <Edit2 className="w-3 h-3" />
                        <span>Assign Class</span>
                      </button>

                      <button
                        onClick={() => handleToggleStatus(faculty)}
                        className={`px-2 py-1 rounded-lg text-[11px] font-semibold border ${
                          faculty.active
                            ? 'bg-[#FAF0F0] text-[#B84A4A] border-[#EABBBB]'
                            : 'bg-[#F0F5F2] text-[#3F7D5A] border-[#C2D9CD]'
                        }`}
                      >
                        {faculty.active ? 'Deactivate' : 'Activate'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Class Responsibility Assignment Modal */}
      {assignModalOpen && selectedFaculty && (
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-[#10352A]/60 backdrop-blur-xs">
          <div className="bg-white dark:bg-[#1C201E] border border-[#E5E1D8] dark:border-[#2C3330] rounded-2xl p-6 max-w-md w-full shadow-xl space-y-4 relative max-h-[92vh] overflow-y-auto flex flex-col min-h-0">
            <button
              onClick={() => setAssignModalOpen(false)}
              className="absolute top-4 right-4 text-[#73716B] hover:text-[#252525] dark:hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center space-x-3 pb-3 border-b border-[#E5E1D8] dark:border-[#2C3330]">
              <div className="w-10 h-10 rounded-xl bg-[#EBF2EE] dark:bg-[#1A3326] text-[#174A3A] dark:text-[#74D5A4] flex items-center justify-center font-bold">
                <Building2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-[#252525] dark:text-white">Assign Class Responsibility</h3>
                <p className="text-xs text-[#73716B] dark:text-[#9DA39F]">
                  {selectedFaculty.fullName || selectedFaculty.username} ({selectedFaculty.employeeId || 'FAC101'})
                </p>
              </div>
            </div>

            <form onSubmit={handleAssignSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#52504B] dark:text-[#B8B4AA] mb-1">
                  Department
                </label>
                <select
                  value={assignmentForm.departmentId}
                  onChange={(e) => {
                    const nextDeptId = e.target.value;
                    const matchingCourses = nextDeptId
                      ? courses.filter((c) => String(c.departmentId) === String(nextDeptId))
                      : courses;
                    setAssignmentForm({
                      ...assignmentForm,
                      departmentId: nextDeptId,
                      courseId: matchingCourses.length === 1 ? matchingCourses[0].id : ''
                    });
                  }}
                  className="w-full text-xs p-2.5 rounded-xl border border-[#E5E1D8] dark:border-[#2C3330] bg-[#FAF9F5] dark:bg-[#151817] text-[#252525] dark:text-white"
                >
                  <option value="">Select Department...</option>
                  {departments.map((d) => (
                    <option key={d.id} value={d.id}>{d.name || d.code}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#52504B] dark:text-[#B8B4AA] mb-1">
                  Course / Program
                </label>
                <select
                  value={assignmentForm.courseId}
                  onChange={(e) => setAssignmentForm({ ...assignmentForm, courseId: e.target.value })}
                  className="w-full text-xs p-2.5 rounded-xl border border-[#E5E1D8] dark:border-[#2C3330] bg-[#FAF9F5] dark:bg-[#151817] text-[#252525] dark:text-white"
                >
                  <option value="">Select Course...</option>
                  {(assignmentForm.departmentId
                    ? courses.filter((c) => String(c.departmentId) === String(assignmentForm.departmentId))
                    : courses
                  ).map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.courseName || c.name || c.courseCode} {c.courseCode ? `[${c.courseCode}]` : ''}
                    </option>
                  ))}
                  {/* Fallback to show all courses if filtered list is empty */}
                  {assignmentForm.departmentId &&
                    courses.filter((c) => String(c.departmentId) === String(assignmentForm.departmentId)).length === 0 &&
                    courses.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.courseName || c.name || c.courseCode} {c.courseCode ? `[${c.courseCode}]` : ''}
                      </option>
                    ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#52504B] dark:text-[#B8B4AA] mb-1">
                    Semester Number
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="8"
                    value={assignmentForm.semesterNumber}
                    onChange={(e) => setAssignmentForm({ ...assignmentForm, semesterNumber: e.target.value })}
                    placeholder="e.g. 4"
                    className="w-full text-xs p-2.5 rounded-xl border border-[#E5E1D8] dark:border-[#2C3330] bg-[#FAF9F5] dark:bg-[#151817] text-[#252525] dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#52504B] dark:text-[#B8B4AA] mb-1">
                    Class Division
                  </label>
                  <select
                    value={assignmentForm.divisionId}
                    onChange={(e) => setAssignmentForm({ ...assignmentForm, divisionId: e.target.value })}
                    className="w-full text-xs p-2.5 rounded-xl border border-[#E5E1D8] dark:border-[#2C3330] bg-[#FAF9F5] dark:bg-[#151817] text-[#252525] dark:text-white"
                  >
                    <option value="">Select Division...</option>
                    {divisions.map((div) => (
                      <option key={div.id} value={div.id}>
                        Division {div.divisionName || div.name} (Room {div.roomNumber || 'A'})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-end space-x-2 pt-3 border-t border-[#E5E1D8] dark:border-[#2C3330]">
                <button
                  type="button"
                  onClick={() => setAssignModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-[#E5E1D8] dark:border-[#2C3330] text-xs font-semibold text-[#73716B] dark:text-[#9DA39F]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingAssign}
                  className="px-4 py-2 rounded-xl bg-[#174A3A] hover:bg-[#1E5846] text-white text-xs font-semibold shadow-xs disabled:opacity-50"
                >
                  {submittingAssign ? 'Saving Assignment...' : 'Save Class Assignment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
