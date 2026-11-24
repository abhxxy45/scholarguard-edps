import React, { useState, useEffect } from 'react';
import studentApi from '../../api/studentApi';
import academicApi from '../../api/academicApi';
import StudentDetailModal from './StudentDetailModal';
import FacultyStudentEditModal from './FacultyStudentEditModal';
import StudentAcademicModal from '../academic/StudentAcademicModal';
import {
  Search,
  Eye,
  Edit2,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Loader2,
  Users,
  TrendingUp
} from 'lucide-react';

export default function StudentDirectory({ allowFullEdit = false, onEditFull = null }) {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Search & Filter State
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDept, setSelectedDept] = useState('');
  const [selectedCourse, setSelectedCourse] = useState('');
  const [selectedSem, setSelectedSem] = useState('');
  const [selectedDivision, setSelectedDivision] = useState('');
  const [selectedFeeStatus, setSelectedFeeStatus] = useState('');

  // Pagination State
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);

  // Reference lookups
  const [departments, setDepartments] = useState([]);
  const [courses, setCourses] = useState([]);
  const [divisions, setDivisions] = useState([]);

  // Modals
  const [selectedStudentId, setSelectedStudentId] = useState(null);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [facultyEditId, setFacultyEditId] = useState(null);
  const [facultyEditOpen, setFacultyEditOpen] = useState(false);
  const [selectedAcademicStudent, setSelectedAcademicStudent] = useState(null);

  useEffect(() => {
    academicApi.getAllDepartments()
      .then(setDepartments)
      .catch(console.error);
  }, []);

  useEffect(() => {
    if (selectedDept) {
      academicApi.getCoursesByDepartment(selectedDept)
        .then(setCourses)
        .catch(() => setCourses([]));
    } else {
      setCourses([]);
      setSelectedCourse('');
    }
  }, [selectedDept]);

  useEffect(() => {
    if (selectedSem) {
      academicApi.getDivisionsBySemester(selectedSem)
        .then(setDivisions)
        .catch(() => setDivisions([]));
    } else {
      setDivisions([]);
      setSelectedDivision('');
    }
  }, [selectedSem]);

  useEffect(() => {
    fetchStudents();
  }, [page, pageSize, selectedDept, selectedCourse, selectedSem, selectedDivision, selectedFeeStatus]);

  const fetchStudents = async () => {
    try {
      setLoading(true);
      setError('');
      const params = {
        search: searchTerm.trim() || undefined,
        departmentId: selectedDept || undefined,
        courseId: selectedCourse || undefined,
        semesterId: selectedSem || undefined,
        divisionId: selectedDivision || undefined,
        feeStatus: selectedFeeStatus || undefined,
        page,
        size: pageSize,
        sortBy: 'id',
        sortDir: 'desc'
      };

      const res = await studentApi.searchStudents(params);
      const data = res.data;
      setStudents(data.content || []);
      setTotalPages(data.totalPages || 0);
      setTotalElements(data.totalElements || 0);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to retrieve students from database');
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(0);
    fetchStudents();
  };

  const handleResetFilters = () => {
    setSearchTerm('');
    setSelectedDept('');
    setSelectedCourse('');
    setSelectedSem('');
    setSelectedDivision('');
    setSelectedFeeStatus('');
    setPage(0);
  };

  const getFeeBadge = (status) => {
    switch (status) {
      case 'PAID':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
            <CheckCircle2 className="w-3 h-3 mr-1 text-emerald-600" />
            Paid
          </span>
        );
      case 'PARTIAL':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-800 border border-amber-200">
            <Clock className="w-3 h-3 mr-1 text-amber-600" />
            Partial
          </span>
        );
      case 'PENDING':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-orange-50 text-orange-800 border border-orange-200">
            <AlertTriangle className="w-3 h-3 mr-1 text-orange-600" />
            Pending
          </span>
        );
      case 'OVERDUE':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-rose-50 text-rose-800 border border-rose-200">
            <AlertTriangle className="w-3 h-3 mr-1 text-rose-600" />
            Overdue
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-slate-100 text-slate-700">
            {status || 'N/A'}
          </span>
        );
    }
  };

  const formatCurrency = (val) => {
    if (!val) return '₹0';
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(val);
  };

  return (
    <div className="space-y-6">
      {/* Search & Filter Bar */}
      <div className="aurora-card p-5 space-y-4">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-4">
          {/* Keyword Search Form */}
          <form onSubmit={handleSearchSubmit} className="w-full lg:w-80 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by name, roll no, enrollment..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-20 py-2 rounded-xl border border-[#E5E1D8] text-xs text-[#252525] placeholder-[#73716B] focus:border-[#2F6B57] transition-colors"
            />
            <button
              type="submit"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 px-3 py-1 aurora-btn-primary rounded-lg text-xs font-bold transition-colors"
            >
              Search
            </button>
          </form>

          {/* Filters */}
          <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto">
            {/* Department Filter */}
            <select
              value={selectedDept}
              onChange={(e) => {
                setSelectedDept(e.target.value);
                setSelectedCourse('');
                setPage(0);
              }}
              className="px-2.5 py-2 rounded-xl border border-[#E5E1D8] text-xs text-[#252525] font-medium focus:border-[#2F6B57]"
            >
              <option value="">All Departments</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.code} - {d.name}
                </option>
              ))}
            </select>

            {/* Course Filter */}
            {courses.length > 0 && (
              <select
                value={selectedCourse}
                onChange={(e) => {
                  setSelectedCourse(e.target.value);
                  setPage(0);
                }}
                className="px-2.5 py-2 rounded-xl border border-[#E5E1D8] text-xs text-[#252525] font-medium focus:border-[#2F6B57]"
              >
                <option value="">All Courses</option>
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.courseCode || c.code} - {c.courseName || c.name}
                  </option>
                ))}
              </select>
            )}

            {/* Semester Filter */}
            <select
              value={selectedSem}
              onChange={(e) => {
                setSelectedSem(e.target.value);
                setSelectedDivision('');
                setPage(0);
              }}
              className="px-2.5 py-2 rounded-xl border border-[#E5E1D8] text-xs text-[#252525] font-medium focus:border-[#2F6B57]"
            >
              <option value="">All Semesters</option>
              {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                <option key={s} value={s}>
                  Semester {s}
                </option>
              ))}
            </select>

            {/* Division Filter */}
            <select
              value={selectedDivision}
              onChange={(e) => {
                setSelectedDivision(e.target.value);
                setPage(0);
              }}
              className="px-2.5 py-2 rounded-xl border border-[#E5E1D8] text-xs text-[#252525] font-medium focus:border-[#2F6B57]"
            >
              <option value="">All Divisions</option>
              {divisions.length > 0 ? (
                divisions.map((div) => (
                  <option key={div.id} value={div.id}>
                    Division {div.divisionName || div.name}
                  </option>
                ))
              ) : (
                <>
                  <option value="1">Division A</option>
                  <option value="2">Division B</option>
                </>
              )}
            </select>

            {/* Fee Status Filter */}
            <select
              value={selectedFeeStatus}
              onChange={(e) => {
                setSelectedFeeStatus(e.target.value);
                setPage(0);
              }}
              className="px-2.5 py-2 rounded-xl border border-[#E5E1D8] text-xs text-[#252525] font-medium focus:border-[#2F6B57]"
            >
              <option value="">All Fee Statuses</option>
              <option value="PAID">Paid</option>
              <option value="PARTIAL">Partial</option>
              <option value="PENDING">Pending</option>
              <option value="OVERDUE">Overdue</option>
            </select>

            {/* Reset Button */}
            {(searchTerm || selectedDept || selectedCourse || selectedSem || selectedDivision || selectedFeeStatus) && (
              <button
                onClick={handleResetFilters}
                className="inline-flex items-center space-x-1 px-2.5 py-2 rounded-xl border border-[#E5E1D8] text-xs text-[#73716B] hover:bg-[#FAF9F5] transition-colors"
                title="Reset Filters"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>

        {/* Count Summary */}
        <div className="flex items-center justify-between text-xs text-[#73716B] pt-2 border-t border-[#E5E1D8]">
          <span>
            Showing <strong className="text-[#252525]">{students.length}</strong> of <strong className="text-[#252525]">{totalElements}</strong> student records
          </span>
          {loading && (
            <span className="flex items-center space-x-1.5 text-[#174A3A] font-medium">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-[#174A3A]" />
              <span>Querying database...</span>
            </span>
          )}
        </div>
      </div>

      {/* Student Table */}
      <div className="aurora-card overflow-hidden">
        {error ? (
          <div className="p-8 text-center text-[#B84A4A] text-sm">{error}</div>
        ) : students.length === 0 && !loading ? (
          <div className="p-16 text-center">
            <Users className="w-12 h-12 text-[#73716B] opacity-40 mx-auto mb-3" />
            <h4 className="text-base font-bold text-[#252525]">No Student Records Found</h4>
            <p className="text-xs text-[#73716B] mt-1 max-w-sm mx-auto">
              No students match the selected search criteria or filters. Try adjusting your search query or reset filters.
            </p>
          </div>
        ) : (
          <>
            {/* Mobile Cards (Below sm breakpoint) */}
            <div className="block sm:hidden divide-y divide-[#E5E1D8] dark:divide-[#2C3330] p-3 space-y-3">
              {students.map((student) => (
                <div key={student.id} className="pt-3 first:pt-0 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start space-x-2.5 min-w-0">
                      <div className="w-8 h-8 rounded-xl bg-[#EBF2EE] dark:bg-[#1A3326] text-[#174A3A] dark:text-[#74D5A4] flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
                        {student.fullName?.[0] || 'S'}
                      </div>
                      <div className="min-w-0">
                        <div className="font-bold text-xs text-[#252525] dark:text-white truncate">{student.fullName}</div>
                        <div className="text-[10px] text-[#73716B] dark:text-[#9DA39F] font-mono">{student.enrollmentNumber} • Roll: {student.rollNumber}</div>
                        <div className="text-[11px] text-[#73716B] dark:text-[#9DA39F] mt-0.5">{student.departmentCode} • Sem {student.semesterNumber || 'N/A'} (Div {student.divisionName || 'A'})</div>
                      </div>
                    </div>
                    {getFeeBadge(student.feeStatus)}
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-1 border-t border-[#E5E1D8] dark:border-[#2C3330]">
                    <span className="text-[11px] text-[#73716B] dark:text-[#9DA39F]">
                      10th: <strong className="text-[#252525] dark:text-white">{student.tenthPercentage ? `${student.tenthPercentage}%` : 'N/A'}</strong> | 12th: <strong className="text-[#252525] dark:text-white">{student.twelfthPercentage ? `${student.twelfthPercentage}%` : 'N/A'}</strong>
                    </span>

                    <div className="flex items-center space-x-1.5 shrink-0">
                      <button
                        onClick={() => setSelectedAcademicStudent(student)}
                        className="p-2 rounded-lg text-[#3F7D5A] dark:text-[#74D5A4] bg-[#F0F5F2] dark:bg-[#1A3326] border border-[#C2D9CD] dark:border-[#2C5242] cursor-pointer min-h-[36px] min-w-[36px] flex items-center justify-center"
                        title="Academic Telemetry"
                      >
                        <TrendingUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => {
                          setSelectedStudentId(student.id);
                          setDetailModalOpen(true);
                        }}
                        className="p-2 rounded-lg text-[#73716B] dark:text-[#9DA39F] bg-[#FAF9F5] dark:bg-[#232926] border border-[#E5E1D8] dark:border-[#2C3330] cursor-pointer min-h-[36px] min-w-[36px] flex items-center justify-center"
                        title="View Profile"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => {
                          if (allowFullEdit && onEditFull) {
                            onEditFull(student.id);
                          } else {
                            setFacultyEditId(student.id);
                            setFacultyEditOpen(true);
                          }
                        }}
                        className="p-2 rounded-lg text-[#174A3A] dark:text-[#74D5A4] bg-[#EBF2EE] dark:bg-[#1A3326] border border-[#D5E3DB] dark:border-[#2C5242] cursor-pointer min-h-[36px] min-w-[36px] flex items-center justify-center"
                        title="Edit Student"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table (sm and above) */}
            <div className="hidden sm:block overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs text-[#73716B]">
              <thead>
                <tr className="border-b border-[#E5E1D8] bg-[#FAF9F5] text-[11px] font-bold text-[#73716B] uppercase tracking-wider">
                  <th className="py-3.5 px-4 sm:px-6">Student Details</th>
                  <th className="py-3.5 px-4">Dept / Course</th>
                  <th className="py-3.5 px-4">Sem / Div</th>
                  <th className="py-3.5 px-4">Prior Marks</th>
                  <th className="py-3.5 px-4">Fee Status</th>
                  <th className="py-3.5 px-4 sm:px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E1D8] bg-white">
                {students.map((student) => (
                  <tr key={student.id} className="hover:bg-[#FAF9F5] transition-colors group">
                    {/* Student Details */}
                    <td className="py-3.5 px-4 sm:px-6">
                      <div className="flex items-center space-x-3">
                        <div className="w-9 h-9 rounded-xl bg-[#EBF2EE] border border-[#D5E3DB] flex items-center justify-center text-[#174A3A] font-bold text-xs shadow-2xs group-hover:scale-105 group-hover:border-[#174A3A]/40 transition-all">
                          {student.fullName?.[0] || 'S'}
                        </div>
                        <div>
                          <p className="font-bold text-[#252525] group-hover:text-[#174A3A] transition-colors text-xs">{student.fullName}</p>
                          <div className="flex items-center space-x-2 text-[#73716B] text-[11px] mt-0.5">
                            <span className="font-mono font-semibold text-[#174A3A]">{student.enrollmentNumber}</span>
                            <span>•</span>
                            <span>Roll: {student.rollNumber}</span>
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Department & Course */}
                    <td className="py-3.5 px-4">
                      <p className="font-semibold text-[#252525]">{student.departmentCode}</p>
                      <p className="text-[11px] text-[#73716B] truncate max-w-[160px]">{student.courseName}</p>
                    </td>

                    {/* Semester & Division */}
                    <td className="py-3.5 px-4">
                      <span className="inline-block px-2 py-0.5 bg-[#FAF9F5] border border-[#E5E1D8] font-bold text-[#252525] rounded-md text-[11px] group-hover:border-[#C5BFB2] transition-colors">
                        Sem {student.semesterNumber || 'N/A'}
                      </span>
                      <p className="text-[11px] text-[#73716B] mt-0.5">Div {student.divisionName || 'A'}</p>
                    </td>

                    {/* Prior Marks */}
                    <td className="py-3.5 px-4">
                      <p className="text-[11px] text-[#73716B]">
                        10th: <strong className="text-[#252525]">{student.tenthPercentage ? `${student.tenthPercentage}%` : 'N/A'}</strong>
                      </p>
                      <p className="text-[11px] text-[#73716B]">
                        12th: <strong className="text-[#252525]">{student.twelfthPercentage ? `${student.twelfthPercentage}%` : 'N/A'}</strong>
                      </p>
                    </td>

                    {/* Fee Status */}
                    <td className="py-3.5 px-4">
                      <div>
                        {getFeeBadge(student.feeStatus)}
                        {student.feePendingAmount > 0 && (
                          <p className="text-[10px] text-[#B84A4A] font-semibold mt-1">
                            Pending: {formatCurrency(student.feePendingAmount)}
                          </p>
                        )}
                      </div>
                    </td>

                    {/* Actions */}
                    <td className="py-3.5 px-4 sm:px-6 text-right">
                      <div className="flex items-center justify-end space-x-1.5">
                        <button
                          onClick={() => setSelectedAcademicStudent(student)}
                          className="p-1.5 rounded-lg text-[#3F7D5A] hover:bg-[#F0F5F2] hover:border-[#3F7D5A] hover:scale-110 active:scale-95 hover:-translate-y-0.5 border border-[#C2D9CD] transition-all shadow-2xs hover:shadow-xs cursor-pointer"
                          title="Academic Telemetry & ML Risk"
                        >
                          <TrendingUp className="w-4 h-4" />
                        </button>

                        <button
                          onClick={() => {
                            setSelectedStudentId(student.id);
                            setDetailModalOpen(true);
                          }}
                          className="p-1.5 rounded-lg text-[#73716B] hover:bg-[#FAF9F5] hover:text-[#174A3A] hover:border-[#174A3A] hover:scale-110 active:scale-95 hover:-translate-y-0.5 border border-[#E5E1D8] transition-all shadow-2xs hover:shadow-xs cursor-pointer"
                          title="View Profile"
                        >
                          <Eye className="w-4 h-4" />
                        </button>

                        <button
                          onClick={() => {
                            if (allowFullEdit && onEditFull) {
                              onEditFull(student.id);
                            } else {
                              setFacultyEditId(student.id);
                              setFacultyEditOpen(true);
                            }
                          }}
                          className="p-1.5 rounded-lg text-[#174A3A] hover:bg-[#EBF2EE] hover:border-[#174A3A] hover:scale-110 active:scale-95 hover:-translate-y-0.5 border border-[#D5E3DB] transition-all shadow-2xs hover:shadow-xs cursor-pointer"
                          title={allowFullEdit ? 'Edit Profile' : 'Update Academic / Fee'}
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

        {/* Pagination Footer */}
        {totalPages > 1 && (
          <div className="px-6 py-3.5 border-t border-[#E5E1D8] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#73716B] bg-[#FAF9F5]">
            <div>
              Page <strong className="text-[#252525]">{page + 1}</strong> of <strong className="text-[#252525]">{totalPages}</strong>
            </div>

            <div className="flex items-center space-x-1.5">
              <button
                onClick={() => setPage((p) => Math.max(0, p - 1))}
                disabled={page === 0}
                className="p-1.5 rounded-lg border border-[#E5E1D8] bg-white disabled:opacity-40 hover:bg-[#FAF9F5] hover:border-[#174A3A] text-[#252525] hover:-translate-y-0.5 active:translate-y-0.5 transition-all shadow-2xs cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              {Array.from({ length: Math.min(totalPages, 5) }).map((_, idx) => {
                let pNum = idx;
                if (totalPages > 5 && page > 2) {
                  pNum = Math.min(page - 2 + idx, totalPages - 1);
                }
                return (
                  <button
                    key={pNum}
                    onClick={() => setPage(pNum)}
                    className={`w-7 h-7 rounded-lg font-semibold transition-all hover:-translate-y-0.5 active:translate-y-0.5 cursor-pointer ${
                      page === pNum
                        ? 'bg-[#174A3A] text-white font-bold shadow-xs'
                        : 'border border-[#E5E1D8] bg-white hover:bg-[#FAF9F5] hover:border-[#174A3A] text-[#252525]'
                    }`}
                  >
                    {pNum + 1}
                  </button>
                );
              })}

              <button
                onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                disabled={page >= totalPages - 1}
                className="p-1.5 rounded-lg border border-[#E5E1D8] bg-white disabled:opacity-40 hover:bg-[#FAF9F5] hover:border-[#174A3A] text-[#252525] hover:-translate-y-0.5 active:translate-y-0.5 transition-all shadow-2xs cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Modals */}
      <StudentDetailModal
        studentId={selectedStudentId}
        isOpen={detailModalOpen}
        onClose={() => {
          setDetailModalOpen(false);
          setSelectedStudentId(null);
        }}
      />

      <FacultyStudentEditModal
        studentId={facultyEditId}
        isOpen={facultyEditOpen}
        onClose={() => {
          setFacultyEditOpen(false);
          setFacultyEditId(null);
        }}
        onUpdated={() => {
          fetchStudents();
        }}
      />

      <StudentAcademicModal
        student={selectedAcademicStudent}
        isOpen={Boolean(selectedAcademicStudent)}
        onClose={() => setSelectedAcademicStudent(null)}
        canEdit={true}
      />
    </div>
  );
}
