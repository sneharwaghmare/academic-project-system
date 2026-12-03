import api from './api';

export async function downloadTemplateFile(templateId, format) {
  let response;

  try {
    response = await api.get(`/templates/${templateId}/download`, {
      params: { format },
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
      throw new Error(message || `Template download failed (${error.response.status}).`);
    }
    throw error;
  }

  const contentDisposition = response.headers['content-disposition'] || '';
  const filenameMatch = contentDisposition.match(/filename="?([^";]+)"?/i);
  const filename = filenameMatch ? filenameMatch[1] : `template-${templateId}.${format}`;
  const url = window.URL.createObjectURL(response.data);
  const link = document.createElement('a');

  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => window.URL.revokeObjectURL(url), 1000);
}
