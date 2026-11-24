import React, { useState, useEffect } from 'react';
import { adminApi } from '../../api/adminApi';
import { Loader2, CheckCircle, AlertTriangle } from 'lucide-react';

/**
 * SystemSettingsPanel Component
 * Configuration panel for institutional branding, ML dropout probability cutoffs,
 * attendance warning thresholds, and automated notification triggers.
 */
const SystemSettingsPanel = () => {
  const [settings, setSettings] = useState({
    institutionName: '',
    contactEmail: '',
    contactPhone: '',
    academicYear: '',
    highRiskThreshold: 0.65,
    moderateRiskThreshold: 0.35,
    attendanceWarningThreshold: 75.0,
    autoInterventionEnabled: true,
    emailNotificationsEnabled: false
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      const data = await adminApi.getSettings();
      if (data) {
        setSettings(data);
      }
    } catch (err) {
      setErrorMessage('Failed to load system settings.');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setSettings((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      setErrorMessage('');
      setMessage('');

      const payload = {
        ...settings,
        highRiskThreshold: parseFloat(settings.highRiskThreshold),
        moderateRiskThreshold: parseFloat(settings.moderateRiskThreshold),
        attendanceWarningThreshold: parseFloat(settings.attendanceWarningThreshold)
      };

      const updated = await adminApi.updateSettings(payload);
      if (updated) setSettings(updated);
      setMessage('System configurations and risk thresholds saved successfully.');
      setTimeout(() => setMessage(''), 5000);
    } catch (err) {
      setErrorMessage(err.response?.data?.message || 'Failed to save settings.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-white dark:bg-[#1A1F1D] rounded-xl shadow-sm border border-[#E5E1D8] dark:border-[#2C3330] p-8 text-center text-[#73716B] dark:text-[#9DA39F] text-sm">
        <Loader2 className="w-5 h-5 animate-spin inline-block mr-2 text-[#174A3A] dark:text-[#74D5A4] stroke-[2]" /> Loading system settings...
      </div>
    );
  }

  return (
    <div className="bg-[#FFFFFF] dark:bg-[#1A1F1D] rounded-2xl shadow-sm border border-[#E5E1D8] dark:border-[#2C3330] overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 border-b border-[#E5E1D8] dark:border-[#2C3330] bg-[#FAF9F5] dark:bg-[#202623]">
        <h3 className="text-base font-bold text-[#252525] dark:text-[#FAF9F5]">System Configurations & Model Thresholds</h3>
        <p className="text-xs text-[#73716B] dark:text-[#9DA39F]">
          Adjust institutional metadata, machine learning classification cutoffs, and automated advisory policies.
        </p>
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

      {/* Form */}
      <form onSubmit={handleSubmit} className="p-6 space-y-6 text-xs">
        {/* Section 1: Institution Details */}
        <div>
          <div className="text-xs font-bold text-[#252525] dark:text-[#FAF9F5] uppercase tracking-wider mb-3 pb-1 border-b border-[#E5E1D8] dark:border-[#2C3330]">
            1. Institutional Profile & Contact
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block font-semibold text-[#252525] dark:text-[#EBE8E1] mb-1">
                Institution Name (Appears on Official Reports & Headers)
              </label>
              <input
                type="text"
                name="institutionName"
                value={settings.institutionName || ''}
                onChange={handleChange}
                required
                className="w-full border border-[#E5E1D8] dark:border-[#2C3330] bg-[#FAF9F5] dark:bg-[#202623] text-[#252525] dark:text-[#FAF9F5] rounded-xl p-2.5 text-sm font-medium focus:outline-none focus:ring-1 focus:ring-[#174A3A] focus:border-[#174A3A] transition-colors"
              />
            </div>

            <div>
              <label className="block font-semibold text-[#252525] dark:text-[#EBE8E1] mb-1">
                Administrative Contact Email
              </label>
              <input
                type="email"
                name="contactEmail"
                value={settings.contactEmail || ''}
                onChange={handleChange}
                required
                className="w-full border border-[#E5E1D8] dark:border-[#2C3330] bg-[#FAF9F5] dark:bg-[#202623] text-[#252525] dark:text-[#FAF9F5] rounded-xl p-2.5 focus:outline-none focus:ring-1 focus:ring-[#174A3A] focus:border-[#174A3A] transition-colors"
              />
            </div>

            <div>
              <label className="block font-semibold text-[#252525] dark:text-[#EBE8E1] mb-1">
                Administrative Contact Phone
              </label>
              <input
                type="text"
                name="contactPhone"
                value={settings.contactPhone || ''}
                onChange={handleChange}
                className="w-full border border-[#E5E1D8] dark:border-[#2C3330] bg-[#FAF9F5] dark:bg-[#202623] text-[#252525] dark:text-[#FAF9F5] rounded-xl p-2.5 focus:outline-none focus:ring-1 focus:ring-[#174A3A] focus:border-[#174A3A] transition-colors"
              />
            </div>

            <div>
              <label className="block font-semibold text-[#252525] dark:text-[#EBE8E1] mb-1">
                Default Academic Year
              </label>
              <input
                type="text"
                name="academicYear"
                value={settings.academicYear || ''}
                onChange={handleChange}
                placeholder="2025-2026"
                className="w-full border border-[#E5E1D8] dark:border-[#2C3330] bg-[#FAF9F5] dark:bg-[#202623] text-[#252525] dark:text-[#FAF9F5] rounded-xl p-2.5 focus:outline-none focus:ring-1 focus:ring-[#174A3A] focus:border-[#174A3A] transition-colors"
              />
            </div>
          </div>
        </div>

        {/* Section 2: Machine Learning Prediction & Risk Cutoffs */}
        <div>
          <div className="text-xs font-bold text-[#252525] dark:text-[#FAF9F5] uppercase tracking-wider mb-3 pb-1 border-b border-[#E5E1D8] dark:border-[#2C3330]">
            2. ML Dropout Risk Sensitivity Thresholds
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-3.5 bg-[#B84A4A]/5 dark:bg-[#3D1A1A]/40 rounded-xl border border-[#B84A4A]/25 dark:border-[#5C2A2A]">
              <label className="block font-bold text-[#B84A4A] dark:text-[#FFA3A3] mb-1">
                High Risk Threshold (≥ P)
              </label>
              <input
                type="number"
                step="0.01"
                min="0.40"
                max="0.95"
                name="highRiskThreshold"
                value={settings.highRiskThreshold}
                onChange={handleChange}
                className="w-full border border-[#B84A4A]/30 dark:border-[#5C2A2A] rounded-xl p-2 bg-white dark:bg-[#232926] text-sm font-bold text-[#B84A4A] dark:text-[#FFA3A3] focus:outline-none focus:ring-1 focus:ring-[#B84A4A]"
              />
              <p className="text-[11px] text-[#B84A4A]/80 dark:text-[#FFA3A3]/80 mt-1">
                Probability ≥ {settings.highRiskThreshold} flags student for urgent mentoring.
              </p>
            </div>

            <div className="p-3.5 bg-[#C58A2A]/5 dark:bg-[#382B14]/40 rounded-xl border border-[#C58A2A]/25 dark:border-[#59421A]">
              <label className="block font-bold text-[#C58A2A] dark:text-[#F3C474] mb-1">
                Moderate Risk Threshold (≥ P)
              </label>
              <input
                type="number"
                step="0.01"
                min="0.15"
                max="0.60"
                name="moderateRiskThreshold"
                value={settings.moderateRiskThreshold}
                onChange={handleChange}
                className="w-full border border-[#C58A2A]/30 dark:border-[#59421A] rounded-xl p-2 bg-white dark:bg-[#232926] text-sm font-bold text-[#C58A2A] dark:text-[#F3C474] focus:outline-none focus:ring-1 focus:ring-[#C58A2A]"
              />
              <p className="text-[11px] text-[#C58A2A]/80 dark:text-[#F3C474]/80 mt-1">
                Probability between {settings.moderateRiskThreshold} and {settings.highRiskThreshold} flags moderate watch.
              </p>
            </div>

            <div className="p-3.5 bg-[#174A3A]/5 dark:bg-[#1D3629]/40 rounded-xl border border-[#174A3A]/20 dark:border-[#2F6B57]">
              <label className="block font-bold text-[#174A3A] dark:text-[#74D5A4] mb-1">
                Attendance Shortage Limit (%)
              </label>
              <input
                type="number"
                step="0.5"
                min="50"
                max="85"
                name="attendanceWarningThreshold"
                value={settings.attendanceWarningThreshold}
                onChange={handleChange}
                className="w-full border border-[#174A3A]/30 dark:border-[#2F6B57] rounded-xl p-2 bg-white dark:bg-[#232926] text-sm font-bold text-[#174A3A] dark:text-[#74D5A4] focus:outline-none focus:ring-1 focus:ring-[#174A3A]"
              />
              <p className="text-[11px] text-[#73716B] dark:text-[#9DA39F] mt-1">
                Attendance below {settings.attendanceWarningThreshold}% triggers institutional shortage warning.
              </p>
            </div>
          </div>
        </div>

        {/* Section 3: Policy Automation Toggles */}
        <div>
          <div className="text-xs font-bold text-[#252525] dark:text-[#FAF9F5] uppercase tracking-wider mb-3 pb-1 border-b border-[#E5E1D8] dark:border-[#2C3330]">
            3. Automated Mentoring & Notification Triggers
          </div>
          <div className="space-y-3">
            <label className="flex items-center gap-3 p-3 bg-[#FAF9F5] dark:bg-[#202623] rounded-xl border border-[#E5E1D8] dark:border-[#2C3330] cursor-pointer hover:bg-[#F2EFE9] dark:hover:bg-[#262E2A] transition-colors">
              <input
                type="checkbox"
                name="autoInterventionEnabled"
                checked={settings.autoInterventionEnabled}
                onChange={handleChange}
                className="h-4 w-4 text-[#174A3A] rounded border-[#E5E1D8] focus:ring-[#174A3A]"
              />
              <div>
                <span className="font-semibold text-[#252525] dark:text-[#FAF9F5] block">Automatic Intervention Recommendation</span>
                <span className="text-[#73716B] dark:text-[#9DA39F] text-[11px]">
                  Automatically generate remedial mentoring recommendations when high-risk prediction is detected.
                </span>
              </div>
            </label>

            <label className="flex items-center gap-3 p-3 bg-[#FAF9F5] dark:bg-[#202623] rounded-xl border border-[#E5E1D8] dark:border-[#2C3330] cursor-pointer hover:bg-[#F2EFE9] dark:hover:bg-[#262E2A] transition-colors">
              <input
                type="checkbox"
                name="emailNotificationsEnabled"
                checked={settings.emailNotificationsEnabled}
                onChange={handleChange}
                className="h-4 w-4 text-[#174A3A] rounded border-[#E5E1D8] focus:ring-[#174A3A]"
              />
              <div>
                <span className="font-semibold text-[#252525] dark:text-[#FAF9F5] block">System Email Broadcasts</span>
                <span className="text-[#73716B] dark:text-[#9DA39F] text-[11px]">
                  Dispatch automated SMTP email alerts to students and faculty mentors on critical risk triggers.
                </span>
              </div>
            </label>
          </div>
        </div>

        {/* Save button */}
        <div className="flex justify-end pt-4 border-t border-[#E5E1D8] dark:border-[#2C3330]">
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2.5 bg-[#174A3A] hover:bg-[#1E5846] disabled:opacity-50 text-white font-semibold rounded-xl shadow-sm transition-all text-xs cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#174A3A]/40"
          >
            {saving ? 'Saving Changes...' : 'Save Configuration Changes'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default SystemSettingsPanel;
