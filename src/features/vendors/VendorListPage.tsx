import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';

import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { DataTable } from '@/components/ui/DataTable';
import { FormField } from '@/components/forms/FormField';
import { usePagination } from '@/hooks/usePagination';
import type { Vendor } from '@/types/api';
import {
  createVendorApi,
  fetchVendors,
  updateVendorApi
} from './api';

interface VendorFormValues {
  id?: string;
  name: string;
  email?: string;
  phone?: string;
  taxId?: string;
  notes?: string;
}

export const VendorListPage = () => {
  const pagination = usePagination();
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting }
  } = useForm<VendorFormValues>({
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      taxId: '',
      notes: ''
    }
  });

  const isEditing = !!watch('id');

  const loadVendors = async () => {
    setLoading(true);
    try {
      const response = await fetchVendors({
        page: pagination.page,
        limit: pagination.limit
      });
      setVendors(response.data);
      setTotal(response.total);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadVendors();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pagination.page, pagination.limit]);

  const onSubmit = async (values: VendorFormValues) => {
    if (values.id) {
      await updateVendorApi(values.id, values);
    } else {
      await createVendorApi(values);
    }
    reset({
      id: undefined,
      name: '',
      email: '',
      phone: '',
      taxId: '',
      notes: ''
    });
    loadVendors();
  };

  const handleSelectVendor = (vendor: Vendor) => {
    reset({
      id: vendor.id,
      name: vendor.name,
      email: vendor.email,
      phone: vendor.phone,
      taxId: vendor.taxId,
      notes: vendor.notes
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Vendors</h1>
        <p className="text-sm text-slate-500">
          Maintain vendor records for quick purchase order creation.
        </p>
      </div>

      <Card title="Vendor details" description="Create a new vendor or update an existing one.">
        <form className="grid gap-4 md:grid-cols-2" onSubmit={handleSubmit(onSubmit)}>
          <FormField label="Vendor name" error={errors.name?.message}>
            <Input {...register('name', { required: 'Name is required' })} />
          </FormField>
          <FormField label="Email">
            <Input type="email" {...register('email')} />
          </FormField>
          <FormField label="Phone">
            <Input {...register('phone')} />
          </FormField>
          <FormField label="Tax ID">
            <Input {...register('taxId')} />
          </FormField>
          <FormField label="Notes" className="md:col-span-2">
            <Textarea rows={3} {...register('notes')} />
          </FormField>
          <div className="flex items-center gap-2 md:col-span-2">
            <Button type="submit" isLoading={isSubmitting}>
              {isEditing ? 'Update vendor' : 'Save vendor'}
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={() =>
                reset({
                  name: '',
                  email: '',
                  phone: '',
                  taxId: '',
                  notes: ''
                })
              }
            >
              Clear
            </Button>
          </div>
        </form>
      </Card>

      <Card title="Vendor list">
        {loading ? (
          <div className="rounded-lg border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            Loading vendors…
          </div>
        ) : (
          <DataTable
            data={vendors}
            columns={[
              { key: 'name', header: 'Name' },
              { key: 'email', header: 'Email' },
              { key: 'phone', header: 'Phone' },
              { key: 'taxId', header: 'Tax ID' },
              {
                key: 'actions',
                header: '',
                render: (vendor: Vendor) => (
                  <Button variant="ghost" onClick={() => handleSelectVendor(vendor)}>
                    Edit
                  </Button>
                )
              }
            ]}
            emptyMessage="No vendors yet. Add your first vendor using the form above."
          />
        )}
        <div className="mt-3 flex items-center justify-between text-sm text-slate-500">
          <span>
            Showing {(pagination.page - 1) * pagination.limit + 1}-
            {(pagination.page - 1) * pagination.limit + vendors.length} of {total}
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
