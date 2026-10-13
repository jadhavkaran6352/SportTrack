import API from './api';

export const authService = {
  login: async (email, password) => {
    const { data } = await API.post('/auth/login', { email, password });
    return data;
  },
  register: async (name, email, password) => {
    const { data } = await API.post('/auth/register', { name, email, password });
    return data;
  },
  getMe: async () => {
    const { data } = await API.get('/auth/me');
    return data;
  },
};
