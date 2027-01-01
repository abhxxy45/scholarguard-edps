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
      <div className="flex flex-col items-center justify-center h-64 text-xs text-[#666666] text-[#666666] space-y-1">
        <span className="font-semibold text-[#52504B] text-[#666666]">No Semester Results Recorded</span>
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
        backgroundColor: '#6D001A',
        borderColor: '#3A000D',
        borderWidth: 1,
        borderRadius: 6,
        maxBarThickness: 42
      },
      {
        label: 'CGPA (Cumulative GPA)',
        data: cgpaData,
        backgroundColor: '#850020',
        borderColor: '#6D001A',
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
        ticks: { font: { size: 11, weight: '600' }, color: '#666666' }
      },
      y: {
        beginAtZero: true,
        max: 10,
        grid: { color: '#E5E5E5' },
        ticks: { stepSize: 2, font: { size: 10 }, color: '#666666' }
      }
    }
  };

  return (
    <div className="w-full h-64">
      <Bar data={data} options={options} />
    </div>
  );
}


