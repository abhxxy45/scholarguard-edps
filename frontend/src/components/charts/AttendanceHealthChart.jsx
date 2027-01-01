import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';
import { Bar } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

export default function AttendanceHealthChart({
  goodCount = 0,
  warningCount = 0,
  criticalCount = 0,
  averageAttendance = 0
}) {
  const total = goodCount + warningCount + criticalCount;

  if (total === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-56 text-xs text-slate-400 space-y-1">
        <span className="font-semibold text-slate-600">No Attendance Records Recorded</span>
        <span>Faculty attendance entries will populate this chart</span>
      </div>
    );
  }

  const data = {
    labels: ['Good (≥75%)', 'Warning (60-74%)', 'Critical (<60%)'],
    datasets: [
      {
        label: 'Number of Student Records',
        data: [goodCount, warningCount, criticalCount],
        backgroundColor: [
          '#3F7D5A', // Good
          '#C58A2A', // Warning
          '#B84A4A'  // Critical
        ],
        borderColor: [
          '#6D001A',
          '#A67320',
          '#9E3B3B'
        ],
        borderWidth: 1,
        borderRadius: 8
      }
    ]
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#6D001A',
        titleColor: '#FFFFFF',
        bodyColor: '#F8E9ED',
        borderColor: '#850020',
        borderWidth: 1,
        padding: 10,
        cornerRadius: 8,
        callbacks: {
          afterLabel: (context) => {
            const count = context.raw || 0;
            const pct = total > 0 ? ((count / total) * 100).toFixed(1) : 0;
            return `Share of Cohort: ${pct}%`;
          }
        }
      }
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { font: { size: 10, weight: '600' }, color: '#666666' }
      },
      y: {
        beginAtZero: true,
        grid: { color: '#E5E5E5' },
        ticks: { precision: 0, font: { size: 10 }, color: '#666666' }
      }
    }
  };

  return (
    <div className="w-full h-56 flex flex-col justify-between">
      <div className="flex items-center justify-between text-xs px-1 mb-2">
        <span className="text-[#666666] font-medium">Cohort Average:</span>
        <span className="font-extrabold text-[#6D001A] bg-[#F8E9ED] px-2.5 py-0.5 rounded-lg border border-[#D5E3DB]">
          {averageAttendance}%
        </span>
      </div>
      <div className="h-48">
        <Bar data={data} options={options} />
      </div>
    </div>
  );
}


