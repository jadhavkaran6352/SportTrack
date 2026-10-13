import API from './api';

export const playerService = {
  getPlayers: async (params = {}) => {
    const { data } = await API.get('/players', { params });
    return data;
  },
  getPlayerById: async (id) => {
    const { data } = await API.get(`/players/${id}`);
    return data;
  },
  createPlayer: async (playerData) => {
    const { data } = await API.post('/players', playerData);
    return data;
  },
  updatePlayer: async (id, playerData) => {
    const { data } = await API.put(`/players/${id}`, playerData);
    return data;
  },
  deletePlayer: async (id) => {
    const { data } = await API.delete(`/players/${id}`);
    return data;
  },
  getTopStats: async () => {
    const { data } = await API.get('/players/top/stats');
    return data;
  },
};
