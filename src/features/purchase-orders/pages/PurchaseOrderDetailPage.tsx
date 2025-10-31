import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { formatCurrency, formatDate, formatStatus } from '@/utils/format';
import {
  clonePurchaseOrderApi,
  fetchPurchaseOrder,
  generatePurchaseOrderPdfApi
} from '../api';
import type { PurchaseOrder } from '@/types/api';

const statusBadgeVariant = (status: PurchaseOrder['status']) => {
  switch (status) {
    case 'APPROVED':
      return 'success';
    case 'ARCHIVED':
      return 'warning';
    default:
      return 'default';
  }
};

export const PurchaseOrderDetailPage = () => {
  const params = useParams();
  const navigate = useNavigate();
  const [po, setPo] = useState<PurchaseOrder | null>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [cloning, setCloning] = useState(false);

  useEffect(() => {
    const load = async () => {
      if (!params.id) return;
      setLoading(true);
      try {
        const response = await fetchPurchaseOrder(params.id);
        setPo(response.purchaseOrder);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [params.id]);

  const handleGeneratePdf = async () => {
    if (!params.id) return;
    setGenerating(true);
    try {
      const response = await generatePurchaseOrderPdfApi(params.id);
      setPo(response.purchaseOrder);
    } finally {
      setGenerating(false);
    }
  };

  const handleClone = async () => {
    if (!params.id) return;
    setCloning(true);
    try {
      const response = await clonePurchaseOrderApi(params.id);
      navigate(`/purchase-orders/${response.purchaseOrder.id}/edit`);
    } finally {
      setCloning(false);
    }
  };

  if (loading || !po) {
    return (
      <div className="rounded-lg border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
        Loading purchase order…
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Purchase Order {po.poNumber}</h1>
          <div className="mt-1 flex items-center gap-2 text-sm text-slate-500">
            <span>Issued {formatDate(po.issueDate)}</span>
            {po.status && (
              <Badge variant={statusBadgeVariant(po.status)}>{formatStatus(po.status)}</Badge>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" onClick={() => navigate(`/purchase-orders/${po.id}/edit`)}>
            Edit
          </Button>
          <Button variant="secondary" onClick={handleClone} isLoading={cloning}>
            Clone
          </Button>
          <Button onClick={handleGeneratePdf} isLoading={generating}>
            Generate PDF
          </Button>
          {po.pdf?.driveWebViewLink && (
            <a
              href={po.pdf.driveWebViewLink}
              target="_blank"
              rel="noreferrer"
              className="rounded-md bg-slate-100 px-3 py-2 text-sm text-slate-600 hover:bg-slate-200"
            >
              Open in Drive
            </a>
          )}
        </div>
      </div>

      <Card title="Summary">
        <dl className="grid gap-4 md:grid-cols-3">
          <div>
            <dt className="text-xs uppercase text-slate-500">Company</dt>
            <dd className="text-sm font-medium text-slate-900">
              {po.company?.name ?? po.companyId}
            </dd>
          </div>
          <div>
            <dt className="text-xs uppercase text-slate-500">Vendor</dt>
            <dd className="text-sm font-medium text-slate-900">
              {po.vendor?.name ?? po.vendorId}
            </dd>
          </div>
          <div>
            <dt className="text-xs uppercase text-slate-500">Grand total</dt>
            <dd className="text-sm font-medium text-slate-900">
              {formatCurrency(po.grandTotal, po.currency)}
            </dd>
          </div>
        </dl>
      </Card>

      <Card title="Line items">
        <div className="overflow-hidden rounded-lg border border-slate-200">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50 text-left text-xs text-slate-500">
              <tr>
                <th className="px-4 py-2">Description</th>
                <th className="px-4 py-2">Qty</th>
                <th className="px-4 py-2">Unit</th>
                <th className="px-4 py-2">Unit price</th>
                <th className="px-4 py-2">Line total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {po.lineItems.map((item, index) => (
                <tr key={index}>
                  <td className="px-4 py-2 text-slate-700">{item.description}</td>
                  <td className="px-4 py-2 text-slate-500">{item.quantity}</td>
                  <td className="px-4 py-2 text-slate-500">{item.unit}</td>
                  <td className="px-4 py-2 text-slate-500">{formatCurrency(item.unitPrice)}</td>
                  <td className="px-4 py-2 text-slate-700">{formatCurrency(item.lineTotal)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot className="bg-slate-50">
              <tr>
                <td colSpan={4} className="px-4 py-2 text-right text-xs uppercase text-slate-500">
                  Subtotal
                </td>
                <td className="px-4 py-2 text-slate-900">{formatCurrency(po.subTotal)}</td>
              </tr>
              <tr>
                <td colSpan={4} className="px-4 py-2 text-right text-xs uppercase text-slate-500">
                  Discount
                </td>
                <td className="px-4 py-2 text-slate-900">{formatCurrency(po.discount)}</td>
              </tr>
              <tr>
                <td colSpan={4} className="px-4 py-2 text-right text-xs uppercase text-slate-500">
                  Shipping
                </td>
                <td className="px-4 py-2 text-slate-900">{formatCurrency(po.shipping)}</td>
              </tr>
              {po.taxes.map((tax) => (
                <tr key={tax.name}>
                  <td colSpan={4} className="px-4 py-2 text-right text-xs uppercase text-slate-500">
                    {tax.name} ({tax.rate}%)
                  </td>
                  <td className="px-4 py-2 text-slate-900">{formatCurrency(tax.amount)}</td>
                </tr>
              ))}
              <tr>
                <td colSpan={4} className="px-4 py-2 text-right text-xs uppercase text-slate-500">
                  Grand total
                </td>
                <td className="px-4 py-2 text-slate-900 font-semibold">
                  {formatCurrency(po.grandTotal)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </Card>

      {po.notes && (
        <Card title="Notes">
          <p className="text-sm text-slate-600">{po.notes}</p>
        </Card>
      )}
    </div>
  );
};
