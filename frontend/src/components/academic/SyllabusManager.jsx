import React, { useState, useEffect, useMemo } from 'react';
import {
  BookOpen,
  Search,
  Filter,
  Plus,
  Eye,
  Edit,
  Trash2,
  CheckCircle,
  AlertCircle,
  Clock,
  Layers,
  RotateCcw,
  Sparkles,
  Download
} from 'lucide-react';
import syllabusApi from '../../api/syllabusApi';
import adminApi from '../../api/adminApi';
import { useAuth } from '../../context/AuthContext';
import SyllabusViewModal from './SyllabusViewModal';
import SyllabusEditorModal from './SyllabusEditorModal';

const CATEGORIES = [
  'ALL',
  'Major',
  'Minor',
  'Generic Elective',
  'VSC/SEC',
  'SEC',
  'VSC',
  'Ability Enhancement Course',
  'Value Education Course',
  'Indian Knowledge System',
  'Life Skills',
  'Co-Curricular',
  'Research Project'
];

export default function SyllabusManager() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'ROLE_ADMIN' || user?.role === 'ADMIN';

  const [courses, setCourses] = useState([]);
  const [summaries, setSummaries] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // Filters
  const [programFilter, setProgramFilter] = useState('');
  const [semesterFilter, setSemesterFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL'); // 'ALL' | 'AVAILABLE' | 'NOT_ADDED'

  // Modals state
  const [viewingSubjectId, setViewingSubjectId] = useState(null);
  const [editingSyllabus, setEditingSyllabus] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [initialSubjectForAdd, setInitialSubjectForAdd] = useState(null);

  useEffect(() => {
    loadReferenceData();
    loadSyllabusSummaries();
  }, []);

  const loadReferenceData = async () => {
    if (!isAdmin) return;
    try {
      const courseList = await adminApi.getCourses();
      setCourses(Array.isArray(courseList) ? courseList : []);
    } catch (err) {
      console.error('Failed to load courses reference:', err);
    }
  };

  const effectiveCourses = useMemo(() => {
    if (isAdmin && courses.length > 0) return courses;
    const map = new Map();
    summaries.forEach(s => {
      if (s.courseId && !map.has(s.courseId)) {
        map.set(s.courseId, { id: s.courseId, courseName: s.courseName, courseCode: s.courseCode });
      }
    });
    return Array.from(map.values());
  }, [isAdmin, courses, summaries]);

  const loadSyllabusSummaries = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await syllabusApi.getSyllabusSummaries();
      setSummaries(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Failed to load syllabus summaries:', err);
      setError('Failed to fetch syllabus data from server.');
    } finally {
      setLoading(false);
    }
  };

  // Filtered summaries computed
  const filteredSummaries = useMemo(() => {
    return summaries.filter((item) => {
      // Program filter
      if (programFilter) {
        if (String(item.courseId) !== String(programFilter) && item.courseCode !== programFilter) {
          return false;
        }
      }
      // Semester filter
      if (semesterFilter) {
        if (String(item.semesterNumber) !== String(semesterFilter)) {
          return false;
        }
      }
      // Category filter
      if (categoryFilter && categoryFilter !== 'ALL') {
        if (!item.category || item.category.toLowerCase() !== categoryFilter.toLowerCase()) {
          return false;
        }
      }
      // Status filter
      if (statusFilter && statusFilter !== 'ALL') {
        const isAvail = Boolean(item.syllabusAvailable === true || item.hasSyllabus === true || item.status === 'AVAILABLE' || item.status === 'ACTIVE');
        if (statusFilter === 'AVAILABLE' && !isAvail) {
          return false;
        }
        if (statusFilter === 'NOT_ADDED' && isAvail) {
          return false;
        }
      }
      // Search
      if (searchQuery) {
        const q = searchQuery.toLowerCase().trim();
        const matchName = item.subjectName && item.subjectName.toLowerCase().includes(q);
        const matchCode = item.subjectCode && item.subjectCode.toLowerCase().includes(q);
        const matchProg = item.courseName && item.courseName.toLowerCase().includes(q);
        const matchCat = item.category && item.category.toLowerCase().includes(q);
        if (!matchName && !matchCode && !matchProg && !matchCat) {
          return false;
        }
      }
      return true;
    });
  }, [summaries, programFilter, semesterFilter, categoryFilter, statusFilter, searchQuery]);

  // Handle open editor for existing syllabus
  const handleEditSyllabus = async (item) => {
    try {
      setLoading(true);
      if (item.syllabusId) {
        const syl = await syllabusApi.getSyllabusById(item.syllabusId);
        setEditingSyllabus(syl);
      } else {
        setInitialSubjectForAdd(item.subjectId);
        setShowAddModal(true);
      }
    } catch (err) {
      console.error('Failed to load syllabus for edit:', err);
      setError('Failed to load syllabus details for editing.');
    } finally {
      setLoading(false);
    }
  };

  // Handle delete syllabus
  const handleDeleteSyllabus = async (item) => {
    if (!item.syllabusId) return;
    const confirmText = `Are you sure you want to remove the syllabus for "${item.subjectName}"?`;
    if (!window.confirm(confirmText)) return;

    try {
      setLoading(true);
      await syllabusApi.deleteSyllabus(item.syllabusId);
      setSuccessMessage(`Syllabus for ${item.subjectName} removed successfully.`);
      loadSyllabusSummaries();
      setTimeout(() => setSuccessMessage(''), 4000);
    } catch (err) {
      console.error('Failed to delete syllabus:', err);
      setError('Failed to delete syllabus record.');
    } finally {
      setLoading(false);
    }
  };

  // Reset all filters
  const resetFilters = () => {
    setProgramFilter('');
    setSemesterFilter('');
    setCategoryFilter('ALL');
    setStatusFilter('ALL');
    setSearchQuery('');
  };

  // Stats calculation
  const totalCourses = summaries.length;
  const availableCount = summaries.filter(s => Boolean(s.syllabusAvailable === true || s.hasSyllabus === true || s.status === 'AVAILABLE' || s.status === 'ACTIVE')).length;
  const pendingCount = totalCourses - availableCount;

  return (
    <div className="space-y-4">
      {/* Top Banner & Action */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-4 bg-white dark:bg-[#202623] rounded-2xl border border-[#E5E1D8] dark:border-[#2C3330]">
        <div>
          <h3 className="text-base font-bold text-[#252525] dark:text-[#FAF9F5] flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-[#174A3A] dark:text-[#74D5A4]" />
            <span>Curriculum Syllabus Management</span>
          </h3>
          <p className="text-xs text-[#73716B] dark:text-[#9DA39F] mt-0.5">
            Admin console for managing unit-wise syllabus content, topics, and hours across 4 accredited B.Sc. programs.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {isAdmin && (
            <button
              type="button"
              onClick={() => {
                setInitialSubjectForAdd(null);
                setEditingSyllabus(null);
                setShowAddModal(true);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#174A3A] hover:bg-[#1E5846] text-white text-xs font-semibold rounded-xl shadow-xs transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4 stroke-[2]" />
              <span>Add Syllabus Content</span>
            </button>
          )}

          <button
            type="button"
            onClick={loadSyllabusSummaries}
            title="Refresh Syllabus Registry"
            className="p-2 border border-[#E5E1D8] dark:border-[#2C3330] rounded-xl text-[#73716B] dark:text-[#9DA39F] hover:bg-[#FAF9F5] dark:hover:bg-[#2C3330] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Alert Messages */}
      {successMessage && (
        <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 rounded-xl text-xs font-semibold flex items-center gap-2">
          <CheckCircle className="w-4 h-4 shrink-0 text-emerald-600" />
          <span>{successMessage}</span>
        </div>
      )}
      {error && (
        <div className="p-3 bg-rose-500/10 border border-rose-500/30 text-rose-700 dark:text-rose-300 rounded-xl text-xs font-semibold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
          <span>{error}</span>
        </div>
      )}

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="p-3.5 bg-white dark:bg-[#202623] rounded-2xl border border-[#E5E1D8] dark:border-[#2C3330]">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#73716B] dark:text-[#9DA39F]">
            Curriculum Courses
          </div>
          <div className="text-xl font-black text-[#252525] dark:text-white mt-1">
            {totalCourses}
          </div>
          <p className="text-[11px] text-[#73716B] dark:text-[#9DA39F] mt-0.5">Across Semesters 1–6 in 4 B.Sc. programs</p>
        </div>

        <div className="p-3.5 bg-white dark:bg-[#202623] rounded-2xl border border-[#E5E1D8] dark:border-[#2C3330]">
          <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
            Syllabi Available
          </div>
          <div className="text-xl font-black text-emerald-700 dark:text-emerald-300 mt-1">
            {availableCount}
          </div>
          <p className="text-[11px] text-[#73716B] dark:text-[#9DA39F] mt-0.5">Courses with official unit breakdowns</p>
        </div>

        <div className="p-3.5 bg-white dark:bg-[#202623] rounded-2xl border border-[#E5E1D8] dark:border-[#2C3330]">
          <div className="text-[11px] font-bold uppercase tracking-wider text-stone-600 dark:text-stone-300">
            Pending Unit Entry
          </div>
          <div className="text-xl font-black text-stone-600 dark:text-stone-300 mt-1">
            {pendingCount}
          </div>
          <p className="text-[11px] text-[#73716B] dark:text-[#9DA39F] mt-0.5">Adhering strictly to official source rule</p>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="p-4 bg-white dark:bg-[#202623] rounded-2xl border border-[#E5E1D8] dark:border-[#2C3330] space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
          {/* Program filter */}
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#73716B] dark:text-[#9DA39F] mb-1">
              Program
            </label>
            <select
              value={programFilter}
              onChange={(e) => setProgramFilter(e.target.value)}
              className="w-full px-2.5 py-1.5 bg-[#FAF9F5] dark:bg-[#1A1F1D] border border-[#E5E1D8] dark:border-[#2C3330] rounded-xl text-xs font-semibold text-[#252525] dark:text-white focus:outline-none focus:ring-1 focus:ring-[#174A3A]"
            >
              <option value="">All Programs ({effectiveCourses.length})</option>
              {effectiveCourses.map(c => (
                <option key={c.id} value={c.id}>
                  {c.courseName || c.name} [{c.courseCode || c.code}]
                </option>
              ))}
            </select>
          </div>

          {/* Semester filter */}
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#73716B] dark:text-[#9DA39F] mb-1">
              Semester
            </label>
            <select
              value={semesterFilter}
              onChange={(e) => setSemesterFilter(e.target.value)}
              className="w-full px-2.5 py-1.5 bg-[#FAF9F5] dark:bg-[#1A1F1D] border border-[#E5E1D8] dark:border-[#2C3330] rounded-xl text-xs font-semibold text-[#252525] dark:text-white focus:outline-none focus:ring-1 focus:ring-[#174A3A]"
            >
              <option value="">All Semesters (1–6)</option>
              {[1, 2, 3, 4, 5, 6].map(num => (
                <option key={num} value={num}>Semester {num}</option>
              ))}
            </select>
          </div>

          {/* Category filter */}
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#73716B] dark:text-[#9DA39F] mb-1">
              Category
            </label>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full px-2.5 py-1.5 bg-[#FAF9F5] dark:bg-[#1A1F1D] border border-[#E5E1D8] dark:border-[#2C3330] rounded-xl text-xs font-semibold text-[#252525] dark:text-white focus:outline-none focus:ring-1 focus:ring-[#174A3A]"
            >
              {CATEGORIES.map(cat => (
                <option key={cat} value={cat}>{cat === 'ALL' ? 'All Categories' : cat}</option>
              ))}
            </select>
          </div>

          {/* Status filter */}
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#73716B] dark:text-[#9DA39F] mb-1">
              Syllabus Status
            </label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-2.5 py-1.5 bg-[#FAF9F5] dark:bg-[#1A1F1D] border border-[#E5E1D8] dark:border-[#2C3330] rounded-xl text-xs font-semibold text-[#252525] dark:text-white focus:outline-none focus:ring-1 focus:ring-[#174A3A]"
            >
              <option value="ALL">All Statuses</option>
              <option value="AVAILABLE">Available</option>
              <option value="NOT_ADDED">Not Added</option>
            </select>
          </div>

          {/* Search bar */}
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#73716B] dark:text-[#9DA39F] mb-1">
              Search Course
            </label>
            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Python, Database..."
                className="w-full pl-8 pr-3 py-1.5 bg-[#FAF9F5] dark:bg-[#1A1F1D] border border-[#E5E1D8] dark:border-[#2C3330] rounded-xl text-xs text-[#252525] dark:text-white focus:outline-none focus:ring-1 focus:ring-[#174A3A]"
              />
              <Search className="w-3.5 h-3.5 text-[#73716B] dark:text-[#9DA39F] absolute left-2.5 top-2" />
            </div>
          </div>
        </div>

        {/* Filter stats & Reset button */}
        <div className="flex items-center justify-between pt-1 text-xs text-[#73716B] dark:text-[#9DA39F]">
          <div>
            Showing <strong>{filteredSummaries.length}</strong> of {summaries.length} courses
          </div>
          {(programFilter || semesterFilter || categoryFilter !== 'ALL' || statusFilter !== 'ALL' || searchQuery) && (
            <button
              type="button"
              onClick={resetFilters}
              className="text-[#174A3A] dark:text-[#74D5A4] hover:underline font-semibold cursor-pointer"
            >
              Reset Filters
            </button>
          )}
        </div>
      </div>

      {/* Main Table */}
      <div className="bg-white dark:bg-[#1A1F1D] rounded-2xl border border-[#E5E1D8] dark:border-[#2C3330] overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-[#252525] dark:text-[#EBE8E1]">
            <thead className="bg-[#FAF9F5] dark:bg-[#202623] text-[#73716B] dark:text-[#9DA39F] font-bold uppercase tracking-wider border-b border-[#E5E1D8] dark:border-[#2C3330]">
              <tr>
                <th className="py-3 px-4">Program</th>
                <th className="py-3 px-4">Semester</th>
                <th className="py-3 px-4">Course Details</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4 text-center">Credits</th>
                <th className="py-3 px-4">Syllabus Status</th>
                <th className="py-3 px-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E1D8] dark:divide-[#2C3330]">
              {loading ? (
                <tr>
                  <td colSpan="7" className="py-12 text-center text-[#73716B] dark:text-[#9DA39F]">
                    <div className="w-6 h-6 border-2 border-[#174A3A] dark:border-[#74D5A4] border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                    <span>Loading syllabus registry...</span>
                  </td>
                </tr>
              ) : filteredSummaries.length === 0 ? (
                <tr>
                  <td colSpan="7" className="py-12 text-center text-[#73716B] dark:text-[#9DA39F]">
                    No courses match the active filters.
                  </td>
                </tr>
              ) : (
                filteredSummaries.map((item) => {
                  const hasSyl = Boolean(
                    item.syllabusAvailable === true ||
                    item.hasSyllabus === true ||
                    item.status === 'AVAILABLE' ||
                    item.status === 'ACTIVE'
                  );

                  return (
                    <tr
                      key={item.subjectId}
                      className="hover:bg-[#FAF9F5] dark:hover:bg-[#202623] transition-colors"
                    >
                      {/* Program */}
                      <td className="py-3 px-4 whitespace-nowrap">
                        <div className="font-bold text-[#252525] dark:text-[#FAF9F5]">
                          {item.courseName || item.courseCode}
                        </div>
                        <div className="text-[11px] font-mono text-[#73716B] dark:text-[#9DA39F]">
                          {item.courseCode}
                        </div>
                      </td>

                      {/* Semester */}
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span className="font-semibold text-[#174A3A] dark:text-[#74D5A4]">
                          Semester {item.semesterNumber}
                        </span>
                      </td>

                      {/* Course / Subject */}
                      <td className="py-3 px-4">
                        <div className="font-semibold text-[#252525] dark:text-[#FAF9F5]">
                          {item.subjectName}
                        </div>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="font-mono text-[11px] text-[#73716B] dark:text-[#9DA39F]">
                            {item.subjectCode}
                          </span>
                          {item.isPractical && (
                            <span className="text-[10px] px-1.5 py-0.2 rounded bg-purple-500/10 text-purple-700 dark:text-purple-300 font-semibold">
                              Lab / Practical
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Category */}
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#FAF9F5] dark:bg-[#202623] border border-[#E5E1D8] dark:border-[#2C3330] text-[#73716B] dark:text-[#C5CCC8]">
                          {item.category || 'Major'}
                        </span>
                      </td>

                      {/* Credits */}
                      <td className="py-3 px-4 text-center font-mono font-bold text-amber-700 dark:text-amber-300">
                        {item.credits}
                      </td>

                      {/* Status */}
                      <td className="py-3 px-4 whitespace-nowrap">
                        {hasSyl ? (
                          <div className="space-y-0.5">
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25">
                              <CheckCircle className="w-3 h-3" />
                              <span>Syllabus Available</span>
                            </span>
                            {item.totalUnits > 0 && (
                              <div className="text-[10px] text-[#73716B] dark:text-[#9DA39F]">
                                {item.totalUnits} {item.totalUnits === 1 ? 'Unit' : 'Units'}
                              </div>
                            )}
                          </div>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-stone-500/10 text-stone-600 dark:text-stone-300 border border-stone-500/20">
                            <Clock className="w-3 h-3" />
                            <span>Not Added</span>
                          </span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="py-3 px-4 text-center whitespace-nowrap">
                        <div className="flex items-center justify-center gap-1.5">
                          {/* View Syllabus */}
                          <button
                            type="button"
                            onClick={() => setViewingSubjectId(item.subjectId)}
                            title="View Syllabus"
                            className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#174A3A]/10 hover:bg-[#174A3A]/20 text-[#174A3A] dark:text-[#74D5A4] text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>View</span>
                          </button>

                          {/* Add or Edit (Admin only) */}
                          {isAdmin && (
                            hasSyl ? (
                              <button
                                type="button"
                                onClick={() => handleEditSyllabus(item)}
                                title="Edit Syllabus"
                                className="inline-flex items-center gap-1 px-2.5 py-1 bg-blue-500/10 hover:bg-blue-500/20 text-blue-700 dark:text-blue-300 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                              >
                                <Edit className="w-3.5 h-3.5" />
                                <span>Edit</span>
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => {
                                  setInitialSubjectForAdd(item.subjectId);
                                  setEditingSyllabus(null);
                                  setShowAddModal(true);
                                }}
                                title="Add Official Syllabus"
                                className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#FAF9F5] dark:bg-[#202623] hover:bg-[#174A3A]/10 text-[#73716B] hover:text-[#174A3A] dark:text-[#9DA39F] dark:hover:text-[#74D5A4] border border-[#E5E1D8] dark:border-[#2C3330] text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                              >
                                <Plus className="w-3.5 h-3.5" />
                                <span>Add</span>
                              </button>
                            )
                          )}

                          {/* Delete (Admin only) */}
                          {isAdmin && hasSyl && (
                            <button
                              type="button"
                              onClick={() => handleDeleteSyllabus(item)}
                              title="Remove Syllabus"
                              className="p-1 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-lg transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* VIEW SYLLABUS MODAL */}
      {viewingSubjectId && (
        <SyllabusViewModal
          subjectId={viewingSubjectId}
          onClose={() => setViewingSubjectId(null)}
        />
      )}

      {/* ADD / EDIT SYLLABUS MODAL */}
      {(showAddModal || editingSyllabus) && (
        <SyllabusEditorModal
          syllabus={editingSyllabus}
          initialSubjectId={initialSubjectForAdd}
          onSaveSuccess={() => {
            loadSyllabusSummaries();
            setSuccessMessage(editingSyllabus ? 'Syllabus updated successfully.' : 'Syllabus added successfully.');
            setTimeout(() => setSuccessMessage(''), 4000);
          }}
          onClose={() => {
            setShowAddModal(false);
            setEditingSyllabus(null);
            setInitialSubjectForAdd(null);
          }}
        />
      )}
    </div>
  );
}
