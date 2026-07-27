import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
});

// Interceptor para injetar o token JWT
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const login = (data) => api.post('/auth/login', data);
export const register = (data) => api.post('/auth/register', data);
export const getHunterStatus = () => api.get('/hunter/status');
export const resetDiario = () => api.post('/hunter/reset');
export const registrarRefeicao = (data) => api.post('/refeicoes', data);
export const getRefeicoesHoje = () => api.get('/refeicoes/hoje');

export default api;
