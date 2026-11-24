import React from 'react';
import {
  User,
  GraduationCap,
  BookOpen,
  MapPin,
  Phone,
  Calendar,
  DollarSign,
  Navigation,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Sparkles,
  Edit3,
  Building
} from 'lucide-react';

export default function StudentProfileCard({
  student,
  onEdit,
  canEdit = true,
  showHeader = true,
  showSocioeconomic = true,
  showIdentification = true
}) {
  if (!student) {
    return (
      <div className="bg-white dark:bg-[#1C201E] border border-[#E5E1D8] dark:border-[#2C3330] rounded-2xl p-8 text-center text-[#73716B] dark:text-[#9DA39F] text-xs">
        No student profile data available.
      </div>
    );
  }

  const getFeeBadge = (status) => {
    switch (status) {
      case 'PAID':
        return (
          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-[#F0F5F2] dark:bg-[#1A3326] text-[#3F7D5A] dark:text-[#74D5A4] border border-[#C2D9CD] dark:border-[#2C5242]">
            <CheckCircle2 className="w-3.5 h-3.5 mr-1 text-[#3F7D5A] dark:text-[#74D5A4]" />
            Fees Paid
          </span>
        );
      case 'PARTIAL':
        return (
          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-[#FAF4E8] dark:bg-[#332A18] text-[#C58A2A] dark:text-[#F2BE63] border border-[#ECD09D] dark:border-[#5C451F]">
            <Clock className="w-3.5 h-3.5 mr-1 text-[#C58A2A] dark:text-[#F2BE63]" />
            Partial Payment
          </span>
        );
      case 'PENDING':
        return (
          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-[#FAF0F0] dark:bg-[#381E1E] text-[#B84A4A] dark:text-[#FFA3A3] border border-[#EABBBB] dark:border-[#6B2F2F]">
            <AlertTriangle className="w-3.5 h-3.5 mr-1 text-[#B84A4A] dark:text-[#FFA3A3]" />
            Payment Pending
          </span>
        );
      case 'OVERDUE':
        return (
          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-[#FAF0F0] dark:bg-[#381E1E] text-[#B84A4A] dark:text-[#FFA3A3] border border-[#EABBBB] dark:border-[#6B2F2F]">
            <AlertTriangle className="w-3.5 h-3.5 mr-1 text-[#B84A4A] dark:text-[#FFA3A3]" />
            Fee Overdue
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-[#FAF9F5] dark:bg-[#232926] text-[#73716B] dark:text-[#9DA39F] border border-[#E5E1D8] dark:border-[#2C3330]">
            {status || 'Unknown'}
          </span>
        );
    }
  };

  const formatCurrency = (val) => {
    if (val === null || val === undefined) return 'N/A';
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(val);
  };

  return (
    <div className="space-y-6 font-sans text-[#252525] dark:text-[#EBE8E1]">
      {/* Top Banner Card */}
      {showHeader && (
        <div className="bg-white dark:bg-[#1C201E] border border-[#E5E1D8] dark:border-[#2C3330] rounded-2xl p-6 sm:p-8 shadow-xs relative overflow-hidden">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 relative z-10">
            <div className="flex items-center space-x-4 sm:space-x-5">
              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-[#174A3A] flex items-center justify-center text-white text-2xl font-black shadow-xs ring-4 ring-[#EBF2EE] dark:ring-[#1A3326] shrink-0">
                {student.firstName?.[0]}
                {student.lastName?.[0]}
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <h2 className="text-xl sm:text-2xl font-black text-[#252525] dark:text-white tracking-tight">
                    {student.fullName || `${student.firstName} ${student.lastName}`}
                  </h2>
                  {getFeeBadge(student.feeStatus)}
                </div>
                <p className="text-xs font-medium text-[#73716B] dark:text-[#9DA39F] flex flex-wrap items-center gap-2">
                  <span className="font-mono font-bold text-[#174A3A] dark:text-[#74D5A4] bg-[#EBF2EE] dark:bg-[#1A3326] px-2 py-0.5 rounded border border-[#D5E3DB] dark:border-[#2C5242]">
                    {student.enrollmentNumber}
                  </span>
                  <span>•</span>
                  <span>Roll No: <strong className="text-[#252525] dark:text-white">{student.rollNumber}</strong></span>
                </p>
                <p className="text-xs text-[#73716B] dark:text-[#9DA39F] mt-1 flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-[#73716B] dark:text-[#9DA39F]" />
                  Admission: {student.admissionDate || 'N/A'}
                </p>
              </div>
            </div>

            {canEdit && onEdit && (
              <button
                onClick={onEdit}
                className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-[#174A3A] hover:bg-[#1E5846] text-white text-xs font-semibold shadow-xs cursor-pointer min-h-[44px]"
              >
                <Edit3 className="w-4 h-4 text-white" />
                <span>Update Profile</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Grid of Profile Sections */}
      <div className={`grid grid-cols-1 md:grid-cols-2 ${showSocioeconomic || showIdentification ? 'lg:grid-cols-3' : ''} gap-6`}>
        {/* 1. Academic & Institutional Placement */}
        <div className="bg-white dark:bg-[#1C201E] border border-[#E5E1D8] dark:border-[#2C3330] rounded-2xl p-4 sm:p-6 space-y-3 shadow-xs">
          <div className="flex items-center space-x-2.5 pb-3 border-b border-[#E5E1D8] dark:border-[#2C3330] text-[#174A3A] dark:text-[#74D5A4]">
            <Building className="w-5 h-5" />
            <h3 className="font-bold text-[#252525] dark:text-white text-sm">Academic Placement</h3>
          </div>
          <div className="space-y-3 text-xs">
            <div>
              <span className="text-[11px] font-semibold text-[#73716B] dark:text-[#9DA39F] block uppercase tracking-wider">Department</span>
              <p className="font-bold text-[#252525] dark:text-white mt-0.5">{student.departmentName || 'N/A'}</p>
              <span className="text-[11px] text-[#73716B] dark:text-[#9DA39F] font-mono">Code: {student.departmentCode}</span>
            </div>
            <div>
              <span className="text-[11px] font-semibold text-[#73716B] dark:text-[#9DA39F] block uppercase tracking-wider">Course / Degree</span>
              <p className="font-bold text-[#252525] dark:text-white mt-0.5">{student.courseName || 'N/A'}</p>
            </div>
            <div className="grid grid-cols-2 gap-2 pt-1 border-t border-[#E5E1D8] dark:border-[#2C3330]">
              <div>
                <span className="text-[11px] font-semibold text-[#73716B] dark:text-[#9DA39F] block uppercase tracking-wider">Semester</span>
                <p className="font-extrabold text-[#252525] dark:text-white text-sm mt-0.5">
                  Semester {student.semesterNumber || 'N/A'}
                </p>
                <span className="text-[11px] text-[#73716B] dark:text-[#9DA39F]">Term: {student.term || 'ODD'}</span>
              </div>
              <div>
                <span className="text-[11px] font-semibold text-[#73716B] dark:text-[#9DA39F] block uppercase tracking-wider">Division & Room</span>
                <p className="font-extrabold text-[#252525] dark:text-white text-sm mt-0.5">Division {student.divisionName || 'A'}</p>
                <span className="text-[11px] text-[#73716B] dark:text-[#9DA39F]">{student.roomNumber || 'Assigned'}</span>
              </div>
            </div>
          </div>
        </div>

        {/* 2. Personal Demographics & Contact */}
        <div className="bg-white dark:bg-[#1C201E] border border-[#E5E1D8] dark:border-[#2C3330] rounded-2xl p-4 sm:p-6 space-y-3 shadow-xs">
          <div className="flex items-center space-x-2.5 pb-3 border-b border-[#E5E1D8] dark:border-[#2C3330] text-[#D97757] dark:text-[#FFA382]">
            <User className="w-5 h-5" />
            <h3 className="font-bold text-[#252525] dark:text-white text-sm">Personal Information</h3>
          </div>
          <div className="space-y-3 text-xs">
            <div className="grid grid-cols-2 gap-2">
              <div>
                <span className="text-[11px] font-semibold text-[#73716B] dark:text-[#9DA39F] block uppercase tracking-wider">Gender</span>
                <p className="font-bold text-[#252525] dark:text-white capitalize mt-0.5">{student.gender?.toLowerCase() || 'N/A'}</p>
              </div>
              <div>
                <span className="text-[11px] font-semibold text-[#73716B] dark:text-[#9DA39F] block uppercase tracking-wider">Date of Birth</span>
                <p className="font-bold text-[#252525] dark:text-white mt-0.5">{student.dateOfBirth || 'N/A'}</p>
              </div>
            </div>
            <div>
              <span className="text-[11px] font-semibold text-[#73716B] dark:text-[#9DA39F] block uppercase tracking-wider">Contact Phone</span>
              <p className="font-bold text-[#252525] dark:text-white flex items-center gap-1.5 mt-0.5">
                <Phone className="w-3.5 h-3.5 text-[#73716B] dark:text-[#9DA39F]" />
                {student.contactNumber || 'Not provided'}
              </p>
            </div>
            <div>
              <span className="text-[11px] font-semibold text-[#73716B] dark:text-[#9DA39F] block uppercase tracking-wider">Residential Address</span>
              <p className="text-[#73716B] dark:text-[#9DA39F] text-xs leading-relaxed mt-0.5 flex items-start gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#73716B] dark:text-[#9DA39F] shrink-0 mt-0.5" />
                <span>{student.address || 'Not registered'}</span>
              </p>
            </div>
          </div>
        </div>

        {/* 3. Prior Academic Record */}
        <div className="bg-white dark:bg-[#1C201E] border border-[#E5E1D8] dark:border-[#2C3330] rounded-2xl p-4 sm:p-6 space-y-3 shadow-xs">
          <div className="flex items-center space-x-2.5 pb-3 border-b border-[#E5E1D8] dark:border-[#2C3330] text-[#174A3A] dark:text-[#74D5A4]">
            <GraduationCap className="w-5 h-5" />
            <h3 className="font-bold text-[#252525] dark:text-white text-sm">Prior Academic Baseline</h3>
          </div>
          <div className="space-y-3 text-xs">
            <div>
              <div className="flex justify-between items-center mb-1">
                <span className="text-[11px] font-semibold text-[#73716B] dark:text-[#9DA39F]">10th Grade Percentage</span>
                <span className="text-xs font-bold text-[#174A3A] dark:text-[#74D5A4]">
                  {student.tenthPercentage ? `${student.tenthPercentage}%` : 'N/A'}
                </span>
              </div>
              <div className="w-full bg-[#E5E1D8] dark:bg-[#2C3330] rounded-full h-2 overflow-hidden">
                <div
                  className="bg-[#174A3A] dark:bg-[#74D5A4] h-2 rounded-full transition-all"
                  style={{ width: `${Math.min(student.tenthPercentage || 0, 100)}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-1">
                <span className="text-[11px] font-semibold text-[#73716B] dark:text-[#9DA39F]">12th Grade / Diploma</span>
                <span className="text-xs font-bold text-[#2F6B57] dark:text-[#74D5A4]">
                  {student.twelfthPercentage ? `${student.twelfthPercentage}%` : 'N/A'}
                </span>
              </div>
              <div className="w-full bg-[#E5E1D8] dark:bg-[#2C3330] rounded-full h-2 overflow-hidden">
                <div
                  className="bg-[#2F6B57] dark:bg-[#74D5A4] h-2 rounded-full transition-all"
                  style={{ width: `${Math.min(student.twelfthPercentage || 0, 100)}%` }}
                />
              </div>
            </div>

            <div className="pt-2">
              <span className="text-[11px] font-semibold text-[#73716B] dark:text-[#9DA39F] block uppercase tracking-wider">Extracurricular</span>
              <p className="text-xs text-[#252525] dark:text-white mt-1 font-medium bg-[#FAF9F5] dark:bg-[#151817] p-2.5 rounded-xl border border-[#E5E1D8] dark:border-[#2C3330]">
                {student.extracurricularParticipation || 'None recorded'}
              </p>
            </div>
          </div>
        </div>

        {/* 4. Family Background */}
        <div className="bg-white dark:bg-[#1C201E] border border-[#E5E1D8] dark:border-[#2C3330] rounded-2xl p-4 sm:p-6 space-y-3 shadow-xs">
          <div className="flex items-center space-x-2.5 pb-3 border-b border-[#E5E1D8] dark:border-[#2C3330] text-[#2F6B57] dark:text-[#74D5A4]">
            <BookOpen className="w-5 h-5" />
            <h3 className="font-bold text-[#252525] dark:text-white text-sm">Family Background</h3>
          </div>
          <div className="space-y-3 text-xs">
            <div>
              <span className="text-[11px] font-semibold text-[#73716B] dark:text-[#9DA39F] block uppercase tracking-wider">Father's Profile</span>
              <p className="font-bold text-[#252525] dark:text-white mt-0.5">{student.fatherEducation || 'Not specified'}</p>
              <p className="text-[11px] text-[#73716B] dark:text-[#9DA39F]">Occupation: {student.fatherOccupation || 'Not specified'}</p>
            </div>
            <div className="pt-1 border-t border-[#E5E1D8] dark:border-[#2C3330]">
              <span className="text-[11px] font-semibold text-[#73716B] dark:text-[#9DA39F] block uppercase tracking-wider">Mother's Profile</span>
              <p className="font-bold text-[#252525] dark:text-white mt-0.5">{student.motherEducation || 'Not specified'}</p>
              <p className="text-[11px] text-[#73716B] dark:text-[#9DA39F]">Occupation: {student.motherOccupation || 'Not specified'}</p>
            </div>
          </div>
        </div>

        {/* 5. Socioeconomic Factors */}
        {showSocioeconomic && (
        <div className="bg-white dark:bg-[#1C201E] border border-[#E5E1D8] dark:border-[#2C3330] rounded-2xl p-4 sm:p-6 space-y-3 shadow-xs">
          <div className="flex items-center space-x-2.5 pb-3 border-b border-[#E5E1D8] dark:border-[#2C3330] text-[#3F7D5A] dark:text-[#74D5A4]">
            <DollarSign className="w-5 h-5" />
            <h3 className="font-bold text-[#252525] dark:text-white text-sm">Socioeconomic Factors</h3>
          </div>
          <div className="space-y-3 text-xs">
            <div>
              <span className="text-[11px] font-semibold text-[#73716B] dark:text-[#9DA39F] block uppercase tracking-wider">Annual Household Income</span>
              <p className="font-black text-base text-[#3F7D5A] dark:text-[#74D5A4] mt-0.5 font-mono">
                {formatCurrency(student.familyAnnualIncome)}
              </p>
            </div>
            <div>
              <span className="text-[11px] font-semibold text-[#73716B] dark:text-[#9DA39F] block uppercase tracking-wider">Transit Distance to Campus</span>
              <p className="font-bold text-[#252525] dark:text-white flex items-center gap-1.5 mt-0.5">
                <Navigation className="w-3.5 h-3.5 text-[#73716B] dark:text-[#9DA39F]" />
                <span>{student.distanceFromCollegeKm !== null ? `${student.distanceFromCollegeKm} km` : 'N/A'}</span>
              </p>
            </div>
            <div>
              <span className="text-[11px] font-semibold text-[#73716B] dark:text-[#9DA39F] block uppercase tracking-wider">Pending Institutional Fee</span>
              <p className={`font-bold mt-0.5 font-mono ${student.feePendingAmount > 0 ? 'text-[#B84A4A] dark:text-[#FFA3A3]' : 'text-[#73716B] dark:text-[#9DA39F]'}`}>
                {formatCurrency(student.feePendingAmount)}
              </p>
            </div>
          </div>
        </div>
        )}

        {/* 6. System Placement ID Card */}
        {showIdentification && (
        <div className="bg-white dark:bg-[#1C201E] border border-[#E5E1D8] dark:border-[#2C3330] rounded-2xl p-4 sm:p-6 space-y-3 flex flex-col justify-between shadow-xs">
          <div>
            <div className="flex items-center space-x-2 pb-3 border-b border-[#E5E1D8] dark:border-[#2C3330] text-[#D97757] dark:text-[#FFA382]">
              <Sparkles className="w-5 h-5" />
              <h3 className="font-bold text-xs uppercase tracking-wider text-[#252525] dark:text-white">EDPS Student Identification</h3>
            </div>
            <p className="text-xs text-[#73716B] dark:text-[#9DA39F] mt-2.5 leading-relaxed">
              This student profile is verified and active in the institutional schema. Continuous assessment tests, lecture attendance compliance, and ML dropout predictions reference this verified identity.
            </p>
          </div>
          <div className="pt-3 border-t border-[#E5E1D8] dark:border-[#2C3330] flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-xs text-[#73716B] dark:text-[#9DA39F]">
            <span>Database Reference:</span>
            <span className="font-mono text-[#174A3A] dark:text-[#74D5A4] font-bold whitespace-nowrap">edps.students (ID #{student.id})</span>
          </div>
        </div>
        )}
      </div>
    </div>
  );
}
