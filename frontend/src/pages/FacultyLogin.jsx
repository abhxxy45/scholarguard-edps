import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Award,
  User,
  BadgeCheck,
  AlertCircle,
  ArrowRight,
  Loader2,
  ArrowLeft,
  Sparkles,
  ShieldAlert
} from 'lucide-react';

export default function FacultyLogin() {
  const navigate = useNavigate();
  const { loginFaculty } = useAuth();

  const [fullName, setFullName] = useState('');
  const [facultyId, setFacultyId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!fullName.trim() || !facultyId.trim()) {
      setError('Please provide both your Full Name and institutional Faculty ID Number.');
      return;
    }

    setLoading(true);
    setError(null);

    const result = await loginFaculty(fullName, facultyId);
    setLoading(false);

    if (result.success) {
      navigate('/faculty', { replace: true });
    } else {
      setError(result.error);
    }
  };

  const handleQuickFill = (name, id) => {
    setFullName(name);
    setFacultyId(id);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-[#F7F5EF] dark:bg-[#131615] text-[#252525] dark:text-[#EBE8E1] flex flex-col justify-center py-10 sm:px-6 lg:px-8 relative overflow-hidden transition-colors duration-200">
      {/* Top back navigation */}
      <div className="sm:mx-auto sm:w-full sm:max-w-md px-4 sm:px-0 mb-4">
        <Link
          to="/"
          className="inline-flex items-center space-x-1.5 text-xs font-semibold text-[#73716B] dark:text-[#9DA39F] hover:text-[#D97757] dark:hover:text-[#FFA382] transition-colors no-underline"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Institutional Portal</span>
        </Link>
      </div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10 text-center px-4 sm:px-0">
        {/* Faculty Icon Badge */}
        <div className="flex justify-center mb-3">
          <div className="w-14 h-14 rounded-2xl bg-[#D97757] text-white flex items-center justify-center shadow-xs border border-[#BF6345]">
            <Award className="w-7 h-7 text-[#FAF9F5]" />
          </div>
        </div>

        <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-[#FDF6F3] dark:bg-[#3D231B] border border-[#F3CFC4] dark:border-[#6B3B2F] text-[#D97757] dark:text-[#FFA382] text-xs font-bold uppercase tracking-wider mb-2">
          <span>Faculty & Counselor Portal</span>
        </div>

        <h1 className="text-2xl sm:text-3xl font-bold text-[#252525] dark:text-white tracking-tight">
          Faculty Authentication
        </h1>
        <p className="mt-1 text-xs sm:text-sm text-[#73716B] dark:text-[#9DA39F]">
          Sign in with your registered Full Name and designated Faculty ID
        </p>
      </div>

      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-md relative z-10 px-4 sm:px-0">
        <div className="bg-white dark:bg-[#1C201E] border border-[#E5E1D8] dark:border-[#2C3330] shadow-sm rounded-2xl p-6 sm:p-8">
          {error && (
            <div className="mb-5 p-3.5 rounded-xl bg-[#FAF0F0] dark:bg-[#3D1E1E] border border-[#EABBBB] dark:border-[#6B2F2F] text-[#B84A4A] dark:text-[#FFA3A3] flex items-start space-x-2.5 text-xs">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              <div className="flex-1 font-medium">{error}</div>
            </div>
          )}

          <form className="space-y-4" onSubmit={handleSubmit}>
            {/* Full Name */}
            <div>
              <label className="block text-xs font-semibold text-[#52504B] dark:text-[#B8B4AA] uppercase tracking-wider mb-1.5">
                Faculty Full Name
              </label>
              <div className="relative rounded-lg">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#73716B] dark:text-[#8C938E]">
                  <User className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Prof. Sharma"
                  className="block w-full pl-10 pr-3.5 py-2.5 bg-white dark:bg-[#151817] border border-[#E5E1D8] dark:border-[#2C3330] rounded-xl text-xs text-[#252525] dark:text-[#EBE8E1] placeholder-[#B8B0A2] dark:placeholder-[#666B67] focus:border-[#D97757] dark:focus:border-[#FFA382] transition-all"
                  required
                />
              </div>
            </div>

            {/* Faculty ID */}
            <div>
              <label className="block text-xs font-semibold text-[#52504B] dark:text-[#B8B4AA] uppercase tracking-wider mb-1.5">
                Faculty ID Number
              </label>
              <div className="relative rounded-lg">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#73716B] dark:text-[#8C938E]">
                  <BadgeCheck className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  value={facultyId}
                  onChange={(e) => setFacultyId(e.target.value)}
                  placeholder="e.g. FAC101"
                  className="block w-full pl-10 pr-3.5 py-2.5 bg-white dark:bg-[#151817] border border-[#E5E1D8] dark:border-[#2C3330] rounded-xl text-xs font-mono text-[#252525] dark:text-[#EBE8E1] placeholder-[#B8B0A2] dark:placeholder-[#666B67] focus:border-[#D97757] dark:focus:border-[#FFA382] transition-all"
                  required
                />
              </div>
            </div>

            {/* Submit */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center space-x-2 py-2.5 px-4 rounded-xl text-xs font-semibold text-white bg-[#D97757] hover:bg-[#C46040] dark:bg-[#E08569] dark:hover:bg-[#E69378] border border-[#BF6345] dark:border-[#E08569] shadow-xs hover:shadow-md transition-all disabled:opacity-50 cursor-pointer"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-white" />
                    <span>Verifying Faculty Credentials...</span>
                  </>
                ) : (
                  <>
                    <span>Enter Faculty Portal</span>
                    <ArrowRight className="w-4 h-4 text-[#FAF9F5]" />
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Quick Demo Credentials Fill (Real backend faculty records) */}
          <div className="mt-6 pt-4 border-t border-[#E5E1D8] dark:border-[#2C3330]">
            <div className="flex items-center space-x-1.5 text-xs text-[#73716B] dark:text-[#9DA39F] font-semibold mb-2">
              <Sparkles className="w-3.5 h-3.5 text-[#D97757]" />
              <span>Assigned Demonstration Faculty</span>
            </div>
            <div className="grid grid-cols-1 gap-2 text-[11px]">
              <button
                type="button"
                onClick={() => handleQuickFill('Dr. Rajesh Iyer', 'F001')}
                className="p-2.5 rounded-lg border border-[#E5E1D8] dark:border-[#2C3330] bg-[#FAF9F5] dark:bg-[#232926] text-left hover:border-[#D97757] dark:hover:border-[#FFA382] transition-colors cursor-pointer"
              >
                <div className="flex justify-between items-center">
                  <span className="font-semibold text-[#252525] dark:text-white">Dr. Rajesh Iyer (F001)</span>
                  <span className="font-mono text-[10px] text-[#174A3A] dark:text-[#74D5A4] font-bold">Group 1: IT-A + AIML-A</span>
                </div>
                <div className="text-[10px] text-[#73716B] dark:text-[#9DA39F]">Assigned to IT Division A & AIML Division A</div>
              </button>

              <button
                type="button"
                onClick={() => handleQuickFill('Dr. Vikram Malhotra', 'F005')}
                className="p-2.5 rounded-lg border border-[#E5E1D8] dark:border-[#2C3330] bg-[#FAF9F5] dark:bg-[#232926] text-left hover:border-[#D97757] dark:hover:border-[#FFA382] transition-colors cursor-pointer"
              >
                <div className="flex justify-between items-center">
                  <span className="font-semibold text-[#252525] dark:text-white">Dr. Vikram Malhotra (F005)</span>
                  <span className="font-mono text-[10px] text-[#174A3A] dark:text-[#74D5A4] font-bold">Group 2: IT-B + CS-B</span>
                </div>
                <div className="text-[10px] text-[#73716B] dark:text-[#9DA39F]">Assigned to IT Division B & CS Division B</div>
              </button>

              <button
                type="button"
                onClick={() => handleQuickFill('Dr. Arvind Swaminathan', 'F009')}
                className="p-2.5 rounded-lg border border-[#E5E1D8] dark:border-[#2C3330] bg-[#FAF9F5] dark:bg-[#232926] text-left hover:border-[#D97757] dark:hover:border-[#FFA382] transition-colors cursor-pointer"
              >
                <div className="flex justify-between items-center">
                  <span className="font-semibold text-[#252525] dark:text-white">Dr. Arvind Swaminathan (F009)</span>
                  <span className="font-mono text-[10px] text-[#174A3A] dark:text-[#74D5A4] font-bold">Group 3: AIML-B + CS-A</span>
                </div>
                <div className="text-[10px] text-[#73716B] dark:text-[#9DA39F]">Assigned to AIML Division B & CS Division A</div>
              </button>
            </div>
          </div>

          {/* Alternative Portals */}
          <div className="mt-5 pt-3 border-t border-[#E5E1D8] dark:border-[#2C3330] flex flex-wrap items-center justify-between text-xs text-[#73716B] dark:text-[#9DA39F] gap-2">
            <span>Student or Administrator?</span>
            <div className="flex items-center space-x-3">
              <Link
                to="/login/student"
                className="font-semibold text-[#2F6B57] dark:text-[#74D5A4] hover:underline no-underline"
              >
                Student Login
              </Link>
              <span className="text-[#C5BFB2]">•</span>
              <Link
                to="/login/admin"
                className="font-semibold text-[#174A3A] dark:text-[#74D5A4] hover:underline"
              >
                Admin Login
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
