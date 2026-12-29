export enum UserRole {
  OWNER = 'OWNER',
  MANAGER = 'MANAGER',
  MEMBER = 'MEMBER',
}

export enum UserStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
}

export const ROLE_LABELS: Record<UserRole, string> = {
  OWNER: 'Owner',
  MANAGER: 'Manager',
  MEMBER: 'Member',
};

export interface User {
  id: string;
  _id?: string;
  name: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  /** Only on the signed-in user. */
  organization?: { id: string; name: string };
  invitedAt: string;
  createdAt: string;
  updatedAt?: string;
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

export interface NewOrganizationData {
  organizationName: string;
  name: string;
  email: string;
  password: string;
}

export interface InviteData {
  email: string;
  role: UserRole;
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
  ORGANIZATION_CREATED: 'Organization created',
  PERSON_ADDED: 'Person added',
  PERSON_UPDATED: 'Person updated',
  PERSON_DELETED: 'Person deleted',
  APP_ADDED: 'App added',
  APP_RENAMED: 'App renamed',
  APP_DELETED: 'App deleted',
  ACCESS_GIVEN: 'Access recorded',
  ACCESS_CHANGED: 'Access changed',
  ACCESS_REMOVED: 'Access removed',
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

export type AccessLevel = 'READ' | 'WRITE' | 'ADMIN';

/** Dates are calendar days as YYYY-MM-DD. */
export interface Person {
  id: string;
  name: string;
  email: string | null;
  jobTitle: string;
  lastDay: string | null;
}

export interface ManagedApp {
  id: string;
  name: string;
}

export interface Grant {
  id: string;
  personId: string;
  appId: string;
  level: AccessLevel;
  endsOn: string | null;
}

export interface AccessMap {
  people: Person[];
  apps: ManagedApp[];
  grants: Grant[];
}

export interface ImportResult {
  applied: boolean;
  newPeople: string[];
  newApps: string[];
  given: number;
  changed: number;
  unchanged: number;
  errors: { row: number; message: string }[];
}
