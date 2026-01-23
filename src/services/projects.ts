import api from './api';
import {
  Project,
  CreateProjectData,
  UpdateProjectData,
  ApiResponse,
  PaginatedResponse,
  ProjectQueryParams,
} from '../types';

export const projectService = {
  getProjects: async (params?: ProjectQueryParams): Promise<ApiResponse<Project[]> & { pagination?: PaginatedResponse<Project>['pagination'] }> => {
    const response = await api.get('/projects', { params });
    return response.data;
  },

  getProjectById: async (id: string): Promise<ApiResponse<Project>> => {
    const response = await api.get(`/projects/${id}`);
    return response.data;
  },

  createProject: async (data: CreateProjectData): Promise<ApiResponse<Project>> => {
    const response = await api.post('/projects', data);
    return response.data;
  },

  updateProject: async (id: string, data: UpdateProjectData): Promise<ApiResponse<Project>> => {
    const response = await api.patch(`/projects/${id}`, data);
    return response.data;
  },

  deleteProject: async (id: string): Promise<ApiResponse> => {
    const response = await api.delete(`/projects/${id}`);
    return response.data;
  },

  restoreProject: async (id: string): Promise<ApiResponse<Project>> => {
    const response = await api.patch(`/projects/${id}/restore`);
    return response.data;
  },
};
