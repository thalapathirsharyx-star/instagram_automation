import api from '../lib/axios';
import type { ApiResponse } from '../models/crm.models';

export const getTeamMembers = async (
  params?: {
    page?: number;
    limit?: number;
    search?: string;
    role?: string;
    sortBy?: 'created_on' | 'first_name' | 'email';
    sortOrder?: 'ASC' | 'DESC';
  },
  signal?: AbortSignal,
): Promise<ApiResponse<any[]>> => {
  const response = await api.get<ApiResponse<any[]>>('/Team/List', {
    params: params
      ? {
          page: params.page ?? 1,
          limit: params.limit ?? 10,
          ...(params.search?.trim() ? { search: params.search.trim() } : {}),
          ...(params.role && params.role !== 'all' ? { role: params.role } : {}),
          ...(params.sortBy ? { sortBy: params.sortBy } : {}),
          ...(params.sortOrder ? { sortOrder: params.sortOrder } : {}),
        }
      : undefined,
    signal,
  });
  return response.data;
};

export const addTeamMember = async (data: any): Promise<ApiResponse<any>> => {
  const response = await api.post<ApiResponse<any>>('/Team/Add', data);
  return response.data;
};

export const removeTeamMember = async (id: string): Promise<ApiResponse<any>> => {
  const response = await api.delete<ApiResponse<any>>(`/Team/Remove/${id}`);
  return response.data;
};
