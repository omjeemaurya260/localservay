import axios, { type AxiosError, type AxiosInstance } from 'axios';
import type {
  AuthResponse,
  User,
  Report,
  Event,
  AreaSummary,
  Notification,
  AdminStats,
  ReportFilters,
} from '../types';

const TOKEN_KEY = 'nazarlocal_token';

// ─── Axios Instance ───────────────────────────────────────────────────────────

const api: AxiosInstance = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor — inject JWT
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// Response interceptor — handle 401
api.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401 && localStorage.getItem(TOKEN_KEY)) {
      localStorage.removeItem(TOKEN_KEY);
      // Redirect to login (works for both hash and history routers)
      if (typeof window !== 'undefined') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  },
);

// ─── Auth ─────────────────────────────────────────────────────────────────────

export const authApi = {
  register(data: { name: string; email: string; password: string }): Promise<AuthResponse> {
    return api.post<AuthResponse>('/auth/register', data).then((r) => r.data);
  },

  login(data: { email: string; password: string }): Promise<AuthResponse> {
    return api.post<AuthResponse>('/auth/login', data).then((r) => r.data);
  },

  getProfile(): Promise<User> {
    return api.get<User>('/auth/profile').then((r) => r.data);
  },
};

// ─── Reports ──────────────────────────────────────────────────────────────────

export const reportsApi = {
  getReports(filters?: ReportFilters): Promise<{ reports: Report[]; total: number }> {
    return api
      .get<{ reports: Report[]; total: number }>('/reports', { params: filters })
      .then((r) => r.data);
  },

  getNearbyReports(lat: number, lng: number, radius: number = 5): Promise<Report[]> {
    return api
      .get<Report[]>('/reports/nearby', { params: { lat, lng, radius } })
      .then((r) => r.data);
  },

  createReport(data: FormData): Promise<Report> {
    return api
      .post<Report>('/reports', data, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then((r) => r.data);
  },

  getReport(id: string, lat?: number, lng?: number): Promise<Report> {
    return api
      .get<Report>(`/reports/${id}`, { params: { lat, lng } })
      .then((r) => r.data);
  },

  updateReport(id: string, data: Partial<Report>): Promise<Report> {
    return api.patch<Report>(`/reports/${id}`, data).then((r) => r.data);
  },

  deleteReport(id: string): Promise<void> {
    return api.delete(`/reports/${id}`).then(() => undefined);
  },

  confirmReport(id: string): Promise<Report> {
    return api.post<Report>(`/reports/${id}/confirm`).then((r) => r.data);
  },

  disputeReport(id: string): Promise<Report> {
    return api.post<Report>(`/reports/${id}/dispute`).then((r) => r.data);
  },

  resolveReport(id: string): Promise<Report> {
    return api.post<Report>(`/reports/${id}/resolve`).then((r) => r.data);
  },
};

// ─── Events ───────────────────────────────────────────────────────────────────

export const eventsApi = {
  getEvents(lat?: number, lng?: number): Promise<Event[]> {
    return api
      .get<Event[]>('/events', { params: { lat, lng } })
      .then((r) => r.data);
  },

  getEvent(id: string): Promise<Event> {
    return api.get<Event>(`/events/${id}`).then((r) => r.data);
  },

  createEvent(data: Partial<Event>): Promise<Event> {
    return api.post<Event>('/events', data).then((r) => r.data);
  },
};

// ─── Area Summary ─────────────────────────────────────────────────────────────

export const areaSummaryApi = {
  getSummary(lat: number, lng: number, radius: number = 5): Promise<AreaSummary> {
    return api
      .get<AreaSummary>('/area-summary', { params: { lat, lng, radius } })
      .then((r) => r.data);
  },
};

// ─── Alerts ───────────────────────────────────────────────────────────────────

export const alertsApi = {
  getAlerts(): Promise<Report[]> {
    return api.get<Report[]>('/alerts').then((r) => r.data);
  },
};

// ─── Notifications ────────────────────────────────────────────────────────────

export const notificationsApi = {
  getNotifications(): Promise<Notification[]> {
    return api.get<Notification[]>('/notifications').then((r) => r.data);
  },

  markRead(id: string): Promise<void> {
    return api.patch(`/notifications/${id}/read`).then(() => undefined);
  },

  markAllRead(): Promise<void> {
    return api.patch('/notifications/read-all').then(() => undefined);
  },
};

// ─── Admin ────────────────────────────────────────────────────────────────────

export const adminApi = {
  getStats(): Promise<AdminStats> {
    return api.get<AdminStats>('/admin/stats').then((r) => r.data);
  },

  getAllReports(params?: Record<string, unknown>): Promise<{ reports: Report[]; total: number }> {
    return api
      .get<{ reports: Report[]; total: number }>('/admin/reports', { params })
      .then((r) => r.data);
  },

  updateReport(id: string, data: Record<string, unknown>): Promise<Report> {
    return api.patch<Report>(`/admin/reports/${id}`, data).then((r) => r.data);
  },

  flagReport(id: string, reason: string): Promise<void> {
    return api.post(`/admin/reports/${id}/flag`, { reason }).then(() => undefined);
  },

  getUsers(): Promise<User[]> {
    return api.get<User[]>('/admin/users').then((r) => r.data);
  },

  updateUser(id: string, data: Record<string, unknown>): Promise<User> {
    return api.patch<User>(`/admin/users/${id}`, data).then((r) => r.data);
  },
};

export default api;
