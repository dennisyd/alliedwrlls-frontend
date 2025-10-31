import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { DataTable } from '@/components/ui/DataTable';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { usePagination } from '@/hooks/usePagination';
import { formatCurrency, formatDate, formatStatus } from '@/utils/format';
import {
  fetchPurchaseOrders,
  generatePurchaseOrderPdfApi
} from '@/features/purchase-orders/api';
import type { PurchaseOrder } from '@/types/api';

const STATUS_FILTERS = ['ALL', 'DRAFT', 'APPROVED', 'SENT', 'ARCHIVED'] as const;

const statusBadgeVariant = (status: PurchaseOrder['status']) => {
  switch (status) {
    case 'APPROVED':
      return 'success';
    case 'SENT':
      return 'default';
    case 'ARCHIVED':
      return 'warning';
    default:
      return 'default';
  }
};

export const PurchaseOrderListPage = () => {
  const navigate = useNavigate();
  const pagination = usePagination();
  const [statusFilter, setStatusFilter] = useState<(typeof STATUS_FILTERS)[number]>('ALL');
  const [search, setSearch] = useState('');
  const [isLoading, setLoading] = useState(false);
  const [result, setResult] = useState<{ data: PurchaseOrder[]; total: number } | null>(null);
  const [isGenerating, setGenerating] = useState<string | null>(null);

  const fetchData = useMemo(
    () => async () => {
      setLoading(true);
      try {
        const response = await fetchPurchaseOrders({
          page: pagination.page,
          limit: pagination.limit,
          status: statusFilter === 'ALL' ? undefined : statusFilter,
          q: search
        });
        setResult({ data: response.data, total: response.total });
      } finally {
        setLoading(false);
      }
    },
    [pagination.page, pagination.limit, statusFilter, search]
  );

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleGeneratePdf = async (id: string) => {
    setGenerating(id);
    try {
      const response = await generatePurchaseOrderPdfApi(id);
      setResult((prev) =>
        prev
          ? {
              ...prev,
              data: prev.data.map((po) =>
                po.id === id ? response.purchaseOrder : po
              )
            }
          : prev
      );
    } finally {
      setGenerating(null);
    }
  };

  const columns = [
    {
      key: 'poNumber',
      header: 'PO Number'
    },
    {
      key: 'issueDate',
      header: 'Issue Date',
      render: (po: PurchaseOrder) => formatDate(po.issueDate)
    },
    {
      key: 'vendor',
      header: 'Vendor',
      render: (po: PurchaseOrder) => po.vendor?.name ?? '—'
    },
    {
      key: 'grandTotal',
      header: 'Total',
      render: (po: PurchaseOrder) => formatCurrency(po.grandTotal, po.currency)
    },
    {
      key: 'status',
      header: 'Status',
      render: (po: PurchaseOrder) => (
        <Badge variant={statusBadgeVariant(po.status)}>{formatStatus(po.status)}</Badge>
      )
    },
    {
      key: 'actions',
      header: '',
      render: (po: PurchaseOrder) => (
        <div className="flex items-center gap-2">
          <Button variant="ghost" onClick={() => navigate(`/purchase-orders/${po.id}`)}>
            View
          </Button>
          <Button variant="ghost" onClick={() => navigate(`/purchase-orders/${po.id}/edit`)}>
            Edit
          </Button>
          <Button
            variant="ghost"
            onClick={() => handleGeneratePdf(po.id)}
            isLoading={isGenerating === po.id}
          >
            PDF
          </Button>
          {po.pdf?.driveWebViewLink && (
            <a
              className="text-sm text-emerald-600 hover:underline"
              href={po.pdf.driveWebViewLink}
              target="_blank"
              rel="noreferrer"
            >
              Drive
            </a>
          )}
        </div>
      )
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Purchase Orders</h1>
          <p className="text-sm text-slate-500">Track, export, and generate PO deliverables.</p>
        </div>
        <Button onClick={() => navigate('/purchase-orders/new')}>New Purchase Order</Button>
      </div>

      <Card>
        <div className="flex flex-col gap-4 md:flex-row md:items-end">
          <div className="flex flex-1 flex-col gap-2 md:flex-row md:items-center">
            <div className="flex-1">
              <label className="text-xs font-medium text-slate-500">Search</label>
              <Input
                placeholder="PO number, vendor, item text…"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>
            <div className="w-48">
              <label className="text-xs font-medium text-slate-500">Status</label>
              <Select
                value={statusFilter}
                onChange={(event) =>
                  setStatusFilter(event.target.value as (typeof STATUS_FILTERS)[number])
                }
              >
                {STATUS_FILTERS.map((status) => (
                  <option key={status} value={status}>
                    {formatStatus(status)}
                  </option>
                ))}
              </Select>
            </div>
          </div>
        </div>
      </Card>

      {isLoading ? (
        <div className="rounded-lg border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          Loading purchase orders…
        </div>
      ) : (
        <DataTable
          data={result?.data ?? []}
          columns={columns}
          emptyMessage="No purchase orders match the filters."
        />
      )}

      {result && (
        <div className="flex items-center justify-between text-sm text-slate-500">
          <span>
            Showing {(pagination.page - 1) * pagination.limit + 1}-
            {(pagination.page - 1) * pagination.limit + (result.data?.length ?? 0)} of{' '}
            {result.total}
          </span>
          <div className="flex items-center gap-2">
            <Button variant="ghost" onClick={pagination.prev} disabled={pagination.page === 1}>
              Previous
            </Button>
            <span>Page {pagination.page}</span>
            <Button
              variant="ghost"
              onClick={pagination.next}
              disabled={pagination.page * pagination.limit >= result.total}
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};
