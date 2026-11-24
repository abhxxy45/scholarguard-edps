import React, { useState, useEffect } from 'react';
import academicApi from '../../api/academicApi';
import studentApi from '../../api/studentApi';
import {
  Save,
  CheckCircle,
  AlertCircle,
  Building,
  User,
  GraduationCap,
  Users,
  Loader2
} from 'lucide-react';

export default function StudentForm({
  initialData = null,
  mode = 'admin-create', // 'admin-create' | 'admin-edit' | 'self' | 'faculty'
  onSuccess = () => {},
  onCancel = null
}) {
  const [formData, setFormData] = useState({
    enrollmentNumber: '',
    rollNumber: '',
    departmentId: '',
    courseId: '',
    currentSemesterId: '',
    divisionId: '',
    firstName: '',
    lastName: '',
    gender: 'MALE',
    dateOfBirth: '',
    admissionDate: new Date().toISOString().split('T')[0],
    contactNumber: '',
    address: '',
    tenthPercentage: '',
    twelfthPercentage: '',
    fatherEducation: '',
    motherEducation: '',
    fatherOccupation: '',
    motherOccupation: '',
    familyAnnualIncome: '',
    distanceFromCollegeKm: '',
    feeStatus: 'PAID',
    feePendingAmount: '0.00',
    extracurricularParticipation: '',
    userId: ''
  });

  const [departments, setDepartments] = useState([]);
  const [courses, setCourses] = useState([]);
  const [semesters, setSemesters] = useState([]);
  const [divisions, setDivisions] = useState([]);

  const [loading, setLoading] = useState(false);
  const [structureLoading, setStructureLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [newStudentCredentials, setNewStudentCredentials] = useState(null);

  // Load academic structure on mount
  useEffect(() => {
    loadAcademicStructure();
  }, []);

  // Pre-fill form if initialData is provided
  useEffect(() => {
    if (initialData) {
      setFormData({
        enrollmentNumber: initialData.enrollmentNumber || '',
        rollNumber: initialData.rollNumber || '',
        departmentId: initialData.departmentId || '',
        courseId: initialData.courseId || '',
        currentSemesterId: initialData.currentSemesterId || '',
        divisionId: initialData.divisionId || '',
        firstName: initialData.firstName || '',
        lastName: initialData.lastName || '',
        gender: initialData.gender || 'MALE',
        dateOfBirth: initialData.dateOfBirth || '',
        admissionDate: initialData.admissionDate || new Date().toISOString().split('T')[0],
        contactNumber: initialData.contactNumber || '',
        address: initialData.address || '',
        tenthPercentage: initialData.tenthPercentage !== null && initialData.tenthPercentage !== undefined ? initialData.tenthPercentage : '',
        twelfthPercentage: initialData.twelfthPercentage !== null && initialData.twelfthPercentage !== undefined ? initialData.twelfthPercentage : '',
        fatherEducation: initialData.fatherEducation || '',
        motherEducation: initialData.motherEducation || '',
        fatherOccupation: initialData.fatherOccupation || '',
        motherOccupation: initialData.motherOccupation || '',
        familyAnnualIncome: initialData.familyAnnualIncome !== null && initialData.familyAnnualIncome !== undefined ? initialData.familyAnnualIncome : '',
        distanceFromCollegeKm: initialData.distanceFromCollegeKm !== null && initialData.distanceFromCollegeKm !== undefined ? initialData.distanceFromCollegeKm : '',
        feeStatus: initialData.feeStatus || 'PAID',
        feePendingAmount: initialData.feePendingAmount !== null && initialData.feePendingAmount !== undefined ? initialData.feePendingAmount : '0.00',
        extracurricularParticipation: initialData.extracurricularParticipation || '',
        userId: initialData.userId || ''
      });
    }
  }, [initialData]);

  // Cascading dropdown handlers
  useEffect(() => {
    if (formData.departmentId) {
      academicApi.getCoursesByDepartment(formData.departmentId)
        .then(setCourses)
        .catch(console.error);
    } else {
      setCourses([]);
    }
  }, [formData.departmentId]);

  useEffect(() => {
    if (formData.courseId) {
      academicApi.getSemestersByCourse(formData.courseId)
        .then(setSemesters)
        .catch(console.error);
    } else {
      setSemesters([]);
    }
  }, [formData.courseId]);

  useEffect(() => {
    if (formData.currentSemesterId) {
      academicApi.getDivisionsBySemester(formData.currentSemesterId)
        .then(setDivisions)
        .catch(console.error);
    } else {
      setDivisions([]);
    }
  }, [formData.currentSemesterId]);

  const loadAcademicStructure = async () => {
    try {
      setStructureLoading(true);
      const depts = await academicApi.getAllDepartments();
      setDepartments(depts);
    } catch (e) {
      console.error('Failed to load departments', e);
    } finally {
      setStructureLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    // Clear error for field
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: null }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (mode === 'admin-create' || mode === 'admin-edit') {
      if (!formData.enrollmentNumber?.trim()) newErrors.enrollmentNumber = 'Enrollment number is required';
      if (!formData.rollNumber?.trim()) newErrors.rollNumber = 'Roll number is required';
      if (!formData.departmentId) newErrors.departmentId = 'Department is required';
      if (!formData.courseId) newErrors.courseId = 'Course is required';
      if (!formData.currentSemesterId) newErrors.currentSemesterId = 'Current semester is required';
      if (!formData.divisionId) newErrors.divisionId = 'Division is required';
      if (!formData.admissionDate) newErrors.admissionDate = 'Admission date is required';
    }

    if (mode !== 'faculty') {
      if (!formData.firstName?.trim()) newErrors.firstName = 'First name is required';
      if (!formData.lastName?.trim()) newErrors.lastName = 'Last name is required';
      if (!formData.gender) newErrors.gender = 'Gender is required';

      if (formData.contactNumber && !/^[+0-9\- ]{7,20}$/.test(formData.contactNumber)) {
        newErrors.contactNumber = 'Enter a valid phone number (7-20 digits)';
      }

      if (formData.tenthPercentage !== '' && (Number(formData.tenthPercentage) < 0 || Number(formData.tenthPercentage) > 100)) {
        newErrors.tenthPercentage = '10th percentage must be between 0 and 100';
      }

      if (formData.twelfthPercentage !== '' && (Number(formData.twelfthPercentage) < 0 || Number(formData.twelfthPercentage) > 100)) {
        newErrors.twelfthPercentage = '12th percentage must be between 0 and 100';
      }

      if (formData.familyAnnualIncome !== '' && Number(formData.familyAnnualIncome) < 0) {
        newErrors.familyAnnualIncome = 'Family income cannot be negative';
      }

      if (formData.distanceFromCollegeKm !== '' && Number(formData.distanceFromCollegeKm) < 0) {
        newErrors.distanceFromCollegeKm = 'Distance cannot be negative';
      }
    }

    if (mode === 'faculty') {
      if (formData.feePendingAmount !== '' && Number(formData.feePendingAmount) < 0) {
        newErrors.feePendingAmount = 'Fee pending amount cannot be negative';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    setSuccessMsg('');

    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      let res;
      if (mode === 'self') {
        // Student self-update
        const payload = {
          firstName: formData.firstName,
          lastName: formData.lastName,
          gender: formData.gender,
          dateOfBirth: formData.dateOfBirth || null,
          contactNumber: formData.contactNumber || null,
          address: formData.address || null,
          tenthPercentage: formData.tenthPercentage !== '' ? Number(formData.tenthPercentage) : null,
          twelfthPercentage: formData.twelfthPercentage !== '' ? Number(formData.twelfthPercentage) : null,
          fatherEducation: formData.fatherEducation || null,
          motherEducation: formData.motherEducation || null,
          fatherOccupation: formData.fatherOccupation || null,
          motherOccupation: formData.motherOccupation || null,
          familyAnnualIncome: formData.familyAnnualIncome !== '' ? Number(formData.familyAnnualIncome) : null,
          distanceFromCollegeKm: formData.distanceFromCollegeKm !== '' ? Number(formData.distanceFromCollegeKm) : null,
          extracurricularParticipation: formData.extracurricularParticipation || null
        };
        res = await studentApi.updateMyProfile(payload);
        setSuccessMsg('Your profile has been successfully updated.');
      } else if (mode === 'faculty') {
        // Faculty update
        const payload = {
          currentSemesterId: formData.currentSemesterId ? Number(formData.currentSemesterId) : null,
          divisionId: formData.divisionId ? Number(formData.divisionId) : null,
          feeStatus: formData.feeStatus || null,
          feePendingAmount: formData.feePendingAmount !== '' ? Number(formData.feePendingAmount) : 0
        };
        res = await studentApi.updateStudentByFaculty(initialData.id, payload);
        setSuccessMsg('Student institutional and fee details updated successfully.');
      } else if (mode === 'admin-edit') {
        // Admin full update
        const payload = {
          ...formData,
          departmentId: Number(formData.departmentId),
          courseId: Number(formData.courseId),
          currentSemesterId: Number(formData.currentSemesterId),
          divisionId: Number(formData.divisionId),
          tenthPercentage: formData.tenthPercentage !== '' ? Number(formData.tenthPercentage) : null,
          twelfthPercentage: formData.twelfthPercentage !== '' ? Number(formData.twelfthPercentage) : null,
          familyAnnualIncome: formData.familyAnnualIncome !== '' ? Number(formData.familyAnnualIncome) : null,
          distanceFromCollegeKm: formData.distanceFromCollegeKm !== '' ? Number(formData.distanceFromCollegeKm) : null,
          feePendingAmount: formData.feePendingAmount !== '' ? Number(formData.feePendingAmount) : 0,
          userId: formData.userId ? Number(formData.userId) : null
        };
        res = await studentApi.updateStudent(initialData.id, payload);
        setSuccessMsg('Student profile updated successfully.');
      } else {
        // Admin register new student
        const payload = {
          ...formData,
          departmentId: Number(formData.departmentId),
          courseId: Number(formData.courseId),
          currentSemesterId: Number(formData.currentSemesterId),
          divisionId: Number(formData.divisionId),
          tenthPercentage: formData.tenthPercentage !== '' ? Number(formData.tenthPercentage) : null,
          twelfthPercentage: formData.twelfthPercentage !== '' ? Number(formData.twelfthPercentage) : null,
          familyAnnualIncome: formData.familyAnnualIncome !== '' ? Number(formData.familyAnnualIncome) : null,
          distanceFromCollegeKm: formData.distanceFromCollegeKm !== '' ? Number(formData.distanceFromCollegeKm) : null,
          feePendingAmount: formData.feePendingAmount !== '' ? Number(formData.feePendingAmount) : 0,
          userId: formData.userId ? Number(formData.userId) : null
        };
        res = await studentApi.registerStudent(payload);
        const registered = res.data || res;
        const loginUser = registered?.username || formData.enrollmentNumber.trim().toLowerCase();
        const loginPass = registered?.defaultPassword || 'Student@123';
        setNewStudentCredentials({
          username: loginUser,
          password: loginPass,
          name: `${formData.firstName} ${formData.lastName}`,
          enrollment: registered?.enrollmentNumber || formData.enrollmentNumber
        });
        setSuccessMsg(`Student ${registered?.enrollmentNumber || formData.enrollmentNumber} registered successfully!`);
        // Reset form for next entry if create mode
        if (mode === 'admin-create') {
          setFormData({
            enrollmentNumber: '',
            rollNumber: '',
            departmentId: '',
            courseId: '',
            currentSemesterId: '',
            divisionId: '',
            firstName: '',
            lastName: '',
            gender: 'MALE',
            dateOfBirth: '',
            admissionDate: new Date().toISOString().split('T')[0],
            contactNumber: '',
            address: '',
            tenthPercentage: '',
            twelfthPercentage: '',
            fatherEducation: '',
            motherEducation: '',
            fatherOccupation: '',
            motherOccupation: '',
            familyAnnualIncome: '',
            distanceFromCollegeKm: '',
            feeStatus: 'PAID',
            feePendingAmount: '0.00',
            extracurricularParticipation: '',
            userId: ''
          });
        }
      }

      onSuccess(res.data);
    } catch (err) {
      console.error('Form submission error:', err);
      const validationMsgs = err.response?.data?.validationErrors;
      if (validationMsgs && Array.isArray(validationMsgs)) {
        setServerError(validationMsgs.join(' | '));
      } else {
        setServerError(err.response?.data?.message || 'Failed to submit form. Please check your entries.');
      }
    } finally {
      setLoading(false);
    }
  };

  const isStudentSelf = mode === 'self';
  const isFacultyMode = mode === 'faculty';

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Notifications */}
      {successMsg && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-center space-x-3">
          <CheckCircle className="w-5 h-5 text-emerald-600 flex-shrink-0" />
          <span className="font-semibold">{successMsg}</span>
        </div>
      )}

      {newStudentCredentials && (
        <div className="p-5 rounded-xl bg-[#174A3A] border border-[#1E5846] text-white shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div className="flex items-center space-x-2 min-w-0">
              <span className="w-2 h-2 rounded-full bg-[#DFECE5]"></span>
              <span className="font-bold text-sm text-white">Student Portal Login Account Created</span>
            </div>
            <span className="px-2.5 py-0.5 rounded-full bg-[#10352A] border border-[#235847] text-[#D97757] font-semibold text-[10px] tracking-wide uppercase">
              Provide to Student
            </span>
          </div>
          <p className="text-xs text-[#D1DFD8] mb-3 leading-relaxed">
            The student account has been provisioned. The student can sign into the EDPS Portal at <code className="bg-[#10352A] px-1.5 py-0.5 rounded border border-[#235847] font-mono text-[#DFECE5] text-[11px]">/login</code> with these credentials:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-[#10352A] p-3.5 rounded-lg border border-[#235847] font-mono">
            <div>
              <span className="text-[10px] text-[#A6C5B8] block uppercase font-sans font-semibold tracking-wider">Username or Email:</span>
              <span className="font-bold text-white text-xs select-all">{newStudentCredentials.username}</span>
            </div>
            <div>
              <span className="text-[10px] text-[#A6C5B8] block uppercase font-sans font-semibold tracking-wider">Temporary Password:</span>
              <span className="font-bold text-[#DFECE5] text-xs select-all">{newStudentCredentials.password}</span>
            </div>
          </div>
        </div>
      )}

      {serverError && (
        <div className="p-4 rounded-xl bg-[#FAF0F0] border border-[#EABBBB] text-[#B84A4A] text-sm flex items-center space-x-3">
          <AlertCircle className="w-5 h-5 text-[#B84A4A] flex-shrink-0" />
          <div>
            <p className="font-bold">Submission Failed</p>
            <p className="text-xs mt-0.5">{serverError}</p>
          </div>
        </div>
      )}

      {/* SECTION A: Institutional & Academic Allocation (Admin or Faculty only) */}
      {!isStudentSelf && (
        <div className="aurora-card p-6 sm:p-7 space-y-4">
          <div className="flex items-center space-x-2 text-[#174A3A] pb-3 border-b border-[#E5E1D8]">
            <Building className="w-5 h-5 text-[#174A3A]" />
            <h3 className="font-bold text-[#252525] text-base">Academic Institutional Allocation</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
            {/* Enrollment Number */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Enrollment Number <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                name="enrollmentNumber"
                value={formData.enrollmentNumber}
                onChange={handleChange}
                disabled={isFacultyMode}
                placeholder="e.g. EDPS2024CS002"
                className={`w-full px-3.5 py-2 rounded-xl border font-mono uppercase text-xs ${
                  errors.enrollmentNumber ? 'border-rose-300 bg-rose-50' : 'border-slate-200 focus:border-indigo-500'
                } ${isFacultyMode ? 'bg-slate-100 text-slate-500' : ''}`}
              />
              {errors.enrollmentNumber && <p className="text-rose-500 text-xs mt-1">{errors.enrollmentNumber}</p>}
            </div>

            {/* Roll Number */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Roll Number <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                name="rollNumber"
                value={formData.rollNumber}
                onChange={handleChange}
                disabled={isFacultyMode}
                placeholder="e.g. CS402"
                className={`w-full px-3.5 py-2 rounded-xl border uppercase text-xs ${
                  errors.rollNumber ? 'border-rose-300 bg-rose-50' : 'border-slate-200 focus:border-indigo-500'
                } ${isFacultyMode ? 'bg-slate-100 text-slate-500' : ''}`}
              />
              {errors.rollNumber && <p className="text-rose-500 text-xs mt-1">{errors.rollNumber}</p>}
            </div>

            {/* Department Dropdown */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Department <span className="text-rose-500">*</span>
              </label>
              <select
                name="departmentId"
                value={formData.departmentId}
                onChange={handleChange}
                disabled={isFacultyMode || structureLoading}
                className={`w-full px-3.5 py-2 rounded-xl border text-xs ${
                  errors.departmentId ? 'border-rose-300 bg-rose-50' : 'border-slate-200 focus:border-indigo-500'
                } ${isFacultyMode ? 'bg-slate-100 text-slate-500' : ''}`}
              >
                <option value="">Select Department</option>
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.code} - {d.name}
                  </option>
                ))}
              </select>
              {errors.departmentId && <p className="text-rose-500 text-xs mt-1">{errors.departmentId}</p>}
            </div>

            {/* Course Dropdown */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Course / Program <span className="text-rose-500">*</span>
              </label>
              <select
                name="courseId"
                value={formData.courseId}
                onChange={handleChange}
                disabled={isFacultyMode || !formData.departmentId}
                className={`w-full px-3.5 py-2 rounded-xl border text-xs ${
                  errors.courseId ? 'border-rose-300 bg-rose-50' : 'border-slate-200 focus:border-indigo-500'
                } ${isFacultyMode ? 'bg-slate-100 text-slate-500' : ''}`}
              >
                <option value="">Select Course</option>
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.courseName}
                  </option>
                ))}
              </select>
              {errors.courseId && <p className="text-rose-500 text-xs mt-1">{errors.courseId}</p>}
            </div>

            {/* Semester Dropdown */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Current Semester <span className="text-rose-500">*</span>
              </label>
              <select
                name="currentSemesterId"
                value={formData.currentSemesterId}
                onChange={handleChange}
                className={`w-full px-3.5 py-2 rounded-xl border text-xs ${
                  errors.currentSemesterId ? 'border-rose-300 bg-rose-50' : 'border-slate-200 focus:border-indigo-500'
                }`}
              >
                <option value="">Select Semester</option>
                {semesters.map((s) => (
                  <option key={s.id} value={s.id}>
                    Semester {s.semesterNumber} ({s.academicYear} - {s.term})
                  </option>
                ))}
              </select>
              {errors.currentSemesterId && <p className="text-rose-500 text-xs mt-1">{errors.currentSemesterId}</p>}
            </div>

            {/* Division Dropdown */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Classroom Division <span className="text-rose-500">*</span>
              </label>
              <select
                name="divisionId"
                value={formData.divisionId}
                onChange={handleChange}
                className={`w-full px-3.5 py-2 rounded-xl border text-xs ${
                  errors.divisionId ? 'border-rose-300 bg-rose-50' : 'border-slate-200 focus:border-indigo-500'
                }`}
              >
                <option value="">Select Division</option>
                {divisions.map((div) => (
                  <option key={div.id} value={div.id}>
                    Division {div.divisionName} {div.roomNumber ? `(${div.roomNumber})` : ''}
                  </option>
                ))}
              </select>
              {errors.divisionId && <p className="text-rose-500 text-xs mt-1">{errors.divisionId}</p>}
            </div>

            {/* Admission Date */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Admission Date <span className="text-rose-500">*</span>
              </label>
              <input
                type="date"
                name="admissionDate"
                value={formData.admissionDate}
                onChange={handleChange}
                disabled={isFacultyMode}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs"
              />
            </div>

            {/* Fee Status */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Fee Payment Status</label>
              <select
                name="feeStatus"
                value={formData.feeStatus}
                onChange={handleChange}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs"
              >
                <option value="PAID">PAID</option>
                <option value="PARTIAL">PARTIAL</option>
                <option value="PENDING">PENDING</option>
                <option value="OVERDUE">OVERDUE</option>
              </select>
            </div>

            {/* Fee Pending Amount */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Pending Amount (INR)</label>
              <input
                type="number"
                step="0.01"
                name="feePendingAmount"
                value={formData.feePendingAmount}
                onChange={handleChange}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs"
              />
            </div>
          </div>
        </div>
      )}

      {/* SECTION B: Personal Information (Not shown in faculty-only mode) */}
      {!isFacultyMode && (
        <div className="aurora-card p-6 sm:p-7 space-y-4">
          <div className="flex items-center space-x-2 text-[#D97757] pb-3 border-b border-[#E5E1D8]">
            <User className="w-5 h-5 text-[#D97757]" />
            <h3 className="font-bold text-[#252525] text-base">Personal & Demographic Details</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                First Name <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                name="firstName"
                value={formData.firstName}
                onChange={handleChange}
                placeholder="e.g. Rahul"
                className={`w-full px-3.5 py-2 rounded-xl border text-xs ${
                  errors.firstName ? 'border-rose-300 bg-rose-50' : 'border-slate-200'
                }`}
              />
              {errors.firstName && <p className="text-rose-500 text-xs mt-1">{errors.firstName}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Last Name <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                name="lastName"
                value={formData.lastName}
                onChange={handleChange}
                placeholder="e.g. Verma"
                className={`w-full px-3.5 py-2 rounded-xl border text-xs ${
                  errors.lastName ? 'border-rose-300 bg-rose-50' : 'border-slate-200'
                }`}
              />
              {errors.lastName && <p className="text-rose-500 text-xs mt-1">{errors.lastName}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Gender <span className="text-rose-500">*</span>
              </label>
              <select
                name="gender"
                value={formData.gender}
                onChange={handleChange}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs"
              >
                <option value="MALE">Male</option>
                <option value="FEMALE">Female</option>
                <option value="OTHER">Other</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Date of Birth</label>
              <input
                type="date"
                name="dateOfBirth"
                value={formData.dateOfBirth}
                onChange={handleChange}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Contact Phone Number</label>
              <input
                type="tel"
                name="contactNumber"
                value={formData.contactNumber}
                onChange={handleChange}
                placeholder="+91-9876543210"
                className={`w-full px-3.5 py-2 rounded-xl border text-xs ${
                  errors.contactNumber ? 'border-rose-300 bg-rose-50' : 'border-slate-200'
                }`}
              />
              {errors.contactNumber && <p className="text-rose-500 text-xs mt-1">{errors.contactNumber}</p>}
            </div>

            <div className="sm:col-span-2 lg:col-span-1">
              <label className="block text-xs font-semibold text-slate-700 mb-1">Residential Address</label>
              <input
                type="text"
                name="address"
                value={formData.address}
                onChange={handleChange}
                placeholder="Street address, city, pin code"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs"
              />
            </div>
          </div>
        </div>
      )}

      {/* SECTION C: Prior Academic Record & Extracurriculars */}
      {!isFacultyMode && (
        <div className="aurora-card p-6 sm:p-7 space-y-4">
          <div className="flex items-center space-x-2 text-[#174A3A] pb-3 border-b border-[#E5E1D8]">
            <GraduationCap className="w-5 h-5 text-[#174A3A]" />
            <h3 className="font-bold text-[#252525] text-base">Prior Academic Baseline & Activities</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                10th Percentage (SSC/CBSE)
              </label>
              <input
                type="number"
                step="0.01"
                name="tenthPercentage"
                value={formData.tenthPercentage}
                onChange={handleChange}
                placeholder="e.g. 85.50"
                className={`w-full px-3.5 py-2 rounded-xl border text-xs ${
                  errors.tenthPercentage ? 'border-rose-300 bg-rose-50' : 'border-slate-200'
                }`}
              />
              {errors.tenthPercentage && <p className="text-rose-500 text-xs mt-1">{errors.tenthPercentage}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                12th / Diploma Percentage (HSC)
              </label>
              <input
                type="number"
                step="0.01"
                name="twelfthPercentage"
                value={formData.twelfthPercentage}
                onChange={handleChange}
                placeholder="e.g. 82.00"
                className={`w-full px-3.5 py-2 rounded-xl border text-xs ${
                  errors.twelfthPercentage ? 'border-rose-300 bg-rose-50' : 'border-slate-200'
                }`}
              />
              {errors.twelfthPercentage && <p className="text-rose-500 text-xs mt-1">{errors.twelfthPercentage}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Extracurricular Activities</label>
              <input
                type="text"
                name="extracurricularParticipation"
                value={formData.extracurricularParticipation}
                onChange={handleChange}
                placeholder="e.g. Football team, Robotics club"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs"
              />
            </div>
          </div>
        </div>
      )}

      {/* SECTION D: Family Background & Socioeconomic Profile */}
      {!isFacultyMode && (
        <div className="aurora-card p-6 sm:p-7 space-y-4">
          <div className="flex items-center space-x-2 text-[#2F6B57] pb-3 border-b border-[#E5E1D8]">
            <Users className="w-5 h-5 text-[#2F6B57]" />
            <h3 className="font-bold text-[#252525] text-base">Family Demographics & Socioeconomic Factors</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Father's Education</label>
              <input
                type="text"
                name="fatherEducation"
                value={formData.fatherEducation}
                onChange={handleChange}
                placeholder="e.g. Graduate (B.Com)"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Father's Occupation</label>
              <input
                type="text"
                name="fatherOccupation"
                value={formData.fatherOccupation}
                onChange={handleChange}
                placeholder="e.g. Accountant, Business"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Mother's Education</label>
              <input
                type="text"
                name="motherEducation"
                value={formData.motherEducation}
                onChange={handleChange}
                placeholder="e.g. Higher Secondary (12th)"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Mother's Occupation</label>
              <input
                type="text"
                name="motherOccupation"
                value={formData.motherOccupation}
                onChange={handleChange}
                placeholder="e.g. Homemaker, Teacher"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Annual Household Income (INR)</label>
              <input
                type="number"
                name="familyAnnualIncome"
                value={formData.familyAnnualIncome}
                onChange={handleChange}
                placeholder="e.g. 500000"
                className={`w-full px-3.5 py-2 rounded-xl border text-xs ${
                  errors.familyAnnualIncome ? 'border-rose-300 bg-rose-50' : 'border-slate-200'
                }`}
              />
              {errors.familyAnnualIncome && <p className="text-rose-500 text-xs mt-1">{errors.familyAnnualIncome}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Distance from Campus (km)</label>
              <input
                type="number"
                step="0.1"
                name="distanceFromCollegeKm"
                value={formData.distanceFromCollegeKm}
                onChange={handleChange}
                placeholder="e.g. 15.5"
                className={`w-full px-3.5 py-2 rounded-xl border text-xs ${
                  errors.distanceFromCollegeKm ? 'border-rose-300 bg-rose-50' : 'border-slate-200'
                }`}
              />
              {errors.distanceFromCollegeKm && (
                <p className="text-rose-500 text-xs mt-1">{errors.distanceFromCollegeKm}</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-end gap-2 sm:space-x-3 pt-4 border-t border-[#E5E1D8]">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="w-full sm:w-auto flex items-center justify-center px-5 py-2.5 min-h-[40px] rounded-xl border border-[#E5E1D8] text-[#252525] text-xs font-semibold hover:bg-[#FAF9F5] transition-colors"
          >
            Cancel
          </button>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 px-6 py-2.5 min-h-[40px] rounded-xl bg-[#174A3A] hover:bg-[#1E5846] text-white text-xs font-bold shadow-2xs transition-all hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Saving Changes...</span>
            </>
          ) : (
            <>
              <Save className="w-4 h-4" />
              <span>{isStudentSelf ? 'Save Profile Changes' : 'Submit & Store Information'}</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
}
