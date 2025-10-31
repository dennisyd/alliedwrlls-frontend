import { apiClient } from '@/lib/api-client';

export interface MetricsOverview {
  range: string;
  countPOs: number;
  sumSpend: number;
  avgPO: number;
  itemsAdded: number;
  topVendors: Array<{
    vendorId: string;
    vendorName: string;
    spend: number;
  }>;
}

export const fetchOverviewMetrics = (range: string) =>
  apiClient.get<{ metrics: MetricsOverview }>('/metrics/overview', { params: { range } });
