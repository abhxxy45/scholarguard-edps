import React, { useState, useEffect } from 'react';
import attendanceApi from '../../api/attendanceApi';
import LoadingSpinner from '../common/LoadingSpinner';
import {
  Calendar,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Clock,
  BookOpen,
  Radio,
  MapPin,
  Compass,
  Lock
} from 'lucide-react';

export default function StudentAttendanceViewer() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Active Live Classroom / Radar Session
  const [activeSession, setActiveSession] = useState(null);
  const [sessionRemainingSec, setSessionRemainingSec] = useState(0);
  const [verifyingLocation, setVerifyingLocation] = useState(false);
  const [verificationResult, setVerificationResult] = useState(null);
  const [gpsError, setGpsError] = useState(null);
  const [sessionCodeInput, setSessionCodeInput] = useState('');
  const [submittingCode, setSubmittingCode] = useState(false);

  // Live Location & Radar Metrics
  const [currentDistance, setCurrentDistance] = useState(null);
  const [gpsAccuracy, setGpsAccuracy] = useState(null);

  // Filters for session history
  const [filterSubjectId, setFilterSubjectId] = useState('ALL');
  const [filterStatus, setFilterStatus] = useState('ALL');

  useEffect(() => {
    loadAttendance();
    checkActiveSession();
  }, []);

  // Poll for active session every 10s if not verified
  useEffect(() => {
    const timer = setInterval(() => {
      checkActiveSession(true);
    }, 8000);
    return () => clearInterval(timer);
  }, []);

  // Countdown timer for active session
  useEffect(() => {
    if (activeSession && activeSession.status === 'ACTIVE' && sessionRemainingSec > 0) {
      const countdown = setInterval(() => {
        setSessionRemainingSec((prev) => {
          if (prev <= 1) {
            checkActiveSession(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(countdown);
    }
  }, [activeSession?.id, sessionRemainingSec]);

  const loadAttendance = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await attendanceApi.getMyAttendance();
      setSummary(data);
    } catch (err) {
      console.error('Failed to load student attendance:', err);
      setError(err.response?.data?.message || 'Unable to load attendance telemetry.');
    } finally {
      setLoading(false);
    }
  };

  const checkActiveSession = async (silent = false) => {
    try {
      const active = await attendanceApi.getActiveSession();
      setActiveSession(active || null);
      if (active) {
        setSessionRemainingSec(active.remainingSeconds || 0);

        // Check if student already marked in this active session
        if (summary?.studentId && active.students) {
          const myEntry = active.students.find((s) => s.studentId === summary.studentId);
          if (myEntry && myEntry.status === 'PRESENT') {
            setVerificationResult({
              success: true,
              status: 'PRESENT',
              distanceMeters: myEntry.distanceMeters,
              verificationStatus: myEntry.verificationStatus,
              message: 'Attendance already recorded for this session.'
            });
          }
        }
      } else {
        setVerificationResult(null);
      }
    } catch (err) {
      if (!silent) console.warn('No active session or error checking active session:', err);
    }
  };

  // Perform browser Geolocation & Radar Verification
  const handleVerifyRadarLocation = () => {
    if (!navigator.geolocation) {
      setGpsError('Geolocation is not supported by your browser or device.');
      return;
    }

    setVerifyingLocation(true);
    setGpsError(null);

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lon = pos.coords.longitude;
        const acc = pos.coords.accuracy;
        setGpsAccuracy(acc);

        try {
          const res = await attendanceApi.verifyStudentLocation(activeSession.id, {
            latitude: lat,
            longitude: lon,
            accuracy: acc,
            sessionCode: activeSession.sessionCode
          });

          setVerificationResult(res);
          setCurrentDistance(res.distanceMeters);

          if (res.success && res.status === 'PRESENT') {
            // Reload overall student attendance records
            loadAttendance();
          }
        } catch (err) {
          console.error('Location verification failed on server:', err);
          setVerificationResult({
            success: false,
            message: err.response?.data?.message || 'Verification rejected by attendance server.'
          });
        } finally {
          setVerifyingLocation(false);
        }
      },
      (err) => {
        setVerifyingLocation(false);
        let msg = 'Failed to retrieve your device location.';
        if (err.code === err.PERMISSION_DENIED) {
          msg = 'Location permission was denied. Please allow location access in your browser settings to verify classroom attendance.';
        } else if (err.code === err.POSITION_UNAVAILABLE) {
          msg = 'Location information is currently unavailable. Ensure GPS is enabled.';
        } else if (err.code === err.TIMEOUT) {
          msg = 'Location request timed out. Please retry in an open area.';
        }
        setGpsError(msg);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  // Join Live Classroom via PIN/Code
  const handleJoinLiveClassroom = async (e) => {
    if (e) e.preventDefault();
    if (!activeSession) return;

    try {
      setSubmittingCode(true);
      const res = await attendanceApi.markLiveAttendance(activeSession.id, sessionCodeInput);
      setVerificationResult(res);
      if (res.success) {
        loadAttendance();
      }
    } catch (err) {
      console.error('Failed to mark live classroom attendance:', err);
      alert(err.response?.data?.message || 'Invalid session code or session ended.');
    } finally {
      setSubmittingCode(false);
    }
  };

  const formatCountdown = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <div className="p-12 flex justify-center items-center">
        <LoadingSpinner message="Loading attendance compliance telemetry..." />
      </div>
    );
  }

  if (error || !summary) {
    return (
      <div className="p-8 rounded-2xl bg-white dark:bg-[#1C201E] border border-[#E5E1D8] dark:border-[#2C3330] text-center space-y-3">
        <div className="w-12 h-12 rounded-2xl bg-[#FAF0F0] dark:bg-[#381E1E] text-[#B84A4A] dark:text-[#FFA3A3] flex items-center justify-center mx-auto">
          <AlertTriangle className="w-6 h-6" />
        </div>
        <h3 className="text-base font-bold text-[#252525] dark:text-white">Attendance Records Unavailable</h3>
        <p className="text-xs text-[#73716B] dark:text-[#9DA39F] max-w-md mx-auto">
          {error || 'Unable to retrieve your institutional lecture attendance records at this time.'}
        </p>
      </div>
    );
  }

  const overallPct = summary.overallPercentage || 0;
  const isGood = overallPct >= 75.0;
  const isWarning = overallPct >= 60.0 && overallPct < 75.0;

  // Filtered session records
  const filteredSessions = (summary.recentSessions || []).filter((s) => {
    if (filterSubjectId !== 'ALL' && String(s.subjectId) !== String(filterSubjectId)) {
      return false;
    }
    if (filterStatus !== 'ALL' && s.status !== filterStatus) {
      return false;
    }
    return true;
  });

  return (
    <div className="space-y-6">
      {/* ========================================================
          1. LIVE ATTENDANCE & RADAR / GPS WIDGET (IF ACTIVE)
          ======================================================== */}
      {activeSession && (
        <div className="bg-white dark:bg-[#1C201E] border-2 border-[#174A3A] dark:border-[#74D5A4] rounded-2xl p-6 shadow-md space-y-5 animate-in fade-in duration-200">
          {/* Live Session Alert Banner */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#E5E1D8] dark:border-[#2C3330]">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-[#E8F3EE] dark:bg-[#1A332B] text-[#174A3A] dark:text-[#74D5A4] flex items-center justify-center relative">
                <Radio className="w-5 h-5 animate-pulse" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#3F7D5A] absolute -top-1 -right-1 ring-2 ring-white dark:ring-[#1C201E] animate-ping" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#174A3A] text-white">
                    LIVE ATTENDANCE AVAILABLE
                  </span>
                  <span className="text-xs font-mono font-bold text-[#D97757]">
                    Lecture {activeSession.lectureNumber || 1}
                  </span>
                  <span className="text-xs font-mono text-[#73716B] dark:text-[#9DA39F]">
                    PIN: {activeSession.sessionCode}
                  </span>
                </div>
                <h3 className="text-base sm:text-lg font-black text-[#252525] dark:text-white mt-1">
                  {activeSession.subjectName}
                </h3>
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#73716B] dark:text-[#9DA39F] mt-1 font-mono">
                  <span>Faculty: <strong className="text-[#252525] dark:text-white">{activeSession.facultyName}</strong></span>
                  <span>•</span>
                  <span>Room: <strong className="text-[#252525] dark:text-white">{activeSession.room || 'Room 204'}</strong></span>
                  <span>•</span>
                  <span>Time: <strong className="text-[#252525] dark:text-white">{activeSession.sessionSlot || '10:00 AM - 11:00 AM'}</strong></span>
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-3 bg-[#FAF9F5] dark:bg-[#151817] px-4 py-2.5 rounded-xl border border-[#E5E1D8] dark:border-[#2C3330] self-start sm:self-center">
              <Clock className="w-4 h-4 text-[#D97757]" />
              <div>
                <div className="text-[10px] font-bold text-[#73716B] dark:text-[#9DA39F] uppercase">Remaining</div>
                <div className="font-mono text-base font-black text-[#174A3A] dark:text-[#74D5A4]">
                  {formatCountdown(sessionRemainingSec)}
                </div>
              </div>
            </div>
          </div>

          {/* Verification Status or Interactive Radar */}
          {verificationResult?.status === 'PRESENT' ? (
            /* SUCCESS STATE */
            <div className="p-6 rounded-2xl bg-[#E8F3EE] dark:bg-[#1A332B] border border-[#74D5A4] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center space-x-3.5">
                <div className="w-12 h-12 rounded-full bg-[#174A3A] text-white flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-7 h-7" />
                </div>
                <div>
                  <h4 className="text-base font-black text-[#174A3A] dark:text-[#74D5A4] flex items-center space-x-2">
                    <span>✓ ATTENDANCE MARKED</span>
                  </h4>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-[#2F6B57] dark:text-[#D1DFD8] mt-1 font-mono">
                    <span>Status: <strong className="text-[#10352A] dark:text-white">PRESENT</strong></span>
                    <span>•</span>
                    <span>Time: <strong className="text-[#10352A] dark:text-white">{new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</strong></span>
                    <span>•</span>
                    <span>Lecture: <strong className="text-[#10352A] dark:text-white">{activeSession.lectureNumber || 1}</strong></span>
                    <span>•</span>
                    <span>Method: <strong className="text-[#10352A] dark:text-white">{activeSession.attendanceMethod}</strong></span>
                  </div>
                </div>
              </div>
              <span className="text-xs font-mono font-bold px-3 py-1 rounded-lg bg-white/70 dark:bg-black/30 text-[#174A3A] dark:text-[#74D5A4] self-start sm:self-center">
                Verified Present
              </span>
            </div>
          ) : (
            /* VERIFICATION REQUIRED: RADAR / GPS OR LIVE PIN */
            <div className="space-y-4">
              {activeSession.attendanceMethod === 'RADAR_GPS' ? (
                /* RADAR / GPS INTERFACE */
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                  {/* Visual Radar Screen */}
                  <div className="md:col-span-6 flex flex-col items-center justify-center">
                    <div className="relative w-52 h-52 sm:w-64 sm:h-64 rounded-full bg-[#131E1A] border-4 border-[#235847] shadow-inner overflow-hidden flex items-center justify-center max-w-full">
                      {/* Concentric distance rings */}
                      <div className="absolute w-40 h-40 sm:w-52 sm:h-52 rounded-full border border-[#2F6B57]/40" />
                      <div className="absolute w-28 h-28 sm:w-36 sm:h-36 rounded-full border border-[#2F6B57]/60" />
                      <div className="absolute w-16 h-16 sm:w-20 sm:h-20 rounded-full border border-[#2F6B57]/80" />

                      {/* Crosshairs */}
                      <div className="absolute w-full h-px bg-[#2F6B57]/30" />
                      <div className="absolute h-full w-px bg-[#2F6B57]/30" />

                      {/* Rotating Radar Sweep Wave */}
                      <div
                        className="absolute inset-0 rounded-full pointer-events-none"
                        style={{
                          background: 'conic-gradient(from 0deg, transparent 0deg, transparent 300deg, rgba(116, 213, 164, 0.3) 360deg)',
                          animation: 'spin 4s linear infinite'
                        }}
                      />

                      {/* Center Classroom Beacon */}
                      <div className="relative z-10 w-4 h-4 rounded-full bg-[#74D5A4] shadow-[0_0_12px_#74D5A4] flex items-center justify-center">
                        <div className="w-1.5 h-1.5 rounded-full bg-[#10352A]" />
                      </div>
                      <span className="absolute bottom-2 font-mono text-[9px] text-[#A8BEB5] font-bold">
                        Classroom (Center) • Max {activeSession.radiusMeters || 50}m
                      </span>

                      {/* Dynamic Student Position Blip (if measured) */}
                      {currentDistance != null && (
                        <div
                          className={`absolute z-20 w-3 h-3 rounded-full transition-all duration-700 shadow-md ${
                            currentDistance <= (activeSession.radiusMeters || 50)
                              ? 'bg-[#74D5A4] ring-4 ring-[#74D5A4]/40 animate-ping'
                              : 'bg-[#FFA3A3] ring-4 ring-[#FFA3A3]/40'
                          }`}
                          style={{
                            top: `${Math.max(10, Math.min(85, 50 - (currentDistance / 100) * 35))}%`,
                            left: `${Math.max(10, Math.min(85, 50 + (currentDistance / 100) * 30))}%`
                          }}
                        />
                      )}
                    </div>

                    <div className="text-[11px] font-mono text-[#73716B] dark:text-[#9DA39F] mt-2 flex items-center space-x-2">
                      <span className="w-2 h-2 rounded-full bg-[#74D5A4] inline-block" />
                      <span>Radar Geofence Active (Radius: {activeSession.radiusMeters || 50}m)</span>
                    </div>
                  </div>

                  {/* Radar Instructions & Action */}
                  <div className="md:col-span-6 space-y-4">
                    <div className="space-y-1">
                      <h4 className="text-sm font-bold text-[#252525] dark:text-white flex items-center space-x-1.5">
                        <MapPin className="w-4 h-4 text-[#D97757]" />
                        <span>Radar Geofence Verification</span>
                      </h4>
                      <p className="text-xs text-[#73716B] dark:text-[#9DA39F] leading-relaxed">
                        To mark attendance, verify that your device is physically present inside the designated classroom attendance zone.
                      </p>
                    </div>

                    {/* Geolocation Feedback Alert */}
                    {gpsError && (
                      <div className="p-3 rounded-xl bg-[#FAF0F0] dark:bg-[#381E1E] text-[#B84A4A] dark:text-[#FFA3A3] text-xs font-semibold flex items-start space-x-2">
                        <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                        <span>{gpsError}</span>
                      </div>
                    )}

                    {verificationResult && !verificationResult.success && (
                      <div className="p-3 rounded-xl bg-[#FAF0F0] dark:bg-[#381E1E] text-[#B84A4A] dark:text-[#FFA3A3] text-xs font-semibold flex items-start space-x-2">
                        <XCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                        <div>
                          <div>{verificationResult.message}</div>
                          {verificationResult.distanceMeters != null && (
                            <div className="text-[11px] font-mono mt-0.5 opacity-80">
                              Your distance: {verificationResult.distanceMeters}m (Allowed: {activeSession.radiusMeters || 50}m)
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Proximity Readings & Status */}
                    <div className="space-y-2">
                      <div className="grid grid-cols-3 gap-2 p-3 rounded-xl bg-[#FAF9F5] dark:bg-[#151817] border border-[#E5E1D8] dark:border-[#2C3330] text-center">
                        <div>
                          <span className="text-[10px] text-[#73716B] dark:text-[#9DA39F] uppercase block font-semibold">
                            Distance
                          </span>
                          <span className="text-sm sm:text-base font-black text-[#252525] dark:text-white font-mono">
                            {currentDistance != null ? `${currentDistance} m` : '—'}
                          </span>
                        </div>
                        <div>
                          <span className="text-[10px] text-[#73716B] dark:text-[#9DA39F] uppercase block font-semibold">
                            Allowed
                          </span>
                          <span className="text-sm sm:text-base font-black text-[#174A3A] dark:text-[#74D5A4] font-mono">
                            {activeSession.radiusMeters || 50} m
                          </span>
                        </div>
                        <div>
                          <span className="text-[10px] text-[#73716B] dark:text-[#9DA39F] uppercase block font-semibold">
                            GPS Accuracy
                          </span>
                          <span className="text-sm sm:text-base font-black text-[#252525] dark:text-white font-mono">
                            {gpsAccuracy != null ? `±${Math.round(gpsAccuracy)} m` : '—'}
                          </span>
                        </div>
                      </div>

                      {/* Zone Status Pill */}
                      {currentDistance != null && (
                        <div className={`p-2.5 rounded-xl text-center text-xs font-bold border flex items-center justify-center space-x-1.5 ${
                          currentDistance <= (activeSession.radiusMeters || 50)
                            ? 'bg-[#E8F3EE] dark:bg-[#1A332B] text-[#174A3A] dark:text-[#74D5A4] border-[#74D5A4]'
                            : 'bg-[#FAF0F0] dark:bg-[#381E1E] text-[#B84A4A] dark:text-[#FFA3A3] border-[#EABBBB]'
                        }`}>
                          {currentDistance <= (activeSession.radiusMeters || 50) ? (
                            <>
                              <CheckCircle2 className="w-4 h-4 text-[#174A3A] dark:text-[#74D5A4]" />
                              <span>✓ Inside Attendance Zone</span>
                            </>
                          ) : (
                            <>
                              <AlertTriangle className="w-4 h-4 text-[#B84A4A] dark:text-[#FFA3A3]" />
                              <span>Your current location is outside the classroom attendance zone</span>
                            </>
                          )}
                        </div>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={handleVerifyRadarLocation}
                      disabled={verifyingLocation}
                      className="w-full py-3 rounded-xl bg-[#174A3A] hover:bg-[#1E5846] text-white text-xs font-bold shadow-xs cursor-pointer flex items-center justify-center space-x-2 transition-all"
                    >
                      <Compass className={`w-4 h-4 ${verifyingLocation ? 'animate-spin' : ''}`} />
                      <span>{verifyingLocation ? 'Verifying Proximity...' : 'Start Location Verification'}</span>
                    </button>

                    {/* Privacy Assurance Notice */}
                    <div className="flex items-start space-x-2 text-[11px] text-[#73716B] dark:text-[#9DA39F] bg-[#FAF9F5] dark:bg-[#151817] p-2.5 rounded-xl border border-[#E5E1D8] dark:border-[#2C3330]">
                      <Lock className="w-3.5 h-3.5 text-[#174A3A] dark:text-[#74D5A4] flex-shrink-0 mt-0.5" />
                      <p>
                        <strong>Location Privacy:</strong> Your location is queried once strictly to verify classroom zone proximity for this active lecture. It is never tracked continuously. Note: Location verification assists classroom presence confirmation, but does not guarantee absolute proxy protection.
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                /* LIVE CLASSROOM PIN CHECK-IN */
                <div className="max-w-md mx-auto p-4 rounded-xl bg-[#FAF9F5] dark:bg-[#151817] border border-[#E5E1D8] dark:border-[#2C3330] space-y-3 text-center">
                  <h4 className="text-sm font-bold text-[#252525] dark:text-white">
                    Classroom Check-In
                  </h4>
                  <p className="text-xs text-[#73716B] dark:text-[#9DA39F]">
                    Enter the 6-digit session PIN displayed on the classroom projection screen.
                  </p>
                  <form onSubmit={handleJoinLiveClassroom} className="flex flex-wrap gap-2 justify-center">
                    <input
                      type="text"
                      value={sessionCodeInput}
                      onChange={(e) => setSessionCodeInput(e.target.value)}
                      placeholder={activeSession.sessionCode}
                      className="px-3 py-2 flex-1 min-w-0 sm:flex-none sm:w-36 rounded-xl border border-[#E5E1D8] font-mono text-sm uppercase text-center bg-white dark:bg-[#1C201E]"
                    />
                    <button
                      type="submit"
                      disabled={submittingCode}
                      className="px-4 py-2 rounded-xl bg-[#174A3A] hover:bg-[#1E5846] text-white text-xs font-bold shadow-xs cursor-pointer"
                    >
                      {submittingCode ? 'Checking...' : 'Check In'}
                    </button>
                  </form>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* ========================================================
          2. COMPLIANCE TELEMETRY KPI SUMMARY
          ======================================================== */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {/* Overall Percentage KPI */}
        <div className="p-5 rounded-2xl bg-white dark:bg-[#1C201E] border border-[#E5E1D8] dark:border-[#2C3330] shadow-xs sm:col-span-2 flex flex-col justify-between">
          <div className="flex items-center justify-between text-[#73716B] dark:text-[#9DA39F] text-xs font-semibold uppercase">
            <span>Overall Attendance</span>
            <span
              className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                isGood
                  ? 'bg-[#F0F5F2] dark:bg-[#1A3326] text-[#3F7D5A] dark:text-[#74D5A4] border border-[#C2D9CD]'
                  : isWarning
                  ? 'bg-[#FAF4E8] dark:bg-[#332A18] text-[#C58A2A] dark:text-[#F2BE63] border border-[#ECD09D]'
                  : 'bg-[#FAF0F0] dark:bg-[#381E1E] text-[#B84A4A] dark:text-[#FFA3A3] border border-[#EABBBB]'
              }`}
            >
              {summary.overallStatus || (isGood ? 'REGULAR' : isWarning ? 'WARNING' : 'CRITICAL')}
            </span>
          </div>

          <div className="my-3 flex items-baseline space-x-2">
            <span className="text-4xl font-black text-[#174A3A] dark:text-[#74D5A4]">
              {overallPct.toFixed(1)}%
            </span>
            <span className="text-xs text-[#73716B] dark:text-[#9DA39F]">
              (Benchmark: 75.0%)
            </span>
          </div>

          {/* Progress Bar */}
          <div className="w-full bg-[#E5E1D8] dark:bg-[#2C3330] h-2.5 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                isGood ? 'bg-[#3F7D5A]' : isWarning ? 'bg-[#C58A2A]' : 'bg-[#B84A4A]'
              }`}
              style={{ width: `${Math.min(100, Math.max(0, overallPct))}%` }}
            />
          </div>
        </div>

        {/* Total Lectures KPI */}
        <div className="p-5 rounded-2xl bg-white dark:bg-[#1C201E] border border-[#E5E1D8] dark:border-[#2C3330] shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-[#73716B] dark:text-[#9DA39F] text-xs font-semibold uppercase">
            <span>Delivered Classes</span>
            <Calendar className="w-4 h-4 text-[#73716B]" />
          </div>
          <div className="text-3xl font-black text-[#252525] dark:text-white my-2">
            {summary.totalClasses || 0}
          </div>
        </div>

        {/* Present Sessions KPI */}
        <div className="p-5 rounded-2xl bg-white dark:bg-[#1C201E] border border-[#E5E1D8] dark:border-[#2C3330] shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-[#73716B] dark:text-[#9DA39F] text-xs font-semibold uppercase">
            <span>Attended</span>
            <CheckCircle2 className="w-4 h-4 text-[#3F7D5A] dark:text-[#74D5A4]" />
          </div>
          <div className="text-3xl font-black text-[#3F7D5A] dark:text-[#74D5A4] my-2">
            {summary.presentCount || 0}
          </div>
        </div>

        {/* Missed / Absent KPI */}
        <div className="p-5 rounded-2xl bg-white dark:bg-[#1C201E] border border-[#E5E1D8] dark:border-[#2C3330] shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-[#73716B] dark:text-[#9DA39F] text-xs font-semibold uppercase">
            <span>Absences</span>
            <XCircle className="w-4 h-4 text-[#B84A4A] dark:text-[#FFA3A3]" />
          </div>
          <div className="text-3xl font-black text-[#B84A4A] dark:text-[#FFA3A3] my-2">
            {summary.absentCount || 0}
          </div>
        </div>
      </div>

      {/* ========================================================
          3. SUBJECT-WISE BREAKDOWN
          ======================================================== */}
      <div className="bg-white dark:bg-[#1C201E] border border-[#E5E1D8] dark:border-[#2C3330] rounded-2xl p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-[#E5E1D8] dark:border-[#2C3330]">
          <div className="flex items-center space-x-2">
            <BookOpen className="w-4 h-4 text-[#174A3A] dark:text-[#74D5A4]" />
            <h3 className="text-sm font-bold text-[#252525] dark:text-white">
              Subject-Wise Attendance Breakdown
            </h3>
          </div>
          <span className="text-xs text-[#73716B] dark:text-[#9DA39F] font-mono">
            {summary.subjectSummaries?.length || 0} Courses Enrolled
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {(summary.subjectSummaries || []).map((sub) => {
            const subPct = sub.percentage || 0;
            const subGood = subPct >= 75.0;
            const subWarn = subPct >= 60.0 && subPct < 75.0;

            return (
              <div
                key={sub.subjectId}
                className="p-4 rounded-xl bg-[#FAF9F5] dark:bg-[#151817] border border-[#E5E1D8] dark:border-[#2C3330] space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h4 className="text-xs font-bold text-[#252525] dark:text-white" title={sub.subjectName}>
                      {sub.subjectName}
                    </h4>
                  </div>
                  <div className="text-right">
                    <span
                      className={`text-lg font-black ${
                        subGood
                          ? 'text-[#3F7D5A] dark:text-[#74D5A4]'
                          : subWarn
                          ? 'text-[#C58A2A] dark:text-[#F2BE63]'
                          : 'text-[#B84A4A] dark:text-[#FFA3A3]'
                      }`}
                    >
                      {subPct.toFixed(1)}%
                    </span>
                  </div>
                </div>

                <div className="w-full bg-[#E5E1D8] dark:bg-[#2C3330] h-2 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      subGood ? 'bg-[#3F7D5A]' : subWarn ? 'bg-[#C58A2A]' : 'bg-[#B84A4A]'
                    }`}
                    style={{ width: `${Math.min(100, Math.max(0, subPct))}%` }}
                  />
                </div>

                <div className="flex items-center justify-between text-[11px] text-[#73716B] dark:text-[#9DA39F] pt-1">
                  <span>
                    Attended: <strong className="text-[#252525] dark:text-white">{sub.presentCount}</strong> / {sub.totalClasses}
                  </span>
                  <span>
                    Absences: <strong className="text-[#B84A4A] dark:text-[#FFA3A3]">{sub.absentCount}</strong>
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ========================================================
          4. RECENT SESSIONS HISTORY LOG
          ======================================================== */}
      <div className="bg-white dark:bg-[#1C201E] border border-[#E5E1D8] dark:border-[#2C3330] rounded-2xl p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#E5E1D8] dark:border-[#2C3330]">
          <div className="flex items-center space-x-2">
            <Clock className="w-4 h-4 text-[#174A3A] dark:text-[#74D5A4]" />
            <h3 className="text-sm font-bold text-[#252525] dark:text-white">
              Recent Lecture Attendance Log
            </h3>
          </div>

          {/* Filters */}
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={filterSubjectId}
              onChange={(e) => setFilterSubjectId(e.target.value)}
              className="px-2.5 py-1.5 rounded-xl border border-[#E5E1D8] dark:border-[#2C3330] bg-[#FAF9F5] dark:bg-[#151817] text-xs font-semibold"
            >
              <option value="ALL">All Subjects</option>
              {(summary.subjectSummaries || []).map((s) => (
                <option key={s.subjectId} value={s.subjectId}>
                  {s.subjectName}
                </option>
              ))}
            </select>

            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-2.5 py-1.5 rounded-xl border border-[#E5E1D8] dark:border-[#2C3330] bg-[#FAF9F5] dark:bg-[#151817] text-xs font-semibold"
            >
              <option value="ALL">All Statuses</option>
              <option value="PRESENT">Present</option>
              <option value="LATE">Late</option>
              <option value="ABSENT">Absent</option>
            </select>
          </div>
        </div>

        {filteredSessions.length > 0 ? (
          <div className="divide-y divide-[#E5E1D8] dark:divide-[#2C3330]">
            {filteredSessions.map((session, idx) => {
              const isPres = session.status === 'PRESENT';
              const isLt = session.status === 'LATE';

              return (
                <div key={session.id || idx} className="py-3 flex items-center justify-between gap-3">
                  <div className="flex items-center space-x-3">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-xs ${
                        isPres
                          ? 'bg-[#E8F3EE] dark:bg-[#1A332B] text-[#3F7D5A] dark:text-[#74D5A4]'
                          : isLt
                          ? 'bg-[#FFF9E6] dark:bg-[#2E2818] text-[#8C6D1F] dark:text-[#FFE28A]'
                          : 'bg-[#FAF0F0] dark:bg-[#381E1E] text-[#B84A4A] dark:text-[#FFA3A3]'
                      }`}
                    >
                      {isPres ? (
                        <CheckCircle2 className="w-5 h-5" />
                      ) : isLt ? (
                        <Clock className="w-5 h-5" />
                      ) : (
                        <XCircle className="w-5 h-5" />
                      )}
                    </div>
                    <div>
                      <div className="font-bold text-xs text-[#252525] dark:text-white">
                        {session.subjectName}
                      </div>
                      <div className="text-[11px] text-[#73716B] dark:text-[#9DA39F] font-mono">
                        {session.attendanceDate} • {session.sessionSlot} • Faculty: {session.facultyName}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        isPres
                          ? 'bg-[#E8F3EE] dark:bg-[#1A332B] text-[#174A3A] dark:text-[#74D5A4]'
                          : isLt
                          ? 'bg-[#FFF9E6] dark:bg-[#2E2818] text-[#8C6D1F] dark:text-[#FFE28A]'
                          : 'bg-[#FAF0F0] dark:bg-[#381E1E] text-[#B84A4A] dark:text-[#FFA3A3]'
                      }`}
                    >
                      {session.status}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="p-8 text-center text-xs text-[#73716B] dark:text-[#9DA39F]">
            No attendance session logs matching the selected filters.
          </div>
        )}
      </div>
    </div>
  );
}
