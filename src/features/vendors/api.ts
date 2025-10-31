import { apiClient } from '@/lib/api-client';
import type { PaginatedResponse, Vendor } from '@/types/api';

export const fetchVendors = (params?: {
  query?: string;
  active?: boolean;
  page?: number;
  limit?: number;
}) =>
  apiClient.get<PaginatedResponse<Vendor>>('/vendors', {
    params: {
      ...params,
      active: params?.active ?? true
    }
  });

export const createVendorApi = (payload: unknown) =>
  apiClient.post<{ vendor: Vendor }>('/vendors', payload);

export const updateVendorApi = (id: string, payload: unknown) =>
  apiClient.patch<{ vendor: Vendor }>(`/vendors/${id}`, payload);

export const importVendorsApi = (rows: unknown[]) =>
  apiClient.post<{ summary: { inserted: number } }>('/vendors/import/sheets', { rows });
