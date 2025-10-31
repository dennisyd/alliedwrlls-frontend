import { apiClient } from '@/lib/api-client';
import type { PaginatedResponse, PurchaseOrder } from '@/types/api';

export const fetchPurchaseOrders = (params: {
  status?: string;
  vendorId?: string;
  companyId?: string;
  page?: number;
  limit?: number;
  q?: string;
}) =>
  apiClient.get<PaginatedResponse<PurchaseOrder>>('/pos', {
    params
  });

export const fetchPurchaseOrder = (id: string) =>
  apiClient.get<{ purchaseOrder: PurchaseOrder }>(`/pos/${id}`);

export const createPurchaseOrderApi = (payload: unknown) =>
  apiClient.post<{ purchaseOrder: PurchaseOrder }>('/pos', payload);

export const updatePurchaseOrderApi = (id: string, payload: unknown) =>
  apiClient.patch<{ purchaseOrder: PurchaseOrder }>(`/pos/${id}`, payload);

export const clonePurchaseOrderApi = (id: string) =>
  apiClient.post<{ purchaseOrder: PurchaseOrder }>(`/pos/${id}/clone`);

export const generatePurchaseOrderPdfApi = (id: string) =>
  apiClient.post<{ purchaseOrder: PurchaseOrder }>(`/pos/${id}/generate-pdf`, undefined, {
    headers: {
      'Idempotency-Key': crypto.randomUUID()
    }
  });
