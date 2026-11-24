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

export default function DepartmentBarChart({ departmentStats = [] }) {
  if (!departmentStats || departmentStats.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 text-xs text-slate-400">
        No department enrollment statistics available
      </div>
    );
  }

  const labels = departmentStats.map((d) => d.departmentCode || d.departmentName || 'Dept');
  const totalStudents = departmentStats.map((d) => d.totalStudents ?? 0);
  const highRiskStudents = departmentStats.map((d) => d.highRiskCount ?? d.highRiskStudents ?? 0);

  const data = {
    labels,
    datasets: [
      {
        label: 'Total Students',
        data: totalStudents,
        backgroundColor: '#174A3A', // Primary Forest Green
        borderColor: '#10352A',
        borderWidth: 1,
        borderRadius: 6
      },
      {
        label: 'High Risk Students',
        data: highRiskStudents,
        backgroundColor: '#B84A4A', // Institutional High Risk Crimson
        borderColor: '#9E3B3B',
        borderWidth: 1,
        borderRadius: 6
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
          afterBody: (tooltipItems) => {
            const index = tooltipItems[0].dataIndex;
            const item = departmentStats[index];
            if (item && item.departmentName) {
              return `Program: ${item.departmentName}`;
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
        grid: { color: '#E5E1D8' },
        ticks: { precision: 0, font: { size: 10 }, color: '#73716B' }
      }
    }
  };

  return (
    <div className="w-full h-64">
      <Bar data={data} options={options} />
    </div>
  );
}
