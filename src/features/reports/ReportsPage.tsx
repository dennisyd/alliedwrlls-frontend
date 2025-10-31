import { useEffect, useState } from 'react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, BarChart, Bar } from 'recharts';

import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { DataTable } from '@/components/ui/DataTable';
import { formatCurrency } from '@/utils/format';
import {
  downloadPurchaseOrdersByMonthCsv,
  downloadSpendByVendorCsv,
  fetchPurchaseOrdersByMonthReport,
  fetchSpendByVendorReport
} from './api';

export const ReportsPage = () => {
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [vendorSpend, setVendorSpend] = useState<
    Array<{ vendorId: string; vendorName: string; total: number; count: number }>
  >([]);
  const [poByMonth, setPoByMonth] = useState<Array<{ month: number; total: number; count: number }>>([]);
  const [year, setYear] = useState(new Date().getFullYear());

  useEffect(() => {
    const load = async () => {
      const [spendResponse, monthResponse] = await Promise.all([
        fetchSpendByVendorReport({ from, to }),
        fetchPurchaseOrdersByMonthReport({ year })
      ]);
      setVendorSpend(spendResponse.rows);
      setPoByMonth(monthResponse.rows);
    };
    load();
  }, [from, to, year]);

  const handleDownloadVendorCsv = async () => {
    const csv = await downloadSpendByVendorCsv({ from, to });
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'spend-by-vendor.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadMonthCsv = async () => {
    const csv = await downloadPurchaseOrdersByMonthCsv({ year });
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'purchase-orders-by-month.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Reports</h1>
        <p className="text-sm text-slate-500">
          Analyze spend by vendor and purchase order cadence over time.
        </p>
      </div>

      <Card
        title="Spend by vendor"
        description="Compare vendor performance across a given date range."
        actions={
          <Button variant="secondary" onClick={handleDownloadVendorCsv}>
            Export CSV
          </Button>
        }
      >
        <div className="flex flex-wrap gap-3 pb-4">
          <div>
            <label className="text-xs font-medium text-slate-500">From</label>
            <Input type="date" value={from} onChange={(event) => setFrom(event.target.value)} />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-500">To</label>
            <Input type="date" value={to} onChange={(event) => setTo(event.target.value)} />
          </div>
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="max-h-80 overflow-y-auto rounded-lg border border-slate-200">
            <DataTable
              data={vendorSpend}
              columns={[
                { key: 'vendorName', header: 'Vendor' },
                {
                  key: 'total',
                  header: 'Spend',
                  render: (row) => formatCurrency(row.total)
                },
                { key: 'count', header: 'POs' }
              ]}
              emptyMessage="No vendor spend data in this range."
            />
          </div>
          <ResponsiveContainer width="100%" height={320}>
            <BarChart data={vendorSpend}>
              <XAxis dataKey="vendorName" tick={{ fontSize: 12 }} />
              <YAxis tickFormatter={(value) => `$${(value / 1000).toFixed(0)}k`} />
              <Tooltip formatter={(value: number) => formatCurrency(value)} />
              <Bar dataKey="total" fill="#0d9488" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <Card
        title="Purchase orders by month"
        description="Track total spend and order count per month."
        actions={
          <div className="flex items-center gap-2">
            <Input
              type="number"
              value={year}
              onChange={(event) => setYear(Number(event.target.value))}
              className="w-24"
            />
            <Button variant="secondary" onClick={handleDownloadMonthCsv}>
              Export CSV
            </Button>
          </div>
        }
      >
        <ResponsiveContainer width="100%" height={320}>
          <LineChart data={poByMonth}>
            <XAxis dataKey="month" />
            <YAxis yAxisId="left" tickFormatter={(value) => `$${(value / 1000).toFixed(0)}k`} />
            <YAxis yAxisId="right" orientation="right" />
            <Tooltip
              formatter={(value: number, name) =>
                name === 'total' ? formatCurrency(value) : `${value} POs`
              }
            />
            <Line
              yAxisId="left"
              type="monotone"
              dataKey="total"
              stroke="#0d9488"
              strokeWidth={2}
              dot={{ r: 3 }}
            />
            <Line
              yAxisId="right"
              type="monotone"
              dataKey="count"
              stroke="#334155"
              strokeWidth={2}
              dot={{ r: 3 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </Card>
    </div>
  );
};
