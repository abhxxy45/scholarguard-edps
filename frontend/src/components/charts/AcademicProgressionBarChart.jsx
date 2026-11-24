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

export default function AcademicProgressionBarChart({ semesterResults = [] }) {
  if (!semesterResults || semesterResults.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-xs text-[#73716B] dark:text-[#9DA39F] space-y-1">
        <span className="font-semibold text-[#52504B] dark:text-[#B8B4AA]">No Semester Results Recorded</span>
        <span>Semester grade points will appear here once examinations are completed</span>
      </div>
    );
  }

  const sorted = [...semesterResults].sort((a, b) => a.semesterNumber - b.semesterNumber);
  const labels = sorted.map((result) => `Sem ${result.semesterNumber}`);
  const sgpaData = sorted.map((result) => (result.sgpa != null ? Number(result.sgpa) : null));
  const cgpaData = sorted.map((result) => (result.cgpa != null ? Number(result.cgpa) : null));

  const data = {
    labels,
    datasets: [
      {
        label: 'SGPA (Term GPA)',
        data: sgpaData,
        backgroundColor: '#174A3A',
        borderColor: '#10352A',
        borderWidth: 1,
        borderRadius: 6,
        maxBarThickness: 42
      },
      {
        label: 'CGPA (Cumulative GPA)',
        data: cgpaData,
        backgroundColor: '#D97757',
        borderColor: '#BF6345',
        borderWidth: 1,
        borderRadius: 6,
        maxBarThickness: 42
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
            const semester = sorted[context.dataIndex];
            if (semester && semester.creditsEarned != null) {
              return `Credits Earned: ${semester.creditsEarned}`;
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
        beginAtZero: true,
        max: 10,
        grid: { color: '#E5E1D8' },
        ticks: { stepSize: 2, font: { size: 10 }, color: '#73716B' }
      }
    }
  };

  return (
    <div className="w-full h-64">
      <Bar data={data} options={options} />
    </div>
  );
}
