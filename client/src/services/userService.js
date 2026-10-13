import API from './api';

export const userService = {
  getUsers: async () => {
    const { data } = await API.get('/users');
    return data;
  },
  updateUserRole: async (id, role) => {
    const { data } = await API.put(`/users/${id}/role`, { role });
    return data;
  },
  deleteUser: async (id) => {
    const { data } = await API.delete(`/users/${id}`);
    return data;
  },
  getStats: async () => {
    const { data } = await API.get('/stats');
    return data;
  },
};
