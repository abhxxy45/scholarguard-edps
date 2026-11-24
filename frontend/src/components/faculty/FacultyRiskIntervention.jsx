import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CalendarClock,
  Clock,
  FileText,
  Filter,
  HeartHandshake,
  RefreshCw,
  Search,
  ShieldAlert,
  Users
} from 'lucide-react';
import { facultyRiskApi } from '../../api/facultyRiskApi';
import { interventionApi } from '../../api/interventionApi';
import InterventionCreateModal from '../intervention/InterventionCreateModal';
import InterventionProgressModal from '../intervention/InterventionProgressModal';
import InterventionTable from '../intervention/InterventionTable';
import FacultyRiskStudentDrawer from './FacultyRiskStudentDrawer';

const STATUS_LABELS = {
  SCHEDULED: 'Planned',
  IN_PROGRESS: 'In Progress',
  FOLLOW_UP_REQUIRED: 'Follow-up Required',
  COMPLETED: 'Completed',
  CANCELLED: 'Cancelled'
};

const STATUS_STYLES = {
  SCHEDULED: 'bg-[#FBF6EC] text-[#C58A2A] border-[#F2DEB5] dark:bg-[#332A18] dark:text-[#F2BE63] dark:border-[#5C451F]',
  IN_PROGRESS: 'bg-[#EBF2EE] text-[#174A3A] border-[#D5E3DB] dark:bg-[#1A3326] dark:text-[#74D5A4] dark:border-[#2C5242]',
  FOLLOW_UP_REQUIRED: 'bg-[#FAF0F0] text-[#B84A4A] border-[#F0D5D5] dark:bg-[#381E1E] dark:text-[#FFA3A3] dark:border-[#6B2F2F]',
  COMPLETED: 'bg-[#F0F5F2] text-[#3F7D5A] border-[#C2D9CD] dark:bg-[#1A3326] dark:text-[#74D5A4] dark:border-[#2C5242]',
  CANCELLED: 'bg-[#FAF9F5] text-[#73716B] border-[#E5E1D8] dark:bg-[#232926] dark:text-[#9DA39F] dark:border-[#2C3330]'
};

function formatDate(value) {
  if (!value) return 'Not set';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
}

function startOfToday() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return today;
}

function getFollowUpState(intervention) {
  if (!intervention?.followUpDate) return null;
  if (intervention.status === 'COMPLETED') return { key: 'COMPLETED', label: 'Completed', tone: 'text-[#3F7D5A] dark:text-[#74D5A4]' };
  if (intervention.status === 'CANCELLED') return null;
  const followUp = new Date(intervention.followUpDate);
  followUp.setHours(0, 0, 0, 0);
  const today = startOfToday();
  if (followUp < today) return { key: 'OVERDUE', label: 'Overdue', tone: 'text-[#B84A4A] dark:text-[#FFA3A3]' };
  if (followUp.getTime() === today.getTime()) return { key: 'DUE', label: 'Due today', tone: 'text-[#D97757] dark:text-[#F0A184]' };
  return { key: 'UPCOMING', label: 'Upcoming', tone: 'text-[#C58A2A] dark:text-[#F2BE63]' };
}

function getRiskStyles(category) {
  switch (category) {
    case 'HIGH':
      return 'bg-[#FAF0F0] text-[#B84A4A] border-[#EABBBB] dark:bg-[#381E1E] dark:text-[#FFA3A3] dark:border-[#6B2F2F]';
    case 'MEDIUM':
      return 'bg-[#FAF4E8] text-[#C58A2A] border-[#ECD09D] dark:bg-[#332A18] dark:text-[#F2BE63] dark:border-[#66532B]';
    case 'LOW':
      return 'bg-[#F0F5F2] text-[#3F7D5A] border-[#C2D9CD] dark:bg-[#1A3326] dark:text-[#74D5A4] dark:border-[#2C5242]';
    default:
      return 'bg-[#FAF9F5] text-[#73716B] border-[#E5E1D8] dark:bg-[#232926] dark:text-[#9DA39F] dark:border-[#2C3330]';
  }
}

function formatScore(value) {
  if (value == null || Number.isNaN(Number(value))) return '—';
  return `${(Number(value) * 100).toFixed(1)}%`;
}

function toPreselectedStudent(student) {
  if (!student) return null;
  const parts = (student.studentName || '').trim().split(/\s+/);
  return {
    id: student.studentId,
    fullName: student.studentName,
    firstName: parts[0] || 'Student',
    lastName: parts.slice(1).join(' '),
    prnNumber: student.enrollmentNumber,
    enrollmentNumber: student.enrollmentNumber,
    rollNumber: student.rollNumber
  };
}

export default function FacultyRiskIntervention({ onInterventionChanged }) {
  const [roster, setRoster] = useState([]);
  const [interventions, setInterventions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const [search, setSearch] = useState('');
  const [riskFilter, setRiskFilter] = useState('');
  const [programFilter, setProgramFilter] = useState('');
  const [divisionFilter, setDivisionFilter] = useState('');
  const [semesterFilter, setSemesterFilter] = useState('');
  const [caseFilter, setCaseFilter] = useState('');
  const [visibleCount, setVisibleCount] = useState(20);

  const [detailStudent, setDetailStudent] = useState(null);
  const [createStudent, setCreateStudent] = useState(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [progressCase, setProgressCase] = useState(null);
  const [isProgressOpen, setIsProgressOpen] = useState(false);

  const loadData = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setError('');

    const [rosterResult, interventionResult] = await Promise.allSettled([
      facultyRiskApi.getRiskRoster(),
      interventionApi.getMyFacultyInterventions()
    ]);

    if (rosterResult.status === 'fulfilled') {
      setRoster(rosterResult.value || []);
    } else {
      setRoster([]);
      setError(rosterResult.reason?.response?.data?.message || rosterResult.reason?.message || 'Unable to load the authorized risk roster.');
    }

    if (interventionResult.status === 'fulfilled') {
      setInterventions(interventionResult.value || []);
    } else {
      setInterventions([]);
    }

    setLoading(false);
    setRefreshing(false);
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const summary = useMemo(() => {
    const activeCases = interventions.filter((item) => item.status !== 'COMPLETED' && item.status !== 'CANCELLED');
    const followUpCases = activeCases.filter((item) => item.followUpDate);
    const overdue = followUpCases.filter((item) => getFollowUpState(item)?.key === 'OVERDUE').length;
    const dueToday = followUpCases.filter((item) => getFollowUpState(item)?.key === 'DUE').length;
    const highRisk = roster.filter((item) => item.riskCategory === 'HIGH').length;
    return {
      students: roster.length,
      highRisk,
      activeCases: activeCases.length,
      followUpDue: overdue + dueToday,
      overdue,
      dueToday
    };
  }, [roster, interventions]);

  const options = useMemo(() => {
    const unique = (values) => [...new Set(values.filter(Boolean))];
    return {
      programs: unique(roster.map((item) => item.courseName)),
      divisions: unique(roster.map((item) => item.divisionName)),
      semesters: unique(roster.map((item) => item.semesterNumber)).sort((a, b) => a - b)
    };
  }, [roster]);

  const filteredRoster = useMemo(() => {
    const query = search.trim().toLowerCase();
    return roster.filter((student) => {
      if (riskFilter && (student.riskCategory || 'NOT_ASSESSED') !== riskFilter) return false;
      if (programFilter && student.courseName !== programFilter) return false;
      if (divisionFilter && student.divisionName !== divisionFilter) return false;
      if (semesterFilter && String(student.semesterNumber) !== String(semesterFilter)) return false;

      if (caseFilter === 'NONE' && (student.totalInterventions || 0) > 0) return false;
      if (caseFilter === 'ACTIVE' && !(student.activeInterventions > 0)) return false;
      if (caseFilter === 'FOLLOW_UP_REQUIRED' && !(student.interventionStatuses || []).includes('FOLLOW_UP_REQUIRED')) return false;
      if (caseFilter === 'FOLLOW_UP_DUE' && !(student.followUpDueCount > 0)) return false;
      if (caseFilter === 'COMPLETED' && !(student.interventionStatuses || []).includes('COMPLETED')) return false;

      if (query) {
        const haystack = [
          student.studentName,
          student.enrollmentNumber,
          student.rollNumber,
          student.courseName,
          student.divisionName,
          student.riskCategory
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      return true;
    });
  }, [roster, search, riskFilter, programFilter, divisionFilter, semesterFilter, caseFilter]);

  useEffect(() => {
    setVisibleCount(20);
  }, [search, riskFilter, programFilter, divisionFilter, semesterFilter, caseFilter]);

  const followUpQueue = useMemo(() => {
    return interventions
      .filter((item) => item.status !== 'COMPLETED' && item.status !== 'CANCELLED' && item.followUpDate)
      .map((item) => ({ item, state: getFollowUpState(item) }))
      .filter((entry) => entry.state && entry.state.key !== 'UPCOMING')
      .sort((a, b) => new Date(a.item.followUpDate) - new Date(b.item.followUpDate));
  }, [interventions]);

  const resetFilters = () => {
    setSearch('');
    setRiskFilter('');
    setProgramFilter('');
    setDivisionFilter('');
    setSemesterFilter('');
    setCaseFilter('');
  };

  const hasFilters = Boolean(search || riskFilter || programFilter || divisionFilter || semesterFilter || caseFilter);

  const openCreate = (student) => {
    setCreateStudent(toPreselectedStudent(student));
    setIsCreateOpen(true);
  };

  const openProgress = (intervention) => {
    setProgressCase(intervention);
    setIsProgressOpen(true);
  };

  const handleInterventionSuccess = async () => {
    setDetailStudent(null);
    await loadData(true);
    if (onInterventionChanged) onInterventionChanged();
  };

  const handleSelectFromQueue = (intervention) => {
    const rosterStudent = roster.find((item) => item.studentId === intervention.studentId);
    if (rosterStudent) {
      setDetailStudent(rosterStudent);
    } else {
      openProgress(intervention);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-[#D97757]" />
            <h2 className="text-lg sm:text-xl font-black text-[#252525] dark:text-white tracking-tight">
              Student Risk & Intervention
            </h2>
          </div>
          <p className="text-xs text-[#73716B] dark:text-[#9DA39F] mt-1 max-w-2xl">
            Authorized roster for your assigned divisions and subject classes. Scores are uncalibrated KNN neighbor-vote class scores, not clinical probabilities.
          </p>
        </div>
        <button
          type="button"
          onClick={() => loadData(true)}
          disabled={refreshing}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-[#D5E3DB] dark:border-[#2C5242] bg-white dark:bg-[#1C201E] text-[#174A3A] dark:text-[#74D5A4] text-xs font-bold hover:bg-[#EBF2EE] dark:hover:bg-[#1A3326] transition-colors cursor-pointer disabled:opacity-50 min-h-[42px]"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
          <span>{refreshing ? 'Refreshing...' : 'Refresh Roster'}</span>
        </button>
      </div>

      {error && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl bg-[#FAF0F0] dark:bg-[#381E1E] border border-[#EABBBB] dark:border-[#6B2F2F] text-[#B84A4A] dark:text-[#FFA3A3] text-xs">
          <div className="flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
          <button type="button" onClick={() => loadData()} className="font-bold underline underline-offset-2 cursor-pointer self-start sm:self-auto">
            Retry
          </button>
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-white dark:bg-[#1C201E] border border-[#E5E1D8] dark:border-[#2C3330] rounded-2xl p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#73716B] dark:text-[#9DA39F]">Assigned Students</span>
            <Users className="w-4 h-4 text-[#174A3A] dark:text-[#74D5A4]" />
          </div>
          <div className="mt-2 text-2xl font-black text-[#252525] dark:text-white">{summary.students}</div>
          <p className="text-[10px] text-[#73716B] dark:text-[#9DA39F] mt-1">Across authorized divisions</p>
        </div>

        <div className="bg-white dark:bg-[#1C201E] border border-[#E5E1D8] dark:border-[#2C3330] rounded-2xl p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#73716B] dark:text-[#9DA39F]">High Risk</span>
            <ShieldAlert className="w-4 h-4 text-[#B84A4A] dark:text-[#FFA3A3]" />
          </div>
          <div className="mt-2 text-2xl font-black text-[#B84A4A] dark:text-[#FFA3A3]">{summary.highRisk}</div>
          <p className="text-[10px] text-[#73716B] dark:text-[#9DA39F] mt-1">Latest stored prediction</p>
        </div>

        <div className="bg-white dark:bg-[#1C201E] border border-[#E5E1D8] dark:border-[#2C3330] rounded-2xl p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#73716B] dark:text-[#9DA39F]">Active Cases</span>
            <HeartHandshake className="w-4 h-4 text-[#D97757]" />
          </div>
          <div className="mt-2 text-2xl font-black text-[#252525] dark:text-white">{summary.activeCases}</div>
          <p className="text-[10px] text-[#73716B] dark:text-[#9DA39F] mt-1">Planned, active, or follow-up</p>
        </div>

        <div className="bg-white dark:bg-[#1C201E] border border-[#E5E1D8] dark:border-[#2C3330] rounded-2xl p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#73716B] dark:text-[#9DA39F]">Follow-up Due</span>
            <CalendarClock className="w-4 h-4 text-[#C58A2A] dark:text-[#F2BE63]" />
          </div>
          <div className="mt-2 text-2xl font-black text-[#C58A2A] dark:text-[#F2BE63]">{summary.followUpDue}</div>
          <p className="text-[10px] text-[#73716B] dark:text-[#9DA39F] mt-1">{summary.overdue} overdue · {summary.dueToday} due today</p>
        </div>
      </div>

      {followUpQueue.length > 0 && (
        <div className="bg-white dark:bg-[#1C201E] border border-[#E5E1D8] dark:border-[#2C3330] rounded-2xl overflow-hidden">
          <div className="px-4 sm:px-5 py-3.5 border-b border-[#E5E1D8] dark:border-[#2C3330] flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-[#252525] dark:text-white flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#D97757]" />
                <span>Follow-up Queue</span>
              </h3>
              <p className="text-[11px] text-[#73716B] dark:text-[#9DA39F] mt-0.5">Overdue and due-today cases requiring faculty action</p>
            </div>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#FAF0F0] dark:bg-[#381E1E] text-[#B84A4A] dark:text-[#FFA3A3] border border-[#EABBBB] dark:border-[#6B2F2F]">
              {followUpQueue.length}
            </span>
          </div>
          <div className="divide-y divide-[#E5E1D8] dark:divide-[#2C3330]">
            {followUpQueue.slice(0, 4).map(({ item, state }) => (
              <div key={item.id} className="px-4 sm:px-5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#252525] dark:text-white truncate">
                    {item.studentName} <span className="font-mono font-normal text-[#73716B] dark:text-[#9DA39F]">· {item.enrollmentNumber}</span>
                  </p>
                  <p className="text-[11px] text-[#73716B] dark:text-[#9DA39F] truncate">{item.title || 'Intervention case'}</p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className={`text-[11px] font-bold ${state.tone}`}>
                    {state.label} · {formatDate(item.followUpDate)}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleSelectFromQueue(item)}
                    className="px-3 py-1.5 rounded-lg bg-[#174A3A] hover:bg-[#1E5846] text-white text-[11px] font-bold cursor-pointer min-h-[34px]"
                  >
                    Open Case
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="bg-white dark:bg-[#1C201E] border border-[#E5E1D8] dark:border-[#2C3330] rounded-2xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-[#73716B] dark:text-[#9DA39F]" />
            <h3 className="text-sm font-bold text-[#252525] dark:text-white">At-Risk Roster Filters</h3>
          </div>
          <span className="text-[11px] text-[#73716B] dark:text-[#9DA39F]">
            Showing <strong className="text-[#252525] dark:text-white">{Math.min(visibleCount, filteredRoster.length)}</strong> of <strong className="text-[#252525] dark:text-white">{filteredRoster.length}</strong>
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-6 gap-2">
          <div className="relative sm:col-span-2 xl:col-span-2">
            <Search className="w-3.5 h-3.5 text-[#73716B] dark:text-[#9DA39F] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search name, PRN, roll number..."
              className="w-full pl-8 pr-3 py-2.5 rounded-xl border border-[#E5E1D8] dark:border-[#2C3330] bg-white dark:bg-[#151817] text-[#252525] dark:text-white text-xs font-medium placeholder-[#73716B] focus:outline-none focus:ring-1 focus:ring-[#174A3A] focus:border-[#174A3A]"
            />
          </div>

          <select
            value={riskFilter}
            onChange={(event) => setRiskFilter(event.target.value)}
            aria-label="Filter by risk category"
            className="w-full px-3 py-2.5 rounded-xl border border-[#E5E1D8] dark:border-[#2C3330] bg-white dark:bg-[#151817] text-[#252525] dark:text-white text-xs font-medium focus:outline-none focus:ring-1 focus:ring-[#174A3A]"
          >
            <option value="">All Risk Levels</option>
            <option value="HIGH">High Risk</option>
            <option value="MEDIUM">Medium Risk</option>
            <option value="LOW">Low Risk</option>
            <option value="NOT_ASSESSED">Not Assessed</option>
          </select>

          <select
            value={programFilter}
            onChange={(event) => setProgramFilter(event.target.value)}
            aria-label="Filter by program"
            className="w-full px-3 py-2.5 rounded-xl border border-[#E5E1D8] dark:border-[#2C3330] bg-white dark:bg-[#151817] text-[#252525] dark:text-white text-xs font-medium focus:outline-none focus:ring-1 focus:ring-[#174A3A]"
          >
            <option value="">All Programs</option>
            {options.programs.map((program) => (
              <option key={program} value={program}>{program}</option>
            ))}
          </select>

          <select
            value={divisionFilter}
            onChange={(event) => setDivisionFilter(event.target.value)}
            aria-label="Filter by division"
            className="w-full px-3 py-2.5 rounded-xl border border-[#E5E1D8] dark:border-[#2C3330] bg-white dark:bg-[#151817] text-[#252525] dark:text-white text-xs font-medium focus:outline-none focus:ring-1 focus:ring-[#174A3A]"
          >
            <option value="">All Divisions</option>
            {options.divisions.map((division) => (
              <option key={division} value={division}>{division}</option>
            ))}
          </select>

          <select
            value={semesterFilter}
            onChange={(event) => setSemesterFilter(event.target.value)}
            aria-label="Filter by semester"
            className="w-full px-3 py-2.5 rounded-xl border border-[#E5E1D8] dark:border-[#2C3330] bg-white dark:bg-[#151817] text-[#252525] dark:text-white text-xs font-medium focus:outline-none focus:ring-1 focus:ring-[#174A3A]"
          >
            <option value="">All Semesters</option>
            {options.semesters.map((semester) => (
              <option key={semester} value={semester}>Semester {semester}</option>
            ))}
          </select>

          <select
            value={caseFilter}
            onChange={(event) => setCaseFilter(event.target.value)}
            aria-label="Filter by intervention status"
            className="w-full px-3 py-2.5 rounded-xl border border-[#E5E1D8] dark:border-[#2C3330] bg-white dark:bg-[#151817] text-[#252525] dark:text-white text-xs font-medium focus:outline-none focus:ring-1 focus:ring-[#174A3A]"
          >
            <option value="">All Intervention States</option>
            <option value="NONE">No Intervention</option>
            <option value="ACTIVE">Active Intervention</option>
            <option value="FOLLOW_UP_REQUIRED">Follow-up Required</option>
            <option value="FOLLOW_UP_DUE">Follow-up Due</option>
            <option value="COMPLETED">Completed</option>
          </select>

          <button
            type="button"
            onClick={resetFilters}
            disabled={!hasFilters}
            className="w-full px-3 py-2.5 rounded-xl border border-[#E5E1D8] dark:border-[#2C3330] bg-[#FAF9F5] dark:bg-[#232926] text-[#73716B] dark:text-[#9DA39F] text-xs font-bold hover:text-[#D97757] disabled:opacity-40 cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      </div>

      <div className="bg-white dark:bg-[#1C201E] border border-[#E5E1D8] dark:border-[#2C3330] rounded-2xl overflow-hidden">
        {loading ? (
          <div className="p-14 text-center text-xs text-[#73716B] dark:text-[#9DA39F] flex items-center justify-center gap-2">
            <RefreshCw className="w-4 h-4 animate-spin" />
            <span>Loading authorized roster...</span>
          </div>
        ) : filteredRoster.length === 0 ? (
          <div className="p-14 text-center">
            <Users className="w-12 h-12 text-[#73716B]/40 mx-auto mb-3" />
            <h4 className="text-base font-bold text-[#252525] dark:text-white">No Students Match</h4>
            <p className="text-xs text-[#73716B] dark:text-[#9DA39F] mt-1 max-w-sm mx-auto">
              Adjust the filters or confirm that your faculty account has assigned divisions or subject classes.
            </p>
          </div>
        ) : (
          <>
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[#E5E1D8] dark:border-[#2C3330] bg-[#FAF9F5] dark:bg-[#232926] text-[10px] font-bold text-[#73716B] dark:text-[#9DA39F] uppercase tracking-wider">
                    <th className="py-3 px-4">Student</th>
                    <th className="py-3 px-4">Program / Division</th>
                    <th className="py-3 px-4">Attendance</th>
                    <th className="py-3 px-4">KNN Risk</th>
                    <th className="py-3 px-4">Interventions</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E1D8] dark:divide-[#2C3330]">
                  {filteredRoster.slice(0, visibleCount).map((student) => (
                    <tr key={student.studentId} className="hover:bg-[#FAF9F5] dark:hover:bg-[#232926] transition-colors">
                      <td className="py-3.5 px-4">
                        <button
                          type="button"
                          onClick={() => setDetailStudent(student)}
                          className="text-left cursor-pointer group"
                        >
                          <span className="block font-bold text-[#252525] dark:text-white group-hover:text-[#174A3A] dark:group-hover:text-[#74D5A4] transition-colors">
                            {student.studentName || 'Student'}
                          </span>
                          <span className="block text-[10px] text-[#73716B] dark:text-[#9DA39F] font-mono mt-0.5">
                            {student.enrollmentNumber} · Roll {student.rollNumber || 'N/A'}
                          </span>
                        </button>
                      </td>
                      <td className="py-3.5 px-4">
                        <p className="font-medium text-[#252525] dark:text-white">{student.courseName || 'Program N/A'}</p>
                        <p className="text-[10px] text-[#73716B] dark:text-[#9DA39F] mt-0.5">
                          Div {student.divisionName || 'N/A'} · Sem {student.semesterNumber || 'N/A'}
                        </p>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className={`font-bold ${Number(student.attendancePercentage) < 75 ? 'text-[#B84A4A] dark:text-[#FFA3A3]' : 'text-[#3F7D5A] dark:text-[#74D5A4]'}`}>
                          {student.attendancePercentage != null ? `${Number(student.attendancePercentage).toFixed(1)}%` : 'N/A'}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold border ${getRiskStyles(student.riskCategory)}`}>
                          {student.riskCategory === 'HIGH' || student.riskCategory === 'MEDIUM' || student.riskCategory === 'LOW'
                            ? `${student.riskCategory} · ${formatScore(student.riskScore)}`
                            : 'Not assessed'}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex flex-col gap-1">
                          <span className="text-[11px] font-semibold text-[#252525] dark:text-white">
                            {student.activeInterventions || 0} active · {student.totalInterventions || 0} total
                          </span>
                          {student.latestInterventionStatus && (
                            <span className={`inline-flex w-fit px-2 py-0.5 rounded-full text-[9px] font-bold border ${STATUS_STYLES[student.latestInterventionStatus] || STATUS_STYLES.CANCELLED}`}>
                              {STATUS_LABELS[student.latestInterventionStatus] || student.latestInterventionStatus}
                            </span>
                          )}
                          {student.followUpDueCount > 0 && (
                            <span className="text-[10px] font-bold text-[#B84A4A] dark:text-[#FFA3A3]">
                              {student.followUpDueCount} follow-up due
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setDetailStudent(student)}
                            className="px-2.5 py-1.5 rounded-lg border border-[#E5E1D8] dark:border-[#2C3330] bg-white dark:bg-[#151817] text-[#252525] dark:text-white text-[10px] font-bold hover:border-[#174A3A] cursor-pointer min-h-[32px]"
                          >
                            View
                          </button>
                          <button
                            type="button"
                            onClick={() => openCreate(student)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#174A3A] hover:bg-[#1E5846] text-white text-[10px] font-bold cursor-pointer min-h-[32px]"
                          >
                            <FileText className="w-3 h-3" />
                            Plan
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="md:hidden divide-y divide-[#E5E1D8] dark:divide-[#2C3330]">
              {filteredRoster.slice(0, visibleCount).map((student) => (
                <div key={student.studentId} className="p-3.5 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <button type="button" onClick={() => setDetailStudent(student)} className="text-left min-w-0 cursor-pointer">
                      <p className="font-bold text-xs text-[#252525] dark:text-white truncate">{student.studentName}</p>
                      <p className="text-[10px] text-[#73716B] dark:text-[#9DA39F] font-mono">
                        {student.enrollmentNumber} · Sem {student.semesterNumber || 'N/A'} · Div {student.divisionName || 'N/A'}
                      </p>
                    </button>
                    <span className={`shrink-0 inline-flex px-2 py-0.5 rounded-full text-[9px] font-bold border ${getRiskStyles(student.riskCategory)}`}>
                      {student.riskCategory === 'HIGH' || student.riskCategory === 'MEDIUM' || student.riskCategory === 'LOW'
                        ? `${student.riskCategory} · ${formatScore(student.riskScore)}`
                        : 'Not assessed'}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[10px]">
                    <div className="p-2 rounded-lg bg-[#FAF9F5] dark:bg-[#151817] border border-[#E5E1D8] dark:border-[#2C3330]">
                      <span className="block text-[#73716B] dark:text-[#9DA39F]">Attendance</span>
                      <span className={`font-bold ${Number(student.attendancePercentage) < 75 ? 'text-[#B84A4A] dark:text-[#FFA3A3]' : 'text-[#3F7D5A] dark:text-[#74D5A4]'}`}>
                        {student.attendancePercentage != null ? `${Number(student.attendancePercentage).toFixed(1)}%` : 'N/A'}
                      </span>
                    </div>
                    <div className="p-2 rounded-lg bg-[#FAF9F5] dark:bg-[#151817] border border-[#E5E1D8] dark:border-[#2C3330]">
                      <span className="block text-[#73716B] dark:text-[#9DA39F]">Interventions</span>
                      <span className="font-bold text-[#252525] dark:text-white">{student.activeInterventions || 0} active · {student.totalInterventions || 0} total</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setDetailStudent(student)}
                      className="flex-1 py-2 rounded-xl border border-[#E5E1D8] dark:border-[#2C3330] text-[#252525] dark:text-white text-[11px] font-bold cursor-pointer min-h-[40px]"
                    >
                      View Detail
                    </button>
                    <button
                      type="button"
                      onClick={() => openCreate(student)}
                      className="flex-1 py-2 rounded-xl bg-[#174A3A] hover:bg-[#1E5846] text-white text-[11px] font-bold cursor-pointer min-h-[40px]"
                    >
                      Plan Intervention
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {filteredRoster.length > visibleCount && (
              <div className="p-3 border-t border-[#E5E1D8] dark:border-[#2C3330] text-center">
                <button
                  type="button"
                  onClick={() => setVisibleCount((count) => count + 20)}
                  className="px-4 py-2 rounded-xl bg-[#FAF9F5] dark:bg-[#232926] border border-[#E5E1D8] dark:border-[#2C3330] text-[#174A3A] dark:text-[#74D5A4] text-xs font-bold hover:bg-[#EBF2EE] dark:hover:bg-[#1A3326] cursor-pointer"
                >
                  Load More ({filteredRoster.length - visibleCount} remaining)
                </button>
              </div>
            )}
          </>
        )}
      </div>

      <div className="space-y-3">
        <div>
          <h3 className="text-sm font-bold text-[#252525] dark:text-white flex items-center gap-2">
            <HeartHandshake className="w-4 h-4 text-[#D97757]" />
            <span>Intervention Case Register</span>
          </h3>
          <p className="text-[11px] text-[#73716B] dark:text-[#9DA39F] mt-0.5">
            All cases for your assigned students, including follow-up classification and outcome evaluation.
          </p>
        </div>
        <InterventionTable
          interventions={interventions}
          canEdit
          onUpdateProgress={openProgress}
        />
      </div>

      <FacultyRiskStudentDrawer
        isOpen={Boolean(detailStudent)}
        onClose={() => setDetailStudent(null)}
        student={detailStudent}
        onPlanIntervention={openCreate}
        onUpdateProgress={openProgress}
      />

      <InterventionCreateModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onSuccess={handleInterventionSuccess}
        students={[]}
        preselectedStudent={createStudent}
      />

      <InterventionProgressModal
        isOpen={isProgressOpen}
        onClose={() => setIsProgressOpen(false)}
        onSuccess={handleInterventionSuccess}
        intervention={progressCase}
      />
    </div>
  );
}
