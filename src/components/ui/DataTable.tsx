import clsx from 'clsx';

interface Column<T> {
  key: keyof T | string;
  header: string;
  render?: (row: T) => React.ReactNode;
  className?: string;
}

export const DataTable = <T,>({
  data,
  columns,
  emptyMessage
}: {
  data: T[];
  columns: Column<T>[];
  emptyMessage?: string;
}) => {
  if (!data.length) {
    return (
      <div className="rounded-lg border border-slate-200 bg-white p-6 text-center text-sm text-slate-500">
        {emptyMessage ?? 'No records found.'}
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
      <table className="min-w-full divide-y divide-slate-200">
        <thead className="bg-slate-50 text-left text-xs text-slate-500">
          <tr>
            {columns.map((column) => (
              <th key={String(column.key)} className={clsx('px-4 py-3 font-medium', column.className)}>
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 bg-white text-sm text-slate-700">
          {data.map((row, idx) => (
            <tr key={idx} className="hover:bg-emerald-50/30">
              {columns.map((column) => (
                <td key={String(column.key)} className={clsx('px-4 py-3', column.className)}>
                  {column.render ? column.render(row) : (row as any)[column.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
