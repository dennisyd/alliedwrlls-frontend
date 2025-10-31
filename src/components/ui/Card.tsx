import clsx from 'clsx';

export const Card = ({
  title,
  description,
  children,
  actions,
  className
}: {
  title?: string;
  description?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) => (
  <div className={clsx('rounded-xl border border-slate-200 bg-white shadow-sm', className)}>
    {(title || description || actions) && (
      <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-5 py-4">
        <div>
          {title && <h3 className="text-sm font-semibold text-slate-900">{title}</h3>}
          {description && <p className="mt-1 text-xs text-slate-500">{description}</p>}
        </div>
        {actions}
      </div>
    )}
    <div className="px-5 py-4">{children}</div>
  </div>
);
