import React, { useState, useEffect, useMemo } from 'react';
import { adminApi } from '../../api/adminApi';
import {
  Plus,
  CheckCircle,
  AlertTriangle,
  BookOpen,
  Layers,
  Search,
  Filter,
  Eye,
  X,
  GraduationCap,
  Award,
  Calendar,
  Grid
} from 'lucide-react';

import SyllabusManager from '../academic/SyllabusManager';
import SyllabusViewModal from '../academic/SyllabusViewModal';

/**
 * AcademicStructureManager Component
 * Unified administrator console for Departments, Degree Programs, Semesters, Curriculum Courses, Class Divisions, and Syllabi.
 */
const AcademicStructureManager = () => {
  const [activeTab, setActiveTab] = useState('DEPARTMENTS'); // 'DEPARTMENTS', 'COURSES', 'SEMESTERS', 'DIVISIONS', 'SYLLABUS'
  
  // Data lists
  const [departments, setDepartments] = useState([]);
  const [courses, setCourses] = useState([]);
  const [semesters, setSemesters] = useState([]);
  const [divisions, setDivisions] = useState([]);
  const [subjects, setSubjects] = useState([]);

  // Sub-views & Filters
  const [courseSubView, setCourseSubView] = useState('PROGRAMS'); // 'PROGRAMS' | 'CURRICULUM'
  const [curriculumProgramFilter, setCurriculumProgramFilter] = useState('');
  const [curriculumSemesterFilter, setCurriculumSemesterFilter] = useState('');
  const [curriculumSearch, setCurriculumSearch] = useState('');
  const [semesterProgramFilter, setSemesterProgramFilter] = useState('');

  // Course Details Modal for a Semester
  const [viewSemesterCourses, setViewSemesterCourses] = useState(null);
  const [modalSyllabusSubjectId, setModalSyllabusSubjectId] = useState(null);

  // Status & Messages
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  // Department Form State
  const [deptForm, setDeptForm] = useState({ id: null, code: '', name: '', description: '' });
  const [showDeptModal, setShowDeptModal] = useState(false);

  // Course Form State
  const [courseForm, setCourseForm] = useState({ id: null, code: '', name: '', departmentId: '', totalSemesters: 6 });
  const [showCourseModal, setShowCourseModal] = useState(false);

  // Semester Form State
  const [semForm, setSemForm] = useState({ id: null, courseId: '', semesterNumber: 1, term: 'ODD', academicYear: '2026-2027' });
  const [showSemModal, setShowSemModal] = useState(false);

  // Division Form State
  const [divForm, setDivForm] = useState({ id: null, semesterId: '', divisionCode: 'A', capacity: 60 });
  const [showDivModal, setShowDivModal] = useState(false);

  useEffect(() => {
    loadAllAcademicData();
  }, []);

  const loadAllAcademicData = async () => {
    try {
      setLoading(true);
      const [deptRes, courseRes, semRes, divRes, subjRes] = await Promise.all([
        adminApi.getDepartments(),
        adminApi.getCourses(),
        adminApi.getSemesters(),
        adminApi.getDivisions(),
        adminApi.getSubjects()
      ]);
      setDepartments(Array.isArray(deptRes) ? deptRes : []);
      setCourses(Array.isArray(courseRes) ? courseRes : []);
      setSemesters(Array.isArray(semRes) ? semRes : []);
      setDivisions(Array.isArray(divRes) ? divRes : []);
      setSubjects(Array.isArray(subjRes) ? subjRes : []);
    } catch (err) {
      setErrorMessage('Failed to load academic structure data.');
    } finally {
      setLoading(false);
    }
  };

  // ------------------- DEPARTMENT ACTIONS -------------------
  const handleSaveDepartment = async (e) => {
    e.preventDefault();
    try {
      if (deptForm.id) {
        await adminApi.updateDepartment(deptForm.id, deptForm);
        setMessage('Department updated successfully.');
      } else {
        await adminApi.createDepartment(deptForm);
        setMessage('Department created successfully.');
      }
      setShowDeptModal(false);
      loadAllAcademicData();
      setTimeout(() => setMessage(''), 4000);
    } catch (err) {
      setErrorMessage(err.response?.data?.message || 'Failed to save department.');
    }
  };

  const handleDeleteDepartment = async (dept) => {
    if (!window.confirm(`Delete department "${dept.name}"? This cannot be undone.`)) return;
    try {
      await adminApi.deleteDepartment(dept.id);
      setMessage(`Department "${dept.name}" deleted.`);
      loadAllAcademicData();
      setTimeout(() => setMessage(''), 4000);
    } catch (err) {
      setErrorMessage(err.response?.data?.message || 'Cannot delete department linked to active courses.');
    }
  };

  // ------------------- COURSE / DEGREE ACTIONS -------------------
  const handleSaveCourse = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...courseForm,
        departmentId: Number(courseForm.departmentId),
        totalSemesters: Number(courseForm.totalSemesters)
      };
      if (courseForm.id) {
        await adminApi.updateCourse(courseForm.id, payload);
        setMessage('Degree Program updated successfully.');
      } else {
        await adminApi.createCourse(payload);
        setMessage('Degree Program created successfully.');
      }
      setShowCourseModal(false);
      loadAllAcademicData();
      setTimeout(() => setMessage(''), 4000);
    } catch (err) {
      setErrorMessage(err.response?.data?.message || 'Failed to save course.');
    }
  };

  const handleDeleteCourse = async (course) => {
    const courseName = course.courseName || course.name || 'Degree Program';
    if (!window.confirm(`Delete course "${courseName}"?`)) return;
    try {
      await adminApi.deleteCourse(course.id);
      setMessage(`Course "${courseName}" deleted.`);
      loadAllAcademicData();
      setTimeout(() => setMessage(''), 4000);
    } catch (err) {
      setErrorMessage(err.response?.data?.message || 'Cannot delete course linked to active semesters/students.');
    }
  };

  // ------------------- SEMESTER ACTIONS -------------------
  const handleSaveSemester = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...semForm,
        courseId: Number(semForm.courseId),
        semesterNumber: Number(semForm.semesterNumber)
      };
      if (semForm.id) {
        await adminApi.updateSemester(semForm.id, payload);
        setMessage('Semester updated successfully.');
      } else {
        await adminApi.createSemester(payload);
        setMessage('Semester created successfully.');
      }
      setShowSemModal(false);
      loadAllAcademicData();
      setTimeout(() => setMessage(''), 4000);
    } catch (err) {
      setErrorMessage(err.response?.data?.message || 'Failed to save semester.');
    }
  };

  const handleDeleteSemester = async (sem) => {
    if (!window.confirm(`Delete Semester ${sem.semesterNumber}?`)) return;
    try {
      await adminApi.deleteSemester(sem.id);
      setMessage(`Semester ${sem.semesterNumber} deleted.`);
      loadAllAcademicData();
      setTimeout(() => setMessage(''), 4000);
    } catch (err) {
      setErrorMessage(err.response?.data?.message || 'Cannot delete semester linked to active records.');
    }
  };

  // ------------------- DIVISION ACTIONS -------------------
  const handleSaveDivision = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...divForm,
        semesterId: Number(divForm.semesterId),
        capacity: Number(divForm.capacity)
      };
      if (divForm.id) {
        await adminApi.updateDivision(divForm.id, payload);
        setMessage('Division updated successfully.');
      } else {
        await adminApi.createDivision(payload);
        setMessage('Division created successfully.');
      }
      setShowDivModal(false);
      loadAllAcademicData();
      setTimeout(() => setMessage(''), 4000);
    } catch (err) {
      setErrorMessage(err.response?.data?.message || 'Failed to save division.');
    }
  };

  const handleDeleteDivision = async (div) => {
    const divName = div.divisionName || div.divisionCode || 'Division';
    if (!window.confirm(`Delete Division "${divName}"?`)) return;
    try {
      await adminApi.deleteDivision(div.id);
      setMessage(`Division "${divName}" deleted.`);
      loadAllAcademicData();
      setTimeout(() => setMessage(''), 4000);
    } catch (err) {
      setErrorMessage(err.response?.data?.message || 'Cannot delete division linked to active students.');
    }
  };

  // ------------------- CATEGORY BADGE COLOR HELPER -------------------
  const getCategoryBadgeClass = (category) => {
    switch (category) {
      case 'Major':
        return 'bg-[#174A3A]/10 text-[#174A3A] dark:bg-[#74D5A4]/15 dark:text-[#74D5A4] border-[#174A3A]/20';
      case 'Minor':
      case 'Minor (Elective)':
        return 'bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300 border-blue-200 dark:border-blue-800';
      case 'Generic Elective':
        return 'bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300 border-amber-200 dark:border-amber-800';
      case 'VSC/SEC':
      case 'SEC':
      case 'VSC':
        return 'bg-purple-50 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300 border-purple-200 dark:border-purple-800';
      case 'Ability Enhancement Course':
        return 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800';
      case 'Value Education Course':
      case 'Indian Knowledge System':
        return 'bg-teal-50 text-teal-700 dark:bg-teal-900/30 dark:text-teal-300 border-teal-200 dark:border-teal-800';
      case 'Life Skills':
      case 'EVLS/Life Skill Course':
        return 'bg-orange-50 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300 border-orange-200 dark:border-orange-800';
      case 'Research Project':
        return 'bg-rose-50 text-rose-700 dark:bg-rose-900/30 dark:text-rose-300 border-rose-200 dark:border-rose-800';
      case 'Co-Curricular':
        return 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300 border-gray-200 dark:border-gray-700';
      default:
        return 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300 border-gray-200 dark:border-gray-700';
    }
  };

  // Filtered Semesters
  const filteredSemesters = useMemo(() => {
    return semesters.filter((s) => {
      if (!semesterProgramFilter) return true;
      const cId = s.courseId || s.course?.id;
      const cCode = s.courseCode || s.course?.code;
      return String(cId) === String(semesterProgramFilter) || cCode === semesterProgramFilter;
    });
  }, [semesters, semesterProgramFilter]);

  // Filtered Curriculum Courses
  const filteredSubjects = useMemo(() => {
    return subjects.filter((sub) => {
      if (curriculumProgramFilter) {
        const matchesProg =
          (sub.courseCode && sub.courseCode.toLowerCase() === curriculumProgramFilter.toLowerCase()) ||
          (sub.courseName && sub.courseName.toLowerCase().includes(curriculumProgramFilter.toLowerCase()));
        if (!matchesProg) return false;
      }
      if (curriculumSemesterFilter) {
        if (String(sub.semesterNumber) !== String(curriculumSemesterFilter)) return false;
      }
      if (curriculumSearch) {
        const q = curriculumSearch.toLowerCase().trim();
        const matchesSearch =
          (sub.subjectName && sub.subjectName.toLowerCase().includes(q)) ||
          (sub.subjectCode && sub.subjectCode.toLowerCase().includes(q)) ||
          (sub.category && sub.category.toLowerCase().includes(q));
        if (!matchesSearch) return false;
      }
      return true;
    });
  }, [subjects, curriculumProgramFilter, curriculumSemesterFilter, curriculumSearch]);

  return (
    <div className="bg-[#FFFFFF] dark:bg-[#1A1F1D] rounded-2xl shadow-sm border border-[#E5E1D8] dark:border-[#2C3330] overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 border-b border-[#E5E1D8] dark:border-[#2C3330] bg-[#FAF9F5] dark:bg-[#202623] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-[#252525] dark:text-[#FAF9F5]">Academic Structure Console</h3>
          <p className="text-xs text-[#73716B] dark:text-[#9DA39F]">
            Configure institutional departments, 4 B.Sc. degree programs, semesters, curriculum courses, and class divisions.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {activeTab === 'DEPARTMENTS' && (
            <button
              type="button"
              onClick={() => {
                setDeptForm({ id: null, code: '', name: '', description: '' });
                setShowDeptModal(true);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#174A3A] hover:bg-[#1E5846] text-white text-xs font-semibold rounded-xl shadow-sm transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#174A3A]/40"
            >
              <Plus className="w-3.5 h-3.5 stroke-[2]" />
              <span>Add Department</span>
            </button>
          )}
          {activeTab === 'COURSES' && courseSubView === 'PROGRAMS' && (
            <button
              type="button"
              onClick={() => {
                setCourseForm({
                  id: null,
                  code: '',
                  name: '',
                  departmentId: departments[0]?.id || '',
                  totalSemesters: 6
                });
                setShowCourseModal(true);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#174A3A] hover:bg-[#1E5846] text-white text-xs font-semibold rounded-xl shadow-sm transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#174A3A]/40"
            >
              <Plus className="w-3.5 h-3.5 stroke-[2]" />
              <span>Add Degree Program</span>
            </button>
          )}
          {activeTab === 'SEMESTERS' && (
            <button
              type="button"
              onClick={() => {
                setSemForm({
                  id: null,
                  courseId: courses[0]?.id || '',
                  semesterNumber: 1,
                  term: 'ODD',
                  academicYear: '2026-2027'
                });
                setShowSemModal(true);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#174A3A] hover:bg-[#1E5846] text-white text-xs font-semibold rounded-xl shadow-sm transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#174A3A]/40"
            >
              <Plus className="w-3.5 h-3.5 stroke-[2]" />
              <span>Add Semester</span>
            </button>
          )}
          {activeTab === 'DIVISIONS' && (
            <button
              type="button"
              onClick={() => {
                setDivForm({
                  id: null,
                  semesterId: semesters[0]?.id || '',
                  divisionCode: 'A',
                  capacity: 60
                });
                setShowDivModal(true);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#174A3A] hover:bg-[#1E5846] text-white text-xs font-semibold rounded-xl shadow-sm transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#174A3A]/40"
            >
              <Plus className="w-3.5 h-3.5 stroke-[2]" />
              <span>Add Division</span>
            </button>
          )}
        </div>
      </div>

      {/* Messages */}
      {message && (
        <div className="mx-6 mt-4 p-3 bg-[#3F7D5A]/10 dark:bg-[#1D3629] border border-[#3F7D5A]/30 dark:border-[#2F6B57] text-[#3F7D5A] dark:text-[#74D5A4] rounded-xl text-xs font-semibold flex items-center gap-2">
          <CheckCircle className="w-4 h-4 shrink-0 stroke-[2]" />
          <span>{message}</span>
        </div>
      )}
      {errorMessage && (
        <div className="mx-6 mt-4 p-3 bg-[#B84A4A]/10 dark:bg-[#3D1A1A] border border-[#B84A4A]/30 dark:border-[#5C2A2A] text-[#B84A4A] dark:text-[#FFA3A3] rounded-xl text-xs font-semibold flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0 stroke-[2]" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Main Navigation Tabs */}
      <div className="px-6 border-b border-[#E5E1D8] dark:border-[#2C3330] bg-[#FFFFFF] dark:bg-[#1A1F1D] flex flex-wrap gap-6 text-xs font-semibold">
        <button
          type="button"
          onClick={() => setActiveTab('DEPARTMENTS')}
          className={`py-3 border-b-2 transition-all cursor-pointer ${
            activeTab === 'DEPARTMENTS'
              ? 'border-[#174A3A] dark:border-[#74D5A4] text-[#174A3A] dark:text-[#74D5A4]'
              : 'border-transparent text-[#73716B] dark:text-[#9DA39F] hover:text-[#252525] dark:hover:text-white'
          }`}
        >
          Departments ({departments.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('COURSES')}
          className={`py-3 border-b-2 transition-all cursor-pointer ${
            activeTab === 'COURSES'
              ? 'border-[#174A3A] dark:border-[#74D5A4] text-[#174A3A] dark:text-[#74D5A4]'
              : 'border-transparent text-[#73716B] dark:text-[#9DA39F] hover:text-[#252525] dark:hover:text-white'
          }`}
        >
          Courses & Curriculum ({courses.length} Programs • {subjects.length} Courses)
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('SEMESTERS')}
          className={`py-3 border-b-2 transition-all cursor-pointer ${
            activeTab === 'SEMESTERS'
              ? 'border-[#174A3A] dark:border-[#74D5A4] text-[#174A3A] dark:text-[#74D5A4]'
              : 'border-transparent text-[#73716B] dark:text-[#9DA39F] hover:text-[#252525] dark:hover:text-white'
          }`}
        >
          Semesters ({semesters.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('DIVISIONS')}
          className={`py-3 border-b-2 transition-all cursor-pointer ${
            activeTab === 'DIVISIONS'
              ? 'border-[#174A3A] dark:border-[#74D5A4] text-[#174A3A] dark:text-[#74D5A4]'
              : 'border-transparent text-[#73716B] dark:text-[#9DA39F] hover:text-[#252525] dark:hover:text-white'
          }`}
        >
          Divisions / Sections ({divisions.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('SYLLABUS')}
          className={`py-3 border-b-2 transition-all cursor-pointer flex items-center gap-1.5 ${
            activeTab === 'SYLLABUS'
              ? 'border-[#174A3A] dark:border-[#74D5A4] text-[#174A3A] dark:text-[#74D5A4]'
              : 'border-transparent text-[#73716B] dark:text-[#9DA39F] hover:text-[#252525] dark:hover:text-white'
          }`}
        >
          <BookOpen className="w-3.5 h-3.5" />
          <span>Syllabus Management</span>
        </button>
      </div>

      {/* Tab Content */}
      <div className="p-6">
        {/* ======================================================== */}
        {/* TAB 1: DEPARTMENTS                                       */}
        {/* ======================================================== */}
        {activeTab === 'DEPARTMENTS' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-[#252525] dark:text-[#EBE8E1]">
              <thead className="bg-[#FAF9F5] dark:bg-[#202623] text-[#73716B] dark:text-[#9DA39F] font-bold uppercase tracking-wider border-b border-[#E5E1D8] dark:border-[#2C3330]">
                <tr>
                  <th className="py-2.5 px-4 w-12 text-center">ID</th>
                  <th className="py-2.5 px-4">Code</th>
                  <th className="py-2.5 px-4">Department Name</th>
                  <th className="py-2.5 px-4">Description</th>
                  <th className="py-2.5 px-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E1D8] dark:divide-[#2C3330]">
                {departments.length > 0 ? (
                  departments.map((d) => (
                    <tr key={d.id} className="hover:bg-[#FAF9F5] dark:hover:bg-[#232926] transition-colors">
                      <td className="py-2.5 px-4 text-center font-mono text-[#73716B] dark:text-[#9DA39F]">#{d.id}</td>
                      <td className="py-2.5 px-4 font-bold text-[#174A3A] dark:text-[#74D5A4]">{d.code}</td>
                      <td className="py-2.5 px-4 font-semibold text-[#252525] dark:text-[#FAF9F5]">{d.name}</td>
                      <td className="py-2.5 px-4 text-[#73716B] dark:text-[#9DA39F]">{d.description || '—'}</td>
                      <td className="py-2.5 px-4 text-center space-x-2">
                        <button
                          type="button"
                          onClick={() => {
                            setDeptForm({ id: d.id, code: d.code, name: d.name, description: d.description || '' });
                            setShowDeptModal(true);
                          }}
                          className="text-[#174A3A] dark:text-[#74D5A4] hover:underline font-semibold cursor-pointer"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteDepartment(d)}
                          className="text-[#B84A4A] dark:text-[#FFA3A3] hover:underline font-semibold cursor-pointer"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" className="py-6 text-center text-[#73716B] dark:text-[#9DA39F]">No departments configured.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 2: COURSES & CURRICULUM                              */}
        {/* ======================================================== */}
        {activeTab === 'COURSES' && (
          <div className="space-y-4">
            {/* Sub-view toggle */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-3 bg-[#FAF9F5] dark:bg-[#202623] rounded-xl border border-[#E5E1D8] dark:border-[#2C3330]">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setCourseSubView('PROGRAMS')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    courseSubView === 'PROGRAMS'
                      ? 'bg-[#174A3A] text-white shadow-xs'
                      : 'bg-white dark:bg-[#1A1F1D] text-[#73716B] dark:text-[#9DA39F] hover:text-[#252525] border border-[#E5E1D8] dark:border-[#2C3330]'
                  }`}
                >
                  <GraduationCap className="w-3.5 h-3.5" />
                  <span>Degree Programs ({courses.length})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setCourseSubView('CURRICULUM')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    courseSubView === 'CURRICULUM'
                      ? 'bg-[#174A3A] text-white shadow-xs'
                      : 'bg-white dark:bg-[#1A1F1D] text-[#73716B] dark:text-[#9DA39F] hover:text-[#252525] border border-[#E5E1D8] dark:border-[#2C3330]'
                  }`}
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Curriculum Courses ({subjects.length})</span>
                </button>
              </div>

              {courseSubView === 'CURRICULUM' && (
                <div className="flex flex-wrap items-center gap-2">
                  {/* Program filter */}
                  <select
                    value={curriculumProgramFilter}
                    onChange={(e) => setCurriculumProgramFilter(e.target.value)}
                    className="px-2.5 py-1.5 bg-white dark:bg-[#1A1F1D] border border-[#E5E1D8] dark:border-[#2C3330] text-[#252525] dark:text-white rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-[#174A3A]"
                  >
                    <option value="">All Programs</option>
                    <option value="BSC_IT">B.Sc. IT</option>
                    <option value="BSC_CS">B.Sc. CS</option>
                    <option value="BSC_AIML">B.Sc. AIML</option>
                    <option value="BSC_DS">B.Sc. DS</option>
                  </select>

                  {/* Semester filter */}
                  <select
                    value={curriculumSemesterFilter}
                    onChange={(e) => setCurriculumSemesterFilter(e.target.value)}
                    className="px-2.5 py-1.5 bg-white dark:bg-[#1A1F1D] border border-[#E5E1D8] dark:border-[#2C3330] text-[#252525] dark:text-white rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-[#174A3A]"
                  >
                    <option value="">All Semesters</option>
                    {[1, 2, 3, 4, 5, 6].map((num) => (
                      <option key={num} value={num}>Semester {num}</option>
                    ))}
                  </select>

                  {/* Search box */}
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-[#73716B] dark:text-[#9DA39F]" />
                    <input
                      type="text"
                      placeholder="Search course name or code..."
                      value={curriculumSearch}
                      onChange={(e) => setCurriculumSearch(e.target.value)}
                      className="pl-8 pr-3 py-1.5 bg-white dark:bg-[#1A1F1D] border border-[#E5E1D8] dark:border-[#2C3330] text-[#252525] dark:text-white rounded-lg text-xs w-48 sm:w-56 focus:outline-none focus:ring-1 focus:ring-[#174A3A]"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* VIEW A: DEGREE PROGRAMS */}
            {courseSubView === 'PROGRAMS' && (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-[#252525] dark:text-[#EBE8E1]">
                  <thead className="bg-[#FAF9F5] dark:bg-[#202623] text-[#73716B] dark:text-[#9DA39F] font-bold uppercase tracking-wider border-b border-[#E5E1D8] dark:border-[#2C3330]">
                    <tr>
                      <th className="py-2.5 px-4 w-12 text-center">ID</th>
                      <th className="py-2.5 px-4">Code</th>
                      <th className="py-2.5 px-4">Degree Program</th>
                      <th className="py-2.5 px-4">Department</th>
                      <th className="py-2.5 px-4">Duration</th>
                      <th className="py-2.5 px-4 text-center">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5E1D8] dark:divide-[#2C3330]">
                    {courses.length > 0 ? (
                      courses.map((c) => (
                        <tr key={c.id} className="hover:bg-[#FAF9F5] dark:hover:bg-[#232926] transition-colors">
                          <td className="py-2.5 px-4 text-center font-mono text-[#73716B] dark:text-[#9DA39F]">#{c.id}</td>
                          <td className="py-2.5 px-4 font-bold text-[#174A3A] dark:text-[#74D5A4] font-mono">{c.courseCode || c.code || '—'}</td>
                          <td className="py-2.5 px-4 font-semibold text-[#252525] dark:text-[#FAF9F5]">
                            {c.courseName || c.name || 'Degree Program'}
                          </td>
                          <td className="py-2.5 px-4 text-[#73716B] dark:text-[#9DA39F]">
                            {c.departmentName || (c.department ? `${c.department.name} [${c.department.code}]` : '—')}
                          </td>
                          <td className="py-2.5 px-4">
                            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#174A3A]/10 text-[#174A3A] dark:bg-[#74D5A4]/15 dark:text-[#74D5A4]">
                              {c.totalSemesters || 6} Semesters (3 Years)
                            </span>
                          </td>
                          <td className="py-2.5 px-4 text-center space-x-2">
                            <button
                              type="button"
                              onClick={() => {
                                setCourseForm({
                                  id: c.id,
                                  code: c.courseCode || c.code || '',
                                  name: c.courseName || c.name || '',
                                  departmentId: c.departmentId || c.department?.id || '',
                                  totalSemesters: c.totalSemesters || 6
                                });
                                setShowCourseModal(true);
                              }}
                              className="text-[#174A3A] dark:text-[#74D5A4] hover:underline font-semibold cursor-pointer"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteCourse(c)}
                              className="text-[#B84A4A] dark:text-[#FFA3A3] hover:underline font-semibold cursor-pointer"
                            >
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="6" className="py-6 text-center text-[#73716B] dark:text-[#9DA39F]">No degree courses configured.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {/* VIEW B: CURRICULUM COURSES CATALOG */}
            {courseSubView === 'CURRICULUM' && (
              <div className="overflow-x-auto">
                <div className="mb-2 text-[11px] text-[#73716B] dark:text-[#9DA39F] flex items-center justify-between">
                  <span>Showing <strong>{filteredSubjects.length}</strong> curriculum courses matching filters</span>
                  {(curriculumProgramFilter || curriculumSemesterFilter || curriculumSearch) && (
                    <button
                      type="button"
                      onClick={() => {
                        setCurriculumProgramFilter('');
                        setCurriculumSemesterFilter('');
                        setCurriculumSearch('');
                      }}
                      className="text-[#174A3A] dark:text-[#74D5A4] hover:underline font-semibold cursor-pointer"
                    >
                      Clear Filters
                    </button>
                  )}
                </div>
                <table className="w-full text-left text-xs text-[#252525] dark:text-[#EBE8E1]">
                  <thead className="bg-[#FAF9F5] dark:bg-[#202623] text-[#73716B] dark:text-[#9DA39F] font-bold uppercase tracking-wider border-b border-[#E5E1D8] dark:border-[#2C3330]">
                    <tr>
                      <th className="py-2.5 px-3 w-10 text-center">#</th>
                      <th className="py-2.5 px-3">Program</th>
                      <th className="py-2.5 px-3">Sem</th>
                      <th className="py-2.5 px-3 font-mono">Code</th>
                      <th className="py-2.5 px-3">Course / Subject Name</th>
                      <th className="py-2.5 px-3">Category</th>
                      <th className="py-2.5 px-3 text-center">Credits</th>
                      <th className="py-2.5 px-3">Elective Group</th>
                      <th className="py-2.5 px-3 text-center">Format</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5E1D8] dark:divide-[#2C3330]">
                    {filteredSubjects.length > 0 ? (
                      filteredSubjects.map((sub, idx) => (
                        <tr key={sub.id || idx} className="hover:bg-[#FAF9F5] dark:hover:bg-[#232926] transition-colors">
                          <td className="py-2.5 px-3 text-center font-mono text-[#73716B] dark:text-[#9DA39F] text-[11px]">
                            {idx + 1}
                          </td>
                          <td className="py-2.5 px-3 font-semibold text-[#174A3A] dark:text-[#74D5A4] whitespace-nowrap">
                            {sub.courseName || sub.courseCode || 'Degree Program'}
                          </td>
                          <td className="py-2.5 px-3 font-bold whitespace-nowrap">
                            Sem {sub.semesterNumber || '—'}
                          </td>
                          <td className="py-2.5 px-3 font-mono text-[11px] text-[#73716B] dark:text-[#9DA39F] whitespace-nowrap">
                            {sub.subjectCode || '—'}
                          </td>
                          <td className="py-2.5 px-3 font-medium text-[#252525] dark:text-[#FAF9F5]">
                            {sub.subjectName}
                          </td>
                          <td className="py-2.5 px-3">
                            <span className={`inline-block px-2 py-0.5 rounded text-[11px] font-semibold border ${getCategoryBadgeClass(sub.category)}`}>
                              {sub.category || 'Major'}
                            </span>
                          </td>
                          <td className="py-2.5 px-3 text-center font-bold font-mono">
                            {sub.credits}
                          </td>
                          <td className="py-2.5 px-3 text-[#73716B] dark:text-[#9DA39F] text-[11px]">
                            {sub.electiveGroup ? (
                              <span className="px-1.5 py-0.5 rounded bg-amber-100 dark:bg-amber-900/30 text-amber-800 dark:text-amber-300 font-semibold font-mono text-[10px]">
                                {sub.electiveGroup}
                              </span>
                            ) : (
                              '—'
                            )}
                          </td>
                          <td className="py-2.5 px-3 text-center whitespace-nowrap">
                            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                              sub.isPractical
                                ? 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300'
                                : 'bg-gray-100 dark:bg-gray-800 text-[#73716B] dark:text-[#9DA39F]'
                            }`}>
                              {sub.isPractical ? 'Lab/Prac' : 'Theory'}
                            </span>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="9" className="py-8 text-center text-[#73716B] dark:text-[#9DA39F]">
                          No courses found matching the selected criteria.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 3: SEMESTERS                                         */}
        {/* ======================================================== */}
        {activeTab === 'SEMESTERS' && (
          <div className="space-y-4">
            {/* Filter Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-3 bg-[#FAF9F5] dark:bg-[#202623] rounded-xl border border-[#E5E1D8] dark:border-[#2C3330]">
              <div className="text-xs text-[#73716B] dark:text-[#9DA39F]">
                Showing <strong>{filteredSemesters.length}</strong> active semester structures across degree programs
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-[#73716B] dark:text-[#9DA39F]">Filter Program:</span>
                <select
                  value={semesterProgramFilter}
                  onChange={(e) => setSemesterProgramFilter(e.target.value)}
                  className="w-full max-w-full sm:w-auto sm:max-w-xs min-w-0 px-2.5 py-1.5 bg-white dark:bg-[#1A1F1D] border border-[#E5E1D8] dark:border-[#2C3330] text-[#252525] dark:text-white rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-[#174A3A]"
                >
                  <option value="">All Programs ({courses.length})</option>
                  {courses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.courseName || c.name} [{c.courseCode || c.code}]
                    </option>
                  ))}
                </select>
                {semesterProgramFilter && (
                  <button
                    type="button"
                    onClick={() => setSemesterProgramFilter('')}
                    className="text-xs text-[#174A3A] dark:text-[#74D5A4] hover:underline font-semibold cursor-pointer"
                  >
                    Reset
                  </button>
                )}
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-[#252525] dark:text-[#EBE8E1]">
                <thead className="bg-[#FAF9F5] dark:bg-[#202623] text-[#73716B] dark:text-[#9DA39F] font-bold uppercase tracking-wider border-b border-[#E5E1D8] dark:border-[#2C3330]">
                  <tr>
                    <th className="py-2.5 px-4 w-12 text-center">ID</th>
                    <th className="py-2.5 px-4">Semester No.</th>
                    <th className="py-2.5 px-4">Degree Program</th>
                    <th className="py-2.5 px-4">Curriculum Courses</th>
                    <th className="py-2.5 px-4">Term</th>
                    <th className="py-2.5 px-4">Academic Year</th>
                    <th className="py-2.5 px-4 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E1D8] dark:divide-[#2C3330]">
                  {filteredSemesters.length > 0 ? (
                    filteredSemesters.map((s) => {
                      const progName = s.courseName || s.course?.courseName || s.course?.name || 'Degree Program';
                      const progCode = s.courseCode || s.course?.courseCode || s.course?.code || '';
                      const totalCourses = s.courseCount || s.subjectCount || (s.subjects ? s.subjects.length : 0);
                      const sampleSubject = s.subjects && s.subjects.length > 0 ? s.subjects[0]?.subjectName : null;

                      return (
                        <tr key={s.id} className="hover:bg-[#FAF9F5] dark:hover:bg-[#232926] transition-colors">
                          <td className="py-2.5 px-4 text-center font-mono text-[#73716B] dark:text-[#9DA39F]">#{s.id}</td>
                          <td className="py-2.5 px-4 font-bold text-[#174A3A] dark:text-[#74D5A4] whitespace-nowrap">
                            Semester {s.semesterNumber}
                          </td>
                          <td className="py-2.5 px-4">
                            <div className="font-semibold text-[#252525] dark:text-[#FAF9F5]">
                              {progName}
                            </div>
                            {progCode && (
                              <div className="text-[11px] font-mono text-[#73716B] dark:text-[#9DA39F]">
                                Code: {progCode}
                              </div>
                            )}
                          </td>
                          <td className="py-2.5 px-4">
                            <div className="flex items-center gap-2">
                              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold bg-[#174A3A]/10 text-[#174A3A] dark:bg-[#74D5A4]/15 dark:text-[#74D5A4]">
                                {totalCourses} Courses
                              </span>
                              <button
                                type="button"
                                onClick={() => setViewSemesterCourses(s)}
                                className="inline-flex items-center gap-1 text-[11px] text-[#174A3A] dark:text-[#74D5A4] hover:underline font-semibold cursor-pointer"
                              >
                                <Eye className="w-3 h-3" />
                                <span>View Courses</span>
                              </button>
                            </div>
                            {sampleSubject && (
                              <div className="text-[11px] text-[#73716B] dark:text-[#9DA39F] truncate max-w-xs mt-0.5">
                                {sampleSubject}
                                {totalCourses > 1 ? ` + ${totalCourses - 1} more` : ''}
                              </div>
                            )}
                          </td>
                          <td className="py-2.5 px-4">
                            <span className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                              s.term === 'ODD'
                                ? 'bg-[#C58A2A]/15 text-[#C58A2A] dark:text-[#E5B56A]'
                                : 'bg-[#174A3A]/10 text-[#174A3A] dark:text-[#74D5A4]'
                            }`}>
                              {s.term}
                            </span>
                          </td>
                          <td className="py-2.5 px-4 text-[#73716B] dark:text-[#9DA39F] font-mono">{s.academicYear}</td>
                          <td className="py-2.5 px-4 text-center space-x-2 whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => setViewSemesterCourses(s)}
                              className="text-[#174A3A] dark:text-[#74D5A4] hover:underline font-semibold cursor-pointer"
                            >
                              Curriculum
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setSemForm({
                                  id: s.id,
                                  courseId: s.courseId || s.course?.id || '',
                                  semesterNumber: s.semesterNumber,
                                  term: s.term || 'ODD',
                                  academicYear: s.academicYear || '2026-2027'
                                });
                                setShowSemModal(true);
                              }}
                              className="text-[#174A3A] dark:text-[#74D5A4] hover:underline font-semibold cursor-pointer"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteSemester(s)}
                              className="text-[#B84A4A] dark:text-[#FFA3A3] hover:underline font-semibold cursor-pointer"
                            >
                              Delete
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan="7" className="py-6 text-center text-[#73716B] dark:text-[#9DA39F]">
                        No semesters configured for the selected criteria.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 4: DIVISIONS                                         */}
        {/* ======================================================== */}
        {activeTab === 'DIVISIONS' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-[#252525] dark:text-[#EBE8E1]">
              <thead className="bg-[#FAF9F5] dark:bg-[#202623] text-[#73716B] dark:text-[#9DA39F] font-bold uppercase tracking-wider border-b border-[#E5E1D8] dark:border-[#2C3330]">
                <tr>
                  <th className="py-2.5 px-4 w-12 text-center">ID</th>
                  <th className="py-2.5 px-4">Division / Section</th>
                  <th className="py-2.5 px-4">Program & Semester</th>
                  <th className="py-2.5 px-4">Capacity / Room</th>
                  <th className="py-2.5 px-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E1D8] dark:divide-[#2C3330]">
                {divisions.length > 0 ? (
                  divisions.map((d) => {
                    const progName = d.courseName || d.semester?.course?.courseName || d.semester?.course?.name || '';
                    const semNum = d.semesterNumber || d.semester?.semesterNumber || '';
                    const semLabel = semNum ? `Semester ${semNum}` : '';

                    return (
                      <tr key={d.id} className="hover:bg-[#FAF9F5] dark:hover:bg-[#232926] transition-colors">
                        <td className="py-2.5 px-4 text-center font-mono text-[#73716B] dark:text-[#9DA39F]">#{d.id}</td>
                        <td className="py-2.5 px-4 font-bold text-[#174A3A] dark:text-[#74D5A4]">
                          Division {d.divisionName || d.divisionCode || d.name || `#${d.id}`}
                        </td>
                        <td className="py-2.5 px-4 text-[#252525] dark:text-[#EBE8E1]">
                          <div className="font-semibold">{progName || 'Degree Program'}</div>
                          <div className="text-[11px] text-[#73716B] dark:text-[#9DA39F]">{semLabel}</div>
                        </td>
                        <td className="py-2.5 px-4 text-[#73716B] dark:text-[#9DA39F]">
                          <span className="font-medium text-[#252525] dark:text-white">{d.capacity || 60} Students</span>
                          {d.roomNumber && <span className="ml-1 text-[11px] font-mono">({d.roomNumber})</span>}
                        </td>
                        <td className="py-2.5 px-4 text-center space-x-2">
                          <button
                            type="button"
                            onClick={() => {
                              setDivForm({
                                id: d.id,
                                semesterId: d.semesterId || d.semester?.id || '',
                                divisionCode: d.divisionName || d.divisionCode || d.name || 'A',
                                capacity: d.capacity || 60
                              });
                              setShowDivModal(true);
                            }}
                            className="text-[#174A3A] dark:text-[#74D5A4] hover:underline font-semibold cursor-pointer"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteDivision(d)}
                            className="text-[#B84A4A] dark:text-[#FFA3A3] hover:underline font-semibold cursor-pointer"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan="5" className="py-6 text-center text-[#73716B] dark:text-[#9DA39F]">No class divisions configured.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 5: SYLLABUS MANAGEMENT                               */}
        {/* ======================================================== */}
        {activeTab === 'SYLLABUS' && (
          <SyllabusManager />
        )}
      </div>

      {/* ======================================================== */}
      {/* MODAL: VIEW COURSES FOR A SEMESTER                      */}
      {/* ======================================================== */}
      {viewSemesterCourses && (
        <div className="fixed inset-0 z-[120] overflow-y-auto bg-[#252525]/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#FFFFFF] dark:bg-[#1A1F1D] rounded-2xl shadow-2xl border border-[#E5E1D8] dark:border-[#2C3330] max-w-3xl w-full p-6 text-xs animate-in fade-in zoom-in-95 duration-150">
            {/* Header */}
            <div className="flex items-start justify-between pb-4 border-b border-[#E5E1D8] dark:border-[#2C3330]">
              <div>
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-[#174A3A] text-white">
                    Semester {viewSemesterCourses.semesterNumber}
                  </span>
                  <span className="text-xs font-mono font-bold text-[#174A3A] dark:text-[#74D5A4]">
                    {viewSemesterCourses.courseCode || viewSemesterCourses.course?.code}
                  </span>
                  <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-[#C58A2A]/15 text-[#C58A2A] dark:text-[#E5B56A]">
                    {viewSemesterCourses.term} Term
                  </span>
                  <span className="text-[11px] text-[#73716B] dark:text-[#9DA39F] font-mono">
                    {viewSemesterCourses.academicYear}
                  </span>
                </div>
                <h4 className="text-sm font-bold text-[#252525] dark:text-white mt-1">
                  {viewSemesterCourses.courseName || viewSemesterCourses.course?.name || 'Degree Program'} — Curriculum
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setViewSemesterCourses(null)}
                className="p-1 rounded-lg text-[#73716B] dark:text-[#9DA39F] hover:bg-[#FAF9F5] dark:hover:bg-[#2C3330] hover:text-[#252525] dark:hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Courses Table */}
            <div className="mt-4 max-h-96 overflow-y-auto overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#FAF9F5] dark:bg-[#202623] text-[#73716B] dark:text-[#9DA39F] font-bold uppercase tracking-wider sticky top-0 border-b border-[#E5E1D8] dark:border-[#2C3330]">
                  <tr>
                    <th className="py-2 px-3 w-8 text-center">#</th>
                    <th className="py-2 px-3 font-mono">Code</th>
                    <th className="py-2 px-3">Course / Subject Name</th>
                    <th className="py-2 px-3">Category</th>
                    <th className="py-2 px-3 text-center">Credits</th>
                    <th className="py-2 px-3">Elective Group</th>
                    <th className="py-2 px-3 text-center">Type</th>
                    <th className="py-2 px-3 text-right">Syllabus</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E1D8] dark:divide-[#2C3330]">
                  {viewSemesterCourses.subjects && viewSemesterCourses.subjects.length > 0 ? (
                    viewSemesterCourses.subjects.map((sub, idx) => (
                      <tr key={sub.id || idx} className="hover:bg-[#FAF9F5] dark:hover:bg-[#232926]">
                        <td className="py-2 px-3 text-center font-mono text-[#73716B] dark:text-[#9DA39F] text-[11px]">{idx + 1}</td>
                        <td className="py-2 px-3 font-mono text-[11px] font-semibold text-[#174A3A] dark:text-[#74D5A4]">{sub.subjectCode || '—'}</td>
                        <td className="py-2 px-3 font-medium text-[#252525] dark:text-[#FAF9F5]">{sub.subjectName}</td>
                        <td className="py-2 px-3">
                          <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-semibold border ${getCategoryBadgeClass(sub.category)}`}>
                            {sub.category || 'Major'}
                          </span>
                        </td>
                        <td className="py-2 px-3 text-center font-bold font-mono">{sub.credits}</td>
                        <td className="py-2 px-3 text-[#73716B] dark:text-[#9DA39F] text-[11px]">
                          {sub.electiveGroup ? (
                            <span className="px-1.5 py-0.5 rounded bg-amber-100 dark:bg-amber-900/30 text-amber-800 dark:text-amber-300 font-semibold font-mono text-[10px]">
                              {sub.electiveGroup}
                            </span>
                          ) : '—'}
                        </td>
                        <td className="py-2 px-3 text-center">
                          <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                            sub.isPractical
                              ? 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300'
                              : 'bg-gray-100 dark:bg-gray-800 text-[#73716B] dark:text-[#9DA39F]'
                          }`}>
                            {sub.isPractical ? 'Lab' : 'Theory'}
                          </span>
                        </td>
                        <td className="py-2 px-3 text-right">
                          <button
                            type="button"
                            onClick={() => setModalSyllabusSubjectId(sub.id)}
                            className="inline-flex items-center gap-1 text-[11px] text-[#174A3A] dark:text-[#74D5A4] font-semibold hover:underline cursor-pointer"
                          >
                            <BookOpen className="w-3 h-3" />
                            <span>Syllabus</span>
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="7" className="py-6 text-center text-[#73716B] dark:text-[#9DA39F]">
                        No curriculum subjects loaded for this semester.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Footer */}
            <div className="mt-4 pt-3 border-t border-[#E5E1D8] dark:border-[#2C3330] flex flex-wrap items-center justify-between gap-2">
              <div className="text-[11px] text-[#73716B] dark:text-[#9DA39F]">
                Total Courses: <strong>{viewSemesterCourses.subjects ? viewSemesterCourses.subjects.length : 0}</strong> • Total Credits: <strong>
                  {viewSemesterCourses.subjects ? viewSemesterCourses.subjects.reduce((sum, s) => sum + (Number(s.credits) || 0), 0) : 0}
                </strong>
              </div>
              <button
                type="button"
                onClick={() => setViewSemesterCourses(null)}
                className="px-4 py-1.5 bg-[#174A3A] hover:bg-[#1E5846] text-white rounded-xl font-semibold shadow-xs transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* DEPARTMENT MODAL                                         */}
      {/* ======================================================== */}
      {showDeptModal && (
        <div className="fixed inset-0 z-[100] overflow-y-auto bg-[#252525]/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#FFFFFF] dark:bg-[#1A1F1D] rounded-2xl shadow-xl border border-[#E5E1D8] dark:border-[#2C3330] max-w-md w-full p-6 text-xs">
            <h4 className="text-sm font-bold text-[#252525] dark:text-white mb-4">
              {deptForm.id ? 'Edit Department' : 'Create New Department'}
            </h4>
            <form onSubmit={handleSaveDepartment} className="space-y-3">
              <div>
                <label className="block font-semibold text-[#252525] dark:text-white mb-1">Code</label>
                <input
                  type="text"
                  required
                  value={deptForm.code}
                  onChange={(e) => setDeptForm({ ...deptForm, code: e.target.value })}
                  placeholder="e.g. IT, CS, AIML, DS"
                  className="w-full border border-[#E5E1D8] dark:border-[#2C3330] bg-[#FAF9F5] dark:bg-[#202623] text-[#252525] dark:text-white rounded-xl p-2.5 focus:outline-none focus:ring-1 focus:ring-[#174A3A]"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#252525] dark:text-white mb-1">Name</label>
                <input
                  type="text"
                  required
                  value={deptForm.name}
                  onChange={(e) => setDeptForm({ ...deptForm, name: e.target.value })}
                  placeholder="e.g. B.Sc. Information Technology"
                  className="w-full border border-[#E5E1D8] dark:border-[#2C3330] bg-[#FAF9F5] dark:bg-[#202623] text-[#252525] dark:text-white rounded-xl p-2.5 focus:outline-none focus:ring-1 focus:ring-[#174A3A]"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#252525] dark:text-white mb-1">Description</label>
                <textarea
                  value={deptForm.description}
                  onChange={(e) => setDeptForm({ ...deptForm, description: e.target.value })}
                  placeholder="Optional description..."
                  className="w-full border border-[#E5E1D8] dark:border-[#2C3330] bg-[#FAF9F5] dark:bg-[#202623] text-[#252525] dark:text-white rounded-xl p-2.5 focus:outline-none focus:ring-1 focus:ring-[#174A3A]"
                  rows="2"
                />
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-[#E5E1D8] dark:border-[#2C3330]">
                <button
                  type="button"
                  onClick={() => setShowDeptModal(false)}
                  className="px-3 py-1.5 bg-[#FAF9F5] dark:bg-[#202623] hover:bg-[#E5E1D8] dark:hover:bg-[#2C3330] rounded-xl text-[#73716B] dark:text-[#9DA39F] hover:text-[#252525] dark:hover:text-white font-semibold transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-3 py-1.5 bg-[#174A3A] hover:bg-[#1E5846] text-white rounded-xl font-semibold shadow-sm transition-colors cursor-pointer"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* DEGREE PROGRAM MODAL                                     */}
      {/* ======================================================== */}
      {showCourseModal && (
        <div className="fixed inset-0 z-[100] overflow-y-auto bg-[#252525]/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#FFFFFF] dark:bg-[#1A1F1D] rounded-2xl shadow-xl border border-[#E5E1D8] dark:border-[#2C3330] max-w-md w-full p-6 text-xs">
            <h4 className="text-sm font-bold text-[#252525] dark:text-white mb-4">
              {courseForm.id ? 'Edit Degree Program' : 'Create New Degree Program'}
            </h4>
            <form onSubmit={handleSaveCourse} className="space-y-3">
              <div>
                <label className="block font-semibold text-[#252525] dark:text-white mb-1">Code</label>
                <input
                  type="text"
                  required
                  value={courseForm.code}
                  onChange={(e) => setCourseForm({ ...courseForm, code: e.target.value })}
                  placeholder="e.g. BSC_IT, BSC_CS, BSC_AIML, BSC_DS"
                  className="w-full border border-[#E5E1D8] dark:border-[#2C3330] bg-[#FAF9F5] dark:bg-[#202623] text-[#252525] dark:text-white rounded-xl p-2.5 focus:outline-none focus:ring-1 focus:ring-[#174A3A]"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#252525] dark:text-white mb-1">Program Name</label>
                <input
                  type="text"
                  required
                  value={courseForm.name}
                  onChange={(e) => setCourseForm({ ...courseForm, name: e.target.value })}
                  placeholder="e.g. B.Sc. Information Technology"
                  className="w-full border border-[#E5E1D8] dark:border-[#2C3330] bg-[#FAF9F5] dark:bg-[#202623] text-[#252525] dark:text-white rounded-xl p-2.5 focus:outline-none focus:ring-1 focus:ring-[#174A3A]"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#252525] dark:text-white mb-1">Department</label>
                <select
                  required
                  value={courseForm.departmentId}
                  onChange={(e) => setCourseForm({ ...courseForm, departmentId: e.target.value })}
                  className="w-full border border-[#E5E1D8] dark:border-[#2C3330] bg-[#FAF9F5] dark:bg-[#202623] text-[#252525] dark:text-white rounded-xl p-2.5 focus:outline-none focus:ring-1 focus:ring-[#174A3A]"
                >
                  <option value="">Select Department...</option>
                  {departments.map((d) => (
                    <option key={d.id} value={d.id}>[{d.code}] {d.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-semibold text-[#252525] dark:text-white mb-1">Total Semesters</label>
                <input
                  type="number"
                  min="1"
                  max="12"
                  required
                  value={courseForm.totalSemesters}
                  onChange={(e) => setCourseForm({ ...courseForm, totalSemesters: e.target.value })}
                  className="w-full border border-[#E5E1D8] dark:border-[#2C3330] bg-[#FAF9F5] dark:bg-[#202623] text-[#252525] dark:text-white rounded-xl p-2.5 focus:outline-none focus:ring-1 focus:ring-[#174A3A]"
                />
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-[#E5E1D8] dark:border-[#2C3330]">
                <button
                  type="button"
                  onClick={() => setShowCourseModal(false)}
                  className="px-3 py-1.5 bg-[#FAF9F5] dark:bg-[#202623] hover:bg-[#E5E1D8] dark:hover:bg-[#2C3330] rounded-xl text-[#73716B] dark:text-[#9DA39F] hover:text-[#252525] dark:hover:text-white font-semibold transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-3 py-1.5 bg-[#174A3A] hover:bg-[#1E5846] text-white rounded-xl font-semibold shadow-sm transition-colors cursor-pointer"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* SEMESTER MODAL                                           */}
      {/* ======================================================== */}
      {showSemModal && (
        <div className="fixed inset-0 z-[100] overflow-y-auto bg-[#252525]/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#FFFFFF] dark:bg-[#1A1F1D] rounded-2xl shadow-xl border border-[#E5E1D8] dark:border-[#2C3330] max-w-md w-full p-6 text-xs">
            <h4 className="text-sm font-bold text-[#252525] dark:text-white mb-4">
              {semForm.id ? 'Edit Semester' : 'Create New Semester'}
            </h4>
            <form onSubmit={handleSaveSemester} className="space-y-3">
              <div>
                <label className="block font-semibold text-[#252525] dark:text-white mb-1">Associated Program</label>
                <select
                  required
                  value={semForm.courseId}
                  onChange={(e) => setSemForm({ ...semForm, courseId: e.target.value })}
                  className="w-full border border-[#E5E1D8] dark:border-[#2C3330] bg-[#FAF9F5] dark:bg-[#202623] text-[#252525] dark:text-white rounded-xl p-2.5 focus:outline-none focus:ring-1 focus:ring-[#174A3A]"
                >
                  <option value="">Select Degree Program...</option>
                  {courses.map((c) => (
                    <option key={c.id} value={c.id}>
                      [{c.courseCode || c.code}] {c.courseName || c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-[#252525] dark:text-white mb-1">Semester No.</label>
                  <input
                    type="number"
                    min="1"
                    max="12"
                    required
                    value={semForm.semesterNumber}
                    onChange={(e) => setSemForm({ ...semForm, semesterNumber: e.target.value })}
                    className="w-full border border-[#E5E1D8] dark:border-[#2C3330] bg-[#FAF9F5] dark:bg-[#202623] text-[#252525] dark:text-white rounded-xl p-2.5 focus:outline-none focus:ring-1 focus:ring-[#174A3A]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#252525] dark:text-white mb-1">Term</label>
                  <select
                    value={semForm.term}
                    onChange={(e) => setSemForm({ ...semForm, term: e.target.value })}
                    className="w-full border border-[#E5E1D8] dark:border-[#2C3330] bg-[#FAF9F5] dark:bg-[#202623] text-[#252525] dark:text-white rounded-xl p-2.5 focus:outline-none focus:ring-1 focus:ring-[#174A3A]"
                  >
                    <option value="ODD">ODD Term</option>
                    <option value="EVEN">EVEN Term</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block font-semibold text-[#252525] dark:text-white mb-1">Academic Year</label>
                <input
                  type="text"
                  required
                  value={semForm.academicYear}
                  onChange={(e) => setSemForm({ ...semForm, academicYear: e.target.value })}
                  placeholder="e.g. 2026-2027"
                  className="w-full border border-[#E5E1D8] dark:border-[#2C3330] bg-[#FAF9F5] dark:bg-[#202623] text-[#252525] dark:text-white rounded-xl p-2.5 focus:outline-none focus:ring-1 focus:ring-[#174A3A]"
                />
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-[#E5E1D8] dark:border-[#2C3330]">
                <button
                  type="button"
                  onClick={() => setShowSemModal(false)}
                  className="px-3 py-1.5 bg-[#FAF9F5] dark:bg-[#202623] hover:bg-[#E5E1D8] dark:hover:bg-[#2C3330] rounded-xl text-[#73716B] dark:text-[#9DA39F] hover:text-[#252525] dark:hover:text-white font-semibold transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-3 py-1.5 bg-[#174A3A] hover:bg-[#1E5846] text-white rounded-xl font-semibold shadow-sm transition-colors cursor-pointer"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* DIVISION MODAL                                           */}
      {/* ======================================================== */}
      {showDivModal && (
        <div className="fixed inset-0 z-[100] overflow-y-auto bg-[#252525]/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#FFFFFF] dark:bg-[#1A1F1D] rounded-2xl shadow-xl border border-[#E5E1D8] dark:border-[#2C3330] max-w-md w-full p-6 text-xs">
            <h4 className="text-sm font-bold text-[#252525] dark:text-white mb-4">
              {divForm.id ? 'Edit Division' : 'Create New Division'}
            </h4>
            <form onSubmit={handleSaveDivision} className="space-y-3">
              <div>
                <label className="block font-semibold text-[#252525] dark:text-white mb-1">Semester & Program</label>
                <select
                  required
                  value={divForm.semesterId}
                  onChange={(e) => setDivForm({ ...divForm, semesterId: e.target.value })}
                  className="w-full border border-[#E5E1D8] dark:border-[#2C3330] bg-[#FAF9F5] dark:bg-[#202623] text-[#252525] dark:text-white rounded-xl p-2.5 focus:outline-none focus:ring-1 focus:ring-[#174A3A]"
                >
                  <option value="">Select Semester...</option>
                  {semesters.map((s) => {
                    const cName = s.courseName || s.course?.courseName || s.course?.name || '';
                    const cCode = s.courseCode || s.course?.code || '';
                    return (
                      <option key={s.id} value={s.id}>
                        [{cCode}] Semester {s.semesterNumber} — {cName} ({s.academicYear})
                      </option>
                    );
                  })}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-[#252525] dark:text-white mb-1">Division Code</label>
                  <input
                    type="text"
                    required
                    value={divForm.divisionCode}
                    onChange={(e) => setDivForm({ ...divForm, divisionCode: e.target.value })}
                    placeholder="e.g. A, B"
                    className="w-full border border-[#E5E1D8] dark:border-[#2C3330] bg-[#FAF9F5] dark:bg-[#202623] text-[#252525] dark:text-white rounded-xl p-2.5 focus:outline-none focus:ring-1 focus:ring-[#174A3A]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#252525] dark:text-white mb-1">Student Capacity</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={divForm.capacity}
                    onChange={(e) => setDivForm({ ...divForm, capacity: e.target.value })}
                    className="w-full border border-[#E5E1D8] dark:border-[#2C3330] bg-[#FAF9F5] dark:bg-[#202623] text-[#252525] dark:text-white rounded-xl p-2.5 focus:outline-none focus:ring-1 focus:ring-[#174A3A]"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-[#E5E1D8] dark:border-[#2C3330]">
                <button
                  type="button"
                  onClick={() => setShowDivModal(false)}
                  className="px-3 py-1.5 bg-[#FAF9F5] dark:bg-[#202623] hover:bg-[#E5E1D8] dark:hover:bg-[#2C3330] rounded-xl text-[#73716B] dark:text-[#9DA39F] hover:text-[#252525] dark:hover:text-white font-semibold transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-3 py-1.5 bg-[#174A3A] hover:bg-[#1E5846] text-white rounded-xl font-semibold shadow-sm transition-colors cursor-pointer"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* SYLLABUS VIEW MODAL */}
      {modalSyllabusSubjectId && (
        <SyllabusViewModal
          subjectId={modalSyllabusSubjectId}
          onClose={() => setModalSyllabusSubjectId(null)}
        />
      )}
    </div>
  );
};

export default AcademicStructureManager;
