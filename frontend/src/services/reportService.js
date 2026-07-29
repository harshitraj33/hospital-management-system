import api from './api';

export const reportService = {
  getReports: async (params = {}) => {
    const response = await api.get('/reports', { params });
    return response.data;
  },

  createReport: async (data) => {
    const response = await api.post('/reports', data);
    return response.data;
  },

  deleteReport: async (id) => {
    const response = await api.delete(`/reports/${id}`);
    return response.data;
  }
};

export const dashboardService = {
  getStats: async () => {
    const response = await api.get('/dashboard/stats');
    return response.data;
  }
};
