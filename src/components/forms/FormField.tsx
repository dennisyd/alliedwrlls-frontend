import clsx from 'clsx';

export const FormField = ({
  label,
  description,
  error,
  children,
  className
}: {
  label: string;
  description?: string;
  error?: string;
  children: React.ReactNode;
  className?: string;
}) => (
  <div className={clsx('space-y-1', className)}>
    <label className="block text-sm font-medium text-slate-700">{label}</label>
    {description && <p className="text-xs text-slate-500">{description}</p>}
    {children}
    {error && <p className="text-xs text-rose-600">{error}</p>}
  </div>
);
