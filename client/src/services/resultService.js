import API from './api';

export const resultService = {
  getResults: async (params = {}) => {
    const { data } = await API.get('/results', { params });
    return data;
  },
  getResultById: async (id) => {
    const { data } = await API.get(`/results/${id}`);
    return data;
  },
  createResult: async (resultData) => {
    const { data } = await API.post('/results', resultData);
    return data;
  },
  updateResult: async (id, resultData) => {
    const { data } = await API.put(`/results/${id}`, resultData);
    return data;
  },
  getChampionsSummary: async () => {
    const { data } = await API.get('/results/champions/all');
    return data;
  },
};
