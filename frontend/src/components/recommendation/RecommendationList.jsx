import React, { useState } from 'react';
import recommendationApi from '../../api/recommendationApi';
import {
  Lightbulb,
  CheckCircle2,
  Clock,
  BookOpen,
  Calendar,
  AlertCircle,
  DollarSign,
  Award,
  Flag,
  Target,
  UserCheck,
  Building2
} from 'lucide-react';

export default function RecommendationList({
  recommendations = [],
  onRecommendationUpdated = null,
  canUpdateStatus = true,
  studentRiskLevel = 'LOW'
}) {
  const [updatingId, setUpdatingId] = useState(null);

  const handleStatusChange = async (id, newStatus) => {
    try {
      setUpdatingId(id);
      const updated = await recommendationApi.updateRecommendationStatus(id, newStatus);
      if (onRecommendationUpdated) {
        onRecommendationUpdated(updated);
      }
    } catch (e) {
      console.error('Failed to update recommendation status:', e);
    } finally {
      setUpdatingId(null);
    }
  };

  const getCategoryMeta = (type) => {
    switch (type) {
      case 'ATTENDANCE_IMPROVEMENT':
        return {
          icon: <Calendar className="w-4 h-4 text-[#C58A2A] dark:text-[#F2BE63]" />,
          badge: 'bg-[#FBF6EC] dark:bg-[#332A18] text-[#C58A2A] dark:text-[#F2BE63] border-[#F2DEB5] dark:border-[#5C451F]',
          label: 'Attendance Improvement',
          priority: 'HIGH',
          department: 'Academic Affairs / Class Faculty'
        };
      case 'ACADEMIC_GUIDANCE':
        return {
          icon: <BookOpen className="w-4 h-4 text-[#174A3A] dark:text-[#74D5A4]" />,
          badge: 'bg-[#EBF2EE] dark:bg-[#1A3326] text-[#174A3A] dark:text-[#74D5A4] border-[#D5E3DB] dark:border-[#2C5242]',
          label: 'Academic Support',
          priority: 'HIGH',
          department: 'Subject Faculty / Peer Tutoring'
        };
      case 'BACKLOG_CLEARANCE':
        return {
          icon: <AlertCircle className="w-4 h-4 text-[#B84A4A] dark:text-[#FFA3A3]" />,
          badge: 'bg-[#FAF0F0] dark:bg-[#381E1E] text-[#B84A4A] dark:text-[#FFA3A3] border-[#F0D5D5] dark:border-[#6B2F2F]',
          label: 'Backlog Clearance',
          priority: 'HIGH',
          department: 'Exam Cell / Subject Faculty'
        };
      case 'COUNSELING_SUGGESTION':
        return {
          icon: <Award className="w-4 h-4 text-[#D97757] dark:text-[#FFA382]" />,
          badge: 'bg-[#FDF6F3] dark:bg-[#3D231B] text-[#D97757] dark:text-[#FFA382] border-[#F3CFC4] dark:border-[#5E3225]',
          label: 'Counseling & Mentoring',
          priority: 'CRITICAL',
          department: 'Faculty Mentor / Student Welfare'
        };
      case 'FINANCIAL_SUPPORT':
        return {
          icon: <DollarSign className="w-4 h-4 text-[#3F7D5A] dark:text-[#74D5A4]" />,
          badge: 'bg-[#F0F5F2] dark:bg-[#1A3326] text-[#3F7D5A] dark:text-[#74D5A4] border-[#C2D9CD] dark:border-[#2C5242]',
          label: 'Financial Aid & Fees',
          priority: 'MEDIUM',
          department: 'Accounts Office / Dean Student Welfare'
        };
      default:
        return {
          icon: <Lightbulb className="w-4 h-4 text-[#174A3A] dark:text-[#74D5A4]" />,
          badge: 'bg-[#FAF9F5] dark:bg-[#232926] text-[#174A3A] dark:text-[#74D5A4] border-[#E5E1D8] dark:border-[#2C3330]',
          label: 'Study Skills',
          priority: 'LOW',
          department: 'Career Guidance Cell'
        };
    }
  };

  const getPriorityMeta = (priority) => {
    switch (priority) {
      case 'CRITICAL':
        return {
          icon: <Flag className="w-3 h-3" />,
          badge: 'bg-[#FAF0F0] dark:bg-[#381E1E] text-[#B84A4A] dark:text-[#FFA3A3] border-[#EABBBB] dark:border-[#6B2F2F]',
          label: 'Critical'
        };
      case 'HIGH':
        return {
          icon: <Flag className="w-3 h-3" />,
          badge: 'bg-[#FAF4E8] dark:bg-[#332A18] text-[#C58A2A] dark:text-[#F2BE63] border-[#ECD09D] dark:border-[#5C451F]',
          label: 'High'
        };
      case 'MEDIUM':
        return {
          icon: <Target className="w-3 h-3" />,
          badge: 'bg-[#EBF2EE] dark:bg-[#1A3326] text-[#174A3A] dark:text-[#74D5A4] border-[#D5E3DB] dark:border-[#2C5242]',
          label: 'Medium'
        };
      default:
        return {
          icon: <Target className="w-3 h-3" />,
          badge: 'bg-[#FAF9F5] dark:bg-[#232926] text-[#73716B] dark:text-[#9DA39F] border-[#E5E1D8] dark:border-[#2C3330]',
          label: 'Low'
        };
    }
  };

  const extractActionItems = (description) => {
    const actions = [];
    const sentences = description.split('. ');
    sentences.forEach(sentence => {
      const lower = sentence.toLowerCase();
      if (lower.includes('attend') || lower.includes('meet') || lower.includes('schedule') ||
          lower.includes('complete') || lower.includes('register') || lower.includes('contact') ||
          lower.includes('apply') || lower.includes('seek') || lower.includes('engage') ||
          lower.includes('obtain') || lower.includes('reserve') || lower.includes('design')) {
        actions.push(sentence.trim() + (sentence.endsWith('.') ? '' : '.'));
      }
    });
    return actions.length > 0 ? actions : [description];
  };

  if (!recommendations || recommendations.length === 0) {
    return (
      <div className="p-12 text-center bg-white dark:bg-[#1C201E] rounded-xl border border-[#E5E1D8] dark:border-[#2C3330] shadow-xs flex flex-col items-center justify-center space-y-2">
        <Lightbulb className="w-10 h-10 text-[#C58A2A] dark:text-[#F2BE63]" />
        <h4 className="text-sm font-bold text-[#252525] dark:text-white">No Recommendations</h4>
        <p className="text-xs text-[#73716B] dark:text-[#9DA39F]">Your academic standing is good. No personalized guidance needed at this time.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {recommendations.map((rec) => {
        const meta = getCategoryMeta(rec.recommendationType);
        const priorityMeta = getPriorityMeta(meta.priority);
        const isCompleted = rec.status === 'COMPLETED';
        const actionItems = extractActionItems(rec.description);
        const primaryAction = actionItems[0] || 'Review with faculty mentor';

        return (
          <div
            key={rec.id}
            className={`p-4 sm:p-5 rounded-xl border transition-all duration-200 ${
              isCompleted
                ? 'bg-[#FAF9F5] dark:bg-[#181C1A] border-[#E5E1D8] dark:border-[#2C3330] opacity-75'
                : 'bg-white dark:bg-[#1C201E] border-[#E5E1D8] dark:border-[#2C3330] shadow-xs hover:border-[#174A3A] dark:hover:border-[#74D5A4]'
            }`}
          >
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
              {/* Category Icon & Titles */}
              <div className="flex items-start space-x-3.5 min-w-0 flex-1">
                <div className="p-2.5 rounded-xl bg-[#FAF9F5] dark:bg-[#232926] border border-[#E5E1D8] dark:border-[#2C3330] shrink-0 mt-0.5">
                  {meta.icon}
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${meta.badge}`}>
                      {meta.label}
                    </span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${priorityMeta.badge} flex items-center gap-1`}>
                      {priorityMeta.icon}
                      {priorityMeta.label}
                    </span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                      rec.status === 'ACTIVE'
                        ? 'bg-[#F0F5F2] dark:bg-[#1A3326] text-[#3F7D5A] dark:text-[#74D5A4] border border-[#C2D9CD] dark:border-[#2C5242]'
                        : rec.status === 'IN_PROGRESS'
                        ? 'bg-[#EBF2EE] dark:bg-[#1A3326] text-[#174A3A] dark:text-[#74D5A4] border border-[#D5E3DB] dark:border-[#2C5242]'
                        : 'bg-[#FAF9F5] dark:bg-[#232926] text-[#73716B] dark:text-[#9DA39F] border border-[#E5E1D8] dark:border-[#2C3330]'
                    }`}>
                      {rec.status}
                    </span>
                  </div>

                  <h4 className="text-sm font-bold text-[#252525] dark:text-white mt-1.5">{rec.title}</h4>
                  <p className="text-xs text-[#73716B] dark:text-[#9DA39F] mt-1 leading-relaxed">{rec.description}</p>

                  {/* Why this recommendation - Evidence */}
                  <div className="mt-3 p-3 rounded-lg bg-[#FAF9F5] dark:bg-[#151817] border border-[#E5E1D8] dark:border-[#2C3330]">
                    <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#52504B] dark:text-[#B8B4AA] mb-1.5">
                      <Target className="w-3 h-3 text-[#174A3A] dark:text-[#74D5A4]" />
                      <span>Why you received this</span>
                    </div>
                    <p className="text-xs text-[#52504B] dark:text-[#B8B4AA] leading-relaxed">
                      This recommendation was generated based on your current academic and attendance indicators.
                    </p>
                  </div>

                  {/* Suggested Next Action */}
                  <div className="mt-3 p-3 rounded-lg bg-[#EBF2EE] dark:bg-[#1A3326] border border-[#D5E3DB] dark:border-[#2C5242]">
                    <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#174A3A] dark:text-[#74D5A4] mb-1.5">
                      <Flag className="w-3 h-3" />
                      <span>Suggested Next Action</span>
                    </div>
                    <p className="text-xs text-[#174A3A] dark:text-[#74D5A4] leading-relaxed font-medium">
                      {primaryAction}
                    </p>
                  </div>

                  {/* Responsible Department */}
                  <div className="mt-3 p-3 rounded-lg bg-[#F5F2EC] dark:bg-[#232926] border border-[#E5E1D8] dark:border-[#2C3330]">
                    <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#D97757] dark:text-[#FFA382] mb-1.5">
                      <Building2 className="w-3 h-3" />
                      <span>Responsible Support</span>
                    </div>
                    <p className="text-xs text-[#D97757] dark:text-[#FFA382] leading-relaxed">
                      {meta.department}
                    </p>
                  </div>
                </div>
              </div>

              {/* Status Action Buttons */}
              {canUpdateStatus && (
                <div className="flex flex-col items-center space-y-1.5 shrink-0 self-start">
                  {rec.status !== 'COMPLETED' ? (
                    <>
                      {rec.status !== 'IN_PROGRESS' && (
                        <button
                          onClick={() => handleStatusChange(rec.id, 'IN_PROGRESS')}
                          disabled={updatingId === rec.id}
                          className="px-3 py-1.5 rounded-lg border border-[#E5E1D8] dark:border-[#2C3330] text-[11px] font-semibold text-[#174A3A] dark:text-[#74D5A4] hover:bg-[#FAF9F5] dark:hover:bg-[#232926] transition-colors flex items-center space-x-1 cursor-pointer min-h-[36px] min-w-[120px] justify-center"
                        >
                          <Clock className="w-3 h-3 text-[#174A3A] dark:text-[#74D5A4]" />
                          <span>In Progress</span>
                        </button>
                      )}
                      <button
                        onClick={() => handleStatusChange(rec.id, 'COMPLETED')}
                        disabled={updatingId === rec.id}
                        className="px-3 py-1.5 rounded-lg bg-[#3F7D5A] text-white text-[11px] font-bold hover:bg-[#326448] shadow-xs transition-all flex items-center space-x-1 cursor-pointer min-h-[36px] min-w-[120px] justify-center"
                      >
                        <CheckCircle2 className="w-3 h-3" />
                        <span>Done</span>
                      </button>
                    </>
                  ) : (
                    <button
                      onClick={() => handleStatusChange(rec.id, 'ACTIVE')}
                      disabled={updatingId === rec.id}
                      className="px-2.5 py-1 text-[11px] text-[#D97757] hover:underline cursor-pointer min-h-[36px] min-w-[120px]"
                    >
                      Reopen
                    </button>
                  )}
                </div>
              )}
            </div>

            {rec.generatedAt && (
              <div className="text-[10px] text-[#73716B] dark:text-[#9DA39F] mt-3 pt-2 border-t border-[#E5E1D8] dark:border-[#2C3330] flex items-center justify-between font-mono">
                <span>Generated: {new Date(rec.generatedAt).toLocaleDateString()}</span>
                <span>Ref ID: #{rec.id}</span>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}