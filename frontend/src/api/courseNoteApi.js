import apiClient from './axiosClient';
import { Capacitor } from '@capacitor/core';
import { Filesystem, Directory } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';

// Tracks in-flight operations per {action}:{noteId} so repeated taps never
// trigger duplicate downloads/views.
const inFlight = new Map();

const isNative = () => {
  try {
    return typeof Capacitor?.isNativePlatform === 'function' && Capacitor.isNativePlatform();
  } catch (_) {
    return false;
  }
};

// Fetch the authenticated PDF from the backend and validate the response.
// Returns a Blob (application/pdf) or throws a descriptive Error.
const fetchNotePdf = async (noteId, mode) => {
  const path = mode === 'view' ? 'view' : 'download';
  const verb = mode === 'view' ? 'preview' : 'download';
  let response;
  try {
    response = await apiClient.get(`/course-notes/${path}/${noteId}`, {
      responseType: 'blob',
      headers: { Accept: 'application/pdf, application/octet-stream, */*' }
    });
  } catch (err) {
    let message = err?.response?.data?.message || err?.message;
    if (typeof message !== 'string' || !message.trim()) {
      message = err?.response?.status
        ? `Unable to ${verb} this PDF. Server responded ${err.response.status}.`
        : `Could not reach the server to ${verb} this PDF.`;
    }
    const error = new Error(message);
    error.status = err?.response?.status;
    throw error;
  }

  const blob = response.data;
  if (!blob || blob.size === 0) {
    throw new Error(`Unable to ${verb} this PDF. The file may be unavailable or empty.`);
  }
  if (blob.type && blob.type.includes('application/json')) {
    const text = await blob.text();
    let errMsg = `Unable to ${verb} this PDF.`;
    try {
      const parsed = JSON.parse(text);
      errMsg = parsed.message || errMsg;
    } catch (_) {}
    throw new Error(errMsg);
  }

  // A valid PDF always begins with the %PDF signature; anything else is an
  // error page / corrupted file and must not be handed to a viewer.
  const headerSlice = await blob.slice(0, 5).text();
  if (!headerSlice.startsWith('%PDF')) {
    throw new Error(`Unable to ${verb} this PDF. The file may be unavailable or corrupted.`);
  }

  return blob.type === 'application/pdf' ? blob : new Blob([blob], { type: 'application/pdf' });
};

// Blob -> base64 (chunked so large PDFs do not blow the stack with String.fromCharCode.apply)
const blobToBase64 = async (blob) => {
  const bytes = new Uint8Array(await blob.arrayBuffer());
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
};

const sanitizeFileName = (fileName, noteId) => {
  const base = (fileName || '').replace(/[^a-zA-Z0-9._-]/g, '_').replace(/_+/g, '_');
  const withPdf = base.toLowerCase().endsWith('.pdf') ? base : `${base || `course_note_${noteId}`}.pdf`;
  return withPdf;
};

// WEB: direct anchor download with a blob: URL (works in desktop + mobile browsers)
const downloadOnWeb = (pdfBlob, fileLabel) => {
  const downloadUrl = window.URL.createObjectURL(pdfBlob);
  const link = document.createElement('a');
  link.href = downloadUrl;
  link.setAttribute('download', fileLabel);
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => window.URL.revokeObjectURL(downloadUrl), 1000);
};

// NATIVE: persist the file, then open the system share sheet (works in the Android WebView)
const savePdfOnNative = async (pdfBlob, fileLabel) => {
  const base64 = await blobToBase64(pdfBlob);

  let result;
  let usedDirectory = Directory.Documents;
  try {
    result = await Filesystem.writeFile({
      path: fileLabel,
      data: base64,
      directory: Directory.Documents,
      recursive: true,
      encoding: undefined
    });
  } catch (_) {
    // Device may deny Documents writes (API < 29); fall back to app Cache which needs no permission.
    usedDirectory = Directory.Cache;
    result = await Filesystem.writeFile({
      path: fileLabel,
      data: base64,
      directory: Directory.Cache,
      recursive: true
    });
  }

  return { savePath: result?.uri || fileLabel, directory: usedDirectory };
};

const sharePdfOnNative = async (pdfBlob, fileLabel) => {
  const base64 = await blobToBase64(pdfBlob);
  const cacheName = `view_${fileLabel}`;
  await Filesystem.writeFile({ path: cacheName, data: base64, directory: Directory.Cache, recursive: true });
  const { uri } = await Filesystem.getUri({ path: cacheName, directory: Directory.Cache });
  try {
    await Share.share({ title: fileLabel, text: fileLabel, mimeType: 'application/pdf', files: [uri] });
  } finally {
    Filesystem.deleteFile({ path: cacheName, directory: Directory.Cache }).catch(() => {});
  }
};

export const courseNoteApi = {
  // Upload a PDF course note (Faculty only)
  uploadNote: async (formData) => {
    const response = await apiClient.post('/course-notes/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return response.data;
  },

  // Get notes for a subject
  getNotesBySubject: async (subjectId) => {
    const response = await apiClient.get(`/course-notes/subject/${subjectId}`);
    return response.data;
  },

  // Get notes for current student
  getMyNotes: async () => {
    const response = await apiClient.get(`/course-notes/student/my-notes`);
    return response.data;
  },

  // Download note PDF (web: anchor download; native: Filesystem -> success feedback)
  downloadNote: async (noteId, fileName) => {
    const key = `download:${noteId}`;
    if (inFlight.has(key)) {
      return inFlight.get(key);
    }
    const task = (async () => {
      try {
        const pdfBlob = await fetchNotePdf(noteId, 'download');
        const fileLabel = sanitizeFileName(fileName, noteId);
        if (isNative()) {
          const saved = await savePdfOnNative(pdfBlob, fileLabel);
          return { ok: true, message: `Saved "${fileLabel}" to device documents.`, fileName: fileLabel, savePath: saved.savePath };
        }
        downloadOnWeb(pdfBlob, fileLabel);
        return { ok: true, message: `Downloaded "${fileLabel}".`, fileName: fileLabel };
      } catch (err) {
        console.error('Download note failed:', err);
        throw err;
      } finally {
        inFlight.delete(key);
      }
    })();
    inFlight.set(key, task);
    return task;
  },

  // View note PDF (web: blob tab; native: share sheet -> system PDF viewer)
  viewNote: async (noteId) => {
    const key = `view:${noteId}`;
    if (inFlight.has(key)) {
      return inFlight.get(key);
    }
    const task = (async () => {
      try {
        const pdfBlob = await fetchNotePdf(noteId, 'view');
        if (isNative()) {
          await sharePdfOnNative(pdfBlob, sanitizeFileName(fileNameOf(noteId), noteId));
          return { ok: true, message: 'Opening PDF with a device viewer...' };
        }
        const viewUrl = window.URL.createObjectURL(pdfBlob);
        window.open(viewUrl, '_blank');
        // Cleanup ObjectURL after tab has loaded
        setTimeout(() => window.URL.revokeObjectURL(viewUrl), 60000);
        return { ok: true, message: null };
      } catch (err) {
        console.error('View note failed:', err);
        throw err;
      } finally {
        inFlight.delete(key);
      }
    })();
    inFlight.set(key, task);
    return task;
  },

  // Get note metadata
  getNoteMetadata: async (noteId) => {
    const response = await apiClient.get(`/course-notes/${noteId}`);
    return response.data;
  },

  // Delete note (Author faculty only)
  deleteNote: async (noteId) => {
    const response = await apiClient.delete(`/course-notes/${noteId}`);
    return response.data;
  }
};

// viewNote does not receive the original client filename, so the cached copy
// is named deterministically; the viewer only cares about the MIME type.
function fileNameOf(noteId) {
  return `note_${noteId}.pdf`;
}

export default courseNoteApi;
