import React, { useState, useEffect } from 'react';
import studentApi from '../../api/studentApi';
import StudentProfileCard from './StudentProfileCard';
import { X, Loader2 } from 'lucide-react';

export default function StudentDetailModal({ studentId, isOpen, onClose }) {
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen && studentId) {
      setLoading(true);
      setError('');
      studentApi.getStudentById(studentId)
        .then((res) => setStudent(res.data))
        .catch((err) => setError(err.response?.data?.message || 'Failed to load student record'))
        .finally(() => setLoading(false));
    } else {
      setStudent(null);
    }
  }, [isOpen, studentId]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] overflow-y-auto bg-[#252525]/50 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 animate-fadeIn">
      <div className="bg-[#FAF9F5] dark:bg-[#1A1F1D] w-full max-w-5xl rounded-3xl shadow-2xl border border-[#E5E1D8] dark:border-[#2C3330] overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="bg-white dark:bg-[#1A1F1D] px-6 py-4 border-b border-[#E5E1D8] dark:border-[#2C3330] flex items-center justify-between sticky top-0 z-20">
          <div>
            <h3 className="font-extrabold text-[#252525] dark:text-[#FAF9F5] text-lg">Student Profile Inspection</h3>
            <p className="text-xs text-[#73716B] dark:text-[#9DA39F]">Comprehensive demographic, institutional, and socioeconomic record</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-9 h-9 rounded-full bg-[#FAF9F5] hover:bg-[#E5E1D8] dark:bg-[#202623] dark:hover:bg-[#2C3330] flex items-center justify-center text-[#73716B] dark:text-[#FAF9F5] transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#174A3A]"
          >
            <X className="w-5 h-5 stroke-[2]" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto flex-1">
          {loading ? (
            <div className="py-20 flex flex-col items-center justify-center space-y-3 text-[#73716B] dark:text-[#9DA39F]">
              <Loader2 className="w-8 h-8 animate-spin text-[#174A3A] dark:text-[#74D5A4] stroke-[2]" />
              <p className="text-sm font-medium">Retrieving student details from database...</p>
            </div>
          ) : error ? (
            <div className="p-6 text-center text-[#B84A4A] dark:text-[#FFA3A3] bg-[#FAF0F0] dark:bg-[#3D1A1A] rounded-2xl border border-[#F0D5D5] dark:border-[#5C2A2A]">
              {error}
            </div>
          ) : student ? (
            <StudentProfileCard student={student} canEdit={false} />
          ) : null}
        </div>

        {/* Modal Footer */}
        <div className="bg-white dark:bg-[#1A1F1D] px-6 py-3 border-t border-[#E5E1D8] dark:border-[#2C3330] flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-[#FAF9F5] hover:bg-[#E5E1D8] dark:bg-[#202623] dark:hover:bg-[#2C3330] text-[#73716B] dark:text-[#FAF9F5] text-xs font-bold transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
