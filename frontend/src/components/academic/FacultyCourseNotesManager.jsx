import React, { useState, useEffect } from 'react';
import attendanceApi from '../../api/attendanceApi';
import courseNoteApi from '../../api/courseNoteApi';
import LoadingSpinner from '../common/LoadingSpinner';
import {
  FileText,
  Upload,
  Download,
  Eye,
  Trash2,
  AlertCircle,
  CheckCircle2,
  BookOpen,
  PlusCircle,
  FileCheck,
  Loader2
} from 'lucide-react';

export default function FacultyCourseNotesManager() {
  const [authorizedSubjects, setAuthorizedSubjects] = useState([]);
  const [loadingSubjects, setLoadingSubjects] = useState(true);
  const [selectedSubjectId, setSelectedSubjectId] = useState('');
  const [selectedAssignment, setSelectedAssignment] = useState(null);

  // Notes state
  const [notes, setNotes] = useState([]);
  const [loadingNotes, setLoadingNotes] = useState(false);

  // Upload modal / form state
  const [uploadOpen, setUploadOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [activePdfAction, setActivePdfAction] = useState(null);

  useEffect(() => {
    loadSubjects();
  }, []);

  const loadSubjects = async () => {
    try {
      setLoadingSubjects(true);
      const data = await attendanceApi.getFacultyAuthorizedSubjects();
      setAuthorizedSubjects(data || []);
      if (data && data.length > 0) {
        setSelectedSubjectId(String(data[0].subjectId));
        setSelectedAssignment(data[0]);
      }
    } catch (err) {
      console.error('Failed to load authorized subjects:', err);
    } finally {
      setLoadingSubjects(false);
    }
  };

  useEffect(() => {
    if (selectedSubjectId) {
      loadNotes(Number(selectedSubjectId));
    }
  }, [selectedSubjectId]);

  const loadNotes = async (subjId) => {
    try {
      setLoadingNotes(true);
      setFeedback(null);
      const data = await courseNoteApi.getNotesBySubject(subjId);
      setNotes(data || []);
    } catch (err) {
      console.error('Failed to load course notes:', err);
    } finally {
      setLoadingNotes(false);
    }
  };

  const handleSubjectChange = (subjId) => {
    setSelectedSubjectId(subjId);
    const match = authorizedSubjects.find((s) => String(s.subjectId) === String(subjId));
    setSelectedAssignment(match || null);
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (!file.name.toLowerCase().endsWith('.pdf') || file.type !== 'application/pdf') {
        setFeedback({ type: 'error', message: 'Only PDF documents (.pdf) are allowed.' });
        setSelectedFile(null);
        return;
      }
      if (file.size > 15 * 1024 * 1024) {
        setFeedback({ type: 'error', message: 'File size exceeds maximum limit of 15 MB.' });
        setSelectedFile(null);
        return;
      }
      setSelectedFile(file);
      setFeedback(null);
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!selectedFile) {
      setFeedback({ type: 'error', message: 'Please select a valid PDF file to upload.' });
      return;
    }
    if (!title.trim()) {
      setFeedback({ type: 'error', message: 'Note title is required.' });
      return;
    }

    try {
      setUploading(true);
      setFeedback(null);

      const formData = new FormData();
      formData.append('file', selectedFile);
      formData.append('subjectId', selectedAssignment.subjectId);
      formData.append('divisionId', selectedAssignment.divisionId);
      formData.append('semesterId', selectedAssignment.semesterId);
      formData.append('title', title.trim());
      if (description.trim()) {
        formData.append('description', description.trim());
      }

      await courseNoteApi.uploadNote(formData);

      setFeedback({ type: 'success', message: 'Course note PDF uploaded successfully!' });
      setTitle('');
      setDescription('');
      setSelectedFile(null);
      setUploadOpen(false);

      // Reload notes list
      loadNotes(Number(selectedSubjectId));
    } catch (err) {
      console.error('Failed to upload note:', err);
      setFeedback({
        type: 'error',
        message: err.response?.data?.message || 'Failed to upload course note. Check authorization.'
      });
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (noteId) => {
    if (!window.confirm('Are you sure you want to delete this course note?')) return;
    try {
      await courseNoteApi.deleteNote(noteId);
      setFeedback({ type: 'success', message: 'Note deleted successfully.' });
      loadNotes(Number(selectedSubjectId));
    } catch (err) {
      console.error('Failed to delete note:', err);
      setFeedback({ type: 'error', message: err.response?.data?.message || 'Failed to delete note.' });
    }
  };

  const handleViewNote = async (noteId) => {
    if (activePdfAction) return;
    setActivePdfAction({ noteId, action: 'view' });
    try {
      const result = await courseNoteApi.viewNote(noteId);
      if (result?.message) {
        setFeedback({ type: 'info', message: result.message });
        setTimeout(() => setFeedback(null), 5000);
      } else {
        setFeedback({ type: 'success', message: 'PDF opened in a new tab.' });
        setTimeout(() => setFeedback(null), 5000);
      }
    } catch (err) {
      setFeedback({ type: 'error', message: err.message || 'Unable to preview this PDF. The file may be unavailable or corrupted.' });
    } finally {
      setActivePdfAction(null);
    }
  };

  const handleDownloadNote = async (noteId, fileName) => {
    if (activePdfAction) return;
    setActivePdfAction({ noteId, action: 'download' });
    try {
      const result = await courseNoteApi.downloadNote(noteId, fileName);
      setFeedback({ type: 'success', message: result?.message || 'Download started.' });
      setTimeout(() => setFeedback(null), 6000);
    } catch (err) {
      setFeedback({ type: 'error', message: err.message || 'Unable to download this PDF. The file may be unavailable or corrupted.' });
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

  return (
    <div className="space-y-4 sm:space-y-6 min-w-0">
      {/* Header and Controls */}
      <div className="bg-white dark:bg-[#1C201E] border border-[#E5E1D8] dark:border-[#2C3330] rounded-2xl p-4 sm:p-6 shadow-xs space-y-4 min-w-0">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#E5E1D8] dark:border-[#2C3330] gap-4">
          <div className="min-w-0">
            <div className="inline-flex items-center space-x-2 px-2.5 py-0.5 rounded-full bg-[#EBF2EE] dark:bg-[#1A3326] text-[#174A3A] dark:text-[#74D5A4] text-xs font-semibold mb-1">
              <BookOpen className="w-3.5 h-3.5 shrink-0" />
              <span>Authorized Course Notes</span>
            </div>
            <h2 className="text-base font-bold text-[#252525] dark:text-white break-words">
              Course Lecture Notes & Study Material Repository
            </h2>
            <p className="text-xs text-[#73716B] dark:text-[#9DA39F] break-words">
              Upload PDF handouts, syllabus slides, and remedial study materials for your authorized courses.
            </p>
          </div>

          <button
            onClick={() => setUploadOpen(true)}
            disabled={!selectedAssignment}
            className="inline-flex items-center justify-center space-x-1.5 px-4 py-2.5 rounded-xl bg-[#174A3A] hover:bg-[#1E5846] text-white text-xs font-bold shadow-xs cursor-pointer disabled:opacity-50 w-full sm:w-auto shrink-0 min-h-[40px]"
          >
            <PlusCircle className="w-4 h-4 shrink-0" />
            <span>Upload New PDF Note</span>
          </button>
        </div>

        {/* Subject Filter */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="w-full sm:w-96">
            <label className="block text-xs font-semibold text-[#73716B] dark:text-[#9DA39F] mb-1">
              Select Authorized Subject
            </label>
            <select
              value={selectedSubjectId}
              onChange={(e) => handleSubjectChange(e.target.value)}
              className="w-full text-xs font-medium py-2 px-3 rounded-xl border border-[#E5E1D8] dark:border-[#2C3330] bg-[#FAF9F5] dark:bg-[#151817] text-[#252525] dark:text-white focus:outline-none focus:ring-1 focus:ring-[#174A3A]"
            >
              {authorizedSubjects.map((s) => (
                <option key={s.subjectId} value={s.subjectId}>
                  {s.courseCode} ({s.divisionName}) — {s.subjectCode} {s.subjectName}
                </option>
              ))}
            </select>
          </div>

          <div className="text-xs text-[#73716B] dark:text-[#9DA39F] sm:text-right">
            Total Notes Uploaded: <span className="font-bold text-[#252525] dark:text-white">{notes.length}</span>
          </div>
        </div>

        {/* Feedback Message */}
        {feedback && (
        <div
          className={`p-4 rounded-xl text-xs flex items-center space-x-2 ${
            feedback.type === 'success'
              ? 'bg-[#F0F5F2] dark:bg-[#1A3326] text-[#3F7D5A] dark:text-[#74D5A4] border border-[#C2D9CD] dark:border-[#2C5943]'
              : feedback.type === 'info'
              ? 'bg-[#F5F2EC] dark:bg-[#232926] text-[#174A3A] dark:text-[#74D5A4] border border-[#E5E1D8] dark:border-[#2C3330]'
              : 'bg-[#FAF0F0] dark:bg-[#381E1E] text-[#B84A4A] dark:text-[#FFA3A3] border border-[#EABBBB] dark:border-[#6B2F2F]'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
          ) : feedback.type === 'info' ? (
            <Loader2 className="w-4 h-4 shrink-0 mt-0.5" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          )}
          <span className="min-w-0">{feedback.message}</span>
        </div>
        )}
      </div>

      {/* Upload Modal */}
      {uploadOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 p-0 sm:p-4">
          <div className="bg-white dark:bg-[#1C201E] border border-[#E5E1D8] dark:border-[#2C3330] rounded-t-2xl sm:rounded-2xl max-w-lg w-full p-4 sm:p-6 shadow-xl space-y-4 max-h-[92vh] sm:max-h-[calc(100vh-2rem)] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-[#E5E1D8] dark:border-[#2C3330]">
              <h3 className="text-sm font-bold text-[#252525] dark:text-white flex items-center space-x-2">
                <Upload className="w-4 h-4 text-[#174A3A] dark:text-[#74D5A4]" />
                <span>Upload Course PDF Note</span>
              </h3>
              <button
                onClick={() => setUploadOpen(false)}
                className="text-[#73716B] hover:text-[#252525] text-xs font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleUpload} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-[#252525] dark:text-white mb-1">
                  Target Course / Subject
                </label>
                <div className="p-2.5 rounded-xl bg-[#FAF9F5] dark:bg-[#151817] border border-[#E5E1D8] dark:border-[#2C3330] text-[#73716B] dark:text-[#9DA39F] font-mono">
                  {selectedAssignment?.courseCode} (Div {selectedAssignment?.divisionName}) • {selectedAssignment?.subjectCode} {selectedAssignment?.subjectName}
                </div>
              </div>

              <div>
                <label className="block font-semibold text-[#252525] dark:text-white mb-1">
                  Note Title *
                </label>
                <input
                  type="text"
                  placeholder="e.g. Unit 2: Pointers and Memory Allocation Notes"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  className="w-full py-2 px-3 rounded-xl border border-[#E5E1D8] dark:border-[#2C3330] bg-[#FAF9F5] dark:bg-[#151817] text-[#252525] dark:text-white focus:outline-none focus:ring-1 focus:ring-[#174A3A]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#252525] dark:text-white mb-1">
                  Description / Topic Summary (Optional)
                </label>
                <textarea
                  rows="2"
                  placeholder="Brief summary of concepts covered in this handout..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full py-2 px-3 rounded-xl border border-[#E5E1D8] dark:border-[#2C3330] bg-[#FAF9F5] dark:bg-[#151817] text-[#252525] dark:text-white focus:outline-none focus:ring-1 focus:ring-[#174A3A]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#252525] dark:text-white mb-1">
                  Select PDF Document * (Max 15MB)
                </label>
                <input
                  type="file"
                  accept="application/pdf,.pdf"
                  onChange={handleFileChange}
                  required
                  className="w-full text-xs file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-[#174A3A] file:text-white hover:file:bg-[#1E5846] cursor-pointer"
                />
                {selectedFile && (
                  <p className="mt-1 text-[11px] text-[#3F7D5A] font-medium flex items-start space-x-1 min-w-0">
                    <FileCheck className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    <span className="min-w-0 break-anywhere">Selected: {selectedFile.name} ({formatFileSize(selectedFile.size)})</span>
                  </p>
                )}
              </div>

              <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2 sm:space-x-2 pt-3 border-t border-[#E5E1D8] dark:border-[#2C3330]">
                <button
                  type="button"
                  onClick={() => setUploadOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-[#E5E1D8] dark:border-[#2C3330] text-[#73716B] font-semibold hover:bg-[#FAF9F5] cursor-pointer min-h-[40px]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={uploading || !selectedFile}
                  className="px-4 py-2.5 rounded-xl bg-[#174A3A] hover:bg-[#1E5846] text-white font-bold disabled:opacity-50 cursor-pointer min-h-[40px]"
                >
                  {uploading ? 'Uploading...' : 'Confirm Upload'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

        {/* Notes Catalog Table */}
      <div className="bg-white dark:bg-[#1C201E] border border-[#E5E1D8] dark:border-[#2C3330] rounded-2xl p-4 sm:p-6 shadow-xs min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-y-1 gap-x-3 pb-3 border-b border-[#E5E1D8] dark:border-[#2C3330]">
          <h3 className="text-sm font-bold text-[#252525] dark:text-white min-w-0 break-words">
            Course Notes: {selectedAssignment?.subjectName}
          </h3>
          <span className="text-[11px] font-mono text-[#73716B] dark:text-[#9DA39F] whitespace-nowrap">
            Division {selectedAssignment?.divisionName}
          </span>
        </div>

        {loadingNotes ? (
          <div className="p-8 flex justify-center items-center">
            <LoadingSpinner message="Loading course notes..." />
          </div>
        ) : notes.length === 0 ? (
          <div className="p-12 text-center text-xs text-[#73716B] dark:text-[#9DA39F] space-y-2">
            <FileText className="w-8 h-8 mx-auto text-[#73716B] opacity-40" />
            <p>No PDF course notes uploaded yet for this subject.</p>
            <button
              onClick={() => setUploadOpen(true)}
              className="mt-2 text-xs font-bold text-[#174A3A] dark:text-[#74D5A4] hover:underline"
            >
              Upload the first lecture handout
            </button>
          </div>
        ) : (
          <div className="divide-y divide-[#E5E1D8] dark:divide-[#2C3330] mt-2 min-w-0">
            {notes.map((note) => (
              <div key={note.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 min-w-0">
                <div className="flex items-start space-x-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-[#FAF0F0] dark:bg-[#381E1E] text-[#B84A4A] dark:text-[#FFA3A3] flex items-center justify-center shrink-0">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-xs font-bold text-[#252525] dark:text-white break-words">
                      {note.title}
                    </h4>
                    {note.description && (
                      <p className="text-[11px] text-[#73716B] dark:text-[#9DA39F] mt-0.5 break-words">
                        {note.description}
                      </p>
                    )}
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 mt-1 text-[10px] text-[#73716B] dark:text-[#9DA39F] font-mono min-w-0">
                      <span className="min-w-0 break-anywhere">File: {note.fileName}</span>
                      <span className="hidden sm:inline" aria-hidden="true">•</span>
                      <span className="whitespace-nowrap">Size: {formatFileSize(note.fileSize)}</span>
                      <span className="hidden sm:inline" aria-hidden="true">•</span>
                      <span className="break-words">By: {note.facultyName}</span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-nowrap items-center gap-2 self-stretch sm:self-center">
                  <button
                    onClick={() => handleViewNote(note.id)}
                    disabled={activePdfAction !== null}
                    title={activePdfAction ? 'A PDF operation is in progress' : 'View PDF'}
                    className="flex-1 sm:flex-none inline-flex items-center justify-center space-x-1 px-3 py-2 sm:py-1.5 rounded-xl border border-[#E5E1D8] dark:border-[#2C3330] bg-[#FAF9F5] dark:bg-[#151817] hover:bg-[#EBF2EE] dark:hover:bg-[#1A3326] text-[#174A3A] dark:text-[#74D5A4] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap min-h-[36px] disabled:opacity-50 disabled:cursor-not-allowed"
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
                    title={activePdfAction ? 'A PDF operation is in progress' : 'Download PDF'}
                    className="flex-1 sm:flex-none inline-flex items-center justify-center space-x-1 px-3 py-2 sm:py-1.5 rounded-xl bg-[#174A3A] hover:bg-[#1E5846] text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap min-h-[36px] disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {activePdfAction?.noteId === note.id && activePdfAction.action === 'download' ? (
                      <Loader2 className="w-3.5 h-3.5 shrink-0 animate-spin" />
                    ) : (
                      <Download className="w-3.5 h-3.5 shrink-0" />
                    )}
                    <span>{activePdfAction?.noteId === note.id && activePdfAction.action === 'download' ? 'Saving...' : 'Download'}</span>
                  </button>
                  <button
                    onClick={() => handleDelete(note.id)}
                    className="p-2 sm:p-1.5 rounded-xl border border-[#E5E1D8] dark:border-[#2C3330] text-[#B84A4A] dark:text-[#FFA3A3] hover:bg-[#FAF0F0] transition-colors cursor-pointer flex items-center justify-center min-h-[36px] min-w-[36px] shrink-0"
                    title="Delete Note"
                    aria-label="Delete Note"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
