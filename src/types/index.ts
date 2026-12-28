export enum UserRole {
  ADMIN = 'ADMIN',
  MANAGER = 'MANAGER',
  STAFF = 'STAFF',
}

export enum UserStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
}

export enum ProjectStatus {
  ACTIVE = 'ACTIVE',
  ARCHIVED = 'ARCHIVED',
  DELETED = 'DELETED',
}

export interface User {
  id: string;
  _id?: string;
  name: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  invitedAt: string;
  createdAt: string;
  updatedAt?: string;
}

export interface Project {
  id: string;
  _id?: string;
  name: string;
  description: string;
  status: ProjectStatus;
  isDeleted: boolean;
  createdBy: User | string;
  createdAt: string;
  updatedAt: string;
}

export interface Invite {
  id: string;
  _id?: string;
  email: string;
  role: UserRole;
  expiresAt: string;
  acceptedAt?: string | null;
  cancelledAt?: string | null;
  createdBy: User | string;
  createdAt: string;
}

export interface AuthResponse {
  user: User;
  accessToken: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  token: string;
  name: string;
  password: string;
}

export interface InviteData {
  email: string;
  role: UserRole;
}

export interface CreateProjectData {
  name: string;
  description?: string;
}

export interface UpdateProjectData {
  name?: string;
  description?: string;
  status?: ProjectStatus;
}

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: PaginationMeta;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  message?: string;
  data?: T;
  errors?: Array<{ field: string; message: string }>;
}

export interface QueryParams {
  page?: number;
  limit?: number;
  search?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface UserQueryParams extends QueryParams {
  role?: UserRole;
  status?: UserStatus;
}

export interface ProjectQueryParams extends QueryParams {
  status?: ProjectStatus;
  includeDeleted?: boolean;
}

export interface InviteQueryParams extends QueryParams {
  status?: 'pending' | 'accepted' | 'expired' | 'cancelled';
}

export interface Session {
  id: string;
  ipAddress?: string;
  userAgent?: string;
  signedInAt: string;
  lastUsedAt: string;
  isCurrent: boolean;
}

export const AUDIT_ACTIONS = {
  USER_LOGIN: 'Signed in',
  USER_LOGOUT: 'Signed out',
  USER_CREATED: 'Account created',
  USER_UPDATED: 'User updated',
  USER_ROLE_CHANGED: 'Role changed',
  USER_STATUS_CHANGED: 'Status changed',
  INVITE_CREATED: 'Invite created',
  INVITE_ACCEPTED: 'Invite accepted',
  INVITE_RENEWED: 'Invite link renewed',
  INVITE_CANCELLED: 'Invite cancelled',
  SESSION_ENDED: 'Session ended',
  PROJECT_CREATED: 'Project created',
  PROJECT_UPDATED: 'Project updated',
  PROJECT_DELETED: 'Project deleted',
} as const;

export type AuditAction = keyof typeof AUDIT_ACTIONS;

export interface AuditLog {
  _id: string;
  action: AuditAction;
  userId?: { _id: string; name: string; email: string } | null;
  targetType?: string;
  details?: Record<string, unknown>;
  ipAddress?: string;
  createdAt: string;
}

export interface AuditLogQueryParams {
  page?: number;
  limit?: number;
  action?: AuditAction;
  user?: string;
  from?: string;
  to?: string;
}
