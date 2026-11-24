import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Doughnut, Bar } from 'react-chartjs-2';
import { PieChart, TrendingUp, AlertTriangle } from 'lucide-react';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

export default function AnalyticsPreviewChart() {
  // Institutional chart data
  const riskDistributionData = {
    labels: ['Low Risk (Safe)', 'Medium Risk (Monitor)', 'High Risk (Intervention Needed)', 'Critical'],
    datasets: [
      {
        data: [68, 18, 10, 4],
        backgroundColor: [
          '#3F7D5A', // Low Risk
          '#C58A2A', // Medium Risk
          '#D97757', // Accent Terracotta
          '#B84A4A', // High Risk
        ],
        borderColor: '#ffffff',
        borderWidth: 2,
        hoverOffset: 6,
      },
    ],
  };

  const featureImpactData = {
    labels: ['Low Attendance (<75%)', 'Midterm CGPA Drop', 'Fee Arrears', 'Assignment Submissions', 'Commute Distance'],
    datasets: [
      {
        label: 'Predictive Feature Importance Index (%)',
        data: [34, 28, 16, 14, 8],
        backgroundColor: [
          '#174A3A',
          '#2F6B57',
          '#D97757',
          '#3F7D5A',
          '#C58A2A',
        ],
        borderRadius: 4,
      },
    ],
  };

  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          boxWidth: 12,
          font: { size: 11, family: 'Inter' },
          color: '#73716B',
        },
      },
      tooltip: {
        backgroundColor: '#174A3A',
        titleColor: '#FFFFFF',
        bodyColor: '#FAF9F5',
        borderColor: '#2F6B57',
        borderWidth: 1,
        callbacks: {
          label: (context) => ` ${context.label}: ${context.raw}% students`,
        },
      },
    },
    cutout: '72%',
  };

  const barOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        backgroundColor: '#174A3A',
        titleColor: '#FFFFFF',
        bodyColor: '#FAF9F5',
        borderColor: '#2F6B57',
        borderWidth: 1,
        callbacks: {
          label: (context) => ` Impact Weight: ${context.raw}%`,
        },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        max: 40,
        grid: {
          color: '#E5E1D8',
        },
        ticks: {
          font: { size: 10 },
          color: '#73716B',
          callback: (value) => `${value}%`,
        },
      },
      x: {
        grid: { display: false },
        ticks: {
          font: { size: 10 },
          color: '#73716B',
        },
      },
    },
  };

  return (
    <div className="my-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6">
        <div>
          <span className="text-[10px] font-bold text-[#73716B] uppercase tracking-wider">
            Visualization Subsystem Ready
          </span>
          <h2 className="text-2xl font-bold text-[#252525]">
            Predictive Visualizations & Analytics
          </h2>
          <p className="text-xs text-[#73716B] mt-1">
            Integrated via React-Chartjs-2. Ready for ML risk scoring and student trajectory metrics.
          </p>
        </div>
        <div className="mt-3 sm:mt-0 flex items-center space-x-2 text-xs font-medium text-[#3F7D5A] bg-[#F0F5F2] border border-[#C2D9CD] px-3 py-1.5 rounded-lg">
          <TrendingUp className="w-4 h-4 text-[#3F7D5A]" />
          <span>Rendering Engine Verified</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Risk Distribution Doughnut Chart */}
        <div className="lg:col-span-5 bg-white p-6 rounded-xl border border-[#E5E1D8] shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2">
              <div className="p-1.5 bg-[#FAF9F5] border border-[#E5E1D8] rounded-lg text-[#174A3A]">
                <PieChart className="w-4 h-4" />
              </div>
              <h3 className="text-sm font-bold text-[#252525]">
                Student Risk Tier Classification
              </h3>
            </div>
            <span className="text-[10px] bg-[#FAF9F5] text-[#73716B] border border-[#E5E1D8] px-2 py-0.5 rounded font-mono font-medium">
              Live Preview
            </span>
          </div>

          <div className="h-64 relative flex items-center justify-center">
            <Doughnut data={riskDistributionData} options={doughnutOptions} />
            <div className="absolute flex flex-col items-center pointer-events-none">
              <span className="text-2xl font-extrabold text-[#252525]">100%</span>
              <span className="text-xs text-[#73716B] font-medium">Cohort Sample</span>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-[#E5E1D8] grid grid-cols-2 gap-2 text-center text-xs">
            <div className="p-2 rounded-lg bg-[#F0F5F2] text-[#3F7D5A] font-semibold border border-[#C2D9CD]">
              Safe: 68%
            </div>
            <div className="p-2 rounded-lg bg-[#FAF0F0] text-[#B84A4A] font-semibold border border-[#F0D5D5]">
              Needs Help: 14%
            </div>
          </div>
        </div>

        {/* Feature Importance Bar Chart */}
        <div className="lg:col-span-7 bg-white p-6 rounded-xl border border-[#E5E1D8] shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2">
              <div className="p-1.5 bg-[#FDF6F3] border border-[#F3CFC4] rounded-lg text-[#D97757]">
                <AlertTriangle className="w-4 h-4" />
              </div>
              <h3 className="text-sm font-bold text-[#252525]">
                Machine Learning Predictive Factor Weights
              </h3>
            </div>
            <span className="text-xs bg-[#FAF9F5] text-[#252525] px-2 py-0.5 rounded border border-[#E5E1D8] font-semibold">
              Scikit-Learn Features
            </span>
          </div>

          <div className="h-64">
            <Bar data={featureImpactData} options={barOptions} />
          </div>

          <div className="mt-4 pt-4 border-t border-[#E5E1D8] flex flex-wrap items-center justify-between gap-2 text-xs text-[#73716B]">
            <span>Primary Driver: <strong className="text-[#252525] font-semibold">Attendance & CGPA Trends</strong></span>
            <span className="font-mono text-[#252525] bg-[#FAF9F5] border border-[#E5E1D8] px-2 py-0.5 rounded">Chart.js 4.4+</span>
          </div>
        </div>
      </div>
    </div>
  );
}
