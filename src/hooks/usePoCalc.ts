import { useMemo } from 'react';

import type { PurchaseOrderLineItem, PurchaseOrderTax } from '@/types/api';

interface Input {
  lineItems: PurchaseOrderLineItem[];
  discount?: number;
  shipping?: number;
  taxes?: PurchaseOrderTax[];
}

export const usePoCalc = ({ lineItems, discount = 0, shipping = 0, taxes = [] }: Input) =>
  useMemo(() => {
    const subTotal = lineItems.reduce((acc, item) => acc + item.quantity * item.unitPrice, 0);
    const taxTotals = taxes.map((tax) => ({
      ...tax,
      amount: subTotal * (tax.rate / 100)
    }));
    const grandTotal =
      subTotal - (discount ?? 0) + (shipping ?? 0) + taxTotals.reduce((acc, tax) => acc + tax.amount, 0);
    return {
      subTotal,
      discount,
      shipping,
      taxes: taxTotals,
      grandTotal
    };
  }, [lineItems, discount, shipping, taxes]);
