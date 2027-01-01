import React, { useMemo } from 'react';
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

/**
 * Monthly performance bar chart.
 * Green bars = attendance percentage, Red bars = CGPA.
 * Null (unavailable) values are distinguished from zero and are not plotted.
 */
export default function MonthlyPerformanceChart({
  data = [],
  height = 320
}) {
  // Group by month. Each student-month row contributes attendance (green) and/or CGPA (red).
  const byMonth = useMemo(() => {
    const grouped = new Map();
    data.forEach((row) => {
      const month = row.month || 'N/A';
      if (!grouped.has(month)) {
        grouped.set(month, { attendance: null, cgpa: null, label: month, students: [] });
      }
      const cell = grouped.get(month);
      cell.students.push(row);
      if (row.attendancePercentage != null) {
        cell.attendance = row.attendancePercentage;
      }
      if (row.cgpa != null) {
        cell.cgpa = row.cgpa;
      }
    });
    return Array.from(grouped.values());
  }, [data]);

  if (!byMonth || byMonth.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-xs text-[#666666]">
        <div className="w-8 h-8 rounded-full bg-[#E5E5E5] flex items-center justify-center text-[#A3A3A3] mb-2">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
        </div>
        <p className="text-[11px] font-medium">No monthly performance data available</p>
      </div>
    );
  }

  const labels = byMonth.map((c) => c.label);
  const attendanceData = byMonth.map((c) => (c.attendance != null ? Number(c.attendance) : null));
  const cgpaData = byMonth.map((c) => (c.cgpa != null ? Number(c.cgpa) * 10 : null)); // scale CGPA 0-10 -> 0-100 for shared axis

  const dataObj = {
    labels,
    datasets: [
      {
        label: 'Attendance %',
        data: attendanceData,
        backgroundColor: '#3F7D5A', // green
        borderColor: '#2F5E44',
        borderWidth: 1,
        borderRadius: 5,
        stack: 'combined'
      },
      {
        label: 'CGPA (x10 scale)',
        data: cgpaData,
        backgroundColor: '#B84A4A', // red
        borderColor: '#9E3B3B',
        borderWidth: 1,
        borderRadius: 5,
        stack: 'combined'
      }
    ]
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    animation: {
      duration: 800,
      easing: 'easeInOutQuart'
    },
    plugins: {
      legend: {
        position: 'top',
        labels: {
          boxWidth: 14,
          padding: 16,
          font: { size: 11, weight: '600', family: 'Inter, system-ui' },
          color: '#666666'
        }
      },
      tooltip: {
        backgroundColor: '#171717',
        titleColor: '#FFFFFF',
        bodyColor: '#F7F5F5',
        borderColor: '#6D001A',
        borderWidth: 1,
        padding: 12,
        cornerRadius: 10,
        displayColors: false,
        mode: 'index',
        intersect: false,
        callbacks: {
          title: (items) => {
            if (!items || items.length === 0) return '';
            return items[0].label || 'Month';
          },
          label: (ctx) => {
            const row = byMonth[ctx.dataIndex];
            if (!row) return '';
            const dataset = ctx.dataset.label;
            if (dataset === 'Attendance %') {
              if (row.attendance == null) return 'Attendance: Unavailable';
              return `Attendance: ${Number(row.attendance).toFixed(2)}%`;
            }
            if (dataset === 'CGPA (x10 scale)') {
              if (row.cgpa == null) return 'CGPA: Unavailable';
              return `CGPA: ${Number(row.cgpa).toFixed(2)}`;
            }
            return '';
          },
          afterBody: (items) => {
            if (!items || items.length === 0) return '';
            const idx = items[0].dataIndex;
            const cell = byMonth[idx];
            if (!cell || !cell.students || cell.students.length === 0) return '';
            const student = cell.students[0];
            const parts = [];
            if (student.studentName) parts.push(`Student: ${student.studentName}`);
            if (student.rollNumber) parts.push(`Roll: ${student.rollNumber}`);
            if (student.departmentName) parts.push(`Dept: ${student.departmentName}`);
            if (student.semesterLabel) parts.push(student.semesterLabel);
            return parts.join('  |  ');
          }
        }
      }
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: {
          font: { size: 10, weight: '600' },
          color: '#666666',
          maxRotation: 45,
          minRotation: 30
        }
      },
      y: {
        beginAtZero: true,
        max: 100,
        title: {
          display: true,
          text: 'Value (Attendance % / CGPA x 10)',
          font: { size: 10, weight: '600' },
          color: '#666666'
        },
        grid: { color: '#E5E5E5' },
        ticks: { precision: 0, font: { size: 10 }, color: '#666666', stepSize: 20 }
      }
    }
  };

  return (
    <div className="w-full">
      <div className="w-full" style={{ height }}>
        <Bar data={dataObj} options={options} />
      </div>
      <div className="mt-2 flex flex-wrap gap-4 text-[10px]">
        <span className="flex items-center gap-1 text-[#3F7D5A] font-medium">
          <span className="w-3 h-3 rounded-full bg-[#3F7D5A]" /> Attendance (green)
        </span>
        <span className="flex items-center gap-1 text-[#B84A4A] font-medium">
          <span className="w-3 h-3 rounded-full bg-[#B84A4A]" /> CGPA (red)
        </span>
        <span className="text-[#666666]">
          Null = unavailable data (not zero)
        </span>
      </div>
    </div>
  );
}
