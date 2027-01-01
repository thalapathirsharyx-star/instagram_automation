import api from '../lib/axios';
import type { ApiResponse } from '../models/crm.models';

export const listBroadcasts = async (
  params?: {
    page?: number;
    limit?: number;
    search?: string;
    status?: string;
  },
  signal?: AbortSignal,
): Promise<ApiResponse<any[]>> => {
  const response = await api.get<ApiResponse<any[]>>('/Broadcast/List', {
    params: params
      ? {
          page: params.page ?? 1,
          limit: params.limit ?? 10,
          ...(params.search?.trim() ? { search: params.search.trim() } : {}),
          ...(params.status && params.status !== 'all' ? { status: params.status } : {}),
        }
      : undefined,
    signal,
  });
  return response.data;
};

export const getBroadcast = async (id: string): Promise<ApiResponse<any>> => {
  const response = await api.get<ApiResponse<any>>(`/Broadcast/${id}`);
  return response.data;
};

export const createBroadcast = async (data: any): Promise<ApiResponse<any>> => {
  const response = await api.post<ApiResponse<any>>('/Broadcast/Create', data);
  return response.data;
};

export const updateBroadcast = async (id: string, data: any): Promise<ApiResponse<any>> => {
  const response = await api.put<ApiResponse<any>>(`/Broadcast/Update/${id}`, data);
  return response.data;
};

export const deleteBroadcast = async (id: string): Promise<ApiResponse<any>> => {
  const response = await api.delete<ApiResponse<any>>(`/Broadcast/Delete/${id}`);
  return response.data;
};

export const getAudienceCount = async (filters: any): Promise<ApiResponse<number>> => {
  const response = await api.post<ApiResponse<number>>('/Broadcast/AudienceCount', { filters });
  return response.data;
};

export const sendBroadcast = async (id: string): Promise<ApiResponse<any>> => {
  const response = await api.post<ApiResponse<any>>(`/Broadcast/Send/${id}`);
  return response.data;
};
