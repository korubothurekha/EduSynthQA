import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 120000, // 2 minutes timeout for generation
});

/**
 * Generate QA pairs from uploaded file
 */
export async function generateQA(file, questionTypes) {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('questionTypes', JSON.stringify(questionTypes));

  const response = await api.post('/qa/generate', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });

  return response;
}

/**
 * Export QA dataset to PDF
 */
export async function exportToPDF(qaDataset, metadata) {
  const response = await api.post('/qa/export-pdf', 
    { qaDataset, metadata },
    { responseType: 'blob' }
  );

  return response.data;
}

export default api;


