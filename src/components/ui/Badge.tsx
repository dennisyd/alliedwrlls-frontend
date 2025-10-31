import clsx from 'clsx';

const badgeVariants: Record<string, string> = {
  default: 'bg-slate-100 text-slate-700',
  success: 'bg-emerald-100 text-emerald-700',
  warning: 'bg-amber-100 text-amber-700',
  danger: 'bg-rose-100 text-rose-700'
};

export const Badge = ({
  variant = 'default',
  children
}: {
  variant?: 'default' | 'success' | 'warning' | 'danger';
  children: React.ReactNode;
}) => (
  <span
    className={clsx(
      'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium',
      badgeVariants[variant]
    )}
  >
    {children}
  </span>
);
