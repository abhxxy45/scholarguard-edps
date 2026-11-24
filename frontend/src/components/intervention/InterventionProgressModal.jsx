import React, { useState, useEffect } from 'react';
import { X, CheckCircle2, AlertCircle, TrendingUp } from 'lucide-react';
import { interventionApi } from '../../api/interventionApi';

const STATUS_OPTIONS = [
  { value: 'SCHEDULED', label: 'Scheduled' },
  { value: 'IN_PROGRESS', label: 'In Progress (Active Monitoring)' },
  { value: 'FOLLOW_UP_REQUIRED', label: 'Follow-up Required (Requires Re-evaluation)' },
  { value: 'COMPLETED', label: 'Completed (Goals Achieved / Concluded)' },
  { value: 'CANCELLED', label: 'Cancelled (No Longer Required)' }
];

const IMPROVEMENT_OPTIONS = [
  { value: 'PENDING_EVALUATION', label: 'Pending Evaluation' },
  { value: 'SIGNIFICANT_IMPROVEMENT', label: 'Significant Improvement' },
  { value: 'MODERATE_IMPROVEMENT', label: 'Moderate Improvement' },
  { value: 'NO_CHANGE', label: 'No Measurable Change' },
  { value: 'FURTHER_DETERIORATION', label: 'Further Deterioration (Needs Escalation)' }
];

const ALLOWED_TRANSITIONS = {
  SCHEDULED: ['SCHEDULED', 'IN_PROGRESS', 'CANCELLED'],
  IN_PROGRESS: ['IN_PROGRESS', 'FOLLOW_UP_REQUIRED', 'COMPLETED', 'CANCELLED'],
  FOLLOW_UP_REQUIRED: ['FOLLOW_UP_REQUIRED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'],
  COMPLETED: ['COMPLETED', 'FOLLOW_UP_REQUIRED'],
  CANCELLED: ['CANCELLED']
};

function getStatusOptions(currentStatus) {
  const allowed = ALLOWED_TRANSITIONS[currentStatus] || ALLOWED_TRANSITIONS.SCHEDULED;
  return STATUS_OPTIONS.filter((option) => allowed.includes(option.value));
}

export default function InterventionProgressModal({
  isOpen,
  onClose,
  onSuccess,
  intervention
}) {
  const [status, setStatus] = useState('IN_PROGRESS');
  const [improvementStatus, setImprovementStatus] = useState('PENDING_EVALUATION');
  const [conductedDate, setConductedDate] = useState('');
  const [followUpDate, setFollowUpDate] = useState('');
  const [remarks, setRemarks] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (intervention && isOpen) {
      setStatus(intervention.status || 'IN_PROGRESS');
      setImprovementStatus(intervention.improvementStatus || 'PENDING_EVALUATION');
      setConductedDate(
        intervention.conductedDate
          ? new Date(intervention.conductedDate).toISOString().split('T')[0]
          : new Date().toISOString().split('T')[0]
      );
      setFollowUpDate(
        intervention.followUpDate
          ? new Date(intervention.followUpDate).toISOString().split('T')[0]
          : ''
      );
      setRemarks(intervention.facultyRemarks || '');
      setError(null);
    }
  }, [intervention, isOpen]);

  if (!isOpen || !intervention) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (status === 'FOLLOW_UP_REQUIRED' && !followUpDate) {
      setError('A follow-up date is required when marking a case as Follow-up Required.');
      return;
    }
    if (followUpDate && intervention.scheduledDate && followUpDate < intervention.scheduledDate) {
      setError('The follow-up date cannot be earlier than the scheduled date.');
      return;
    }
    try {
      setLoading(true);
      setError(null);
      const payload = {
        status,
        improvementStatus,
        conductedDate: conductedDate || null,
        followUpDate: followUpDate || null,
        facultyRemarks: remarks.trim() || null
      };

      const result = await interventionApi.updateProgress(intervention.id, payload);
      if (onSuccess) {
        onSuccess(result.data || result);
      }
      onClose();
    } catch (err) {
      console.error('Failed to update progress:', err);
      setError(err.response?.data?.message || err.message || 'Failed to update intervention progress.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden my-4 sm:my-8 max-h-[92vh] sm:max-h-[88vh] flex flex-col animate-in fade-in duration-200">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 bg-[#174A3A] text-white border-b border-[#1E5846] shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#10352A] border border-[#2F6B57]/50 flex items-center justify-center text-[#D97757] shrink-0">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="font-bold text-base sm:text-lg text-white break-words">Record Intervention Progress</h3>
              <p className="text-xs text-[#FAF9F5]/80">Evaluate student response and update case status</p>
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

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-sm bg-white dark:bg-[#1A1F1D] overflow-y-auto flex-1 min-h-0">
          {error && (
            <div className="flex items-center gap-2 p-3 bg-[#FAF0F0] dark:bg-[#3D1A1A] border border-[#F0D5D5] dark:border-[#5C2A2A] text-[#B84A4A] dark:text-[#FFA3A3] rounded-xl text-xs font-medium">
              <AlertCircle className="w-4 h-4 shrink-0 stroke-[2]" />
              <span>{error}</span>
            </div>
          )}

          {/* Student & Case Summary Card */}
          <div className="p-3.5 rounded-xl bg-[#FAF9F5] border border-[#E5E1D8] space-y-1">
            <div className="text-xs font-bold text-[#73716B] uppercase tracking-wider">
              Intervention Target
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="font-bold text-[#252525] text-sm min-w-0">
                {intervention.studentName}
              </div>
              <span className="text-xs text-[#73716B] font-mono">
                {intervention.enrollmentNumber || intervention.studentPrn || 'PRN unavailable'}
              </span>
            </div>
            <div className="text-xs text-[#174A3A] font-semibold pt-1 border-t border-[#E5E1D8]">
              {intervention.title}
            </div>
          </div>

          {/* Status Selection */}
          <div>
            <label className="block text-xs font-bold text-[#252525] uppercase tracking-wider mb-1.5">
              Case Status *
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E1D8] focus:outline-none focus:ring-1 focus:ring-[#174A3A] focus:border-[#174A3A] text-[#252525] text-xs font-medium bg-white"
              required
            >
              {getStatusOptions(intervention.status).map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {/* Improvement Outcome Status */}
          <div>
            <label className="block text-xs font-bold text-[#252525] uppercase tracking-wider mb-1.5">
              Improvement Evaluation *
            </label>
            <select
              value={improvementStatus}
              onChange={(e) => setImprovementStatus(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E1D8] focus:outline-none focus:ring-1 focus:ring-[#174A3A] focus:border-[#174A3A] text-[#252525] text-xs font-medium bg-white"
              required
            >
              {IMPROVEMENT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {/* Dates Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#252525] uppercase tracking-wider mb-1.5">
                Session Conducted Date
              </label>
              <input
                type="date"
                value={conductedDate}
                onChange={(e) => setConductedDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E1D8] focus:outline-none focus:ring-1 focus:ring-[#174A3A] focus:border-[#174A3A] text-[#252525] text-xs font-medium bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#252525] uppercase tracking-wider mb-1.5">
                Next Follow-up Date
              </label>
              <input
                type="date"
                value={followUpDate}
                onChange={(e) => setFollowUpDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E1D8] focus:outline-none focus:ring-1 focus:ring-[#174A3A] focus:border-[#174A3A] text-[#252525] text-xs font-medium bg-white"
              />
            </div>
          </div>

          {/* Remarks */}
          <div>
            <label className="block text-xs font-bold text-[#252525] uppercase tracking-wider mb-1.5">
              Counselor / Mentor Remarks & Observations
            </label>
            <textarea
              rows={3}
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder="Record attendance changes, student willingness, assignment submissions, or notes..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E1D8] focus:outline-none focus:ring-1 focus:ring-[#174A3A] focus:border-[#174A3A] text-[#252525] text-xs font-normal placeholder-[#73716B]"
            />
          </div>

          {/* Footer */}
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
                  <span>Updating...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Save Progress Record</span>
                </>
              )}
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}
