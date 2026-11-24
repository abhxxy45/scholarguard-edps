import React from 'react';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Doughnut } from 'react-chartjs-2';

ChartJS.register(ArcElement, Tooltip, Legend);

export default function RiskDistributionChart({ distribution, riskDistribution, title = 'Dropout Risk Distribution' }) {
  const dist = distribution || riskDistribution;
  if (!dist) {
    return (
      <div className="flex items-center justify-center h-56 text-xs text-slate-400">
        No risk distribution data available
      </div>
    );
  }

  const low = dist.lowRiskCount ?? dist.lowRisk ?? 0;
  const medium = dist.mediumRiskCount ?? dist.moderateRisk ?? 0;
  const high = dist.highRiskCount ?? dist.highRisk ?? 0;
  const unassessed = dist.unassessedCount ?? dist.unpredicted ?? 0;
  const total = low + medium + high + unassessed;

  if (total === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-56 text-xs text-slate-400 space-y-1">
        <span className="font-semibold text-slate-600">No Student Records Found</span>
        <span>Run ML predictions to populate risk distribution</span>
      </div>
    );
  }

  const data = {
    labels: ['Low Risk', 'Medium Risk', 'High Risk', 'Unassessed'],
    datasets: [
      {
        data: [low, medium, high, unassessed],
        backgroundColor: [
          '#3F7D5A', // Low Risk (Forest Sage)
          '#C58A2A', // Medium Risk (Warm Amber)
          '#B84A4A', // High Risk (Institutional Crimson)
          '#E5E1D8'  // Unassessed (Warm Border tone)
        ],
        borderColor: '#FFFFFF',
        borderWidth: 2,
        hoverOffset: 6
      }
    ]
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '72%',
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          boxWidth: 12,
          padding: 14,
          font: { size: 11, weight: '600', family: 'Inter, system-ui' },
          color: '#73716B'
        }
      },
      tooltip: {
        backgroundColor: '#174A3A',
        titleColor: '#FFFFFF',
        bodyColor: '#DFECE5',
        borderColor: '#1E5846',
        borderWidth: 1,
        padding: 10,
        cornerRadius: 8,
        callbacks: {
          label: (context) => {
            const count = context.raw || 0;
            const pct = total > 0 ? ((count / total) * 100).toFixed(1) : 0;
            return ` ${context.label}: ${count} student(s) (${pct}%)`;
          }
        }
      }
    }
  };

  return (
    <div className="relative flex flex-col items-center justify-center">
      <div className="w-full h-64 relative">
        <Doughnut data={data} options={options} />
        {/* Center Text with total student count */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none pb-10">
          <span className="text-3xl font-black tracking-tight text-[#252525]">{total}</span>
          <span className="text-[10px] font-bold text-[#73716B] uppercase tracking-wider">Students</span>
        </div>
      </div>
    </div>
  );
}
