import React, { useState, useEffect } from 'react';
import {
  X,
  Plus,
  Trash2,
  Layers,
  Save,
  AlertTriangle,
  BookOpen,
  Clock,
  Sparkles
} from 'lucide-react';
import syllabusApi from '../../api/syllabusApi';
import adminApi from '../../api/adminApi';

/**
 * SyllabusEditorModal
 * Admin modal for adding or editing official syllabus content with dependent dropdowns,
 * dynamic units, and dynamic topics.
 */
export default function SyllabusEditorModal({
  syllabus = null, // If present, edit mode; if null, create mode
  initialSubjectId = null,
  onSaveSuccess,
  onClose
}) {
  const [courses, setCourses] = useState([]);
  const [semesters, setSemesters] = useState([]);
  const [subjects, setSubjects] = useState([]);

  // Form selections
  const [selectedCourseId, setSelectedCourseId] = useState('');
  const [selectedSemesterId, setSelectedSemesterId] = useState('');
  const [selectedSubjectId, setSelectedSubjectId] = useState(initialSubjectId || '');

  // Syllabus fields
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [academicYear, setAcademicYear] = useState('2026-2027');
  const [version, setVersion] = useState('1.0');
  const [status, setStatus] = useState('AVAILABLE');

  // Units list
  const [units, setUnits] = useState([
    {
      unitNumber: 1,
      unitTitle: '',
      description: '',
      hours: 15,
      displayOrder: 1,
      topics: [{ topicTitle: '', description: '', displayOrder: 1 }]
    }
  ]);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  // 1. Load initial academic reference data
  useEffect(() => {
    loadAcademicData();
  }, []);

  const loadAcademicData = async () => {
    try {
      setLoading(true);
      const [coursesRes, semsRes, subsRes] = await Promise.all([
        adminApi.getCourses(),
        adminApi.getSemesters(),
        adminApi.getSubjects()
      ]);
      const loadedCourses = Array.isArray(coursesRes) ? coursesRes : [];
      const loadedSems = Array.isArray(semsRes) ? semsRes : [];
      const loadedSubs = Array.isArray(subsRes) ? subsRes : [];

      setCourses(loadedCourses);
      setSemesters(loadedSems);
      setSubjects(loadedSubs);

      // If editing an existing syllabus or given initial subject, populate
      if (syllabus) {
        populateFromSyllabus(syllabus, loadedSubs, loadedSems, loadedCourses);
      } else if (initialSubjectId) {
        const sub = loadedSubs.find(s => String(s.id) === String(initialSubjectId));
        if (sub) {
          const sem = loadedSems.find(sm => String(sm.id) === String(sub.semesterId));
          const cId = sem?.courseId || sub.courseId;
          setSelectedCourseId(cId || '');
          setSelectedSemesterId(sub.semesterId || '');
          setSelectedSubjectId(sub.id);
          setTitle(`Syllabus — ${sub.subjectName}`);
        }
      } else if (loadedCourses.length > 0) {
        setSelectedCourseId(loadedCourses[0].id);
      }
    } catch (err) {
      console.error('Failed to load academic data for syllabus editor:', err);
      setError('Failed to load programs and curriculum.');
    } finally {
      setLoading(false);
    }
  };

  const populateFromSyllabus = (syl, loadedSubs, loadedSems, loadedCourses) => {
    setTitle(syl.title || '');
    setDescription(syl.description || '');
    setAcademicYear(syl.academicYear || '2026-2027');
    setVersion(syl.version || '1.0');
    setStatus(syl.status || 'AVAILABLE');
    setSelectedSubjectId(syl.subjectId || '');

    if (syl.courseId) setSelectedCourseId(syl.courseId);
    if (syl.semesterId) setSelectedSemesterId(syl.semesterId);

    if (Array.isArray(syl.units) && syl.units.length > 0) {
      setUnits(syl.units.map((u, i) => ({
        id: u.id,
        unitNumber: u.unitNumber || i + 1,
        unitTitle: u.unitTitle || '',
        description: u.description || '',
        hours: u.hours || 15,
        displayOrder: u.displayOrder || i + 1,
        topics: Array.isArray(u.topics) && u.topics.length > 0
          ? u.topics.map((t, ti) => ({
              id: t.id,
              topicTitle: t.topicTitle || '',
              description: t.description || '',
              displayOrder: t.displayOrder || ti + 1
            }))
          : [{ topicTitle: '', description: '', displayOrder: 1 }]
      })));
    }
  };

  // Dependent dropdown filtering:
  // Program selected -> show only semesters belonging to that program
  const filteredSemesters = semesters.filter(s => {
    if (!selectedCourseId) return false;
    return String(s.courseId) === String(selectedCourseId);
  }).sort((a, b) => a.semesterNumber - b.semesterNumber);

  // Semester selected -> show only subjects belonging to that semester
  const filteredSubjects = subjects.filter(sub => {
    if (!selectedSemesterId) return false;
    return String(sub.semesterId) === String(selectedSemesterId);
  }).sort((a, b) => (a.subjectCode || '').localeCompare(b.subjectCode || ''));

  // When Program changes, reset semester & subject
  const handleCourseChange = (courseId) => {
    setSelectedCourseId(courseId);
    setSelectedSemesterId('');
    setSelectedSubjectId('');
  };

  // When Semester changes, reset subject
  const handleSemesterChange = (semesterId) => {
    setSelectedSemesterId(semesterId);
    setSelectedSubjectId('');
  };

  // Selected subject object for auto-display of credits and category
  const selectedSubject = subjects.find(s => String(s.id) === String(selectedSubjectId));

  // Unit manipulation
  const addUnit = () => {
    setUnits(prev => [
      ...prev,
      {
        unitNumber: prev.length + 1,
        unitTitle: '',
        description: '',
        hours: 15,
        displayOrder: prev.length + 1,
        topics: [{ topicTitle: '', description: '', displayOrder: 1 }]
      }
    ]);
  };

  const removeUnit = (index) => {
    if (units.length <= 1) return;
    setUnits(prev => prev.filter((_, i) => i !== index).map((u, i) => ({
      ...u,
      unitNumber: i + 1,
      displayOrder: i + 1
    })));
  };

  const updateUnitField = (index, field, value) => {
    setUnits(prev => {
      const copy = [...prev];
      copy[index] = { ...copy[index], [field]: value };
      return copy;
    });
  };

  // Topic manipulation
  const addTopic = (unitIndex) => {
    setUnits(prev => {
      const copy = [...prev];
      const targetUnit = { ...copy[unitIndex] };
      targetUnit.topics = [
        ...(targetUnit.topics || []),
        { topicTitle: '', description: '', displayOrder: (targetUnit.topics?.length || 0) + 1 }
      ];
      copy[unitIndex] = targetUnit;
      return copy;
    });
  };

  const removeTopic = (unitIndex, topicIndex) => {
    setUnits(prev => {
      const copy = [...prev];
      const targetUnit = { ...copy[unitIndex] };
      targetUnit.topics = targetUnit.topics.filter((_, ti) => ti !== topicIndex).map((t, ti) => ({
        ...t,
        displayOrder: ti + 1
      }));
      copy[unitIndex] = targetUnit;
      return copy;
    });
  };

  const updateTopicField = (unitIndex, topicIndex, field, value) => {
    setUnits(prev => {
      const copy = [...prev];
      const targetUnit = { ...copy[unitIndex] };
      const topicsCopy = [...targetUnit.topics];
      topicsCopy[topicIndex] = { ...topicsCopy[topicIndex], [field]: value };
      targetUnit.topics = topicsCopy;
      copy[unitIndex] = targetUnit;
      return copy;
    });
  };

  // Form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!selectedSubjectId) {
      setError('Please select a curriculum course.');
      return;
    }
    if (!title.trim()) {
      setError('Please provide a syllabus title.');
      return;
    }

    // Clean units and topics
    const cleanUnits = units
      .filter(u => u.unitTitle && u.unitTitle.trim().length > 0)
      .map((u, ui) => ({
        unitNumber: ui + 1,
        unitTitle: u.unitTitle.trim(),
        description: u.description?.trim() || null,
        hours: Number(u.hours) || null,
        displayOrder: ui + 1,
        topics: (u.topics || [])
          .filter(t => t.topicTitle && t.topicTitle.trim().length > 0)
          .map((t, ti) => ({
            topicTitle: t.topicTitle.trim(),
            description: t.description?.trim() || null,
            displayOrder: ti + 1
          }))
      }));

    if (cleanUnits.length === 0) {
      setError('Please add at least one unit with a valid unit title.');
      return;
    }

    const payload = {
      subjectId: Number(selectedSubjectId),
      title: title.trim(),
      description: description.trim() || null,
      academicYear: academicYear.trim() || '2026-2027',
      version: version.trim() || '1.0',
      status: status,
      units: cleanUnits
    };

    try {
      setSaving(true);
      if (syllabus?.id) {
        await syllabusApi.updateSyllabus(syllabus.id, payload);
      } else {
        await syllabusApi.createSyllabus(payload);
      }
      if (onSaveSuccess) onSaveSuccess();
      onClose();
    } catch (err) {
      console.error('Failed to save syllabus:', err);
      setError(err.response?.data?.message || 'Failed to save syllabus. Please verify all fields.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs overflow-y-auto animate-in fade-in duration-200">
      <div className="relative w-full max-w-4xl bg-[#FAF9F5] dark:bg-[#1A1F1D] text-[#252525] dark:text-[#FAF9F5] rounded-3xl shadow-2xl border border-[#E5E1D8] dark:border-[#2C3330] overflow-hidden flex flex-col max-h-[92vh]">
        
        {/* Header */}
        <div className="p-5 sm:p-6 bg-white dark:bg-[#202623] border-b border-[#E5E1D8] dark:border-[#2C3330] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#174A3A]/10 dark:bg-[#74D5A4]/15 text-[#174A3A] dark:text-[#74D5A4] flex items-center justify-center">
              <BookOpen className="w-5 h-5 stroke-[2]" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#252525] dark:text-[#FAF9F5]">
                {syllabus?.id ? 'Edit Official Syllabus' : 'Add Official Syllabus Content'}
              </h2>
              <p className="text-xs text-[#73716B] dark:text-[#9DA39F]">
                Define curriculum units, topics, and hours for an accredited degree course.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-[#73716B] dark:text-[#9DA39F] hover:text-[#252525] dark:hover:text-white rounded-xl transition-colors cursor-pointer"
          >
            <X className="w-5 h-5 stroke-[2]" />
          </button>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mx-6 mt-4 p-3 bg-rose-500/10 border border-rose-500/30 text-rose-700 dark:text-rose-300 rounded-xl text-xs font-semibold flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 text-rose-600" />
            <span>{error}</span>
          </div>
        )}

        {/* Scrollable Form */}
        <form onSubmit={handleSubmit} className="p-5 sm:p-6 overflow-y-auto space-y-6 flex-1 text-xs">
          {/* SECTION 1: DEPENDENT COURSE SELECTION */}
          <div className="p-4 sm:p-5 bg-white dark:bg-[#202623] rounded-2xl border border-[#E5E1D8] dark:border-[#2C3330] space-y-4">
            <div className="text-xs font-bold uppercase tracking-wider text-[#174A3A] dark:text-[#74D5A4] flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 stroke-[2]" />
              <span>1. Course Association (Dependent Selection)</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* Program Dropdown */}
              <div>
                <label className="block text-[#73716B] dark:text-[#9DA39F] font-semibold mb-1">
                  Degree Program *
                </label>
                <select
                  value={selectedCourseId}
                  onChange={(e) => handleCourseChange(e.target.value)}
                  disabled={Boolean(syllabus?.id)}
                  className="w-full px-3 py-2 bg-[#FAF9F5] dark:bg-[#1A1F1D] border border-[#E5E1D8] dark:border-[#2C3330] rounded-xl text-xs font-medium text-[#252525] dark:text-white focus:outline-none focus:ring-1 focus:ring-[#174A3A]"
                >
                  <option value="">Select Program...</option>
                  {courses.map(c => (
                    <option key={c.id} value={c.id}>
                      {c.courseName || c.name} [{c.courseCode || c.code}]
                    </option>
                  ))}
                </select>
              </div>

              {/* Semester Dropdown */}
              <div>
                <label className="block text-[#73716B] dark:text-[#9DA39F] font-semibold mb-1">
                  Semester *
                </label>
                <select
                  value={selectedSemesterId}
                  onChange={(e) => handleSemesterChange(e.target.value)}
                  disabled={!selectedCourseId || Boolean(syllabus?.id)}
                  className="w-full px-3 py-2 bg-[#FAF9F5] dark:bg-[#1A1F1D] border border-[#E5E1D8] dark:border-[#2C3330] rounded-xl text-xs font-medium text-[#252525] dark:text-white focus:outline-none focus:ring-1 focus:ring-[#174A3A] disabled:opacity-50"
                >
                  <option value="">Select Semester...</option>
                  {filteredSemesters.map(s => (
                    <option key={s.id} value={s.id}>
                      Semester {s.semesterNumber} ({s.term})
                    </option>
                  ))}
                </select>
              </div>

              {/* Course (Subject) Dropdown */}
              <div>
                <label className="block text-[#73716B] dark:text-[#9DA39F] font-semibold mb-1">
                  Curriculum Course *
                </label>
                <select
                  value={selectedSubjectId}
                  onChange={(e) => {
                    setSelectedSubjectId(e.target.value);
                    const sub = subjects.find(s => String(s.id) === String(e.target.value));
                    if (sub && !title) {
                      setTitle(`Syllabus — ${sub.subjectName}`);
                    }
                  }}
                  disabled={!selectedSemesterId || Boolean(syllabus?.id)}
                  className="w-full px-3 py-2 bg-[#FAF9F5] dark:bg-[#1A1F1D] border border-[#E5E1D8] dark:border-[#2C3330] rounded-xl text-xs font-medium text-[#252525] dark:text-white focus:outline-none focus:ring-1 focus:ring-[#174A3A] disabled:opacity-50"
                >
                  <option value="">Select Course...</option>
                  {filteredSubjects.map(sub => (
                    <option key={sub.id} value={sub.id}>
                      [{sub.subjectCode}] {sub.subjectName}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Auto-populated metadata card */}
            {selectedSubject && (
              <div className="p-3 bg-[#FAF9F5] dark:bg-[#1A1F1D] rounded-xl border border-[#E5E1D8] dark:border-[#2C3330] flex flex-wrap items-center justify-between gap-2 text-xs">
                <div>
                  <span className="text-[#73716B] dark:text-[#9DA39F]">Course Name: </span>
                  <strong className="text-[#252525] dark:text-[#FAF9F5]">{selectedSubject.subjectName}</strong>
                </div>
                <div className="flex items-center gap-3">
                  <div>
                    <span className="text-[#73716B] dark:text-[#9DA39F]">Category: </span>
                    <strong className="text-[#174A3A] dark:text-[#74D5A4]">{selectedSubject.category || 'Major'}</strong>
                  </div>
                  <div>
                    <span className="text-[#73716B] dark:text-[#9DA39F]">Credits: </span>
                    <strong className="text-amber-700 dark:text-amber-300 font-mono">{selectedSubject.credits} Credits</strong>
                  </div>
                  <div>
                    <span className="text-[#73716B] dark:text-[#9DA39F]">Format: </span>
                    <strong className="text-[#252525] dark:text-[#FAF9F5]">
                      {selectedSubject.isPractical ? 'Lab / Practical' : 'Theory'}
                    </strong>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* SECTION 2: SYLLABUS HEADER INFO */}
          <div className="p-4 sm:p-5 bg-white dark:bg-[#202623] rounded-2xl border border-[#E5E1D8] dark:border-[#2C3330] space-y-4">
            <div className="text-xs font-bold uppercase tracking-wider text-[#174A3A] dark:text-[#74D5A4]">
              2. Syllabus Overview & Metadata
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-[#73716B] dark:text-[#9DA39F] font-semibold mb-1">
                  Syllabus Document Title *
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Programming Principles with C Syllabus"
                  className="w-full px-3 py-2 bg-[#FAF9F5] dark:bg-[#1A1F1D] border border-[#E5E1D8] dark:border-[#2C3330] rounded-xl text-xs text-[#252525] dark:text-white focus:outline-none focus:ring-1 focus:ring-[#174A3A]"
                  required
                />
              </div>

              <div>
                <label className="block text-[#73716B] dark:text-[#9DA39F] font-semibold mb-1">
                  Academic Year
                </label>
                <input
                  type="text"
                  value={academicYear}
                  onChange={(e) => setAcademicYear(e.target.value)}
                  placeholder="2026-2027"
                  className="w-full px-3 py-2 bg-[#FAF9F5] dark:bg-[#1A1F1D] border border-[#E5E1D8] dark:border-[#2C3330] rounded-xl text-xs text-[#252525] dark:text-white focus:outline-none focus:ring-1 focus:ring-[#174A3A]"
                />
              </div>
            </div>

            <div>
              <label className="block text-[#73716B] dark:text-[#9DA39F] font-semibold mb-1">
                Course Description / Overview
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="High-level description of course objectives, learning outcomes, and foundational scope..."
                rows={3}
                className="w-full px-3 py-2 bg-[#FAF9F5] dark:bg-[#1A1F1D] border border-[#E5E1D8] dark:border-[#2C3330] rounded-xl text-xs text-[#252525] dark:text-white focus:outline-none focus:ring-1 focus:ring-[#174A3A]"
              />
            </div>
          </div>

          {/* SECTION 3: CURRICULUM UNITS & TOPICS */}
          <div className="p-4 sm:p-5 bg-white dark:bg-[#202623] rounded-2xl border border-[#E5E1D8] dark:border-[#2C3330] space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-bold uppercase tracking-wider text-[#174A3A] dark:text-[#74D5A4] flex items-center gap-1.5 min-w-0 flex-1">
                <Layers className="w-4 h-4 stroke-[2]" />
                <span>3. Curriculum Units & Topic Breakdown ({units.length})</span>
              </div>
              <button
                type="button"
                onClick={addUnit}
                className="inline-flex items-center gap-1 px-3 py-1.5 bg-[#174A3A]/10 hover:bg-[#174A3A]/20 text-[#174A3A] dark:text-[#74D5A4] rounded-xl text-xs font-bold transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Unit</span>
              </button>
            </div>

            <div className="space-y-4">
              {units.map((unit, uIdx) => (
                <div
                  key={uIdx}
                  className="p-4 bg-[#FAF9F5] dark:bg-[#1A1F1D] rounded-2xl border border-[#E5E1D8] dark:border-[#2C3330] space-y-3"
                >
                  {/* Unit Top Bar */}
                  <div className="flex items-center justify-between gap-2">
                    <span className="w-7 h-7 rounded-xl bg-[#174A3A] text-white font-bold flex items-center justify-center text-xs">
                      {uIdx + 1}
                    </span>
                    <div className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <input
                        type="text"
                        value={unit.unitTitle}
                        onChange={(e) => updateUnitField(uIdx, 'unitTitle', e.target.value)}
                        placeholder={`Unit ${uIdx + 1} Title (e.g., Introduction to C Programming)`}
                        className="sm:col-span-2 px-3 py-1.5 bg-white dark:bg-[#202623] border border-[#E5E1D8] dark:border-[#2C3330] rounded-xl text-xs font-semibold text-[#252525] dark:text-white focus:outline-none focus:ring-1 focus:ring-[#174A3A]"
                        required
                      />
                      <div className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-[#73716B] dark:text-[#9DA39F] shrink-0" />
                        <input
                          type="number"
                          value={unit.hours || ''}
                          onChange={(e) => updateUnitField(uIdx, 'hours', e.target.value)}
                          placeholder="Hours"
                          min="1"
                          max="100"
                          className="w-full min-w-0 px-2.5 py-1.5 bg-white dark:bg-[#202623] border border-[#E5E1D8] dark:border-[#2C3330] rounded-xl text-xs text-[#252525] dark:text-white focus:outline-none focus:ring-1 focus:ring-[#174A3A]"
                        />
                        <span className="text-[11px] text-[#73716B] dark:text-[#9DA39F] shrink-0">hrs</span>
                      </div>
                    </div>
                    {units.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeUnit(uIdx)}
                        title="Remove Unit"
                        className="p-1.5 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-lg transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  {/* Unit Description */}
                  <div>
                    <input
                      type="text"
                      value={unit.description || ''}
                      onChange={(e) => updateUnitField(uIdx, 'description', e.target.value)}
                      placeholder="Brief unit description or objectives (optional)..."
                      className="w-full px-3 py-1.5 bg-white dark:bg-[#202623] border border-[#E5E1D8] dark:border-[#2C3330] rounded-xl text-xs text-[#73716B] dark:text-[#C5CCC8] focus:outline-none focus:ring-1 focus:ring-[#174A3A]"
                    />
                  </div>

                  {/* Nested Topics */}
                  <div className="pt-2 pl-3 sm:pl-6 border-l-2 border-[#E5E1D8] dark:border-[#2C3330] space-y-2">
                    <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-[#73716B] dark:text-[#9DA39F]">
                      <span>Topics in Unit {uIdx + 1}</span>
                      <button
                        type="button"
                        onClick={() => addTopic(uIdx)}
                        className="inline-flex items-center gap-1 text-[#174A3A] dark:text-[#74D5A4] hover:underline cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                        <span>Add Topic</span>
                      </button>
                    </div>

                    {(unit.topics || []).map((t, tIdx) => (
                      <div key={tIdx} className="flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#174A3A] dark:bg-[#74D5A4] shrink-0" />
                        <input
                          type="text"
                          value={t.topicTitle}
                          onChange={(e) => updateTopicField(uIdx, tIdx, 'topicTitle', e.target.value)}
                          placeholder={`Topic ${tIdx + 1} title...`}
                          className="flex-1 min-w-0 px-2.5 py-1 bg-white dark:bg-[#202623] border border-[#E5E1D8] dark:border-[#2C3330] rounded-lg text-xs text-[#252525] dark:text-white focus:outline-none focus:ring-1 focus:ring-[#174A3A]"
                        />
                        {(unit.topics || []).length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeTopic(uIdx, tIdx)}
                            className="p-1 text-[#73716B] hover:text-rose-600 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </form>

        {/* Footer Actions */}
        <div className="p-4 sm:p-5 bg-white dark:bg-[#202623] border-t border-[#E5E1D8] dark:border-[#2C3330] flex items-center justify-between gap-3 text-xs">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-[#73716B] dark:text-[#9DA39F] hover:text-[#252525] dark:hover:text-white font-semibold rounded-xl transition-colors cursor-pointer"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleSubmit}
            disabled={saving}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-[#174A3A] hover:bg-[#1E5846] text-white font-bold rounded-xl shadow-md transition-all cursor-pointer disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving Syllabus...' : syllabus?.id ? 'Update Syllabus' : 'Save Syllabus'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
