import API from './api';

export const tournamentService = {
  getTournaments: async (params = {}) => {
    const { data } = await API.get('/tournaments', { params });
    return data;
  },
  getTournamentById: async (id) => {
    const { data } = await API.get(`/tournaments/${id}`);
    return data;
  },
  createTournament: async (tourneyData) => {
    const { data } = await API.post('/tournaments', tourneyData);
    return data;
  },
  updateTournament: async (id, tourneyData) => {
    const { data } = await API.put(`/tournaments/${id}`, tourneyData);
    return data;
  },
  deleteTournament: async (id) => {
    const { data } = await API.delete(`/tournaments/${id}`);
    return data;
  },
  getTournamentOverview: async (id) => {
    const { data } = await API.get(`/tournaments/${id}/overview`);
    return data;
  },
  getTournamentTeams: async (id) => {
    const { data } = await API.get(`/tournaments/${id}/teams`);
    return data;
  },
  getTournamentPlayers: async (id) => {
    const { data } = await API.get(`/tournaments/${id}/players`);
    return data;
  },
  getTournamentMatches: async (id) => {
    const { data } = await API.get(`/tournaments/${id}/matches`);
    return data;
  },
  getTournamentResults: async (id) => {
    const { data } = await API.get(`/tournaments/${id}/results`);
    return data;
  },
  getTournamentPointsTable: async (id) => {
    const { data } = await API.get(`/tournaments/${id}/points-table`);
    return data;
  },
};
