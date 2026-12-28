import api from './api';
import { ApiResponse, AuditLog, AuditLogQueryParams, PaginationMeta } from '../types';

export const auditLogService = {
  getAuditLogs: async (
    params: AuditLogQueryParams
  ): Promise<ApiResponse<AuditLog[]> & { pagination: PaginationMeta }> => {
    const response = await api.get('/audit-logs', { params });
    return response.data;
  },
};
