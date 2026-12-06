const API_BASE = 'http://127.0.0.1:5000/api';

export const getAuthToken = () => localStorage.getItem('agrismart_token');

export const apiRequest = async (endpoint, options = {}) => {
  const token = getAuthToken();
  const headers = {
    ...options.headers
  };

  // If not FormData, set Content-Type to application/json
  if (!(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers
  });

  const contentType = response.headers.get('content-type');
  if (contentType && contentType.includes('application/pdf')) {
    if (!response.ok) {
      throw new Error('Failed to generate PDF document');
    }
    return response.blob();
  }

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || data.message || 'API request failed');
  }
  return data;
};

export const api = {
  // Crops
  recommendCrop: (params) => apiRequest('/crops/recommend', { method: 'POST', body: JSON.stringify(params) }),
  getCropHistory: () => apiRequest('/crops/history'),
  deleteCropHistory: (id) => apiRequest('/crops/history/' + id, { method: 'DELETE' }),

  // Soil
  analyzeSoil: (params) => apiRequest('/soil/analyze', { method: 'POST', body: JSON.stringify(params) }),
  getSoilHistory: () => apiRequest('/soil/history'),

  // Fertilizer
  recommendFertilizer: (params) => apiRequest('/fertilizer/recommend', { method: 'POST', body: JSON.stringify(params) }),

  // Disease
  predictDisease: (formData) => apiRequest('/disease/predict', { method: 'POST', body: formData }),
  getDiseaseHistory: () => apiRequest('/disease/history'),

  // Weather
  getCurrentWeather: (location) => apiRequest(`/weather/current?location=${encodeURIComponent(location)}`),
  getWeatherForecast: (location) => apiRequest(`/weather/forecast?location=${encodeURIComponent(location)}`),

  // Chat
  sendChatMessage: (question, language) => apiRequest('/chat', { method: 'POST', body: JSON.stringify({ question, language }) }),
  getChatHistory: () => apiRequest('/chat/history'),
  clearChatHistory: () => apiRequest('/chat/history', { method: 'DELETE' }),

  // Farms
  getFarms: () => apiRequest('/farms'),
  createFarm: (data) => apiRequest('/farms', { method: 'POST', body: JSON.stringify(data) }),
  updateFarm: (id, data) => apiRequest(`/farms/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteFarm: (id) => apiRequest(`/farms/${id}`, { method: 'DELETE' }),

  // Tasks
  getTasks: (status) => apiRequest(status ? `/tasks?status=${status}` : '/tasks'),
  createTask: (data) => apiRequest('/tasks', { method: 'POST', body: JSON.stringify(data) }),
  updateTask: (id, data) => apiRequest(`/tasks/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteTask: (id) => apiRequest(`/tasks/${id}`, { method: 'DELETE' }),
  generateCropSchedule: (data) => apiRequest('/tasks/generate-schedule', { method: 'POST', body: JSON.stringify(data) }),

  // Articles
  getArticles: (category, search, language) => {
    const params = new URLSearchParams();
    if (category) params.append('category', category);
    if (search) params.append('search', search);
    if (language) params.append('language', language);
    return apiRequest(`/articles?${params.toString()}`);
  },
  getArticleDetail: (id) => apiRequest(`/articles/${id}`),
  toggleSaveArticle: (id) => apiRequest(`/articles/${id}/save`, { method: 'POST' }),
  getSavedArticles: () => apiRequest('/articles/saved'),
  createArticle: (data) => apiRequest('/articles', { method: 'POST', body: JSON.stringify(data) }),

  // PDF Reports
  downloadSoilPDF: async (id) => {
    const blob = await apiRequest(`/reports/soil/${id}/pdf`);
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `AgriSmart_Soil_Report_${id}.pdf`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  },
  downloadCropPDF: async (id) => {
    const blob = await apiRequest(`/reports/crop/${id}/pdf`);
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `AgriSmart_Crop_Advisory_${id}.pdf`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  },

  // Admin
  getAdminStats: () => apiRequest('/admin/statistics'),
  getAdminUsers: () => apiRequest('/admin/users'),
  updateUserRole: (id, role) => apiRequest(`/admin/users/${id}/role`, { method: 'PUT', body: JSON.stringify({ role }) }),

  // Auth & Profile
  updateProfile: (data) => apiRequest('/auth/profile', { method: 'PUT', body: JSON.stringify(data) }),
  changePassword: (data) => apiRequest('/auth/change-password', { method: 'PUT', body: JSON.stringify(data) }),

  // A* Smart Route Finder
  getVillages: () => apiRequest('/routes/villages'),
  getAgriServices: (category) => apiRequest(`/routes/services${category ? `?category=${category}` : ''}`),
  calculateAStarRoute: (params) => apiRequest('/routes/calculate', { method: 'POST', body: JSON.stringify(params) }),
  getRouteHistory: () => apiRequest('/routes/history'),

  // Irrigation Advisory
  calculateIrrigation: (params) => apiRequest('/irrigation/calculate', { method: 'POST', body: JSON.stringify(params) }),
  getIrrigationHistory: () => apiRequest('/irrigation/history'),

  // Market Prices
  getMarketPrices: (filters = {}) => {
    const params = new URLSearchParams();
    if (filters.crop) params.append('crop', filters.crop);
    if (filters.district) params.append('district', filters.district);
    if (filters.search) params.append('search', filters.search);
    return apiRequest(`/markets?${params.toString()}`);
  }
};

