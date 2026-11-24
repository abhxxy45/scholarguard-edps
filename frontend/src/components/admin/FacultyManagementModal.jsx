import React, { useState, useEffect } from 'react';
import { adminApi } from '../../api/adminApi';
import { GraduationCap, X, AlertTriangle } from 'lucide-react';

/**
 * FacultyManagementModal Component
 * Modal dialog for registering a new faculty mentor account and assigning class responsibility.
 */
const FacultyManagementModal = ({ isOpen, onClose, onFacultyCreated }) => {
  const [departments, setDepartments] = useState([]);
  const [courses, setCourses] = useState([]);
  const [divisions, setDivisions] = useState([]);

  const [formData, setFormData] = useState({
    username: '',
    password: '',
    email: '',
    fullName: '',
    employeeId: '',
    phone: '',
    departmentId: '',
    courseId: '',
    semesterNumber: '',
    divisionId: '',
    designation: 'Assistant Professor'
  });
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (isOpen) {
      loadLookups();
      setErrorMessage('');
      setFormData({
        username: '',
        password: '',
        email: '',
        fullName: '',
        employeeId: '',
        phone: '',
        departmentId: '',
        courseId: '',
        semesterNumber: '4',
        divisionId: '',
        designation: 'Assistant Professor'
      });
    }
  }, [isOpen]);

  const loadLookups = async () => {
    try {
      const [deptData, courseData, divData] = await Promise.all([
        adminApi.getDepartments(),
        adminApi.getCourses(),
        adminApi.getDivisions()
      ]);
      const depts = Array.isArray(deptData) ? deptData : [];
      const crs = Array.isArray(courseData) ? courseData : [];
      const divs = Array.isArray(divData) ? divData : [];

      setDepartments(depts);
      setCourses(crs);
      setDivisions(divs);

      if (depts.length > 0) {
        setFormData((prev) => ({
          ...prev,
          departmentId: depts[0].id,
          courseId: crs[0]?.id || '',
          divisionId: divs[0]?.id || ''
        }));
      }
    } catch (err) {
      console.warn('Failed to load lookups:', err);
    }
  };

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'departmentId') {
      const newDeptId = value;
      const matchingCourses = newDeptId
        ? courses.filter((c) => String(c.departmentId) === String(newDeptId))
        : courses;
      setFormData((prev) => ({
        ...prev,
        departmentId: newDeptId,
        courseId: matchingCourses.length > 0 ? matchingCourses[0].id : ''
      }));
    } else if (name === 'semesterNumber') {
      const newSem = value;
      const matchingDivs = newSem
        ? divisions.filter((div) => String(div.semesterNumber) === String(newSem))
        : divisions;
      setFormData((prev) => ({
        ...prev,
        semesterNumber: newSem,
        divisionId: matchingDivs.length > 0 ? matchingDivs[0].id : prev.divisionId
      }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      setErrorMessage('');

      if (!formData.username || !formData.password || !formData.email || !formData.fullName) {
        setErrorMessage('Username, password, email, and full name are required.');
        setSubmitting(false);
        return;
      }

      await adminApi.createFaculty({
        ...formData,
        employeeId: formData.employeeId?.trim() || null,
        facultyIdNumber: formData.employeeId?.trim() || null,
        phoneNumber: formData.phone?.trim() || null,
        phone: formData.phone?.trim() || null,
        departmentId: formData.departmentId ? Number(formData.departmentId) : null,
        courseId: formData.courseId ? Number(formData.courseId) : null,
        semesterNumber: formData.semesterNumber ? Number(formData.semesterNumber) : null,
        divisionId: formData.divisionId ? Number(formData.divisionId) : null
      });

      if (onFacultyCreated) {
        onFacultyCreated();
      }
      onClose();
    } catch (err) {
      setErrorMessage(err.response?.data?.message || 'Failed to register faculty mentor.');
    } finally {
      setSubmitting(false);
    }
  };

  // Filter courses by selected department if available
  const matchingCourses = formData.departmentId
    ? courses.filter((c) => String(c.departmentId) === String(formData.departmentId))
    : courses;
  const displayCourses = matchingCourses.length > 0 ? matchingCourses : courses;

  // Filter divisions by selected semester if available
  const matchingDivisions = formData.semesterNumber
    ? divisions.filter((div) => String(div.semesterNumber) === String(formData.semesterNumber))
    : divisions;
  const displayDivisions = matchingDivisions.length > 0 ? matchingDivisions : divisions;

  return (
    <div className="fixed inset-0 z-[100] overflow-y-auto bg-[#252525]/50 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="bg-[#FFFFFF] dark:bg-[#1C201E] rounded-2xl shadow-2xl border border-[#E5E1D8] dark:border-[#2C3330] w-full max-w-lg max-h-[92vh] flex flex-col overflow-hidden animate-in fade-in zoom-in duration-150 my-auto">
        {/* Modal Header */}
        <div className="bg-[#174A3A] px-6 py-4 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <GraduationCap className="w-5 h-5 text-[#FAF9F5] stroke-[2]" />
            <h3 className="text-base font-bold text-white">Register Faculty Mentor & Assign Class</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-white/40"
          >
            <X className="w-4 h-4 stroke-[2]" />
          </button>
        </div>

        {/* Modal Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs overflow-y-auto flex-1">
          {errorMessage && (
            <div className="p-3 bg-[#B84A4A]/10 border border-[#B84A4A]/30 text-[#B84A4A] dark:text-[#FFA3A3] rounded-xl font-semibold flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 stroke-[2]" />
              <span>{errorMessage}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-[#252525] dark:text-white mb-1">
                Full Name <span className="text-[#D97757]">*</span>
              </label>
              <input
                type="text"
                name="fullName"
                required
                value={formData.fullName}
                onChange={handleChange}
                placeholder="e.g. Prof. Sharma"
                className="w-full border border-[#E5E1D8] dark:border-[#2C3330] bg-[#FAF9F5] dark:bg-[#151817] text-[#252525] dark:text-white rounded-xl p-2.5 focus:outline-none focus:ring-1 focus:ring-[#174A3A]"
              />
            </div>

            <div>
              <label className="block font-semibold text-[#252525] dark:text-white mb-1">
                Faculty ID Number
              </label>
              <input
                type="text"
                name="employeeId"
                value={formData.employeeId}
                onChange={handleChange}
                placeholder="e.g. FAC103"
                className="w-full border border-[#E5E1D8] dark:border-[#2C3330] bg-[#FAF9F5] dark:bg-[#151817] text-[#252525] dark:text-white rounded-xl p-2.5 font-mono focus:outline-none focus:ring-1 focus:ring-[#174A3A]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-[#252525] dark:text-white mb-1">
                Username <span className="text-[#D97757]">*</span>
              </label>
              <input
                type="text"
                name="username"
                required
                value={formData.username}
                onChange={handleChange}
                placeholder="e.g. prof_sharma"
                className="w-full border border-[#E5E1D8] dark:border-[#2C3330] bg-[#FAF9F5] dark:bg-[#151817] text-[#252525] dark:text-white rounded-xl p-2.5 focus:outline-none focus:ring-1 focus:ring-[#174A3A]"
              />
            </div>

            <div>
              <label className="block font-semibold text-[#252525] dark:text-white mb-1">
                Password <span className="text-[#D97757]">*</span>
              </label>
              <input
                type="password"
                name="password"
                required
                value={formData.password}
                onChange={handleChange}
                placeholder="Initial password"
                className="w-full border border-[#E5E1D8] dark:border-[#2C3330] bg-[#FAF9F5] dark:bg-[#151817] text-[#252525] dark:text-white rounded-xl p-2.5 focus:outline-none focus:ring-1 focus:ring-[#174A3A]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-[#252525] dark:text-white mb-1">
                Email Address <span className="text-[#D97757]">*</span>
              </label>
              <input
                type="email"
                name="email"
                required
                value={formData.email}
                onChange={handleChange}
                placeholder="e.g. faculty@edps.institution.edu"
                className="w-full border border-[#E5E1D8] dark:border-[#2C3330] bg-[#FAF9F5] dark:bg-[#151817] text-[#252525] dark:text-white rounded-xl p-2.5 focus:outline-none focus:ring-1 focus:ring-[#174A3A]"
              />
            </div>

            <div>
              <label className="block font-semibold text-[#252525] dark:text-white mb-1">
                Designation
              </label>
              <select
                name="designation"
                value={formData.designation}
                onChange={handleChange}
                className="w-full border border-[#E5E1D8] dark:border-[#2C3330] bg-[#FAF9F5] dark:bg-[#151817] text-[#252525] dark:text-white rounded-xl p-2.5 focus:outline-none focus:ring-1 focus:ring-[#174A3A]"
              >
                <option value="Assistant Professor">Assistant Professor</option>
                <option value="Associate Professor">Associate Professor</option>
                <option value="Professor">Professor</option>
                <option value="Academic Counselor">Academic Counselor</option>
              </select>
            </div>
          </div>

          {/* Class Responsibility Section */}
          <div className="pt-2 border-t border-[#E5E1D8] dark:border-[#2C3330]">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#174A3A] dark:text-[#74D5A4] mb-2">
              Class-Based Access Responsibility:
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-[#252525] dark:text-white mb-1">
                  Department
                </label>
                <select
                  name="departmentId"
                  value={formData.departmentId}
                  onChange={handleChange}
                  className="w-full border border-[#E5E1D8] dark:border-[#2C3330] bg-[#FAF9F5] dark:bg-[#151817] text-[#252525] dark:text-white rounded-xl p-2 focus:outline-none focus:ring-1 focus:ring-[#174A3A]"
                >
                  <option value="">Select Department...</option>
                  {departments.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name || d.departmentName || d.code}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-[#252525] dark:text-white mb-1">
                  Course / Program
                </label>
                <select
                  name="courseId"
                  value={formData.courseId}
                  onChange={handleChange}
                  className="w-full border border-[#E5E1D8] dark:border-[#2C3330] bg-[#FAF9F5] dark:bg-[#151817] text-[#252525] dark:text-white rounded-xl p-2 focus:outline-none focus:ring-1 focus:ring-[#174A3A]"
                >
                  <option value="">Select Course...</option>
                  {displayCourses.map((c) => {
                    const code = c.courseCode || c.code;
                    const name = c.courseName || c.name || (code ? `Degree ${code}` : 'Degree Program');
                    return (
                      <option key={c.id} value={c.id}>
                        {code ? `[${code}] ${name}` : name}
                      </option>
                    );
                  })}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-[#252525] dark:text-white mb-1">
                  Semester Number
                </label>
                <input
                  type="number"
                  name="semesterNumber"
                  min="1"
                  max="8"
                  value={formData.semesterNumber}
                  onChange={handleChange}
                  placeholder="e.g. 4"
                  className="w-full border border-[#E5E1D8] dark:border-[#2C3330] bg-[#FAF9F5] dark:bg-[#151817] text-[#252525] dark:text-white rounded-xl p-2 focus:outline-none focus:ring-1 focus:ring-[#174A3A]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#252525] dark:text-white mb-1">
                  Assigned Division
                </label>
                <select
                  name="divisionId"
                  value={formData.divisionId}
                  onChange={handleChange}
                  className="w-full border border-[#E5E1D8] dark:border-[#2C3330] bg-[#FAF9F5] dark:bg-[#151817] text-[#252525] dark:text-white rounded-xl p-2 focus:outline-none focus:ring-1 focus:ring-[#174A3A]"
                >
                  <option value="">Select Division...</option>
                  {displayDivisions.map((div) => {
                    const divName = div.divisionName || div.name || div.divisionCode || `#${div.id}`;
                    const semStr = div.semesterNumber ? ` • Sem ${div.semesterNumber}` : '';
                    const roomStr = div.roomNumber ? ` (${div.roomNumber})` : '';
                    return (
                      <option key={div.id} value={div.id}>
                        Division {divName}{semStr}{roomStr}
                      </option>
                    );
                  })}
                </select>
              </div>
            </div>
          </div>

          {/* Modal Actions */}
          <div className="flex flex-wrap items-center justify-end gap-2 sm:gap-3 pt-3 border-t border-[#E5E1D8] dark:border-[#2C3330] shrink-0 sticky bottom-0 bg-[#FFFFFF] dark:bg-[#1C201E] pb-1">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 min-h-[38px] bg-[#FAF9F5] dark:bg-[#232926] text-[#73716B] hover:text-[#252525] dark:hover:text-white rounded-xl font-semibold transition-all cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 min-h-[38px] whitespace-nowrap bg-[#174A3A] hover:bg-[#1E5846] disabled:opacity-50 text-white rounded-xl font-semibold shadow-sm transition-all cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#174A3A]/40"
            >
              {submitting ? 'Creating Faculty...' : 'Register Faculty & Save'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default FacultyManagementModal;
