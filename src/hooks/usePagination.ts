import { useMemo, useState } from 'react';

export const usePagination = (initialPage = 1, initialLimit = 20) => {
  const [page, setPage] = useState(initialPage);
  const [limit, setLimit] = useState(initialLimit);

  const next = () => setPage((prev) => prev + 1);
  const prev = () => setPage((prev) => Math.max(1, prev - 1));

  const controls = useMemo(
    () => ({
      page,
      limit,
      setPage,
      setLimit,
      next,
      prev
    }),
    [page, limit]
  );

  return controls;
};
