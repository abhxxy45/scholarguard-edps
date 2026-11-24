import React, { useState, useEffect } from 'react';
import predictionApi from '../../api/predictionApi';
import { X, Loader2 } from 'lucide-react';

export default function PredictionHistoryModal({ isOpen, onClose, studentId, studentName }) {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen && studentId) {
      loadHistory();
    }
  }, [isOpen, studentId]);

  const loadHistory = async () => {
    setLoading(true);
    try {
      const data = await predictionApi.getPredictionHistory(studentId);
      setHistory(data || []);
    } catch (err) {
      console.error('Failed to load prediction history:', err);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] overflow-y-auto bg-[#252525]/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#FFFFFF] dark:bg-[#1A1F1D] rounded-2xl shadow-xl max-w-2xl w-full overflow-hidden border border-[#E5E1D8] dark:border-[#2C3330] animate-in fade-in zoom-in-95 duration-200">
        <div className="bg-[#174A3A] px-6 py-5 text-white flex items-center justify-between">
          <div>
            <h3 className="font-bold text-lg text-white">Dropout Risk Evaluation History</h3>
            <p className="text-xs text-[#FAF9F5]/80">
              Student: <strong className="text-white">{studentName}</strong> (ID: #{studentId})
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label="Close modal"
            className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-white/40"
          >
            <X className="w-5 h-5 stroke-[2]" />
          </button>
        </div>

        <div className="p-6 max-h-[70vh] overflow-y-auto bg-[#FFFFFF] dark:bg-[#1A1F1D]">
          {loading ? (
            <div className="p-8 text-center text-[#73716B] dark:text-[#9DA39F] flex items-center justify-center gap-2">
              <Loader2 className="w-5 h-5 animate-spin text-[#174A3A] dark:text-[#74D5A4] stroke-[2]" />
              <span>Loading prediction trajectory...</span>
            </div>
          ) : history.length === 0 ? (
            <div className="p-8 text-center text-[#73716B] dark:text-[#9DA39F]">No prior predictions on record.</div>
          ) : (
            <div className="relative border-l-2 border-[#E5E1D8] dark:border-[#2C3330] ml-4 space-y-6">
              {history.map((h) => {
                const rawProb = h.dropout_probability;
                const prob = (() => {
                  if (rawProb == null) return null;
                  const p = parseFloat(rawProb);
                  if (isNaN(p)) return null;
                  return (p > 1.0 ? p : p * 100).toFixed(1);
                })();
                const isHigh = h.risk_category === 'HIGH';
                const isMed = h.risk_category === 'MEDIUM';

                return (
                  <div key={h.id} className="relative pl-6">
                    {/* Timeline Node */}
                    <div
                      className={`absolute -left-[9px] top-1.5 w-4 h-4 rounded-full border-2 border-white dark:border-[#1A1F1D] shadow-sm ${
                        isHigh ? 'bg-[#B84A4A]' : isMed ? 'bg-[#C58A2A]' : 'bg-[#3F7D5A]'
                      }`}
                    />

                    <div className="bg-[#FAF9F5] dark:bg-[#202623] border border-[#E5E1D8] dark:border-[#2C3330] rounded-xl p-4 shadow-sm hover:bg-[#F2EFE9] dark:hover:bg-[#262E2A] transition-colors">
                      <div className="flex flex-wrap items-start justify-between gap-y-1 gap-x-2">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                          <span
                            className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${
                              isHigh
                                ? 'bg-[#B84A4A]/10 text-[#B84A4A] dark:text-[#FFA3A3] border-[#B84A4A]/30 dark:border-[#5C2A2A]'
                                : isMed
                                ? 'bg-[#C58A2A]/10 text-[#C58A2A] dark:text-[#F3C474] border-[#C58A2A]/30 dark:border-[#59421A]'
                                : 'bg-[#3F7D5A]/10 text-[#3F7D5A] dark:text-[#74D5A4] border-[#3F7D5A]/30 dark:border-[#2F6B57]'
                            }`}
                          >
                            {h.risk_category} RISK ({prob == null ? 'N/A' : `${prob}%`})
                          </span>
                          <span className="text-[11px] font-mono text-[#73716B] dark:text-[#9DA39F]">
                            {h.model_version}
                          </span>
                        </div>
                        <span className="text-xs text-[#73716B] dark:text-[#9DA39F]">
                          {new Date(h.prediction_date).toLocaleString()}
                        </span>
                      </div>

                      {h.notes && (
                        <p className="text-xs text-[#252525] dark:text-[#EBE8E1] mt-2">
                          {h.notes}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="px-6 py-4 bg-[#FAF9F5] dark:bg-[#202623] border-t border-[#E5E1D8] dark:border-[#2C3330] flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-[#73716B] dark:text-[#9DA39F] hover:text-[#252525] dark:hover:text-white rounded-xl hover:bg-[#E5E1D8]/40 dark:hover:bg-[#2C3330] transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
