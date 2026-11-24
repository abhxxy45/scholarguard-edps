import React, { useState, useEffect, useMemo } from 'react';
import { attendanceApi } from '../../api/attendanceApi';
import { adminApi } from '../../api/adminApi';
import LoadingSpinner from '../common/LoadingSpinner';
import {
  BookOpen,
  UserCheck,
  PlusCircle,
  Search,
  Trash2,
  Filter,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  X,
  Building2,
  Calendar,
  Layers,
  GraduationCap
} from 'lucide-react';

export default function FacultySubjectAssignmentManager() {
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionSuccess, setActionSuccess] = useState(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [filterDivision, setFilterDivision] = useState('ALL');
  const [filterSemester, setFilterSemester] = useState('ALL');
  const [filterFaculty, setFilterFaculty] = useState('ALL');

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [facultyList, setFacultyList] = useState([]);
  const [courseList, setCourseList] = useState([]);
  const [semesterList, setSemesterList] = useState([]);
  const [divisionList, setDivisionList] = useState([]);
  const [availableSubjects, setAvailableSubjects] = useState([]);

  // Create Form State
  const [formData, setFormData] = useState({
    facultyId: '',
    courseId: '',
    semesterId: '',
    divisionId: '',
    subjectId: '',
    academicYear: '2026-2027'
  });
  const [submitting, setSubmitting] = useState(false);
  const [modalError, setModalError] = useState(null);

  // Delete Confirmation State
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    loadData();
    loadLookups();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await (attendanceApi.getAllFacultySubjectAssignments
        ? attendanceApi.getAllFacultySubjectAssignments()
        : attendanceApi.getAllFacultyAssignments());
      const list = Array.isArray(data) ? data : data?.data || data?.content || [];
      setAssignments(list);
    } catch (err) {
      console.error('Failed to load faculty assignments:', err);
      setError(err.response?.data?.message || 'Failed to retrieve faculty subject assignments.');
    } finally {
      setLoading(false);
    }
  };

  const loadLookups = async () => {
    try {
      const [faculties, courses, allDivs] = await Promise.all([
        adminApi.getAllFaculty(),
        adminApi.getCourses(),
        adminApi.getDivisions()
      ]);
      setFacultyList(Array.isArray(faculties) ? faculties : []);
      setCourseList(Array.isArray(courses) ? courses : []);
      setDivisionList(Array.isArray(allDivs) ? allDivs : []);
    } catch (err) {
      console.warn('Failed to load assignment lookups:', err);
    }
  };

  // When course changes in modal, load semesters
  const handleCourseChange = async (courseId) => {
    setFormData((prev) => ({
      ...prev,
      courseId,
      semesterId: '',
      divisionId: '',
      subjectId: ''
    }));
    setSemesterList([]);
    setAvailableSubjects([]);

    if (!courseId) return;
    try {
      const sems = await adminApi.getSemesters(courseId);
      setSemesterList(Array.isArray(sems) ? sems : []);
    } catch (err) {
      console.warn('Failed to load semesters for course:', err);
    }
  };

  // When semester changes in modal, load divisions and subjects
  const handleSemesterChange = async (semesterId) => {
    setFormData((prev) => ({
      ...prev,
      semesterId,
      divisionId: '',
      subjectId: ''
    }));

    if (!semesterId) {
      setAvailableSubjects([]);
      return;
    }

    // Find subjects from selected semester
    const selectedSem = semesterList.find((s) => String(s.id) === String(semesterId));
    if (selectedSem && Array.isArray(selectedSem.subjects)) {
      setAvailableSubjects(selectedSem.subjects);
    } else {
      setAvailableSubjects([]);
    }

    // Load divisions for this semester
    try {
      const divs = await adminApi.getDivisions(semesterId);
      if (Array.isArray(divs) && divs.length > 0) {
        setDivisionList(divs);
      }
    } catch (err) {
      console.warn('Failed to load divisions for semester:', err);
    }
  };

  const openCreateModal = () => {
    setModalError(null);
    setFormData({
      facultyId: facultyList[0]?.id || '',
      courseId: courseList[0]?.id || '',
      semesterId: '',
      divisionId: '',
      subjectId: '',
      academicYear: '2026-2027'
    });
    if (courseList.length > 0) {
      handleCourseChange(courseList[0].id);
    }
    setModalOpen(true);
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    if (!formData.facultyId || !formData.courseId || !formData.semesterId || !formData.divisionId || !formData.subjectId) {
      setModalError('All fields (Faculty, Course, Semester, Division, Subject) are required.');
      return;
    }

    try {
      setSubmitting(true);
      setModalError(null);

      const payload = {
        facultyId: Number(formData.facultyId),
        courseId: Number(formData.courseId),
        semesterId: Number(formData.semesterId),
        divisionId: Number(formData.divisionId),
        subjectId: Number(formData.subjectId),
        academicYear: formData.academicYear || '2026-2027'
      };

      await attendanceApi.createFacultyAssignment(payload);

      setActionSuccess('Faculty subject teaching assignment successfully created.');
      setTimeout(() => setActionSuccess(null), 4000);
      setModalOpen(false);
      await loadData();
    } catch (err) {
      console.error('Failed to create assignment:', err);
      setModalError(err.response?.data?.message || 'Failed to create faculty subject assignment.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    try {
      setDeleting(true);
      await attendanceApi.deleteFacultyAssignment(deleteTarget.id);
      setActionSuccess(`Assignment for "${deleteTarget.subjectName}" removed.`);
      setTimeout(() => setActionSuccess(null), 4000);
      setDeleteTarget(null);
      await loadData();
    } catch (err) {
      console.error('Failed to remove assignment:', err);
      setError(err.response?.data?.message || 'Failed to remove assignment.');
    } finally {
      setDeleting(false);
    }
  };

  // Filtered Assignments
  const filteredAssignments = useMemo(() => {
    return assignments.filter((a) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        (a.facultyName && a.facultyName.toLowerCase().includes(q)) ||
        (a.subjectCode && a.subjectCode.toLowerCase().includes(q)) ||
        (a.subjectName && a.subjectName.toLowerCase().includes(q)) ||
        (a.courseCode && a.courseCode.toLowerCase().includes(q)) ||
        (a.divisionName && a.divisionName.toLowerCase().includes(q));

      const matchesDivision =
        filterDivision === 'ALL' ||
        (a.divisionName && a.divisionName.toUpperCase() === filterDivision.toUpperCase());

      const matchesSemester =
        filterSemester === 'ALL' ||
        String(a.semesterNumber) === String(filterSemester);

      const matchesFaculty =
        filterFaculty === 'ALL' ||
        String(a.facultyId) === String(filterFaculty);

      return matchesSearch && matchesDivision && matchesSemester && matchesFaculty;
    });
  }, [assignments, searchQuery, filterDivision, filterSemester, filterFaculty]);

  // Derived Stats
  const totalAssignments = assignments.length;
  const uniqueFaculty = new Set(assignments.map((a) => a.facultyId)).size;
  const uniqueSubjects = new Set(assignments.map((a) => a.subjectId)).size;
  const uniqueDivisions = new Set(assignments.map((a) => `${a.courseCode}-${a.divisionName}`)).size;

  return (
    <div className="space-y-6">
      {/* Header and KPI summary */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-md bg-[#FAF4E8] dark:bg-[#2C2416] text-[#C58A2A] border border-[#ECD09D] dark:border-[#524121] text-xs font-semibold mb-1">
            <BookOpen className="w-3.5 h-3.5" />
            <span>Subject-Level Teaching Authority</span>
          </div>
          <h2 className="text-xl font-black text-[#252525] dark:text-white">
            Faculty Subject Assignments
          </h2>
          <p className="text-xs text-[#73716B] dark:text-[#9DA39F] mt-0.5">
            Explicit teaching assignments authorization model: Faculty + Program + Division + Semester + Subject.
          </p>
        </div>

        <div className="flex items-center space-x-2.5">
          <button
            onClick={loadData}
            disabled={loading}
            className="p-2.5 rounded-xl border border-[#E5E1D8] dark:border-[#2C3330] bg-white dark:bg-[#1C201E] text-[#73716B] dark:text-[#9DA39F] hover:text-[#252525] hover:bg-[#FAF9F5] shadow-xs cursor-pointer"
            title="Refresh Data"
          >
            <RotateCcw className={`w-4 h-4 ${loading ? 'animate-spin text-[#174A3A]' : ''}`} />
          </button>
          <button
            onClick={openCreateModal}
            className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-[#174A3A] hover:bg-[#1E5846] text-white text-xs font-bold shadow-xs cursor-pointer transition-all"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Assign Faculty to Subject</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-white dark:bg-[#1C201E] border border-[#E5E1D8] dark:border-[#2C3330] shadow-xs">
          <div className="flex items-center justify-between text-[#73716B] dark:text-[#9DA39F] text-xs font-bold uppercase">
            <span>Total Assignments</span>
            <BookOpen className="w-4 h-4 text-[#174A3A] dark:text-[#74D5A4]" />
          </div>
          <div className="text-2xl font-black text-[#252525] dark:text-white mt-1">
            {totalAssignments}
          </div>
          <p className="text-[11px] text-[#73716B] dark:text-[#9DA39F]">Active teaching mappings</p>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-[#1C201E] border border-[#E5E1D8] dark:border-[#2C3330] shadow-xs">
          <div className="flex items-center justify-between text-[#73716B] dark:text-[#9DA39F] text-xs font-bold uppercase">
            <span>Faculty Mentors</span>
            <UserCheck className="w-4 h-4 text-[#3F7D5A] dark:text-[#74D5A4]" />
          </div>
          <div className="text-2xl font-black text-[#3F7D5A] dark:text-[#74D5A4] mt-1">
            {uniqueFaculty}
          </div>
          <p className="text-[11px] text-[#73716B] dark:text-[#9DA39F]">Assigned course teachers</p>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-[#1C201E] border border-[#E5E1D8] dark:border-[#2C3330] shadow-xs">
          <div className="flex items-center justify-between text-[#73716B] dark:text-[#9DA39F] text-xs font-bold uppercase">
            <span>Distinct Subjects</span>
            <Layers className="w-4 h-4 text-[#D97757]" />
          </div>
          <div className="text-2xl font-black text-[#D97757] mt-1">
            {uniqueSubjects}
          </div>
          <p className="text-[11px] text-[#73716B] dark:text-[#9DA39F]">Curriculum coverage</p>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-[#1C201E] border border-[#E5E1D8] dark:border-[#2C3330] shadow-xs">
          <div className="flex items-center justify-between text-[#73716B] dark:text-[#9DA39F] text-xs font-bold uppercase">
            <span>Class Divisions</span>
            <Building2 className="w-4 h-4 text-[#174A3A] dark:text-[#74D5A4]" />
          </div>
          <div className="text-2xl font-black text-[#174A3A] dark:text-[#74D5A4] mt-1">
            {uniqueDivisions}
          </div>
          <p className="text-[11px] text-[#73716B] dark:text-[#9DA39F]">Assigned cohorts</p>
        </div>
      </div>

      {/* Notifications */}
      {actionSuccess && (
        <div className="p-3.5 rounded-xl bg-[#F0F5F2] dark:bg-[#1A3326] border border-[#C2D9CD] dark:border-[#2C5242] text-[#174A3A] dark:text-[#74D5A4] text-xs font-bold flex items-center space-x-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{actionSuccess}</span>
        </div>
      )}

      {error && (
        <div className="p-3.5 rounded-xl bg-[#FAF0F0] dark:bg-[#381E1E] border border-[#EABBBB] dark:border-[#6B2F2F] text-[#B84A4A] dark:text-[#FFA3A3] text-xs font-bold flex items-center space-x-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="bg-white dark:bg-[#1C201E] border border-[#E5E1D8] dark:border-[#2C3330] rounded-2xl p-4 shadow-xs space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {/* Search */}
          <div className="relative lg:col-span-2">
            <input
              type="text"
              placeholder="Search faculty, subject code or name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full text-xs py-2.5 pl-9 pr-3 rounded-xl border border-[#E5E1D8] dark:border-[#2C3330] bg-[#FAF9F5] dark:bg-[#151817] text-[#252525] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#174A3A]/20"
            />
            <Search className="w-4 h-4 text-[#73716B] absolute left-3 top-3" />
          </div>

          {/* Division Filter */}
          <div>
            <select
              value={filterDivision}
              onChange={(e) => setFilterDivision(e.target.value)}
              className="w-full text-xs py-2.5 px-3 rounded-xl border border-[#E5E1D8] dark:border-[#2C3330] bg-[#FAF9F5] dark:bg-[#151817] text-[#252525] dark:text-white"
            >
              <option value="ALL">All Divisions</option>
              <option value="A">Division A</option>
              <option value="B">Division B</option>
            </select>
          </div>

          {/* Semester Filter */}
          <div>
            <select
              value={filterSemester}
              onChange={(e) => setFilterSemester(e.target.value)}
              className="w-full text-xs py-2.5 px-3 rounded-xl border border-[#E5E1D8] dark:border-[#2C3330] bg-[#FAF9F5] dark:bg-[#151817] text-[#252525] dark:text-white"
            >
              <option value="ALL">All Semesters</option>
              <option value="1">Semester 1</option>
              <option value="2">Semester 2</option>
              <option value="3">Semester 3</option>
              <option value="4">Semester 4</option>
            </select>
          </div>

          {/* Faculty Filter */}
          <div>
            <select
              value={filterFaculty}
              onChange={(e) => setFilterFaculty(e.target.value)}
              className="w-full text-xs py-2.5 px-3 rounded-xl border border-[#E5E1D8] dark:border-[#2C3330] bg-[#FAF9F5] dark:bg-[#151817] text-[#252525] dark:text-white"
            >
              <option value="ALL">All Faculty</option>
              {facultyList.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.fullName || f.username}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Assignments Table */}
      <div className="bg-white dark:bg-[#1C201E] border border-[#E5E1D8] dark:border-[#2C3330] rounded-2xl shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-12 text-center">
            <LoadingSpinner size="lg" message="Loading faculty teaching assignments..." />
          </div>
        ) : filteredAssignments.length === 0 ? (
          <div className="p-12 text-center text-[#73716B] dark:text-[#9DA39F] space-y-2">
            <BookOpen className="w-10 h-10 mx-auto opacity-30 text-[#174A3A]" />
            <div className="font-bold text-[#252525] dark:text-white text-sm">No Assignments Found</div>
            <p className="text-xs max-w-md mx-auto">
              No faculty subject assignments match your active search filters. Use the button above to assign a faculty member to a subject.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#FAF9F5] dark:bg-[#232926] border-b border-[#E5E1D8] dark:border-[#2C3330] text-[11px] font-bold text-[#73716B] dark:text-[#9DA39F] uppercase tracking-wider">
                  <th className="py-3 px-4">Faculty Member</th>
                  <th className="py-3 px-4">Course / Program</th>
                  <th className="py-3 px-4">Division</th>
                  <th className="py-3 px-4">Semester</th>
                  <th className="py-3 px-4">Subject Assigned</th>
                  <th className="py-3 px-4">Academic Year</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E1D8] dark:divide-[#2C3330]">
                {filteredAssignments.map((a) => (
                  <tr key={a.id} className="hover:bg-[#FAF9F5] dark:hover:bg-[#232926] transition-colors">
                    <td className="py-3 px-4">
                      <div className="font-bold text-[#252525] dark:text-white flex items-center space-x-2">
                        <span>{a.facultyName || 'Faculty Member'}</span>
                      </div>
                      <div className="text-[10px] text-[#73716B] font-mono">
                        {a.facultyIdNumber ? `ID: ${a.facultyIdNumber}` : `User ID: ${a.facultyId}`}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-[#252525] dark:text-white">
                        {a.courseName || a.courseCode}
                      </div>
                      <div className="text-[10px] text-[#73716B] font-mono">{a.courseCode}</div>
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-[#EBF2EE] dark:bg-[#1A3326] text-[#174A3A] dark:text-[#74D5A4] border border-[#C2D9CD] dark:border-[#2C5242]">
                        Div {a.divisionName}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono font-bold text-[#73716B] dark:text-[#9DA39F]">
                      Sem {a.semesterNumber || 1}
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-bold text-[#174A3A] dark:text-[#74D5A4]">
                        {a.subjectName}
                      </div>
                      <span className="font-mono text-[10px] px-1.5 py-0.2 rounded bg-[#FAF9F5] dark:bg-[#151817] border border-[#E5E1D8] dark:border-[#2C3330] text-[#73716B]">
                        {a.subjectCode}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono text-[11px] text-[#73716B]">
                      {a.academicYear || '2026-2027'}
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#F0F5F2] dark:bg-[#1A3326] text-[#3F7D5A] dark:text-[#74D5A4] border border-[#C2D9CD] dark:border-[#2C5242]">
                        ACTIVE
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => setDeleteTarget(a)}
                        className="p-1.5 rounded-lg text-[#B84A4A] dark:text-[#FFA3A3] hover:bg-[#FAF0F0] dark:hover:bg-[#381E1E] border border-transparent hover:border-[#EABBBB] cursor-pointer transition-all"
                        title="Remove Assignment"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create Assignment Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-[#252525]/50 backdrop-blur-xs">
          <div className="bg-white dark:bg-[#1C201E] rounded-2xl max-w-lg w-full p-6 shadow-xl border border-[#E5E1D8] dark:border-[#2C3330] space-y-4 max-h-[92vh] overflow-y-auto flex flex-col min-h-0">
            <div className="flex items-center justify-between pb-3 border-b border-[#E5E1D8] dark:border-[#2C3330]">
              <div className="flex items-center space-x-2">
                <div className="p-2 rounded-xl bg-[#EBF2EE] dark:bg-[#1A3326] text-[#174A3A] dark:text-[#74D5A4]">
                  <BookOpen className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-[#252525] dark:text-white">
                    Assign Faculty to Subject
                  </h3>
                  <p className="text-[11px] text-[#73716B] dark:text-[#9DA39F]">
                    Create explicit subject-level teaching authority
                  </p>
                </div>
              </div>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-[#73716B] hover:bg-[#FAF9F5] dark:hover:bg-[#232926]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {modalError && (
              <div className="p-3 rounded-xl bg-[#FAF0F0] dark:bg-[#381E1E] border border-[#EABBBB] text-[#B84A4A] dark:text-[#FFA3A3] text-xs font-semibold">
                {modalError}
              </div>
            )}

            <form onSubmit={handleCreateSubmit} className="space-y-3.5">
              {/* Faculty Select */}
              <div>
                <label className="block text-[11px] font-bold text-[#73716B] dark:text-[#9DA39F] uppercase mb-1">
                  Faculty Mentor *
                </label>
                <select
                  value={formData.facultyId}
                  onChange={(e) => setFormData((p) => ({ ...p, facultyId: e.target.value }))}
                  required
                  className="w-full text-xs py-2 px-3 rounded-xl border border-[#E5E1D8] dark:border-[#2C3330] bg-[#FAF9F5] dark:bg-[#151817] text-[#252525] dark:text-white"
                >
                  <option value="">Select Faculty...</option>
                  {facultyList.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.fullName || f.username} ({f.employeeId || f.username})
                    </option>
                  ))}
                </select>
              </div>

              {/* Course Select */}
              <div>
                <label className="block text-[11px] font-bold text-[#73716B] dark:text-[#9DA39F] uppercase mb-1">
                  Program / Course *
                </label>
                <select
                  value={formData.courseId}
                  onChange={(e) => handleCourseChange(e.target.value)}
                  required
                  className="w-full text-xs py-2 px-3 rounded-xl border border-[#E5E1D8] dark:border-[#2C3330] bg-[#FAF9F5] dark:bg-[#151817] text-[#252525] dark:text-white"
                >
                  <option value="">Select Course...</option>
                  {courseList.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.courseName} ({c.courseCode})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Semester Select */}
                <div>
                  <label className="block text-[11px] font-bold text-[#73716B] dark:text-[#9DA39F] uppercase mb-1">
                    Semester *
                  </label>
                  <select
                    value={formData.semesterId}
                    onChange={(e) => handleSemesterChange(e.target.value)}
                    required
                    disabled={!formData.courseId}
                    className="w-full text-xs py-2 px-3 rounded-xl border border-[#E5E1D8] dark:border-[#2C3330] bg-[#FAF9F5] dark:bg-[#151817] text-[#252525] dark:text-white disabled:opacity-50"
                  >
                    <option value="">Select Semester...</option>
                    {semesterList.map((s) => (
                      <option key={s.id} value={s.id}>
                        Semester {s.semesterNumber} ({s.academicYear})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Division Select */}
                <div>
                  <label className="block text-[11px] font-bold text-[#73716B] dark:text-[#9DA39F] uppercase mb-1">
                    Division *
                  </label>
                  <select
                    value={formData.divisionId}
                    onChange={(e) => setFormData((p) => ({ ...p, divisionId: e.target.value }))}
                    required
                    className="w-full text-xs py-2 px-3 rounded-xl border border-[#E5E1D8] dark:border-[#2C3330] bg-[#FAF9F5] dark:bg-[#151817] text-[#252525] dark:text-white"
                  >
                    <option value="">Select Division...</option>
                    {divisionList.map((d) => (
                      <option key={d.id} value={d.id}>
                        Division {d.divisionName}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Subject Select */}
              <div>
                <label className="block text-[11px] font-bold text-[#73716B] dark:text-[#9DA39F] uppercase mb-1">
                  Subject / Course Module *
                </label>
                <select
                  value={formData.subjectId}
                  onChange={(e) => setFormData((p) => ({ ...p, subjectId: e.target.value }))}
                  required
                  disabled={availableSubjects.length === 0}
                  className="w-full text-xs py-2 px-3 rounded-xl border border-[#E5E1D8] dark:border-[#2C3330] bg-[#FAF9F5] dark:bg-[#151817] text-[#252525] dark:text-white disabled:opacity-50"
                >
                  <option value="">
                    {availableSubjects.length === 0
                      ? 'Select Semester first to view subjects'
                      : 'Select Subject...'}
                  </option>
                  {availableSubjects.map((sub) => (
                    <option key={sub.id} value={sub.id}>
                      {sub.subjectCode} - {sub.subjectName} ({sub.credits} Credits)
                    </option>
                  ))}
                </select>
              </div>

              {/* Academic Year */}
              <div>
                <label className="block text-[11px] font-bold text-[#73716B] dark:text-[#9DA39F] uppercase mb-1">
                  Academic Session / Year
                </label>
                <input
                  type="text"
                  value={formData.academicYear}
                  onChange={(e) => setFormData((p) => ({ ...p, academicYear: e.target.value }))}
                  className="w-full text-xs py-2 px-3 rounded-xl border border-[#E5E1D8] dark:border-[#2C3330] bg-[#FAF9F5] dark:bg-[#151817] text-[#252525] dark:text-white font-mono"
                  placeholder="2026-2027"
                />
              </div>

              {/* Modal Buttons */}
              <div className="flex items-center justify-end space-x-2 pt-3 border-t border-[#E5E1D8] dark:border-[#2C3330]">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-[#E5E1D8] dark:border-[#2C3330] text-[#73716B] dark:text-[#9DA39F] text-xs font-bold hover:bg-[#FAF9F5] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 rounded-xl bg-[#174A3A] hover:bg-[#1E5846] text-white text-xs font-bold shadow-xs disabled:opacity-50 cursor-pointer"
                >
                  {submitting ? 'Creating Assignment...' : 'Confirm Assignment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#252525]/50 backdrop-blur-xs">
          <div className="bg-white dark:bg-[#1C201E] rounded-2xl max-w-sm w-full p-5 shadow-xl border border-[#E5E1D8] dark:border-[#2C3330] space-y-4 text-center">
            <div className="w-12 h-12 rounded-full bg-[#FAF0F0] dark:bg-[#381E1E] text-[#B84A4A] dark:text-[#FFA3A3] flex items-center justify-center mx-auto">
              <Trash2 className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-[#252525] dark:text-white">
                Remove Teaching Assignment?
              </h3>
              <p className="text-xs text-[#73716B] dark:text-[#9DA39F] mt-1">
                Are you sure you want to remove <strong className="text-[#252525] dark:text-white">{deleteTarget.facultyName}</strong> from teaching <strong className="text-[#252525] dark:text-white">{deleteTarget.subjectName}</strong> in Division {deleteTarget.divisionName}?
              </p>
            </div>
            <div className="flex items-center justify-center space-x-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-xl border border-[#E5E1D8] dark:border-[#2C3330] text-[#73716B] dark:text-[#9DA39F] text-xs font-bold hover:bg-[#FAF9F5] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleDeleteConfirm}
                className="px-4 py-2 rounded-xl bg-[#B84A4A] hover:bg-[#9E3F3F] text-white text-xs font-bold shadow-xs disabled:opacity-50 cursor-pointer"
              >
                {deleting ? 'Removing...' : 'Yes, Remove'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
