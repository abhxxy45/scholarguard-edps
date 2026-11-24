import React, { useState, useEffect } from 'react';
import studentApi from '../../api/studentApi';
import academicApi from '../../api/academicApi';
import { X, Save, Loader2, CheckCircle, AlertCircle, Building, DollarSign } from 'lucide-react';

export default function FacultyStudentEditModal({ studentId, isOpen, onClose, onUpdated }) {
  const [student, setStudent] = useState(null);
  const [semesters, setSemesters] = useState([]);
  const [divisions, setDivisions] = useState([]);

  const [currentSemesterId, setCurrentSemesterId] = useState('');
  const [divisionId, setDivisionId] = useState('');
  const [feeStatus, setFeeStatus] = useState('PAID');
  const [feePendingAmount, setFeePendingAmount] = useState('0.00');

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (isOpen && studentId) {
      loadStudentData();
    }
  }, [isOpen, studentId]);

  const loadStudentData = async () => {
    try {
      setLoading(true);
      setError('');
      setSuccess('');
      const res = await studentApi.getStudentById(studentId);
      const s = res.data;
      setStudent(s);
      setCurrentSemesterId(s.currentSemesterId || '');
      setDivisionId(s.divisionId || '');
      setFeeStatus(s.feeStatus || 'PAID');
      setFeePendingAmount(s.feePendingAmount !== null ? String(s.feePendingAmount) : '0.00');

      if (s.courseId) {
        const sems = await academicApi.getSemestersByCourse(s.courseId);
        setSemesters(sems);
      }
      if (s.currentSemesterId) {
        const divs = await academicApi.getDivisionsBySemester(s.currentSemesterId);
        setDivisions(divs);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load student details');
    } finally {
      setLoading(false);
    }
  };

  const handleSemesterChange = async (e) => {
    const semId = e.target.value;
    setCurrentSemesterId(semId);
    if (semId) {
      try {
        const divs = await academicApi.getDivisionsBySemester(semId);
        setDivisions(divs);
        setDivisionId('');
      } catch (err) {
        console.error(err);
      }
    } else {
      setDivisions([]);
      setDivisionId('');
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');

    try {
      const payload = {
        currentSemesterId: currentSemesterId ? Number(currentSemesterId) : null,
        divisionId: divisionId ? Number(divisionId) : null,
        feeStatus,
        feePendingAmount: feePendingAmount !== '' ? Number(feePendingAmount) : 0
      };

      const res = await studentApi.updateStudentByFaculty(studentId, payload);
      setSuccess('Student academic & fee details updated successfully!');
      if (onUpdated) onUpdated(res.data);
      setTimeout(() => {
        onClose();
      }, 1200);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update student details');
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] overflow-y-auto bg-[#252525]/50 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
      <div className="bg-white dark:bg-[#1A1F1D] w-full max-w-xl rounded-3xl shadow-2xl border border-[#E5E1D8] dark:border-[#2C3330] overflow-hidden flex flex-col max-h-[92vh] sm:max-h-[88vh] min-h-0 my-4 sm:my-0">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#E5E1D8] dark:border-[#2C3330] flex items-center justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <h3 className="font-extrabold text-[#252525] dark:text-[#FAF9F5] text-base break-words">Academic & Fee Record Management</h3>
            <p className="text-xs text-[#73716B] dark:text-[#9DA39F] break-anywhere">
              {student ? `${student.fullName} (${student.enrollmentNumber})` : 'Student Update'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-8 h-8 shrink-0 rounded-full bg-[#FAF9F5] hover:bg-[#E5E1D8] dark:bg-[#202623] dark:hover:bg-[#2C3330] flex items-center justify-center text-[#73716B] dark:text-[#FAF9F5] transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#174A3A]"
          >
            <X className="w-4 h-4 stroke-[2]" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto flex-1 min-h-0">
          {loading ? (
            <div className="py-12 flex flex-col items-center justify-center space-y-2 text-[#73716B] dark:text-[#9DA39F]">
              <Loader2 className="w-6 h-6 animate-spin text-[#174A3A] dark:text-[#74D5A4] stroke-[2]" />
              <p className="text-xs">Loading student record...</p>
            </div>
          ) : (
            <form onSubmit={handleSave} className="space-y-4">
              {success && (
                <div className="p-3.5 rounded-xl bg-[#F0F5F2] dark:bg-[#1D3629] border border-[#C2D9CD] dark:border-[#2F6B57] text-[#3F7D5A] dark:text-[#74D5A4] text-xs flex items-center space-x-2">
                  <CheckCircle className="w-4 h-4 text-[#3F7D5A] dark:text-[#74D5A4] flex-shrink-0 stroke-[2]" />
                  <span className="font-semibold">{success}</span>
                </div>
              )}

              {error && (
                <div className="p-3.5 rounded-xl bg-[#FAF0F0] dark:bg-[#3D1A1A] border border-[#F0D5D5] dark:border-[#5C2A2A] text-[#B84A4A] dark:text-[#FFA3A3] text-xs flex items-center space-x-2">
                  <AlertCircle className="w-4 h-4 text-[#B84A4A] dark:text-[#FFA3A3] flex-shrink-0 stroke-[2]" />
                  <span>{error}</span>
                </div>
              )}

              {/* Student Summary Banner */}
              {student && (
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-700 flex items-center justify-between">
                  <div>
                    <span className="font-bold text-slate-900 block">{student.fullName}</span>
                    <span className="text-slate-500">{student.departmentName} • {student.courseName}</span>
                  </div>
                  <span className="px-2.5 py-1 rounded-md bg-white border border-slate-200 font-mono font-bold text-indigo-700">
                    Roll: {student.rollNumber}
                  </span>
                </div>
              )}

              {/* Semester & Division */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Current Semester
                  </label>
                  <select
                    value={currentSemesterId}
                    onChange={handleSemesterChange}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                  >
                    <option value="">Select Semester</option>
                    {semesters.map((s) => (
                      <option key={s.id} value={s.id}>
                        Semester {s.semesterNumber} ({s.academicYear} - {s.term})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Classroom Division
                  </label>
                  <select
                    value={divisionId}
                    onChange={(e) => setDivisionId(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                  >
                    <option value="">Select Division</option>
                    {divisions.map((div) => (
                      <option key={div.id} value={div.id}>
                        Division {div.divisionName} {div.roomNumber ? `(${div.roomNumber})` : ''}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Fee Status & Amount */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Institutional Fee Status
                  </label>
                  <select
                    value={feeStatus}
                    onChange={(e) => setFeeStatus(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
                  >
                    <option value="PAID">PAID (Full Clearance)</option>
                    <option value="PARTIAL">PARTIAL (Partial Paid)</option>
                    <option value="PENDING">PENDING (Payment Due)</option>
                    <option value="OVERDUE">OVERDUE (Default Warning)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Pending Fee Amount (INR)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={feePendingAmount}
                    onChange={(e) => setFeePendingAmount(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                  />
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-end gap-2 sm:space-x-3 pt-4 border-t border-[#E5E1D8] dark:border-[#2C3330]">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={saving}
                  className="w-full sm:w-auto px-4 py-2 min-h-[40px] rounded-xl border border-[#E5E1D8] dark:border-[#2C3330] text-[#73716B] dark:text-[#9DA39F] hover:text-[#252525] dark:hover:text-white text-xs font-semibold hover:bg-[#FAF9F5] dark:hover:bg-[#202623] transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 px-5 py-2 min-h-[40px] rounded-xl bg-[#174A3A] hover:bg-[#1E5846] text-white text-xs font-bold shadow-md transition-all disabled:opacity-50 cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#174A3A]/40"
                >
                  {saving ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin stroke-[2]" />
                      <span>Updating...</span>
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4 stroke-[2]" />
                      <span>Save Record</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
