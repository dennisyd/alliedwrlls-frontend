import { apiClient } from '@/lib/api-client';
import type { Company, PaginatedResponse, User } from '@/types/api';

export const fetchCompanies = () =>
  apiClient.get<{ companies: Company[] }>('/companies');

export const createCompanyApi = (payload: unknown) =>
  apiClient.post<{ company: Company }>('/companies', payload);

export const updateCompanyApi = (id: string, payload: unknown) =>
  apiClient.patch<{ company: Company }>(`/companies/${id}`, payload);

export const fetchUsersApi = (params?: { page?: number; limit?: number }) =>
  apiClient.get<PaginatedResponse<User>>('/users', { params });

export const updateUserApi = (id: string, payload: unknown) =>
  apiClient.patch<{ user: User }>(`/users/${id}`, payload);
