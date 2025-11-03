import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || '/api';

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/';
    }
    return Promise.reject(error);
  }
);

// Auth
export const login = (username: string, password: string) =>
  api.post('/auth/login', { username, password });

export const getCurrentUser = () => api.get('/auth/me');

export const registerUser = (userData: any) =>
  api.post('/auth/register', userData);

export const getUsers = () => api.get('/auth/users');

// Properties
export const getProperties = () => api.get('/properties');

export const getProperty = (id: number) => api.get(`/properties/${id}`);

export const createProperty = (data: any) => api.post('/properties', data);

export const updateProperty = (id: number, data: any) =>
  api.put(`/properties/${id}`, data);

export const deleteProperty = (id: number) => api.delete(`/properties/${id}`);

export const getPropertyUnits = (id: number) =>
  api.get(`/properties/${id}/units`);

export const createUnit = (propertyId: number, data: any) =>
  api.post(`/properties/${propertyId}/units`, data);

export const updateUnit = (propertyId: number, unitId: number, data: any) =>
  api.put(`/properties/${propertyId}/units/${unitId}`, data);

export const deleteUnit = (propertyId: number, unitId: number) =>
  api.delete(`/properties/${propertyId}/units/${unitId}`);

// Tenants
export const getTenants = () => api.get('/tenants');

export const getTenant = (id: number) => api.get(`/tenants/${id}`);

export const createTenant = (data: any) => api.post('/tenants', data);

export const updateTenant = (id: number, data: any) =>
  api.put(`/tenants/${id}`, data);

export const terminateLease = (id: number, unitId: number) =>
  api.post(`/tenants/${id}/terminate`, { unit_id: unitId });

export const getTenantPayments = (id: number) =>
  api.get(`/tenants/${id}/payments`);

export const recordPayment = (tenantId: number, data: any) =>
  api.post(`/tenants/${tenantId}/payments`, data);

// Issues
export const getIssues = (params?: any) => api.get('/issues', { params });

export const getIssue = (id: number) => api.get(`/issues/${id}`);

export const createIssue = (data: any) => api.post('/issues', data);

export const updateIssue = (id: number, data: any) =>
  api.put(`/issues/${id}`, data);

export const resolveIssue = (id: number, resolution: string, cost?: number) =>
  api.post(`/issues/${id}/resolve`, { resolution, cost });

export const escalateIssue = (id: number) =>
  api.post(`/issues/${id}/escalate`);

export const deleteIssue = (id: number) => api.delete(`/issues/${id}`);

// BPR
export const getBPRSessions = () => api.get('/bpr/sessions');

export const getBPRSession = (id: number) => api.get(`/bpr/sessions/${id}`);

export const createBPRSession = (data: any) => api.post('/bpr/sessions', data);

export const updateBPRSession = (id: number, data: any) =>
  api.put(`/bpr/sessions/${id}`, data);

export const addBPRItem = (sessionId: number, data: any) =>
  api.post(`/bpr/sessions/${sessionId}/items`, data);

export const updateBPRItem = (id: number, data: any) =>
  api.put(`/bpr/items/${id}`, data);

export const getBPRDashboard = () => api.get('/bpr/dashboard/current');

// Metrics
export const getPortfolioMetrics = () => api.get('/metrics/portfolio');

export const getPropertyMetrics = (id: number) =>
  api.get(`/metrics/property/${id}`);

export const getCollectionRate = () => api.get('/metrics/collection-rate');

export const getMaintenanceCosts = (params?: any) =>
  api.get('/metrics/maintenance-costs', { params });

export const getTenantStatus = () => api.get('/metrics/tenant-status');

export default api;
