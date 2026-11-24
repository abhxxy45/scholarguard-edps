import React, { useState, useEffect } from 'react';
import courseNoteApi from '../../api/courseNoteApi';
import LoadingSpinner from '../common/LoadingSpinner';
import {
  FileText,
  Download,
  Eye,
  BookOpen,
  Calendar,
  User,
  Loader2
} from 'lucide-react';

export default function StudentCourseNotesViewer() {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionFeedback, setActionFeedback] = useState(null);
  const [activePdfAction, setActivePdfAction] = useState(null);

  useEffect(() => {
    loadNotes();
  }, []);

  const loadNotes = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await courseNoteApi.getMyNotes();
      setNotes(data || []);
    } catch (err) {
      console.error('Failed to load course notes:', err);
      setError(err.response?.data?.message || 'Unable to retrieve course notes.');
    } finally {
      setLoading(false);
    }
  };

  const handleViewNote = async (noteId) => {
    if (activePdfAction) return;
    setActivePdfAction({ noteId, action: 'view' });
    try {
      setActionFeedback(null);
      const result = await courseNoteApi.viewNote(noteId);
      if (result?.message) {
        setActionFeedback({ type: 'info', message: result.message });
        setTimeout(() => setActionFeedback(null), 5000);
      }
    } catch (err) {
      setActionFeedback({ type: 'error', message: err.message || 'Unable to preview this PDF. The file may be unavailable or corrupted.' });
      setTimeout(() => setActionFeedback(null), 5000);
    } finally {
      setActivePdfAction(null);
    }
  };

  const handleDownloadNote = async (noteId, fileName) => {
    if (activePdfAction) return;
    setActivePdfAction({ noteId, action: 'download' });
    try {
      setActionFeedback(null);
      const result = await courseNoteApi.downloadNote(noteId, fileName);
      if (result?.message) {
        setActionFeedback({ type: 'success', message: result.message });
        setTimeout(() => setActionFeedback(null), 6000);
      }
    } catch (err) {
      setActionFeedback({ type: 'error', message: err.message || 'Unable to download this PDF. The file may be unavailable or corrupted.' });
      setTimeout(() => setActionFeedback(null), 5000);
    } finally {
      setActivePdfAction(null);
    }
  };

  const formatFileSize = (bytes) => {
    if (!bytes) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  if (loading) {
    return (
      <div className="p-12 flex justify-center items-center">
        <LoadingSpinner message="Loading course study materials..." />
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6 min-w-0">
      {/* Header Card */}
      <div className="bg-white dark:bg-[#1C201E] border border-[#E5E1D8] dark:border-[#2C3330] rounded-2xl p-4 sm:p-6 shadow-xs space-y-4 min-w-0">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#E5E1D8] dark:border-[#2C3330] gap-4">
          <div className="min-w-0">
            <div className="inline-flex items-center space-x-2 px-2.5 py-0.5 rounded-full bg-[#EBF2EE] dark:bg-[#1A3326] text-[#174A3A] dark:text-[#74D5A4] text-xs font-semibold mb-1">
              <BookOpen className="w-3.5 h-3.5 shrink-0" />
              <span>Curriculum Materials</span>
            </div>
            <h2 className="text-base font-bold text-[#252525] dark:text-white break-words">
              Course Lecture Notes & Supplementary Resources
            </h2>
            <p className="text-xs text-[#73716B] dark:text-[#9DA39F] break-words">
              Download official PDF lecture slides, handouts, and revision packages provided by your course faculty.
            </p>
          </div>

          <div className="text-xs font-mono text-[#73716B] dark:text-[#9DA39F] sm:text-right shrink-0">
            Available Notes: <span className="font-bold text-[#174A3A] dark:text-[#74D5A4]">{notes.length}</span>
          </div>
        </div>

      </div>

      {/* Feedback Banner */}
      {actionFeedback && (
        <div className={`p-4 rounded-xl border text-xs font-semibold flex items-start justify-between gap-2 ${
          actionFeedback.type === 'error'
            ? 'bg-[#FAF0F0] dark:bg-[#381E1E] border-[#EABBBB] dark:border-[#6B2F2F] text-[#B84A4A] dark:text-[#FFA3A3]'
            : actionFeedback.type === 'info'
            ? 'bg-[#F5F2EC] dark:bg-[#232926] border-[#E5E1D8] dark:border-[#2C3330] text-[#174A3A] dark:text-[#74D5A4]'
            : 'bg-[#EBF2EE] dark:bg-[#1A3326] border-[#D5E3DB] dark:border-[#2C5943] text-[#174A3A] dark:text-[#74D5A4]'
        }`}>
          <span className="min-w-0 break-words">{actionFeedback.message}</span>
          <button onClick={() => setActionFeedback(null)} className="text-xs hover:underline cursor-pointer shrink-0">Dismiss</button>
        </div>
      )}

      {/* Notes List */}
      <div className="bg-white dark:bg-[#1C201E] border border-[#E5E1D8] dark:border-[#2C3330] rounded-2xl p-4 sm:p-6 shadow-xs min-w-0">
        {notes.length === 0 ? (
          <div className="p-12 text-center text-xs text-[#73716B] dark:text-[#9DA39F] space-y-2">
            <FileText className="w-8 h-8 mx-auto text-[#73716B] opacity-40" />
            <p>No course notes available</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-w-0">
            {notes.map((note) => (
              <div
                key={note.id}
                className="p-4 sm:p-5 rounded-xl border border-[#E5E1D8] dark:border-[#2C3330] bg-[#FAF9F5] dark:bg-[#151817] flex flex-col justify-between space-y-3 min-w-0"
              >
                <div className="min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-white dark:bg-[#232926] border border-[#E5E1D8] dark:border-[#2C3330] text-[#174A3A] dark:text-[#74D5A4] min-w-0 truncate">
                      {note.subjectCode}
                    </span>
                    <span className="text-[10px] text-[#73716B] dark:text-[#9DA39F] font-mono whitespace-nowrap shrink-0">
                      {formatFileSize(note.fileSize)}
                    </span>
                  </div>

                  <h3 className="text-sm font-bold text-[#252525] dark:text-white mt-2 break-words min-w-0">
                    {note.title}
                  </h3>

                  {note.description && (
                    <p className="text-xs text-[#73716B] dark:text-[#9DA39F] mt-1 line-clamp-2 break-words">
                      {note.description}
                    </p>
                  )}
                </div>

                <div className="pt-3 border-t border-[#E5E1D8] dark:border-[#2C3330] flex flex-col gap-2.5 min-w-0">
                  <div className="text-[11px] text-[#73716B] dark:text-[#9DA39F] flex flex-wrap items-center gap-x-2 gap-y-0.5 min-w-0">
                    <div className="flex items-center space-x-1 min-w-0">
                      <User className="w-3.5 h-3.5 text-[#174A3A] dark:text-[#74D5A4] shrink-0" />
                      <span className="break-words min-w-0">{note.facultyName}</span>
                    </div>
                    {note.uploadedAt && (
                      <>
                        <span aria-hidden="true" className="hidden sm:inline">•</span>
                        <div className="flex items-center space-x-1 whitespace-nowrap">
                          <Calendar className="w-3.5 h-3.5 shrink-0" />
                          <span>{new Date(note.uploadedAt).toLocaleDateString()}</span>
                        </div>
                      </>
                    )}
                  </div>

                  <div className="flex flex-nowrap items-center gap-2 min-w-0">
                    <button
                      onClick={() => handleViewNote(note.id)}
                      disabled={activePdfAction !== null}
                      className="flex-1 inline-flex items-center justify-center space-x-1 px-3 py-2 rounded-xl border border-[#E5E1D8] dark:border-[#2C3330] bg-white dark:bg-[#232926] hover:bg-[#EBF2EE] dark:hover:bg-[#1A3326] text-[#174A3A] dark:text-[#74D5A4] font-semibold text-xs transition-colors cursor-pointer whitespace-nowrap min-h-[38px] disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {activePdfAction?.noteId === note.id && activePdfAction.action === 'view' ? (
                        <Loader2 className="w-3.5 h-3.5 shrink-0 animate-spin" />
                      ) : (
                        <Eye className="w-3.5 h-3.5 shrink-0" />
                      )}
                      <span>View</span>
                    </button>
                    <button
                      onClick={() => handleDownloadNote(note.id, note.fileName)}
                      disabled={activePdfAction !== null}
                      className="flex-1 inline-flex items-center justify-center space-x-1 px-3 py-2 rounded-xl bg-[#174A3A] hover:bg-[#1E5846] text-white font-semibold text-xs transition-colors cursor-pointer whitespace-nowrap min-h-[38px] disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {activePdfAction?.noteId === note.id && activePdfAction.action === 'download' ? (
                        <Loader2 className="w-3.5 h-3.5 shrink-0 animate-spin" />
                      ) : (
                        <Download className="w-3.5 h-3.5 shrink-0" />
                      )}
                      <span>{activePdfAction?.noteId === note.id && activePdfAction.action === 'download' ? 'Saving...' : 'Download'}</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
