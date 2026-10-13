import API from './api';

export const matchService = {
  getMatches: async (params = {}) => {
    const { data } = await API.get('/matches', { params });
    return data;
  },
  getMatchById: async (id) => {
    const { data } = await API.get(`/matches/${id}`);
    return data;
  },
  createMatch: async (matchData) => {
    const { data } = await API.post('/matches', matchData);
    return data;
  },
  updateMatch: async (id, matchData) => {
    const { data } = await API.put(`/matches/${id}`, matchData);
    return data;
  },
  updateScore: async (id, scoreData) => {
    const { data } = await API.put(`/matches/${id}/score`, scoreData);
    return data;
  },
  deleteMatch: async (id) => {
    const { data } = await API.delete(`/matches/${id}`);
    return data;
  },
};
