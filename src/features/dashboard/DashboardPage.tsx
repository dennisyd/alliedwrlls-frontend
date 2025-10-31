import { useEffect, useState } from 'react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';

import { Card } from '@/components/ui/Card';
import { Select } from '@/components/ui/Select';
import { formatCurrency } from '@/utils/format';
import { fetchOverviewMetrics, MetricsOverview } from './api';

const RANGE_OPTIONS = [
  { value: 'last_30d', label: 'Last 30 days' },
  { value: 'last_90d', label: 'Last 90 days' },
  { value: 'this_month', label: 'This month' }
];

export const DashboardPage = () => {
  const [range, setRange] = useState('last_30d');
  const [metrics, setMetrics] = useState<MetricsOverview | null>(null);
  const [isLoading, setLoading] = useState(false);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const response = await fetchOverviewMetrics(range);
        setMetrics(response.metrics);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [range]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold text-slate-900">Overview</h1>
        <Select
          value={range}
          onChange={(event) => setRange(event.target.value)}
          className="w-48"
        >
          {RANGE_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </Select>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card title="Purchase Orders" description="Total POs in range">
          <p className="text-3xl font-semibold text-slate-900">
            {isLoading ? '—' : metrics?.countPOs ?? 0}
          </p>
        </Card>
        <Card title="Total Spend" description="Sum of grand totals">
          <p className="text-3xl font-semibold text-slate-900">
            {isLoading ? '—' : formatCurrency(metrics?.sumSpend ?? 0)}
          </p>
        </Card>
        <Card title="Average PO" description="Average grand total">
          <p className="text-3xl font-semibold text-slate-900">
            {isLoading ? '—' : formatCurrency(metrics?.avgPO ?? 0)}
          </p>
        </Card>
        <Card title="Items Added" description="Line items created">
          <p className="text-3xl font-semibold text-slate-900">
            {isLoading ? '—' : metrics?.itemsAdded ?? 0}
          </p>
        </Card>
      </div>

      <Card
        title="Top vendors"
        description="Spend concentration across vendors"
        className="h-80"
      >
        {metrics?.topVendors?.length ? (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={metrics.topVendors.map((vendor) => ({
                name: vendor.vendorName,
                spend: vendor.spend
              }))}
              margin={{ top: 16, right: 16, bottom: 8, left: 16 }}
            >
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis tickFormatter={(value) => `$${(value / 1000).toFixed(0)}k`} />
              <Tooltip formatter={(value: number) => formatCurrency(value)} />
              <Bar dataKey="spend" fill="#0d9488" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <p className="text-sm text-slate-500">No vendor data for this range yet.</p>
        )}
      </Card>
    </div>
  );
};
