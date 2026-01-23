import api from './api';
import {
  User,
  UserRole,
  UserStatus,
  ApiResponse,
  PaginatedResponse,
  UserQueryParams,
  Invite,
  InviteQueryParams,
} from '../types';

export const userService = {
  getUsers: async (params?: UserQueryParams): Promise<ApiResponse<User[]> & { pagination?: PaginatedResponse<User>['pagination'] }> => {
    const response = await api.get('/users', { params });
    return response.data;
  },

  getUserById: async (id: string): Promise<ApiResponse<User>> => {
    const response = await api.get(`/users/${id}`);
    return response.data;
  },

  updateUserRole: async (id: string, role: UserRole): Promise<ApiResponse<User>> => {
    const response = await api.patch(`/users/${id}/role`, { role });
    return response.data;
  },

  updateUserStatus: async (id: string, status: UserStatus): Promise<ApiResponse<User>> => {
    const response = await api.patch(`/users/${id}/status`, { status });
    return response.data;
  },

  getInvites: async (params?: InviteQueryParams): Promise<ApiResponse<Invite[]> & { pagination?: PaginatedResponse<Invite>['pagination'] }> => {
    const response = await api.get('/users/invites', { params });
    return response.data;
  },
};
