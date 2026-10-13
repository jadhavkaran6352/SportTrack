import API from './api';

export const teamService = {
  getTeams: async (params = {}) => {
    const { data } = await API.get('/teams', { params });
    return data;
  },
  getTeamById: async (id) => {
    const { data } = await API.get(`/teams/${id}`);
    return data;
  },
  createTeam: async (teamData) => {
    const { data } = await API.post('/teams', teamData);
    return data;
  },
  updateTeam: async (id, teamData) => {
    const { data } = await API.put(`/teams/${id}`, teamData);
    return data;
  },
  deleteTeam: async (id) => {
    const { data } = await API.delete(`/teams/${id}`);
    return data;
  },
  getTeamsByTournament: async (tournamentId) => {
    const { data } = await API.get(`/teams/tournament/${tournamentId}`);
    return data;
  },
};
