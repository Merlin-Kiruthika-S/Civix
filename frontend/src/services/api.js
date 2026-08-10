import axios from 'axios';

const API_BASE = '/api';

const api = axios.create({
  baseURL: API_BASE,
});

export const analyzeImage = async (formData) => {
  const response = await api.post('/analyze-image', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data;
};

export const submitReport = async (reportData) => {
  const response = await api.post('/reports', reportData);
  return response.data;
};

export const getReports = async () => {
  const response = await api.get('/reports');
  return response.data;
};

export const getReportById = async (id) => {
  const response = await api.get(`/reports/${id}`);
  return response.data;
};

export const getTickets = async (params = {}) => {
  const response = await api.get('/tickets', { params });
  return response.data;
};

export const getTicketById = async (id) => {
  const response = await api.get(`/tickets/${id}`);
  return response.data;
};

export const updateTicketStatus = async (id, status) => {
  const response = await api.patch(`/tickets/${id}/status`, { status });
  return response.data;
};

export const uploadRepairProof = async (id, formData) => {
  const response = await api.post(`/tickets/${id}/repair-proof`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data;
};

export const getDashboardStats = async () => {
  const response = await api.get('/dashboard/stats');
  return response.data;
};

export const getHeatmapData = async () => {
  const response = await api.get('/dashboard/heatmap');
  return response.data;
};

export const getIntelligenceMetrics = async () => {
  const response = await api.get('/intelligence/metrics');
  return response.data;
};

export default api;
