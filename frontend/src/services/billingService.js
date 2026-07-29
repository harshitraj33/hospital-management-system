import api from './api';

export const billingService = {
  getInvoices: async (params = {}) => {
    const response = await api.get('/billing', { params });
    return response.data;
  },

  getInvoice: async (id) => {
    const response = await api.get(`/billing/${id}`);
    return response.data;
  },

  createInvoice: async (data) => {
    const response = await api.post('/billing', data);
    return response.data;
  },

  updateInvoice: async (id, data) => {
    const response = await api.put(`/billing/${id}`, data);
    return response.data;
  },

  deleteInvoice: async (id) => {
    const response = await api.delete(`/billing/${id}`);
    return response.data;
  },

  downloadPdf: async (id) => {
    const response = await api.get(`/billing/${id}/pdf`, { responseType: 'blob' });
    return response.data;
  }
};
