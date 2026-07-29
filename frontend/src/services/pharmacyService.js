import api from './api';

export const pharmacyService = {
  getInventory: async (params = {}) => {
    const response = await api.get('/pharmacy', { params });
    return response.data;
  },

  createItem: async (data) => {
    const response = await api.post('/pharmacy', data);
    return response.data;
  },

  updateItem: async (id, data) => {
    const response = await api.put(`/pharmacy/${id}`, data);
    return response.data;
  },

  deleteItem: async (id) => {
    const response = await api.delete(`/pharmacy/${id}`);
    return response.data;
  }
};
