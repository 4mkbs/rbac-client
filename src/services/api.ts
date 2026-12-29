import axios, { AxiosInstance, AxiosError, InternalAxiosRequestConfig } from 'axios';
import { store } from '../store';
import { logout, setCredentials } from '../store/slices/authSlice';
import { ApiResponse, AuthResponse } from '../types';

// Always the same origin, so the refresh cookie is first-party. Vite forwards
// /api in development (vite.config.ts) and Vercel in production (vercel.json).
const API_URL = '/api';

const api: AxiosInstance = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = store.getState().auth.accessToken;

    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

const requestNewSession = async (): Promise<string> => {
  const response = await axios.post<ApiResponse<AuthResponse>>(
    `${API_URL}/auth/refresh-token`,
    null,
    { withCredentials: true }
  );
  const session = response.data.data!;
  store.dispatch(setCredentials(session));
  return session.accessToken;
};

let pendingRefresh: Promise<string> | null = null;

/**
 * Get a new access token using the refresh cookie.
 * A refresh token works only once, so requests in this tab share one call and
 * the lock makes other tabs wait for the new cookie.
 */
export const refreshSession = (): Promise<string> => {
  if (pendingRefresh) return pendingRefresh;

  const refresh = async (): Promise<string> =>
    navigator.locks
      ? navigator.locks.request('auth-refresh', requestNewSession)
      : requestNewSession();

  pendingRefresh = refresh().finally(() => {
    pendingRefresh = null;
  });
  return pendingRefresh;
};

// A 401 from these means wrong credentials, not an expired access token
const PUBLIC_AUTH_ROUTES = ['/auth/login', '/auth/register', '/auth/register-via-invite'];

// Response interceptor to handle token refresh
api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as
      | (InternalAxiosRequestConfig & { _retry?: boolean })
      | undefined;

    if (
      error.response?.status !== 401 ||
      !originalRequest ||
      originalRequest._retry ||
      PUBLIC_AUTH_ROUTES.includes(originalRequest.url ?? '')
    ) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    try {
      await refreshSession();
    } catch (refreshError) {
      const status = (refreshError as AxiosError).response?.status;
      // Keep the user signed in through network and server errors
      if (status === 401 || status === 403) {
        store.dispatch(logout());
      }
      return Promise.reject(refreshError);
    }

    return api(originalRequest);
  }
);

export default api;
