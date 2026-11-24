import React, { useState, useEffect } from 'react';
import { X, Calendar, AlertCircle, CheckCircle2, Shield, User } from 'lucide-react';
import { interventionApi } from '../../api/interventionApi';

const INTERVENTION_TYPES = [
  { value: 'ACADEMIC_MENTORING', label: 'Academic Mentoring & Tutoring' },
  { value: 'COUNSELING', label: 'Psychological / Personal Counseling' },
  { value: 'ATTENDANCE_PLAN', label: 'Attendance Recovery Action Plan' },
  { value: 'PARENT_MEETING', label: 'Parent-Teacher Meeting' },
  { value: 'FINANCIAL_ASSISTANCE', label: 'Financial / Scholarship Assistance' },
  { value: 'ACTION_PLAN', label: 'Comprehensive Student Success Plan' }
];

export default function InterventionCreateModal({
  isOpen,
  onClose,
  onSuccess,
  students = [],
  preselectedStudent = null
}) {
  const [studentId, setStudentId] = useState('');
  const [interventionType, setInterventionType] = useState('ACADEMIC_MENTORING');
  const [title, setTitle] = useState('');
  const [actionPlan, setActionPlan] = useState('');
  const [scheduledDate, setScheduledDate] = useState('');
  const [followUpDate, setFollowUpDate] = useState('');
  const [remarks, setRemarks] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (isOpen) {
      if (preselectedStudent) {
        setStudentId(preselectedStudent.id);
        setTitle(`Targeted Mentoring: ${preselectedStudent.fullName || (preselectedStudent.firstName + ' ' + preselectedStudent.lastName)}`);
      } else {
        setStudentId('');
        setTitle('');
      }
      setInterventionType('ACADEMIC_MENTORING');
      setActionPlan('');
      setScheduledDate(new Date().toISOString().split('T')[0]);
      setFollowUpDate('');
      setRemarks('');
      setError(null);
    }
  }, [isOpen, preselectedStudent]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!studentId) {
      setError('Please select a student.');
      return;
    }
    if (!title.trim()) {
      setError('Please provide an intervention title.');
      return;
    }
    if (!actionPlan.trim()) {
      setError('Please outline the planned action steps.');
      return;
    }
    if (!scheduledDate) {
      setError('Please select a scheduled date.');
      return;
    }
    if (followUpDate && followUpDate < scheduledDate) {
      setError('The follow-up date cannot be earlier than the scheduled date.');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const payload = {
        studentId: Number(studentId),
        interventionType,
        title: title.trim(),
        actionPlan: actionPlan.trim(),
        scheduledDate,
        followUpDate: followUpDate || null,
        facultyRemarks: remarks.trim() || null
      };

      const result = await interventionApi.createIntervention(payload);
      if (onSuccess) {
        onSuccess(result.data || result);
      }
      onClose();
    } catch (err) {
      console.error('Failed to create intervention:', err);
      setError(err.response?.data?.message || err.message || 'Failed to schedule intervention.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-xl bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden my-4 sm:my-8 max-h-[92vh] sm:max-h-[88vh] flex flex-col animate-in fade-in duration-200">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-5 bg-[#174A3A] text-white border-b border-[#1E5846] shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#10352A] border border-[#2F6B57]/50 flex items-center justify-center text-[#D97757] shrink-0">
              <Shield className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="font-bold text-base sm:text-lg text-white break-words">Schedule Student Intervention</h3>
              <p className="text-xs text-[#FAF9F5]/80">Initiate personalized academic or pastoral intervention case</p>
            </div>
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

        {/* Modal Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-sm bg-white dark:bg-[#1A1F1D] overflow-y-auto flex-1 min-h-0">
          {error && (
            <div className="flex items-center gap-2 p-3 bg-[#FAF0F0] dark:bg-[#3D1A1A] border border-[#F0D5D5] dark:border-[#5C2A2A] text-[#B84A4A] dark:text-[#FFA3A3] rounded-xl text-xs font-medium">
              <AlertCircle className="w-4 h-4 shrink-0 stroke-[2]" />
              <span>{error}</span>
            </div>
          )}

          {/* Student Selector / Display */}
          <div>
            <label className="block text-xs font-bold text-[#252525] uppercase tracking-wider mb-1.5">
              Select Student *
            </label>
            {preselectedStudent ? (
              <div className="flex items-center justify-between p-3 rounded-xl bg-[#FAF9F5] border border-[#E5E1D8]">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-[#174A3A] text-white flex items-center justify-center font-bold text-xs">
                    {preselectedStudent.firstName?.[0] || 'S'}
                  </div>
                  <div>
                    <div className="font-bold text-[#252525]">
                      {preselectedStudent.fullName || `${preselectedStudent.firstName} ${preselectedStudent.lastName}`}
                    </div>
                    <div className="text-xs text-[#73716B]">
                      PRN: {preselectedStudent.prnNumber} &bull; Roll: {preselectedStudent.rollNumber}
                    </div>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wide bg-[#FAF0F0] text-[#B84A4A] border border-[#F0D5D5]">
                  Target Student
                </span>
              </div>
            ) : (
              <select
                value={studentId}
                onChange={(e) => {
                  setStudentId(e.target.value);
                  const sel = students.find((s) => String(s.id) === String(e.target.value));
                  if (sel) {
                    setTitle(`Intervention Plan: ${sel.fullName || (sel.firstName + ' ' + sel.lastName)}`);
                  }
                }}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E1D8] focus:outline-none focus:ring-1 focus:ring-[#174A3A] focus:border-[#174A3A] text-[#252525] text-xs font-medium bg-white"
                required
              >
                <option value="">-- Choose a student --</option>
                {students.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.fullName || `${s.firstName} ${s.lastName}`} ({s.prnNumber || s.rollNumber})
                  </option>
                ))}
              </select>
            )}
          </div>

          {/* Intervention Title */}
          <div>
            <label className="block text-xs font-bold text-[#252525] uppercase tracking-wider mb-1.5">
              Case / Plan Title *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Remedial Mentoring for Attendance & Mathematics Backlog"
              maxLength={200}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E1D8] focus:outline-none focus:ring-1 focus:ring-[#174A3A] focus:border-[#174A3A] text-[#252525] text-xs font-medium placeholder-[#73716B]"
              required
            />
          </div>

          {/* Type & Scheduled Date Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#252525] uppercase tracking-wider mb-1.5">
                Intervention Strategy *
              </label>
              <select
                value={interventionType}
                onChange={(e) => setInterventionType(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E1D8] focus:outline-none focus:ring-1 focus:ring-[#174A3A] focus:border-[#174A3A] text-[#252525] text-xs font-medium bg-white"
              >
                {INTERVENTION_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#252525] uppercase tracking-wider mb-1.5">
                Scheduled Date *
              </label>
              <input
                type="date"
                value={scheduledDate}
                onChange={(e) => setScheduledDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E1D8] focus:outline-none focus:ring-1 focus:ring-[#174A3A] focus:border-[#174A3A] text-[#252525] text-xs font-medium bg-white"
                required
              />
            </div>
          </div>

          {/* Action Plan Details */}
          <div>
            <label className="block text-xs font-bold text-[#252525] uppercase tracking-wider mb-1.5">
              Action Plan Steps *
            </label>
            <textarea
              rows={3}
              value={actionPlan}
              onChange={(e) => setActionPlan(e.target.value)}
              placeholder="Outline specific objectives, assignments, peer study pairings, or counseling checkpoints..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E1D8] focus:outline-none focus:ring-1 focus:ring-[#174A3A] focus:border-[#174A3A] text-[#252525] text-xs font-normal placeholder-[#73716B]"
              required
            />
          </div>

          {/* Follow-up Date & Remarks */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#252525] uppercase tracking-wider mb-1.5">
                Planned Follow-up Date
              </label>
              <input
                type="date"
                value={followUpDate}
                onChange={(e) => setFollowUpDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E1D8] focus:outline-none focus:ring-1 focus:ring-[#174A3A] focus:border-[#174A3A] text-[#252525] text-xs font-medium bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#252525] uppercase tracking-wider mb-1.5">
                Remarks / Additional Notes
              </label>
              <input
                type="text"
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                placeholder="e.g. Student reported family health emergency"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E1D8] focus:outline-none focus:ring-1 focus:ring-[#174A3A] focus:border-[#174A3A] text-[#252525] text-xs font-medium placeholder-[#73716B]"
              />
            </div>
          </div>

          {/* Footer Buttons */}
          <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-end gap-2 sm:gap-3 pt-3 border-t border-[#E5E1D8] dark:border-[#2C3330]">
            <button
              type="button"
              onClick={onClose}
              className="w-full sm:w-auto flex items-center justify-center px-5 py-2.5 min-h-[40px] rounded-xl border border-[#E5E1D8] dark:border-[#2C3330] text-[#73716B] dark:text-[#9DA39F] hover:bg-[#FAF9F5] dark:hover:bg-[#202623] hover:text-[#252525] dark:hover:text-white font-semibold text-xs transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-2.5 min-h-[40px] rounded-xl bg-[#174A3A] hover:bg-[#1E5846] text-white font-semibold text-xs shadow-sm transition-all disabled:opacity-50 cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#174A3A]/40"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Scheduling...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Confirm Intervention Plan</span>
                </>
              )}
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}
