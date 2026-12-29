import api from './api';
import {
  LoginCredentials,
  NewOrganizationData,
  RegisterData,
  InviteData,
  AuthResponse,
  ApiResponse,
  Session,
  User,
  UserRole,
} from '../types';

export const authService = {
  login: async (credentials: LoginCredentials): Promise<ApiResponse<AuthResponse>> => {
    const response = await api.post('/auth/login', credentials);
    return response.data;
  },

  register: async (data: NewOrganizationData): Promise<ApiResponse<AuthResponse>> => {
    const response = await api.post('/auth/register', data);
    return response.data;
  },

  registerViaInvite: async (data: RegisterData): Promise<ApiResponse<AuthResponse>> => {
    const response = await api.post('/auth/register-via-invite', data);
    return response.data;
  },

  createInvite: async (data: InviteData): Promise<ApiResponse<{ invite: { id: string; email: string; role: UserRole; expiresAt: string }; inviteLink: string }>> => {
    const response = await api.post('/auth/invite', data);
    return response.data;
  },

  renewInvite: async (id: string): Promise<ApiResponse<{ inviteLink: string; expiresAt: string }>> => {
    const response = await api.post(`/auth/invites/${id}/renew`);
    return response.data;
  },

  cancelInvite: async (id: string): Promise<ApiResponse> => {
    const response = await api.delete(`/auth/invites/${id}`);
    return response.data;
  },

  getSessions: async (): Promise<ApiResponse<Session[]>> => {
    const response = await api.get('/auth/sessions');
    return response.data;
  },

  endSession: async (id: string): Promise<ApiResponse> => {
    const response = await api.delete(`/auth/sessions/${id}`);
    return response.data;
  },

  endOtherSessions: async (): Promise<ApiResponse<{ ended: number }>> => {
    const response = await api.delete('/auth/sessions');
    return response.data;
  },

  validateInvite: async (token: string): Promise<ApiResponse<{ email: string; role: UserRole; expiresAt: string }>> => {
    const response = await api.get(`/auth/validate-invite/${token}`);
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
