import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  GraduationCap,
  User,
  Hash,
  AlertCircle,
  ArrowRight,
  Loader2,
  ArrowLeft,
  Sparkles,
  Info
} from 'lucide-react';

export default function StudentLogin() {
  const navigate = useNavigate();
  const { loginStudent } = useAuth();

  const [fullName, setFullName] = useState('');
  const [rollNumber, setRollNumber] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!fullName.trim() || !rollNumber.trim()) {
      setError('Please provide both your Full Name and institutional Roll Number.');
      return;
    }

    setLoading(true);
    setError(null);

    const result = await loginStudent(fullName, rollNumber);
    setLoading(false);

    if (result.success) {
      navigate('/student', { replace: true });
    } else {
      setError(result.error);
    }
  };

  const handleQuickFill = (name, roll) => {
    setFullName(name);
    setRollNumber(roll);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-[#F7F5EF] dark:bg-[#131615] text-[#252525] dark:text-[#EBE8E1] flex flex-col justify-center py-10 sm:px-6 lg:px-8 relative overflow-hidden transition-colors duration-200">
      {/* Top back navigation */}
      <div className="sm:mx-auto sm:w-full sm:max-w-md px-4 sm:px-0 mb-4">
        <Link
          to="/"
          className="inline-flex items-center space-x-1.5 text-xs font-semibold text-[#73716B] dark:text-[#9DA39F] hover:text-[#174A3A] dark:hover:text-[#74D5A4] transition-colors no-underline"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Institutional Portal</span>
        </Link>
      </div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10 text-center px-4 sm:px-0">
        {/* Student Icon Badge */}
        <div className="flex justify-center mb-3">
          <div className="w-14 h-14 rounded-2xl bg-[#2F6B57] text-white flex items-center justify-center shadow-xs border border-[#235343]">
            <GraduationCap className="w-7 h-7 text-[#FAF9F5]" />
          </div>
        </div>

        <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-[#F0F5F2] dark:bg-[#204033] border border-[#C2D9CD] dark:border-[#33604C] text-[#2F6B57] dark:text-[#74D5A4] text-xs font-bold uppercase tracking-wider mb-2">
          <span>Student Portal Access</span>
        </div>

        <h1 className="text-2xl sm:text-3xl font-bold text-[#252525] dark:text-white tracking-tight">
          Student Authentication
        </h1>
        <p className="mt-1 text-xs sm:text-sm text-[#73716B] dark:text-[#9DA39F]">
          Sign in using your institutional Full Name and registered Roll Number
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
                Student Full Name
              </label>
              <div className="relative rounded-lg">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#73716B] dark:text-[#8C938E]">
                  <User className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Rahul Verma"
                  className="block w-full pl-10 pr-3.5 py-2.5 bg-white dark:bg-[#151817] border border-[#E5E1D8] dark:border-[#2C3330] rounded-xl text-xs text-[#252525] dark:text-[#EBE8E1] placeholder-[#B8B0A2] dark:placeholder-[#666B67] focus:border-[#2F6B57] dark:focus:border-[#74D5A4] transition-all"
                  required
                />
              </div>
            </div>

            {/* Roll Number */}
            <div>
              <label className="block text-xs font-semibold text-[#52504B] dark:text-[#B8B4AA] uppercase tracking-wider mb-1.5">
                Roll Number
              </label>
              <div className="relative rounded-lg">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#73716B] dark:text-[#8C938E]">
                  <Hash className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  value={rollNumber}
                  onChange={(e) => setRollNumber(e.target.value)}
                  placeholder="e.g. CS401"
                  className="block w-full pl-10 pr-3.5 py-2.5 bg-white dark:bg-[#151817] border border-[#E5E1D8] dark:border-[#2C3330] rounded-xl text-xs font-mono text-[#252525] dark:text-[#EBE8E1] placeholder-[#B8B0A2] dark:placeholder-[#666B67] focus:border-[#2F6B57] dark:focus:border-[#74D5A4] transition-all"
                  required
                />
              </div>
            </div>

            {/* Submit */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center space-x-2 py-2.5 px-4 rounded-xl text-xs font-semibold text-white bg-[#2F6B57] hover:bg-[#235343] dark:bg-[#3B826A] dark:hover:bg-[#499E81] border border-[#235343] dark:border-[#3B826A] shadow-xs hover:shadow-md transition-all disabled:opacity-50 cursor-pointer"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-white" />
                    <span>Verifying Student Identity...</span>
                  </>
                ) : (
                  <>
                    <span>Enter Student Portal</span>
                    <ArrowRight className="w-4 h-4 text-[#C2D9CD]" />
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Quick Demo Credentials Fill (Real backend student records) */}
          <div className="mt-6 pt-4 border-t border-[#E5E1D8] dark:border-[#2C3330]">
            <div className="flex items-center space-x-1.5 text-xs text-[#73716B] dark:text-[#9DA39F] font-semibold mb-2">
              <Sparkles className="w-3.5 h-3.5 text-[#D97757]" />
              <span>Sample Enrolled Student Credentials</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
              <button
                type="button"
                onClick={() => handleQuickFill('Rahul Verma', 'CS-A-01')}
                className="p-2.5 rounded-lg border border-[#E5E1D8] dark:border-[#2C3330] bg-[#FAF9F5] dark:bg-[#232926] text-left hover:border-[#2F6B57] dark:hover:border-[#74D5A4] transition-colors cursor-pointer"
              >
                <div className="font-semibold text-[#252525] dark:text-white">Rahul Verma</div>
                <div className="font-mono text-[#73716B] dark:text-[#9DA39F]">Roll: CS-A-01 (Div A)</div>
              </button>

              <button
                type="button"
                onClick={() => handleQuickFill('Priya Sharma', 'IT-B-01')}
                className="p-2.5 rounded-lg border border-[#E5E1D8] dark:border-[#2C3330] bg-[#FAF9F5] dark:bg-[#232926] text-left hover:border-[#2F6B57] dark:hover:border-[#74D5A4] transition-colors cursor-pointer"
              >
                <div className="font-semibold text-[#252525] dark:text-white">Priya Sharma</div>
                <div className="font-mono text-[#73716B] dark:text-[#9DA39F]">Roll: IT-B-01 (Div B)</div>
              </button>
            </div>
          </div>

          {/* Alternative Portals */}
          <div className="mt-5 pt-3 border-t border-[#E5E1D8] dark:border-[#2C3330] flex flex-wrap items-center justify-between text-xs text-[#73716B] dark:text-[#9DA39F] gap-2">
            <span>Faculty or Administrator?</span>
            <div className="flex items-center space-x-3">
              <Link
                to="/login/faculty"
                className="font-semibold text-[#D97757] hover:text-[#C66242] transition-colors no-underline"
              >
                Faculty Login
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
