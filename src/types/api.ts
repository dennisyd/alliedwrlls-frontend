export interface User {
  id: string;
  fullName: string;
  email: string;
  role: 'ADMIN' | 'STANDARD';
  status: 'active' | 'disabled';
  emailVerified: boolean;
  lastLoginAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CompanyAddress {
  line1: string;
  line2?: string;
  city: string;
  state: string;
  zip: string;
  country: string;
  phone?: string;
  email?: string;
}

export interface Company {
  id: string;
  name: string;
  address: CompanyAddress;
  phone?: string;
  email?: string;
  taxId?: string;
  logoUrl?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Vendor {
  id: string;
  name: string;
  address?: CompanyAddress;
  phone?: string;
  email?: string;
  taxId?: string;
  notes?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PurchaseOrderLineItem {
  sku?: string;
  description: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  lineTotal: number;
}

export interface PurchaseOrderTax {
  name: string;
  rate: number;
  amount: number;
}

export interface PurchaseOrder {
  id: string;
  poNumber: string;
  companyId: string;
  vendorId: string;
  company?: { id?: string; name?: string; email?: string };
  vendor?: { id?: string; name?: string; email?: string };
  issueDate: string;
  dueDate?: string;
  currency: string;
  shipTo: CompanyAddress;
  billTo?: CompanyAddress;
  terms?: string;
  notes?: string;
  lineItems: PurchaseOrderLineItem[];
  subTotal: number;
  discount: number;
  shipping: number;
  taxes: PurchaseOrderTax[];
  grandTotal: number;
  status: 'DRAFT' | 'APPROVED' | 'SENT' | 'ARCHIVED';
  pdf?: {
    driveFileId?: string;
    driveWebViewLink?: string;
    drivePath?: string;
  };
  sourcePoId?: string;
  audit?: Array<{
    at: string;
    action: string;
    byUserId?: string;
    payload?: Record<string, unknown>;
  }>;
  createdAt: string;
  updatedAt: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}
