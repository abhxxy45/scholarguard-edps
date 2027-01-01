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
        borderColor: '#6D001A', // Primary Burgundy
        backgroundColor: 'rgba(109, 0, 26, 0.08)',
        fill: true,
        tension: 0.35,
        pointBackgroundColor: '#6D001A',
        pointBorderColor: '#FFFFFF',
        pointBorderWidth: 2,
        pointRadius: 5,
        pointHoverRadius: 7,
        borderWidth: 2.5
      },
      {
        label: 'CGPA (Cumulative GPA)',
        data: cgpaData,
        borderColor: '#850020', // Burgundy hover
        backgroundColor: 'rgba(133, 0, 32, 0.06)',
        fill: true,
        tension: 0.35,
        pointBackgroundColor: '#850020',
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
          color: '#666666'
        }
      },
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
        ticks: { font: { size: 11, weight: '600' }, color: '#666666' }
      },
      y: {
        min: 0,
        max: 10,
        grid: { color: '#E5E5E5' },
        ticks: { stepSize: 2, font: { size: 10 }, color: '#666666' }
      }
    }
  };

  return (
    <div className="w-full h-64">
      <Line data={data} options={options} />
    </div>
  );
}


