import React, { useState } from 'react';
import predictionApi from '../../api/predictionApi';
import {
  Sparkles,
  AlertTriangle,
  CheckCircle,
  AlertCircle,
  RotateCcw,
  History,
  Activity,
  Zap
} from 'lucide-react';

export default function PredictionCard({
  prediction,
  initialPrediction,
  studentId,
  isStaff = false,
  canRunPrediction = false,
  onPredictionUpdated,
  onPredictionRun,
  onViewHistory
}) {
  const [running, setRunning] = useState(false);
  const [error, setError] = useState('');

  const activePrediction = prediction || initialPrediction;
  const allowRun = isStaff || canRunPrediction;
  const notifyUpdated = onPredictionUpdated || onPredictionRun;

  const handleTriggerPrediction = async () => {
    if (!studentId) return;
    setRunning(true);
    setError('');
    try {
      const updated = await predictionApi.predictStudentRisk(studentId);
      if (notifyUpdated) {
        notifyUpdated(updated);
      }
    } catch (err) {
      console.error('Trigger prediction failed:', err);
      const msg = err.response?.data?.message || err.message || 'Prediction service error.';
      setError(msg);
    } finally {
      setRunning(false);
    }
  };

  const getRiskStyles = (cat) => {
    switch (cat) {
      case 'LOW':
        return {
          title: 'LOW DROPOUT RISK',
          badge: 'bg-[#DFECE5] text-[#3F7D5A] border-[#C2D9CD]',
          iconBg: 'bg-[#3F7D5A]',
          barColor: 'bg-[#3F7D5A]',
          borderColor: 'border-[#C2D9CD]',
          icon: CheckCircle,
          subtext: 'Student demonstrates positive academic progress and minimal dropout vulnerability.'
        };
      case 'MEDIUM':
        return {
          title: 'MODERATE DROPOUT RISK',
          badge: 'bg-[#F5EAD4] text-[#C58A2A] border-[#ECD09D]',
          iconBg: 'bg-[#C58A2A]',
          barColor: 'bg-[#C58A2A]',
          borderColor: 'border-[#ECD09D]',
          icon: AlertCircle,
          subtext: 'Student exhibits emerging academic or engagement deficits. Proactive monitoring advised.'
        };
      case 'HIGH':
        return {
          title: 'HIGH DROPOUT RISK',
          badge: 'bg-[#F5DCDC] text-[#B84A4A] border-[#EABBBB]',
          iconBg: 'bg-[#B84A4A]',
          barColor: 'bg-[#B84A4A]',
          borderColor: 'border-[#EABBBB]',
          icon: AlertTriangle,
          subtext: 'Critical risk signals detected across multiple factors. Immediate intervention recommended.'
        };
      default:
        return {
          title: 'PENDING ASSESSMENT',
          badge: 'bg-[#FAF9F5] text-[#73716B] border-[#E5E1D8]',
          iconBg: 'bg-[#174A3A]',
          barColor: 'bg-[#E5E1D8]',
          borderColor: 'border-[#E5E1D8]',
          icon: Activity,
          subtext: 'No active prediction generated yet.'
        };
    }
  };

  const rawRisk = activePrediction?.riskCategory || activePrediction?.risk_category || null;
  const styles = getRiskStyles(rawRisk);
  const RiskIcon = styles.icon;

  const rawProb = activePrediction?.dropoutProbability ?? activePrediction?.dropout_probability;
  const probPercent = (() => {
    if (rawProb == null) return null;
    const p = parseFloat(rawProb);
    if (isNaN(p)) return null;
    return p > 1.0 ? p : p * 100;
  })();
  const prob = probPercent == null ? null : probPercent.toFixed(1);

  const modelVersion = activePrediction?.modelVersion || activePrediction?.model_version || null;
  const featJson = activePrediction?.featureImportanceJson || activePrediction?.feature_importance_json;
  const predictionDate = activePrediction?.predictionDate || activePrediction?.prediction_date;

  let featureItems = [];
  if (featJson) {
    try {
      featureItems = typeof featJson === 'string' ? JSON.parse(featJson) : featJson;
    } catch (e) {
      featureItems = [];
    }
  }

  return (
    <div className={`edps-card border ${styles.borderColor} overflow-hidden transition-all duration-200`}>
      {/* Header Banner */}
      <div className="p-5 pb-4 flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E1D8] bg-[#FAF9F5]">
        <div className="flex items-center space-x-3.5">
          <div className={`w-10 h-10 rounded-lg ${styles.iconBg} text-white flex items-center justify-center font-bold text-lg shadow-xs`}>
            <RiskIcon className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${styles.badge}`}>
                {styles.title}
              </span>
              <span className="text-[11px] font-mono text-[#73716B] bg-white px-2 py-0.5 rounded border border-[#E5E1D8]">
                {modelVersion}
              </span>
            </div>
            <p className="text-xs text-[#73716B] mt-0.5">{styles.subtext}</p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center space-x-2">
          {onViewHistory && (
            <button
              onClick={onViewHistory}
              className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-white border border-[#E5E1D8] text-[#252525] hover:bg-[#FAF9F5] shadow-2xs transition-all flex items-center space-x-1"
            >
              <History className="w-3.5 h-3.5 text-[#73716B]" />
              <span>Audit History</span>
            </button>
          )}

          {allowRun && (
            <button
              onClick={handleTriggerPrediction}
              disabled={running}
              className="px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-[#174A3A] hover:bg-[#1E5846] text-white shadow-2xs transition-all flex items-center space-x-1.5 disabled:opacity-50"
            >
              {running ? (
                <>
                  <RotateCcw className="animate-spin h-3.5 w-3.5 text-white" />
                  <span>Computing Risk...</span>
                </>
              ) : (
                <>
                  <Zap className="w-3.5 h-3.5 text-[#D97757]" />
                  <span>Re-Run Prediction</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="mx-6 mt-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
          {error}
        </div>
      )}

      {/* Main Stats Grid */}
      <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Probability Meter */}
        <div className="bg-[#FAF9F5] rounded-2xl p-5 border border-[#E5E1D8] shadow-2xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-xs font-semibold text-[#73716B] uppercase tracking-wider mb-1">
              <span>KNN Dropout Risk Score</span>
              <span className="font-mono text-[#73716B]">Risk Score</span>
            </div>
            <div className="text-4xl font-black text-[#252525] mt-2">
              {prob == null ? '—' : `${prob}%`}
            </div>
          </div>

          <div className="mt-4">
            <div className="w-full bg-[#E5E1D8] rounded-full h-3 overflow-hidden">
              <div
                className={`h-full rounded-full ${styles.barColor} transition-all duration-700`}
                style={{ width: `${prob == null ? 0 : Math.min(parseFloat(prob), 100)}%` }}
              />
            </div>
            <div className="flex justify-between text-[10px] text-[#73716B] mt-1.5 font-semibold">
              <span>0% (Low)</span>
              <span>35% (Medium)</span>
              <span>65% (High)</span>
              <span>100%</span>
            </div>
          </div>
        </div>

        {/* Feature Contribution Breakdown */}
        <div className="bg-white rounded-2xl p-5 border border-[#E5E1D8] shadow-2xs md:col-span-2">
          <div className="flex items-center justify-between mb-3">
            <h4 className="font-bold text-[#252525] text-xs uppercase tracking-wider">
              Primary Dropout Risk Factor Attribution
            </h4>
            <span className="text-[11px] text-[#73716B]">KNN model feature contributions</span>
          </div>

          {featureItems && featureItems.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {featureItems.map((item, idx) => (
                <div
                  key={idx}
                  className={`p-2.5 rounded-xl border text-xs flex items-center justify-between ${
                    item.severity === 'HIGH'
                      ? 'bg-[#FAF0F0] border-[#EABBBB] text-[#B84A4A]'
                      : item.severity === 'MEDIUM'
                      ? 'bg-[#FAF4E8] border-[#ECD09D] text-[#C58A2A]'
                      : 'bg-[#F0F5F2] border-[#C2D9CD] text-[#3F7D5A]'
                  }`}
                >
                  <div>
                    <span className="font-bold">{item.factor}:</span>{' '}
                    <span className="text-[11px] text-slate-600">{item.detail}</span>
                  </div>
                  <span className="font-mono font-bold text-[11px] ml-2 shrink-0">
                    {item.value}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-xs text-slate-400 italic p-4 text-center">
              Risk factor breakdown based on student attendance, backlog history, continuous evaluation marks, and socioeconomic profile.
            </div>
          )}

          {predictionDate && (
            <div className="text-[11px] text-slate-400 text-right mt-3">
              Last assessed: {new Date(predictionDate).toLocaleString([], { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
