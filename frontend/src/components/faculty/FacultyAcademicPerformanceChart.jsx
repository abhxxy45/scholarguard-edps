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
import { TrendingUp, Award } from 'lucide-react';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

// Institutional grade-standing brackets (CGPA, official 10-point scale)
const BRACKETS = {
  distinction: { min: 8.5 },  // >= 8.5
  merit: { min: 7.5 },        // 7.5 - 8.49
  average: { min: 6.0 },      // 6.0 - 7.49
  remedial: { min: 0 }        // < 6.0
};

export default function FacultyAcademicPerformanceChart({
  analytics = null,
  cohortStudents = [],
  loading = false
}) {
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-xs text-[#73716B] dark:text-[#9DA39F] space-y-2">
        <div className="w-6 h-6 border-2 border-[#174A3A] border-t-transparent rounded-full animate-spin" />
        <span>Loading cohort performance telemetry...</span>
      </div>
    );
  }

  // Calculate bracket distribution exclusively from real CGPA records.
  // Students without CGPA records are shown honestly in a neutral bucket;
  // attendance is never used as a fabricated academic proxy.
  const rated = { distinction: 0, merit: 0, average: 0, remedial: 0 };
  let totalRated = 0;
  let noRecords = 0;
  let totalStudents = 0;

  if (cohortStudents && cohortStudents.length > 0) {
    totalStudents = cohortStudents.length;
    cohortStudents.forEach((s) => {
      const rawCgpa = s.cgpa != null ? s.cgpa : s.currentCgpa;
      const score = Number(rawCgpa);
      // Aggregate risk DTOs encode "no CGPA" as 0; treat non-positive as unrated.
      if (rawCgpa != null && !isNaN(score) && score > 0) {
        totalRated++;
        if (score >= BRACKETS.distinction.min) rated.distinction++;
        else if (score >= BRACKETS.merit.min) rated.merit++;
        else if (score >= BRACKETS.average.min) rated.average++;
        else rated.remedial++;
      } else {
        noRecords++;
      }
    });
  }

  if (totalRated === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-xs text-[#73716B] dark:text-[#9DA39F] space-y-2 bg-[#FAF9F5] dark:bg-[#151817] rounded-xl border border-[#E5E1D8] dark:border-[#2C3330] p-6">
        <Award className="w-8 h-8 text-[#73716B] opacity-40" />
        <span className="font-semibold text-[#252525] dark:text-white">No CGPA Records Found</span>
        <span>The distribution reappears once semester results are recorded for this cohort.</span>
      </div>
    );
  }

  const chartData = {
    labels: [
      ['Distinction', '≥ 8.5'],
      ['First Class', '7.5 - 8.4'],
      ['Average', '6.0 - 7.4'],
      ['Remedial', '< 6.0'],
      ['No Records', '(no CGPA yet)']
    ],
    datasets: [
      {
        label: 'Enrolled Students',
        data: [
          rated.distinction,
          rated.merit,
          rated.average,
          rated.remedial,
          noRecords
        ],
        backgroundColor: [
          '#174A3A', // Forest Green (Distinction)
          '#2F6B57', // Sage Green (First Class)
          '#C58A2A', // Warm Amber (Satisfactory)
          '#B84A4A', // Crimson (Remedial)
          '#73716B'  // Neutral (No records)
        ],
        borderRadius: 8,
        borderWidth: 0,
        maxBarThickness: 48
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false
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
            if (totalStudents > 0) {
              const share = ((count / totalStudents) * 100).toFixed(1);
              return ` ${count} Student(s) (${share}% of cohort)`;
            }
            const pct = totalRated > 0 ? ((count / totalRated) * 100).toFixed(1) : '0.0';
            return ` ${count} Student(s) (${pct}% of evaluated)`;
          }
        }
      }
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: {
          font: { size: 11, family: 'Inter, system-ui', weight: '500' },
          color: '#73716B'
        }
      },
      y: {
        beginAtZero: true,
        ticks: {
          stepSize: 1,
          precision: 0,
          font: { size: 10, family: 'Inter, system-ui' },
          color: '#73716B'
        },
        grid: {
          color: 'rgba(229, 225, 216, 0.4)'
        }
      }
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#E5E1D8] dark:border-[#2C3330]">
        <div>
          <h3 className="text-sm font-bold text-[#252525] dark:text-white flex items-center space-x-2">
            <TrendingUp className="w-4 h-4 text-[#174A3A] dark:text-[#74D5A4]" />
            <span>Class Academic Performance Distribution</span>
          </h3>
          <p className="text-xs text-[#73716B] dark:text-[#9DA39F]">
            CGPA standing for {totalRated} evaluated student(s)
            {noRecords > 0 ? ` • ${noRecords} without CGPA records yet` : ''}
          </p>
        </div>

        <div className="flex items-center space-x-2 text-xs font-mono font-bold">
          {analytics?.cohortAverageCgpa != null && (
            <span className="px-2.5 py-1 rounded-lg bg-[#EBF2EE] dark:bg-[#1A3326] text-[#174A3A] dark:text-[#74D5A4] border border-[#C2D9CD] dark:border-[#2C5242]">
              Cohort Avg CGPA: {analytics.cohortAverageCgpa}
            </span>
          )}
        </div>
      </div>

      <div className="h-60 sm:h-64 w-full">
        <Bar data={chartData} options={chartOptions} />
      </div>

      {/* Summary Chips */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 text-[11px]">
        <div className="p-2.5 rounded-xl bg-[#FAF9F5] dark:bg-[#151817] border border-[#E5E1D8] dark:border-[#2C3330]">
          <span className="text-[#174A3A] dark:text-[#74D5A4] font-bold block">Distinction (≥ 8.5)</span>
          <span className="text-base font-black text-[#252525] dark:text-white">{rated.distinction}</span>
          <span className="text-[10px] text-[#73716B] block">Top performers</span>
        </div>

        <div className="p-2.5 rounded-xl bg-[#FAF9F5] dark:bg-[#151817] border border-[#E5E1D8] dark:border-[#2C3330]">
          <span className="text-[#2F6B57] dark:text-[#74D5A4] font-bold block">First Class (7.5-8.4)</span>
          <span className="text-base font-black text-[#252525] dark:text-white">{rated.merit}</span>
          <span className="text-[10px] text-[#73716B] block">Safe standing</span>
        </div>

        <div className="p-2.5 rounded-xl bg-[#FAF9F5] dark:bg-[#151817] border border-[#E5E1D8] dark:border-[#2C3330]">
          <span className="text-[#C58A2A] dark:text-[#F2BE63] font-bold block">Average (6.0-7.4)</span>
          <span className="text-base font-black text-[#252525] dark:text-white">{rated.average}</span>
          <span className="text-[10px] text-[#73716B] block">Needs attention</span>
        </div>

        <div className="p-2.5 rounded-xl bg-[#FAF9F5] dark:bg-[#151817] border border-[#E5E1D8] dark:border-[#2C3330]">
          <span className="text-[#B84A4A] dark:text-[#FFA3A3] font-bold block">Remedial (&lt; 6.0)</span>
          <span className="text-base font-black text-[#B84A4A] dark:text-[#FFA3A3]">{rated.remedial}</span>
          <span className="text-[10px] text-[#73716B] block">Mentor outreach</span>
        </div>
      </div>
      {noRecords > 0 && (
        <p className="text-[11px] text-[#73716B] dark:text-[#9DA39F]">
          {noRecords} student(s) in this cohort have no semester CGPA records yet and appear in the neutral &quot;No Records&quot; bar.
        </p>
      )}
    </div>
  );
}
