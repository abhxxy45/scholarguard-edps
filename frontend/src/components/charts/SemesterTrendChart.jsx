import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler);

export default function SemesterTrendChart({ semesterTrends = [] }) {
  if (!semesterTrends || semesterTrends.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-xs text-slate-400 space-y-1">
        <span className="font-semibold text-slate-600">No Semester Results Recorded</span>
        <span>Semester grade points will appear here once examinations are completed</span>
      </div>
    );
  }

  const sorted = [...semesterTrends].sort((a, b) => a.semesterNumber - b.semesterNumber);
  const labels = sorted.map((s) => `Sem ${s.semesterNumber}`);
  const sgpaData = sorted.map((s) => s.sgpa);
  const cgpaData = sorted.map((s) => s.cgpa);

  const data = {
    labels,
    datasets: [
      {
        label: 'SGPA (Term GPA)',
        data: sgpaData,
        borderColor: '#174A3A', // Primary Forest Green
        backgroundColor: 'rgba(23, 74, 58, 0.08)',
        fill: true,
        tension: 0.35,
        pointBackgroundColor: '#174A3A',
        pointBorderColor: '#FFFFFF',
        pointBorderWidth: 2,
        pointRadius: 5,
        pointHoverRadius: 7,
        borderWidth: 2.5
      },
      {
        label: 'CGPA (Cumulative GPA)',
        data: cgpaData,
        borderColor: '#D97757', // Accent Terracotta
        backgroundColor: 'rgba(217, 119, 87, 0.06)',
        fill: true,
        tension: 0.35,
        pointBackgroundColor: '#D97757',
        pointBorderColor: '#FFFFFF',
        pointBorderWidth: 2,
        pointRadius: 5,
        pointHoverRadius: 7,
        borderWidth: 2.5,
        borderDash: [5, 4]
      }
    ]
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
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
          afterLabel: (context) => {
            const sem = sorted[context.dataIndex];
            if (sem && sem.creditsEarned) {
              return `Credits Earned: ${sem.creditsEarned}`;
            }
            return '';
          }
        }
      }
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { font: { size: 11, weight: '600' }, color: '#73716B' }
      },
      y: {
        min: 0,
        max: 10,
        grid: { color: '#E5E1D8' },
        ticks: { stepSize: 2, font: { size: 10 }, color: '#73716B' }
      }
    }
  };

  return (
    <div className="w-full h-64">
      <Line data={data} options={options} />
    </div>
  );
}
