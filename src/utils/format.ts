export const formatCurrency = (value: number, currency = 'USD') =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency
  }).format(value ?? 0);

export const formatDate = (value: string | Date) =>
  value ? new Intl.DateTimeFormat('en-US').format(typeof value === 'string' ? new Date(value) : value) : '';

export const formatStatus = (status: string) =>
  status.replace(/_/g, ' ').replace(/\b\w/g, (char) => char.toUpperCase());
