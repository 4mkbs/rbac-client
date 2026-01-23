import api from './api';
import {
  LoginCredentials,
  RegisterData,
  InviteData,
  AuthResponse,
  ApiResponse,
  User,
  UserRole,
} from '../types';

export const authService = {
  login: async (credentials: LoginCredentials): Promise<ApiResponse<AuthResponse>> => {
    const response = await api.post('/auth/login', credentials);
    return response.data;
  },

  registerViaInvite: async (data: RegisterData): Promise<ApiResponse<AuthResponse>> => {
    const response = await api.post('/auth/register-via-invite', data);
    return response.data;
  },

  createInvite: async (data: InviteData): Promise<ApiResponse<{ invite: { id: string; email: string; role: UserRole; token: string; expiresAt: string }; inviteLink: string }>> => {
    const response = await api.post('/auth/invite', data);
    return response.data;
  },

  validateInvite: async (token: string): Promise<ApiResponse<{ email: string; role: UserRole; expiresAt: string }>> => {
    const response = await api.get(`/auth/validate-invite/${token}`);
    return response.data;
  },

  refreshToken: async (refreshToken: string): Promise<ApiResponse<{ accessToken: string; refreshToken: string }>> => {
    const response = await api.post('/auth/refresh-token', { refreshToken });
    return response.data;
  },

  logout: async (): Promise<ApiResponse> => {
    const response = await api.post('/auth/logout');
    return response.data;
  },

  getMe: async (): Promise<ApiResponse<{ user: User }>> => {
    const response = await api.get('/auth/me');
    return response.data;
  },
};
