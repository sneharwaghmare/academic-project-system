import api from './api';

async function fetchProjectDocument(documentId, action) {
  try {
    return await api.get(`/documents/${documentId}/download`, {
      responseType: 'blob'
    });
  } catch (error) {
    const responseData = error.response?.data;
    if (responseData instanceof Blob) {
      const body = await responseData.text();
      let message;
      try {
        message = JSON.parse(body).message;
      } catch {
        message = null;
      }
      throw new Error(message || `Document ${action} failed (${error.response.status}).`);
    }
    throw error;
  }
}

export async function downloadProjectDocument(documentId, fallbackFilename) {
  const response = await fetchProjectDocument(documentId, 'download');

  const contentDisposition = response.headers['content-disposition'] || '';
  const filenameMatch = contentDisposition.match(/filename="?([^";]+)"?/i);
  const filename = filenameMatch ? filenameMatch[1] : fallbackFilename;
  const url = window.URL.createObjectURL(response.data);
  const link = document.createElement('a');

  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => window.URL.revokeObjectURL(url), 1000);
}

export async function viewProjectDocument(documentId) {
  const response = await fetchProjectDocument(documentId, 'view');
  return response.data;
}
