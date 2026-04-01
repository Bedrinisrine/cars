import axios from 'axios';

function viteApiOrigin() {
  const direct = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');
  if (direct) return direct;
  const base = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');
  return base.replace(/\/api$/i, '');
}

const apiRoot = viteApiOrigin();
const baseURL = apiRoot ? `${apiRoot}/api` : '/api';

const api = axios.create({
  baseURL,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (r) => r,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.dispatchEvent(new Event('auth:logout'));
    }
    return Promise.reject(err);
  }
);

export const auth = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  googleLogin: (idToken) => api.post('/auth/google', { idToken }),
};

export const users = {
  me: () => api.get('/users/me'),
};

export const cars = {
  list: (params) => api.get('/cars', { params }),
  get: (id) => api.get(`/cars/${id}`),
};

export const home = {
  getData: () => api.get('/home'),
};

export const bookings = {
  create: (data) => api.post('/bookings', data),
  my: () => api.get('/bookings/my'),
};

export const admin = {
  createAgency: (data) => api.post('/admin/agencies', data),
  listAgencies: () => api.get('/admin/agencies'),
  getAgency: (id) => api.get(`/admin/agencies/${id}`),
  updateAgency: (id, data) => api.patch(`/admin/agencies/${id}`, data),
  deleteAgency: (id) => api.delete(`/admin/agencies/${id}`),
  listUsers: () => api.get('/admin/users'),
  deleteUser: (id) => api.delete(`/admin/users/${id}`),
  stats: () => api.get('/admin/stats'),
  listPartnerApplications: () => api.get('/admin/partner-applications'),
};

export const agency = {
  getMe: () => api.get('/agency/me'),
  updateMe: (data) => api.patch('/agency/me', data),
  listCars: () => api.get('/agency/cars'),
  getCar: (id) => api.get(`/agency/cars/${id}`),
  createCar: (formData) =>
    api.post('/agency/cars', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  updateCar: (id, formData) =>
    api.put(`/agency/cars/${id}`, formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  deleteCar: (id) => api.delete(`/agency/cars/${id}`),
  listBookings: () => api.get('/agency/bookings'),
};

export const partnerApplications = {
  create: (data) => api.post('/partner-applications', data),
};

export default api;
