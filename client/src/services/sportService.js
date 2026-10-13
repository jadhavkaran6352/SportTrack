import API from './api';

export const sportService = {
  getSports: async (params = {}) => {
    const { data } = await API.get('/sports', { params });
    return data;
  },
  getSportById: async (id) => {
    const { data } = await API.get(`/sports/${id}`);
    return data;
  },
  createSport: async (sportData) => {
    const { data } = await API.post('/sports', sportData);
    return data;
  },
  updateSport: async (id, sportData) => {
    const { data } = await API.put(`/sports/${id}`, sportData);
    return data;
  },
  deleteSport: async (id) => {
    const { data } = await API.delete(`/sports/${id}`);
    return data;
  },
};
