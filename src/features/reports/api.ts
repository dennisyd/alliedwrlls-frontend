import { apiClient } from '@/lib/api-client';

export const fetchSpendByVendorReport = (params: {
  from?: string;
  to?: string;
  vendorId?: string;
}) => apiClient.get<{ rows: Array<{ vendorId: string; vendorName: string; total: number; count: number }> }>(
  '/reports/spend-by-vendor',
  { params: { ...params, format: 'json' } }
);

export const downloadSpendByVendorCsv = (params: {
  from?: string;
  to?: string;
  vendorId?: string;
}) =>
  apiClient.get<string>('/reports/spend-by-vendor', {
    params: { ...params, format: 'csv' },
    headers: { Accept: 'text/csv' }
  });

export const fetchPurchaseOrdersByMonthReport = (params: { year: number }) =>
  apiClient.get<{ rows: Array<{ month: number; total: number; count: number }> }>('/reports/pos-by-month', {
    params: { ...params, format: 'json' }
  });

export const downloadPurchaseOrdersByMonthCsv = (params: { year: number }) =>
  apiClient.get<string>('/reports/pos-by-month', {
    params: { ...params, format: 'csv' },
    headers: { Accept: 'text/csv' }
  });
