import React, { useEffect, useMemo, useState } from 'react';
import {
  X,
  User,
  Calendar,
  AlertTriangle,
  CheckCircle2,
  Clock,
  FileText,
  HeartHandshake,
  RefreshCw,
  TrendingUp,
  Lightbulb
} from 'lucide-react';
import studentApi from '../../api/studentApi';
import predictionApi from '../../api/predictionApi';
import academicPerformanceApi from '../../api/academicPerformanceApi';
import { interventionApi } from '../../api/interventionApi';
import recommendationApi from '../../api/recommendationApi';
import RecommendationList from '../recommendation/RecommendationList';

const STATUS_LABELS = {
  SCHEDULED: 'Planned',
  IN_PROGRESS: 'In Progress',
  FOLLOW_UP_REQUIRED: 'Follow-up Required',
  COMPLETED: 'Completed',
  CANCELLED: 'Cancelled'
};

const STATUS_STYLES = {
  SCHEDULED: 'bg-[#FBF6EC] text-[#C58A2A] border-[#F2DEB5] dark:bg-[#332A18] dark:text-[#F2BE63] dark:border-[#5C451F]',
  IN_PROGRESS: 'bg-[#EBF2EE] text-[#174A3A] border-[#D5E3DB] dark:bg-[#1A3326] dark:text-[#74D5A4] dark:border-[#2C5242]',
  FOLLOW_UP_REQUIRED: 'bg-[#FAF0F0] text-[#B84A4A] border-[#F0D5D5] dark:bg-[#381E1E] dark:text-[#FFA3A3] dark:border-[#6B2F2F]',
  COMPLETED: 'bg-[#F0F5F2] text-[#3F7D5A] border-[#C2D9CD] dark:bg-[#1A3326] dark:text-[#74D5A4] dark:border-[#2C5242]',
  CANCELLED: 'bg-[#FAF9F5] text-[#73716B] border-[#E5E1D8] dark:bg-[#232926] dark:text-[#9DA39F] dark:border-[#2C3330]'
};

function formatDate(value) {
  if (!value) return 'Not set';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
}

function getFollowUpState(intervention) {
  if (!intervention || !intervention.followUpDate) return null;
  if (intervention.status === 'COMPLETED') return { label: 'Completed', tone: 'text-[#3F7D5A]' };
  if (intervention.status === 'CANCELLED') return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const followUp = new Date(intervention.followUpDate);
  followUp.setHours(0, 0, 0, 0);
  if (followUp < today) return { label: 'Overdue', tone: 'text-[#B84A4A]' };
  if (followUp.getTime() === today.getTime()) return { label: 'Due today', tone: 'text-[#D97757]' };
  return { label: 'Upcoming', tone: 'text-[#C58A2A]' };
}

function formatMetric(value, suffix = '') {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return 'N/A';
  const number = Number(value);
  return `${Number.isInteger(number) ? number : number.toFixed(1)}${suffix}`;
}

function parseRiskIndicators(prediction) {
  if (!prediction) return [];
  const raw = prediction.featureImportanceJson || prediction.feature_importance_json;
  if (!raw) return [];
  try {
    const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    return [];
  }
}

export default function FacultyRiskStudentDrawer({
  isOpen,
  onClose,
  student,
  onPlanIntervention,
  onUpdateProgress
}) {
  const [profile, setProfile] = useState(null);
  const [prediction, setPrediction] = useState(null);
  const [academicProgress, setAcademicProgress] = useState(null);
  const [interventions, setInterventions] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen || !student?.studentId) return;
    let cancelled = false;

    const load = async () => {
      setLoading(true);
      setError('');
      setProfile(null);
      setPrediction(null);
      setAcademicProgress(null);
      setInterventions([]);
      setRecommendations([]);
      try {
        const [profileResult, predictionResult, interventionResult, academicResult, recommendationResult] = await Promise.allSettled([
          studentApi.getStudentById(student.studentId),
          predictionApi.getLatestPrediction(student.studentId),
          interventionApi.getInterventionsByStudent(student.studentId),
          academicPerformanceApi.getAcademicProgress(student.studentId),
          recommendationApi.getRecommendationsByStudent(student.studentId)
        ]);
        if (cancelled) return;
        if (profileResult.status === 'fulfilled') setProfile(profileResult.value);
        if (predictionResult.status === 'fulfilled') setPrediction(predictionResult.value);
        if (interventionResult.status === 'fulfilled') setInterventions(interventionResult.value || []);
        if (academicResult.status === 'fulfilled') setAcademicProgress(academicResult.value);
        if (recommendationResult.status === 'fulfilled') setRecommendations(recommendationResult.value || []);
      } catch (err) {
        if (!cancelled) setError(err.message || 'Unable to load student risk details.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [isOpen, student?.studentId]);

  const riskIndicators = useMemo(() => parseRiskIndicators(prediction), [prediction]);
  const displayName = profile?.fullName || student?.studentName || 'Student';
  const enrollment = profile?.enrollmentNumber || student?.enrollmentNumber || 'N/A';
  const riskCategory = prediction?.riskCategory || student?.riskCategory || 'NOT_ASSESSED';
  const riskScore = prediction?.dropoutProbability ?? student?.riskScore;
  const scorePercent = (() => {
    if (riskScore == null || Number.isNaN(Number(riskScore))) return '—';
    const p = Number(riskScore);
    return `${(p > 1.0 ? p : p * 100).toFixed(1)}%`;
  })();

  if (!isOpen || !student) return null;

  return (
    <div className="fixed inset-0 z-[90] flex items-end sm:items-center justify-center bg-[#252525]/55 backdrop-blur-sm p-0 sm:p-4">
      <div className="w-full sm:max-w-4xl max-h-[92vh] sm:max-h-[88vh] bg-[#FFFFFF] dark:bg-[#1A1F1D] rounded-t-3xl sm:rounded-3xl border border-[#E5E1D8] dark:border-[#2C3330] shadow-2xl overflow-hidden flex flex-col">
        <div className="bg-[#174A3A] dark:bg-[#1D4033] px-5 sm:px-6 py-4 text-white flex items-start justify-between gap-4">
          <div className="flex items-start gap-3 min-w-0">
            <div className="w-11 h-11 rounded-2xl bg-[#10352A] border border-[#2F6B57]/60 flex items-center justify-center shrink-0">
              <User className="w-5 h-5 text-[#D97757]" />
            </div>
            <div className="min-w-0">
              <h3 className="font-bold text-base sm:text-lg text-white truncate">{displayName}</h3>
              <p className="text-[11px] sm:text-xs text-[#D1DFD8] font-mono truncate">
                {enrollment} · {profile?.courseName || student?.courseName || 'Program'} · Div {profile?.divisionName || student?.divisionName || 'N/A'} · Sem {profile?.semesterNumber || student?.semesterNumber || 'N/A'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close student risk detail"
            className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-white/40 shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 sm:p-6 overflow-y-auto space-y-5 bg-[#FAF9F5] dark:bg-[#151817]">
          {loading ? (
            <div className="p-10 text-center text-xs text-[#73716B] dark:text-[#9DA39F] flex items-center justify-center gap-2">
              <RefreshCw className="w-4 h-4 animate-spin" />
              <span>Loading authorized student record...</span>
            </div>
          ) : (
            <>
              {error && (
                <div className="p-3 rounded-xl bg-[#FAF0F0] dark:bg-[#381E1E] border border-[#EABBBB] dark:border-[#6B2F2F] text-[#B84A4A] dark:text-[#FFA3A3] text-xs font-medium">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="bg-white dark:bg-[#1C201E] border border-[#E5E1D8] dark:border-[#2C3330] rounded-2xl p-4">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-[#73716B] dark:text-[#9DA39F]">Latest KNN Risk Score</div>
                  <div className="mt-1 flex items-baseline gap-2">
                    <span className="text-2xl font-black text-[#252525] dark:text-white">{scorePercent}</span>
                    <span className="text-[10px] font-semibold text-[#73716B] dark:text-[#9DA39F]">uncalibrated</span>
                  </div>
                  <div className="mt-2">
                    <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                      riskCategory === 'HIGH'
                        ? 'bg-[#FAF0F0] text-[#B84A4A] border-[#EABBBB] dark:bg-[#381E1E] dark:text-[#FFA3A3] dark:border-[#6B2F2F]'
                        : riskCategory === 'MEDIUM'
                        ? 'bg-[#FAF4E8] text-[#C58A2A] border-[#ECD09D] dark:bg-[#332A18] dark:text-[#F2BE63] dark:border-[#66532B]'
                        : riskCategory === 'LOW'
                        ? 'bg-[#F0F5F2] text-[#3F7D5A] border-[#C2D9CD] dark:bg-[#1A3326] dark:text-[#74D5A4] dark:border-[#2C5242]'
                        : 'bg-[#FAF9F5] text-[#73716B] border-[#E5E1D8] dark:bg-[#232926] dark:text-[#9DA39F] dark:border-[#2C3330]'
                    }`}>
                      {riskCategory === 'NOT_ASSESSED' ? 'Not assessed' : `${riskCategory} risk`}
                    </span>
                  </div>
                </div>

                <div className="bg-white dark:bg-[#1C201E] border border-[#E5E1D8] dark:border-[#2C3330] rounded-2xl p-4">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-[#73716B] dark:text-[#9DA39F]">Attendance</div>
                  <div className="mt-1 text-2xl font-black text-[#3F7D5A] dark:text-[#74D5A4]">
                    {student.attendancePercentage != null ? `${Number(student.attendancePercentage).toFixed(1)}%` : 'N/A'}
                  </div>
                  <p className="text-[10px] text-[#73716B] dark:text-[#9DA39F] mt-1">Authorized cohort telemetry</p>
                </div>

                <div className="bg-white dark:bg-[#1C201E] border border-[#E5E1D8] dark:border-[#2C3330] rounded-2xl p-4">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-[#73716B] dark:text-[#9DA39F]">Intervention History</div>
                  <div className="mt-1 text-2xl font-black text-[#252525] dark:text-white">{interventions.length}</div>
                  <p className="text-[10px] text-[#73716B] dark:text-[#9DA39F] mt-1">
                    {student.activeInterventions || 0} active · {student.followUpDueCount || 0} follow-up due
                  </p>
                </div>
              </div>

              <div className="bg-white dark:bg-[#1C201E] border border-[#E5E1D8] dark:border-[#2C3330] rounded-2xl p-4 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E5E1D8] dark:border-[#2C3330]">
                  <div>
                    <h4 className="text-sm font-bold text-[#252525] dark:text-white flex items-center gap-2">
                      <TrendingUp className="w-4 h-4 text-[#174A3A] dark:text-[#74D5A4]" />
                      <span>Academic Performance Indicators</span>
                    </h4>
                    <p className="text-[11px] text-[#73716B] dark:text-[#9DA39F] mt-0.5">
                      Authorized academic records for the current student profile.
                    </p>
                  </div>
                  <span className="text-[10px] font-mono text-[#73716B] dark:text-[#9DA39F]">
                    {academicProgress?.semesterNumber ? `Semester ${academicProgress.semesterNumber}` : 'Current record'}
                  </span>
                </div>

                {academicProgress ? (
                  <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-2.5 pt-3">
                    {[
                      { label: 'CGPA', value: formatMetric(academicProgress.currentCgpa) },
                      { label: 'Latest SGPA', value: formatMetric(academicProgress.latestSgpa) },
                      { label: 'Internal Avg', value: formatMetric(academicProgress.averageInternalMarks, '%') },
                      { label: 'Assignments', value: formatMetric(academicProgress.assignmentCompletionRate, '%') },
                      { label: 'Active Backlogs', value: formatMetric(academicProgress.activeBacklogsCount) },
                      { label: 'Attendance', value: formatMetric(academicProgress.overallAttendancePercentage, '%') },
                      { label: 'Semester Result', value: academicProgress.latestResultStatus || '—', isStatus: true }
                    ].map((metric) => (
                      <div key={metric.label} className="p-2.5 rounded-xl bg-[#FAF9F5] dark:bg-[#151817] border border-[#E5E1D8] dark:border-[#2C3330]">
                        <div className="text-[9px] font-bold uppercase tracking-wider text-[#73716B] dark:text-[#9DA39F]">{metric.label}</div>
                        <div className="mt-1 text-sm font-black text-[#252525] dark:text-white">
                          {metric.isStatus && metric.value !== '—' ? (
                            <span className={`px-2 py-0.5 text-xs font-bold rounded-full ${
                              metric.value === 'FAIL'
                                ? 'bg-[#FAF0F0] text-[#B84A4A] border-[#EABBBB] dark:bg-[#381E1E] dark:text-[#FFA3A3] dark:border-[#6B2F2F]'
                                : metric.value === 'ATKT'
                                ? 'bg-[#FBF6EC] text-[#C58A2A] border-[#F2DEB5] dark:bg-[#332A18] dark:text-[#F2BE63] dark:border-[#5C451F]'
                                : 'bg-[#F0F5F2] text-[#3F7D5A] border-[#C2D9CD] dark:bg-[#1A3326] dark:text-[#74D5A4] dark:border-[#2C5242]'
                            }`}>
                              {metric.value}
                            </span>
                          ) : (
                            metric.value
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="pt-4 text-center text-xs text-[#73716B] dark:text-[#9DA39F]">
                    No academic progress records are available for this student.
                  </div>
                )}
              </div>

              <div className="bg-white dark:bg-[#1C201E] border border-[#E5E1D8] dark:border-[#2C3330] rounded-2xl p-4 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E5E1D8] dark:border-[#2C3330]">
                  <div>
                    <h4 className="text-sm font-bold text-[#252525] dark:text-white flex items-center gap-2">
                      <TrendingUp className="w-4 h-4 text-[#174A3A] dark:text-[#74D5A4]" />
                      <span>Risk Indicators & Assessment Context</span>
                    </h4>
                    <p className="text-[11px] text-[#73716B] dark:text-[#9DA39F] mt-0.5">
                      KNN neighbor-vote score with rule-based indicator explanations; not a calibrated probability.
                    </p>
                  </div>
                  <span className="text-[10px] font-mono text-[#73716B] dark:text-[#9DA39F]">
                    {prediction?.modelVersion || 'Model version unavailable'} · {formatDate(prediction?.predictionDate || student.predictionDate)}
                  </span>
                </div>

                {riskIndicators.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-3">
                    {riskIndicators.map((item, index) => (
                      <div
                        key={`${item.factor || 'indicator'}-${index}`}
                        className={`p-3 rounded-xl border text-xs flex items-start justify-between gap-3 ${
                          item.severity === 'HIGH'
                            ? 'bg-[#FAF0F0] border-[#EABBBB] text-[#B84A4A] dark:bg-[#381E1E] dark:border-[#6B2F2F] dark:text-[#FFA3A3]'
                            : item.severity === 'MEDIUM'
                            ? 'bg-[#FAF4E8] border-[#ECD09D] text-[#C58A2A] dark:bg-[#332A18] dark:border-[#66532B] dark:text-[#F2BE63]'
                            : 'bg-[#F0F5F2] border-[#C2D9CD] text-[#3F7D5A] dark:bg-[#1A3326] dark:border-[#2C5242] dark:text-[#74D5A4]'
                        }`}
                      >
                        <div>
                          <div className="font-bold">{item.factor}</div>
                          <div className="text-[11px] opacity-80 mt-0.5">{item.detail}</div>
                        </div>
                        <span className="font-mono font-bold text-[11px] shrink-0">{item.value}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="pt-4 text-center text-xs text-[#73716B] dark:text-[#9DA39F]">
                    No assessment indicators are available. Risk indicators are not inferred without a stored prediction.
                  </div>
                )}
              </div>

              <div className="bg-white dark:bg-[#1C201E] border border-[#E5E1D8] dark:border-[#2C3330] rounded-2xl p-4 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#E5E1D8] dark:border-[#2C3330]">
                  <div>
                    <h4 className="text-sm font-bold text-[#252525] dark:text-white flex items-center gap-2">
                      <HeartHandshake className="w-4 h-4 text-[#D97757]" />
                      <span>Intervention History</span>
                    </h4>
                    <p className="text-[11px] text-[#73716B] dark:text-[#9DA39F] mt-0.5">Planned, active, follow-up, and completed mentoring cases</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onPlanIntervention?.(student)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#174A3A] hover:bg-[#1E5846] text-white text-xs font-semibold cursor-pointer min-h-[40px]"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>Plan Intervention</span>
                  </button>
                </div>

                {interventions.length === 0 ? (
                  <div className="py-8 text-center text-xs text-[#73716B] dark:text-[#9DA39F]">
                    No intervention cases recorded for this student.
                  </div>
                ) : (
                  <div className="divide-y divide-[#E5E1D8] dark:divide-[#2C3330] pt-1">
                    {interventions.map((item) => {
                      const followUpState = getFollowUpState(item);
                      return (
                        <div key={item.id} className="py-3.5 flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                          <div className="min-w-0 space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${STATUS_STYLES[item.status] || STATUS_STYLES.CANCELLED}`}>
                                {STATUS_LABELS[item.status] || item.status}
                              </span>
                              <span className="text-[10px] font-semibold text-[#73716B] dark:text-[#9DA39F] uppercase tracking-wide">
                                {item.interventionType?.replaceAll('_', ' ')}
                              </span>
                            </div>
                            <p className="text-xs font-bold text-[#252525] dark:text-white">{item.title || 'Intervention case'}</p>
                            <p className="text-[11px] text-[#73716B] dark:text-[#9DA39F] line-clamp-2">{item.actionPlan}</p>
                            <div className="flex flex-wrap gap-x-3 gap-y-1 text-[10px] text-[#73716B] dark:text-[#9DA39F]">
                              <span className="inline-flex items-center gap-1">
                                <Calendar className="w-3 h-3" /> Planned {formatDate(item.scheduledDate)}
                              </span>
                              {item.followUpDate && (
                                <span className={`inline-flex items-center gap-1 ${followUpState?.tone || ''}`}>
                                  <Clock className="w-3 h-3" /> Follow-up {formatDate(item.followUpDate)} {followUpState ? `· ${followUpState.label}` : ''}
                                </span>
                              )}
                              {item.facultyRemarks && <span className="italic">“{item.facultyRemarks}”</span>}
                            </div>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            {item.status !== 'COMPLETED' && item.status !== 'CANCELLED' && (
                              <button
                                type="button"
                                onClick={() => onUpdateProgress?.(item)}
                                className="px-3 py-1.5 rounded-lg border border-[#D5E3DB] dark:border-[#2C5242] bg-[#EBF2EE] dark:bg-[#1A3326] text-[#174A3A] dark:text-[#74D5A4] text-[11px] font-bold cursor-pointer min-h-[36px]"
                              >
                                Update
                              </button>
                            )}
                            {item.status === 'COMPLETED' && (
                              <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#3F7D5A] dark:text-[#74D5A4]">
                                <CheckCircle2 className="w-3.5 h-3.5" /> Closed
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {!prediction && (
                <div className="p-3 rounded-xl bg-[#FAF4E8] dark:bg-[#332A18] border border-[#ECD09D] dark:border-[#66532B] text-[#C58A2A] dark:text-[#F2BE63] text-[11px] flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>No stored prediction exists for this student. The roster shows “Not assessed”; no score is fabricated.</span>
                </div>
              )}

              {/* Student Recommendations */}
              <div className="bg-white dark:bg-[#1C201E] border border-[#E5E1D8] dark:border-[#2C3330] rounded-2xl p-4 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#E5E1D8] dark:border-[#2C3330]">
                  <div>
                    <h4 className="text-sm font-bold text-[#252525] dark:text-white flex items-center gap-2">
                      <Lightbulb className="w-4 h-4 text-[#D97757]" />
                      <span>Personalized Recommendations</span>
                    </h4>
                    <p className="text-[11px] text-[#73716B] dark:text-[#9DA39F] mt-0.5">
                      Rule-based guidance generated from the student's academic, attendance, and fee indicators.
                    </p>
                  </div>
                </div>
                {recommendations.length === 0 ? (
                  <div className="pt-4 text-center text-xs text-[#73716B] dark:text-[#9DA39F]">
                    No personalized recommendations are currently active for this student.
                  </div>
                ) : (
                  <RecommendationList
                    recommendations={recommendations}
                    canUpdateStatus={true}
                    studentRiskLevel={riskCategory}
                  />
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
