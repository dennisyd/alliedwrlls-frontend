import { useEffect, useState } from 'react';

import { Card } from '@/components/ui/Card';
import { DataTable } from '@/components/ui/DataTable';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { usePagination } from '@/hooks/usePagination';
import { formatDate } from '@/utils/format';
import type { User } from '@/types/api';
import { fetchUsersApi, updateUserApi } from './api';

export const UserSettingsPage = () => {
  const pagination = usePagination();
  const [users, setUsers] = useState<User[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const response = await fetchUsersApi({
        page: pagination.page,
        limit: pagination.limit
      });
      setUsers(response.data);
      setTotal(response.total);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pagination.page, pagination.limit]);

  const handleUpdate = async (id: string, updates: Partial<User>) => {
    await updateUserApi(id, updates);
    load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Users</h1>
        <p className="text-sm text-slate-500">
          Manage Allied team access, roles, and account status.
        </p>
      </div>
      <Card>
        {loading ? (
          <div className="rounded-lg border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            Loading users…
          </div>
        ) : (
          <DataTable
            data={users}
            columns={[
              { key: 'fullName', header: 'Name' },
              { key: 'email', header: 'Email' },
              {
                key: 'role',
                header: 'Role',
                render: (user: User) => (
                  <Select
                    value={user.role}
                    onChange={(event) =>
                      handleUpdate(user.id, { role: event.target.value as User['role'] })
                    }
                  >
                    <option value="ADMIN">Admin</option>
                    <option value="STANDARD">Standard</option>
                  </Select>
                )
              },
              {
                key: 'status',
                header: 'Status',
                render: (user: User) => (
                  <Select
                    value={user.status}
                    onChange={(event) =>
                      handleUpdate(user.id, { status: event.target.value as User['status'] })
                    }
                  >
                    <option value="active">Active</option>
                    <option value="disabled">Disabled</option>
                  </Select>
                )
              },
              {
                key: 'lastLoginAt',
                header: 'Last login',
                render: (user: User) =>
                  user.lastLoginAt ? formatDate(user.lastLoginAt) : 'Never'
              }
            ]}
            emptyMessage="No users found."
          />
        )}
        <div className="mt-3 flex items-center justify-between text-sm text-slate-500">
          <span>
            Showing {(pagination.page - 1) * pagination.limit + 1}-
            {(pagination.page - 1) * pagination.limit + users.length} of {total}
          </span>
          <div className="flex items-center gap-2">
            <Button variant="ghost" onClick={pagination.prev} disabled={pagination.page === 1}>
              Previous
            </Button>
            <span>Page {pagination.page}</span>
            <Button
              variant="ghost"
              onClick={pagination.next}
              disabled={pagination.page * pagination.limit >= total}
            >
              Next
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
};
