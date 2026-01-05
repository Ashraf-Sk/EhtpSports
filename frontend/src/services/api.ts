import axios from 'axios';
import { User, Match, Field, MatchPlayer, Notification, CreateMatchInput, Message, Rating, CreateRatingInput } from '../types';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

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

// Handle token expiration
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth
export const authAPI = {
  signup: (data: { email: string; password: string; name: string }) =>
    api.post<{ user: User; token: string }>('/auth/signup', data),
  login: (data: { email: string; password: string }) =>
    api.post<{ user: User; token: string }>('/auth/login', data),
  logout: () => api.post('/auth/logout'),
  getMe: () => api.get<{ user: User }>('/auth/me'),
};

// Matches
export const matchesAPI = {
  getAll: (params?: { sport?: string; date?: string; location?: string; skill_level?: string }) =>
    api.get<{ matches: Match[] }>('/matches', { params }),
  getById: (id: string) => api.get<{ match: Match }>(`/matches/${id}`),
  create: (data: CreateMatchInput) => api.post<{ match: Match }>('/matches', data),
  update: (id: string, data: Partial<CreateMatchInput>) =>
    api.put<{ match: Match }>(`/matches/${id}`, data),
  cancel: (id: string, reason?: string) =>
    api.delete<{ match: Match }>(`/matches/${id}`, { data: { reason } }),
  join: (id: string) => api.post<{ isWaitingList: boolean }>(`/matches/${id}/join`),
  leave: (id: string) => api.post(`/matches/${id}/leave`),
  getPlayers: (id: string) => api.get<{ players: MatchPlayer[] }>(`/matches/${id}/players`),
};

// Users
export const usersAPI = {
  getById: (id: string) => api.get<{ user: User }>(`/users/${id}`),
  update: (id: string, data: Partial<User>) => api.put<{ user: User }>(`/users/${id}`, data),
  updateProfile: (data: Partial<User>) => {
    const userId = JSON.parse(localStorage.getItem('user') || '{}').id;
    return api.put<{ user: User }>(`/users/${userId}`, data);
  },
  getMatches: (id: string) => api.get<{ upcoming: Match[]; past: Match[] }>(`/users/${id}/matches`),
  getStats: (id: string) => api.get(`/users/${id}/stats`),
};

// Fields
export const fieldsAPI = {
  getAll: (sport?: string) => api.get<{ fields: Field[] }>('/fields', { params: { sport } }),
  getAvailability: (id: string, date: string, time: string) =>
    api.get(`/fields/${id}/availability`, { params: { date, time } }),
  checkConflicts: (date: string, time: string) =>
    api.get<{ conflicts: any[] }>(`/fields/conflicts/${date}/${time}`),
};

// Notifications
export const notificationsAPI = {
  getAll: () => api.get<{ notifications: Notification[] }>('/notifications'),
  markAsRead: (id: string) => api.put<{ notification: Notification }>(`/notifications/${id}/read`),
  delete: (id: string) => api.delete(`/notifications/${id}`),
};

// Messages (Chat)
export const messagesAPI = {
  getByMatchId: (matchId: string, limit?: number) =>
    api.get<{ messages: Message[] }>(`/messages/${matchId}`, { params: { limit } }),
  create: (matchId: string, message: string) =>
    api.post<{ message: Message }>(`/messages/${matchId}`, { message }),
};

// Ratings
export const ratingsAPI = {
  getByUserId: (userId: string) => api.get<{ ratings: Rating[] }>(`/ratings/users/${userId}`),
  getAverageByUserId: (userId: string) => api.get<{ average_rating: number; rating_count: number }>(`/ratings/users/${userId}/average`),
  getByMatchId: (matchId: string) => api.get<{ ratings: Rating[] }>(`/ratings/matches/${matchId}`),
  create: (matchId: string, data: CreateRatingInput) => api.post<{ rating: Rating }>(`/ratings/matches/${matchId}`, data),
  update: (id: string, data: Partial<CreateRatingInput>) => api.put<{ rating: Rating }>(`/ratings/${id}`, data),
  delete: (id: string) => api.delete(`/ratings/${id}`),
};

export default api;

