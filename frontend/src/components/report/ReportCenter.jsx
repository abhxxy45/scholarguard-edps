import React, { useState, useEffect } from 'react';
import { reportApi } from '../../api/reportApi';
import { studentApi } from '../../api/studentApi';
import { adminApi } from '../../api/adminApi';
import {
  FileText,
  Calendar,
  Sparkles,
  Building2,
  BrainCircuit,
  HeartHandshake,
  Download,
  Printer,
  Eye,
  CheckCircle,
  AlertTriangle,
  RotateCcw,
  Loader2,
  FileSpreadsheet,
  X
} from 'lucide-react';

/**
 * ReportCenter Component
 * Universal report hub supporting 6 specialized academic and ML risk reports,
 * dynamic filtering, real-time JSON previews with KPI cards, and instant OpenPDF export.
 * Styled with the Aurora Blue + Violet light theme.
 */
const ReportCenter = ({ userRole = 'ADMIN', currentStudentId = null, assignedDivisionId = null, assignedClasses = [] }) => {
  const [reportTypes, setReportTypes] = useState([]);
  const [selectedType, setSelectedType] = useState('STUDENT_PERFORMANCE');
  const [loadingTypes, setLoadingTypes] = useState(true);
  
  // Filter states
  const [students, setStudents] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [selectedStudentId, setSelectedStudentId] = useState(currentStudentId || '');
  const [selectedDepartmentId, setSelectedDepartmentId] = useState('');
  const [selectedDivisionId, setSelectedDivisionId] = useState(assignedDivisionId || '');
  const [riskLevel, setRiskLevel] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  useEffect(() => {
    if (assignedDivisionId) {
      setSelectedDivisionId(assignedDivisionId);
    }
  }, [assignedDivisionId]);

  // Preview and export states
  const [previewData, setPreviewData] = useState(null);
  const [loadingPreview, setLoadingPreview] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    loadInitialData();
  }, []);

  const fetchStudents = async (deptId = selectedDepartmentId, divId = selectedDivisionId) => {
    if (userRole === 'STUDENT') return;
    try {
      const params = { size: 200, sortBy: 'rollNumber', sortDir: 'asc' };
      if (deptId) params.departmentId = Number(deptId);
      if (divId) params.divisionId = Number(divId);
      const studentRes = await studentApi.searchStudents(params);
      const studentList = studentRes?.data?.content || studentRes?.content || studentRes?.data || (Array.isArray(studentRes) ? studentRes : []);
      setStudents(studentList);
      if (studentList.length > 0) {
        if (!selectedStudentId || !studentList.some((s) => String(s.id) === String(selectedStudentId))) {
          setSelectedStudentId(studentList[0].id);
        }
      } else {
        setSelectedStudentId('');
      }
    } catch (err) {
      console.warn('Could not load student list for filter:', err);
    }
  };

  useEffect(() => {
    if (userRole !== 'STUDENT') {
      fetchStudents(selectedDepartmentId, selectedDivisionId);
    }
  }, [selectedDepartmentId, selectedDivisionId]);

  const loadInitialData = async () => {
    try {
      setLoadingTypes(true);
      const types = await reportApi.getReportTypes();
      setReportTypes(types);
      if (types.length > 0) {
        setSelectedType(types[0].type);
      }

      // If user is Admin or Faculty, fetch students for report filters
      if (userRole !== 'STUDENT') {
        await fetchStudents(selectedDepartmentId, selectedDivisionId);

        // Only Admin has authorization for /api/admin/departments
        if (userRole === 'ADMIN') {
          try {
            const deptList = await adminApi.getDepartments();
            setDepartments(Array.isArray(deptList) ? deptList : []);
          } catch (err) {
            console.warn('Could not load department list for filter:', err);
          }
        }
      }
    } catch (err) {
      setErrorMessage('Failed to load available report types. Please check your connection.');
    } finally {
      setLoadingTypes(false);
    }
  };

  const handleGeneratePreview = async () => {
    try {
      setLoadingPreview(true);
      setErrorMessage('');
      setSuccessMessage('');

      const payload = {
        reportType: selectedType,
        studentId: userRole === 'STUDENT' ? currentStudentId : (selectedStudentId ? Number(selectedStudentId) : null),
        departmentId: selectedDepartmentId ? Number(selectedDepartmentId) : null,
        divisionId: selectedDivisionId ? Number(selectedDivisionId) : null,
        riskLevel: riskLevel || null,
        startDate: startDate || null,
        endDate: endDate || null
      };

      const data = await reportApi.generatePreview(payload);
      setPreviewData(data);
    } catch (err) {
      setErrorMessage(err.response?.data?.message || 'Error generating report preview.');
      setPreviewData(null);
    } finally {
      setLoadingPreview(false);
    }
  };

  const handleDownloadPdf = async () => {
    try {
      setDownloadingPdf(true);
      setErrorMessage('');
      setSuccessMessage('');

      const payload = {
        reportType: selectedType,
        studentId: userRole === 'STUDENT' ? currentStudentId : (selectedStudentId ? Number(selectedStudentId) : null),
        departmentId: selectedDepartmentId ? Number(selectedDepartmentId) : null,
        divisionId: selectedDivisionId ? Number(selectedDivisionId) : null,
        riskLevel: riskLevel || null,
        startDate: startDate || null,
        endDate: endDate || null
      };

      await reportApi.downloadPdf(payload);
      setSuccessMessage('PDF report generated and downloaded successfully!');
      setTimeout(() => setSuccessMessage(''), 5000);
    } catch (err) {
      setErrorMessage(err.response?.data?.message || 'Failed to download PDF report.');
    } finally {
      setDownloadingPdf(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const getRiskBadge = (val) => {
    const s = String(val).toUpperCase();
    if (s.includes('HIGH')) {
      return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold badge-high-risk">High Risk</span>;
    }
    if (s.includes('MODERATE') || s.includes('MEDIUM')) {
      return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold badge-medium-risk">Moderate Risk</span>;
    }
    if (s.includes('LOW')) {
      return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold badge-low-risk">Low Risk</span>;
    }
    return <span className="text-slate-700 font-medium">{val}</span>;
  };

  const getReportIconInfo = (type) => {
    switch (type) {
      case 'STUDENT_PERFORMANCE':
        return { icon: FileText, bg: 'bg-[#EBF2EE]', color: 'text-[#174A3A]' };
      case 'STUDENT_RISK_PREDICTION':
        return { icon: BrainCircuit, bg: 'bg-[#FDF6F3]', color: 'text-[#D97757]' };
      case 'ATTENDANCE_REPORT':
        return { icon: Calendar, bg: 'bg-[#F0F5F2]', color: 'text-[#3F7D5A]' };
      case 'DEPARTMENT_REPORT':
        return { icon: Building2, bg: 'bg-[#FAF9F5]', color: 'text-[#2F6B57]' };
      case 'PREDICTION_SUMMARY':
        return { icon: Sparkles, bg: 'bg-[#FDF6F3]', color: 'text-[#D97757]' };
      case 'INTERVENTION_REPORT':
        return { icon: HeartHandshake, bg: 'bg-[#FBF6EC]', color: 'text-[#C58A2A]' };
      default:
        return { icon: FileSpreadsheet, bg: 'bg-[#FAF9F5]', color: 'text-[#73716B]' };
    }
  };

  const isStudentSpecific = selectedType === 'STUDENT_PERFORMANCE' || selectedType === 'STUDENT_RISK_PREDICTION';

  return (
    <div className="bg-white dark:bg-[#1A1F1D] rounded-2xl border border-[#E5E1D8] dark:border-[#2C3330] overflow-hidden text-[#252525] dark:text-[#EBE8E1] font-sans space-y-6 p-4 sm:p-6 shadow-sm min-w-0">
      {/* Module Title Banner */}
      <div className="relative overflow-hidden rounded-xl bg-[#174A3A] border border-[#1E5846] p-6 text-white shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-[#10352A] text-xs font-semibold text-[#D97757] mb-2 border border-[#2F6B57]/40">
            <FileText className="w-3.5 h-3.5 text-[#D97757]" />
            <span>OpenPDF Institutional Engine</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white">
            Institutional Report & Document Center
          </h2>
          <p className="text-xs text-[#FAF9F5]/80 mt-1 max-w-xl leading-relaxed">
            Generate, preview, and export official institutional analytics, attendance compliance rosters, and ML dropout risk scorecards.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="bg-[#10352A] text-white text-xs font-bold uppercase tracking-wider px-3 py-1.5 rounded-full border border-[#2F6B57]/40">
            Vector PDF Active
          </span>
        </div>
      </div>

      {/* Alerts */}
      {errorMessage && (
        <div className="p-4 bg-[#FAF0F0] dark:bg-[#3D1A1A] border border-[#F0D5D5] dark:border-[#5C2A2A] text-[#B84A4A] dark:text-[#FFA3A3] rounded-xl flex items-center justify-between text-xs font-medium">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 stroke-[2]" />
            <span>{errorMessage}</span>
          </div>
          <button
            onClick={() => setErrorMessage('')}
            aria-label="Dismiss error"
            className="font-bold text-[#B84A4A] dark:text-[#FFA3A3] hover:opacity-80 p-1 rounded transition-opacity cursor-pointer"
          >
            <X className="w-4 h-4 stroke-[2]" />
          </button>
        </div>
      )}
      {successMessage && (
        <div className="p-4 bg-[#F0F5F2] dark:bg-[#1D3629] border border-[#C2D9CD] dark:border-[#2F6B57] text-[#3F7D5A] dark:text-[#74D5A4] rounded-xl flex items-center justify-between text-xs font-medium">
          <div className="flex items-center gap-2">
            <CheckCircle className="w-4 h-4 shrink-0 stroke-[2]" />
            <span>{successMessage}</span>
          </div>
          <button
            onClick={() => setSuccessMessage('')}
            aria-label="Dismiss message"
            className="font-bold text-[#3F7D5A] dark:text-[#74D5A4] hover:opacity-80 p-1 rounded transition-opacity cursor-pointer"
          >
            <X className="w-4 h-4 stroke-[2]" />
          </button>
        </div>
      )}

      {/* Step 1: Select Report Type */}
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-[#73716B] mb-3">
          1. Select Specialized Report Type
        </label>
        {loadingTypes ? (
          <div className="flex items-center gap-2 text-[#73716B] py-4 text-xs font-medium">
            <Loader2 className="w-4 h-4 animate-spin text-[#174A3A]" /> Loading report catalogs...
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {reportTypes.map((rt) => {
              const isSelected = selectedType === rt.type;
              const iconInfo = getReportIconInfo(rt.type);
              const Icon = iconInfo.icon;
              return (
                <button
                  key={rt.type}
                  type="button"
                  onClick={() => {
                    setSelectedType(rt.type);
                    setPreviewData(null);
                  }}
                  className={`text-left p-4 rounded-xl border transition-all ${
                    isSelected
                      ? 'border-[#174A3A] bg-[#FAF9F5] shadow-xs ring-1 ring-[#174A3A]'
                      : 'border-[#E5E1D8] bg-white hover:border-[#D5CFBF] hover:bg-[#FAF9F5]/50'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center space-x-2.5">
                      <div className={`w-9 h-9 rounded-lg ${iconInfo.bg} ${iconInfo.color} flex items-center justify-center shrink-0`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="font-bold text-[#252525] text-xs">{rt.title}</div>
                    </div>
                    {isSelected && (
                      <span className="text-white text-[10px] font-bold bg-[#174A3A] px-2 py-0.5 rounded-full">
                        Selected
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-[#73716B] mt-2 line-clamp-2 leading-relaxed">
                    {rt.description}
                  </p>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Step 2: Configure Filter Parameters */}
      <div className="p-5 bg-[#FAF9F5] rounded-xl border border-[#E5E1D8] space-y-3">
        <div className="text-xs font-bold tracking-wider uppercase text-[#73716B]">
          2. Report Scope & Filter Options
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Student Filter */}
          {userRole !== 'STUDENT' && isStudentSpecific && (
            <div>
              <label className="block text-xs font-semibold text-[#252525] mb-1">
                Target Student <span className="text-[#B84A4A]">*</span>
              </label>
              <select
                value={selectedStudentId}
                onChange={(e) => setSelectedStudentId(e.target.value)}
                className="w-full text-xs border border-[#E5E1D8] rounded-xl bg-white text-[#252525] p-2 focus:ring-1 focus:ring-[#174A3A] focus:border-[#174A3A]"
              >
                <option value="">Select Student...</option>
                {students.map((st) => (
                  <option key={st.id} value={st.id}>
                    {st.enrollmentNumber || st.rollNumber || st.studentId || `STU-${st.id}`} - {st.fullName || `${st.firstName || ''} ${st.lastName || ''}`.trim() || st.user?.fullName || 'Student'}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Assigned Class / Division Filter for Faculty */}
          {userRole === 'FACULTY' && assignedClasses.length > 0 && (
            <div>
              <label className="block text-xs font-semibold text-[#252525] mb-1">
                Assigned Class Cohort
              </label>
              <select
                value={selectedDivisionId}
                onChange={(e) => setSelectedDivisionId(e.target.value)}
                className="w-full text-xs border border-[#E5E1D8] rounded-xl bg-white text-[#252525] p-2 focus:ring-1 focus:ring-[#174A3A] focus:border-[#174A3A]"
              >
                <option value="">All Assigned Classes</option>
                {assignedClasses.map((ac) => (
                  <option key={ac.divisionId} value={ac.divisionId}>
                    {ac.departmentCode || ac.departmentName} - Division {ac.divisionName}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Department Filter for Admin */}
          {userRole === 'ADMIN' && (
            <div>
              <label className="block text-xs font-semibold text-[#252525] mb-1">
                Department
              </label>
              <select
                value={selectedDepartmentId}
                onChange={(e) => setSelectedDepartmentId(e.target.value)}
                className="w-full text-xs border border-[#E5E1D8] rounded-xl bg-white text-[#252525] p-2 focus:ring-1 focus:ring-[#174A3A] focus:border-[#174A3A]"
              >
                <option value="">All Departments</option>
                {departments.map((dept) => (
                  <option key={dept.id} value={dept.id}>
                    {dept.code ? `[${dept.code}] ` : ''}{dept.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Risk Level Filter */}
          {(selectedType === 'PREDICTION_SUMMARY' || selectedType === 'DEPARTMENT_REPORT' || selectedType === 'INTERVENTION_REPORT') && (
            <div>
              <label className="block text-xs font-semibold text-[#252525] mb-1">
                Risk Category
              </label>
              <select
                value={riskLevel}
                onChange={(e) => setRiskLevel(e.target.value)}
                className="w-full text-xs border border-[#E5E1D8] rounded-xl bg-white text-[#252525] p-2 focus:ring-1 focus:ring-[#174A3A] focus:border-[#174A3A]"
              >
                <option value="">All Risk Levels</option>
                <option value="HIGH">High Risk</option>
                <option value="MODERATE">Moderate Risk</option>
                <option value="LOW">Low Risk</option>
              </select>
            </div>
          )}

          {/* Start Date */}
          <div>
            <label className="block text-xs font-semibold text-[#252525] mb-1">
              From Date
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full text-xs border border-[#E5E1D8] rounded-xl bg-white text-[#252525] p-2 focus:ring-1 focus:ring-[#174A3A] focus:border-[#174A3A]"
            />
          </div>

          {/* End Date */}
          <div>
            <label className="block text-xs font-semibold text-[#252525] mb-1">
              To Date
            </label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full text-xs border border-[#E5E1D8] rounded-xl bg-white text-[#252525] p-2 focus:ring-1 focus:ring-[#174A3A] focus:border-[#174A3A]"
            />
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-end gap-3 pt-3 border-t border-[#E5E1D8]">
          <button
            type="button"
            onClick={handleGeneratePreview}
            disabled={loadingPreview || (isStudentSpecific && userRole !== 'STUDENT' && !selectedStudentId)}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-white border border-[#E5E1D8] hover:bg-[#FAF9F5] text-[#174A3A] text-xs font-bold rounded-xl shadow-2xs transition-all disabled:opacity-50"
          >
            {loadingPreview ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-[#174A3A]" />
                <span>Generating Preview...</span>
              </>
            ) : (
              <>
                <Eye className="w-4 h-4 text-[#174A3A]" />
                <span>Generate Preview</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleDownloadPdf}
            disabled={downloadingPdf || (isStudentSpecific && userRole !== 'STUDENT' && !selectedStudentId)}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#174A3A] hover:bg-[#1E5846] disabled:opacity-50 text-white text-xs font-bold rounded-xl shadow-xs transition-all"
          >
            {downloadingPdf ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-white" />
                <span>Building PDF...</span>
              </>
            ) : (
              <>
                <Download className="w-4 h-4 text-white" />
                <span>Download PDF</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Step 3: Interactive Report Preview */}
      {previewData && (
        <div className="bg-white rounded-xl border border-[#E5E1D8] overflow-hidden shadow-sm">
          {/* Preview Banner Header */}
          <div className="bg-[#FAF9F5] border-b border-[#E5E1D8] px-6 py-4 flex flex-col md:flex-row md:items-center md:justify-between gap-2">
            <div>
              <span className="text-[11px] font-bold text-[#73716B] uppercase tracking-wider">
                Interactive Report Preview
              </span>
              <h3 className="text-base font-bold text-[#252525] mt-0.5">
                {previewData.title}
              </h3>
              <p className="text-xs text-[#73716B]">
                {previewData.subtitle} &bull; Generated on {previewData.generatedAt}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handlePrint}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-white text-[#252525] border border-[#E5E1D8] rounded-xl hover:bg-[#FAF9F5] shadow-2xs"
              >
                <Printer className="w-3.5 h-3.5 text-[#73716B]" />
                <span>Print</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadPdf}
                disabled={downloadingPdf}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold bg-[#174A3A] text-white rounded-xl hover:bg-[#1E5846] shadow-xs"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export PDF</span>
              </button>
            </div>
          </div>

          {/* KPI Summary Cards */}
          {previewData.summaryCards && previewData.summaryCards.length > 0 && (
            <div className="p-5 bg-white border-b border-[#E5E1D8]">
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5">
                {previewData.summaryCards.map((card, idx) => (
                  <div
                    key={idx}
                    className="bg-[#FAF9F5] p-3.5 rounded-xl border border-[#E5E1D8] flex flex-col justify-between"
                  >
                    <div className="text-[11px] font-semibold text-[#73716B] uppercase tracking-wider">
                      {card.metric}
                    </div>
                    <div className="text-xl font-black text-[#174A3A] mt-1">
                      {card.value}
                    </div>
                    {card.subtext && (
                      <div className="text-[11px] text-[#73716B] mt-0.5">
                        {card.subtext}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Data Rows Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-[#252525]">
              <thead className="bg-[#FAF9F5] text-[11px] font-bold text-[#73716B] uppercase tracking-wider border-b border-[#E5E1D8]">
                <tr>
                  <th className="py-3 px-4 w-12 text-center">#</th>
                  {previewData.columns && previewData.columns.map((col, cIdx) => (
                    <th key={cIdx} className="py-3 px-4 whitespace-nowrap">
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E1D8] bg-white">
                {previewData.rows && previewData.rows.length > 0 ? (
                  previewData.rows.map((row, rIdx) => (
                    <tr key={rIdx} className="hover:bg-[#FAF9F5] transition-colors">
                      <td className="py-3 px-4 text-xs font-semibold text-[#73716B] text-center font-mono">
                        {rIdx + 1}
                      </td>
                      {row.map((cell, cIdx) => {
                        const colName = previewData.columns[cIdx] || '';
                        const isRiskCol = colName.toLowerCase().includes('risk');
                        return (
                          <td key={cIdx} className="py-3 px-4 text-xs whitespace-nowrap">
                            {isRiskCol ? getRiskBadge(cell) : cell}
                          </td>
                        );
                      })}
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={(previewData.columns?.length || 0) + 1}
                      className="py-8 text-center text-[#73716B]"
                    >
                      No data records found for the specified filter criteria.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Table Footer Count */}
          <div className="bg-[#FAF9F5] px-6 py-3 border-t border-[#E5E1D8] flex items-center justify-between text-xs text-[#73716B]">
            <span>Total rows: {previewData.rows ? previewData.rows.length : 0}</span>
            <span>Institution: {previewData.institutionName || 'EDPS Academic Portal'}</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default ReportCenter;
