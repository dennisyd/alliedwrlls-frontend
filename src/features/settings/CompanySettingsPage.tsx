import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';

import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { DataTable } from '@/components/ui/DataTable';
import { FormField } from '@/components/forms/FormField';
import type { Company } from '@/types/api';
import {
  createCompanyApi,
  fetchCompanies,
  updateCompanyApi
} from './api';

interface CompanyFormValues {
  id?: string;
  name: string;
  phone?: string;
  email?: string;
  taxId?: string;
  logoUrl?: string;
  notes?: string;
  address: {
    line1: string;
    line2?: string;
    city: string;
    state: string;
    zip: string;
    country: string;
  };
}

const defaultValues: CompanyFormValues = {
  name: '',
  phone: '',
  email: '',
  taxId: '',
  logoUrl: '',
  notes: '',
  address: {
    line1: '',
    line2: '',
    city: '',
    state: '',
    zip: '',
    country: ''
  }
};

export const CompanySettingsPage = () => {
  const [companies, setCompanies] = useState<Company[]>([]);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting }
  } = useForm<CompanyFormValues>({
    defaultValues
  });

  const isEditing = !!watch('id');

  const load = async () => {
    const response = await fetchCompanies();
    setCompanies(response.companies);
  };

  useEffect(() => {
    load();
  }, []);

  const onSubmit = async (values: CompanyFormValues) => {
    if (values.id) {
      await updateCompanyApi(values.id, values);
    } else {
      await createCompanyApi(values);
    }
    reset(defaultValues);
    load();
  };

  const handleSelectCompany = (company: Company) => {
    reset({
      id: company.id,
      name: company.name,
      phone: company.phone,
      email: company.email,
      taxId: company.taxId,
      logoUrl: company.logoUrl,
      address: company.address,
      notes: ''
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Company settings</h1>
        <p className="text-sm text-slate-500">
          Manage Allied company profiles for purchase order headers.
        </p>
      </div>

      <Card title="Company details" description="Update contact info and default addresses.">
        <form className="grid gap-4 md:grid-cols-2" onSubmit={handleSubmit(onSubmit)}>
          <FormField label="Name" error={errors.name?.message}>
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
          <FormField label="Logo URL">
            <Input {...register('logoUrl')} />
          </FormField>
          <FormField label="Notes" className="md:col-span-2">
            <Textarea rows={3} {...register('notes')} />
          </FormField>
          <FormField label="Address line 1" error={errors.address?.line1?.message}>
            <Input {...register('address.line1', { required: 'Address is required' })} />
          </FormField>
          <FormField label="Address line 2">
            <Input {...register('address.line2')} />
          </FormField>
          <FormField label="City" error={errors.address?.city?.message}>
            <Input {...register('address.city', { required: 'City is required' })} />
          </FormField>
          <FormField label="State" error={errors.address?.state?.message}>
            <Input {...register('address.state', { required: 'State is required' })} />
          </FormField>
          <FormField label="ZIP" error={errors.address?.zip?.message}>
            <Input {...register('address.zip', { required: 'ZIP is required' })} />
          </FormField>
          <FormField label="Country" error={errors.address?.country?.message}>
            <Input {...register('address.country', { required: 'Country is required' })} />
          </FormField>
          <div className="flex items-center gap-2 md:col-span-2">
            <Button type="submit" isLoading={isSubmitting}>
              {isEditing ? 'Update company' : 'Save company'}
            </Button>
            <Button type="button" variant="ghost" onClick={() => reset(defaultValues)}>
              Clear
            </Button>
          </div>
        </form>
      </Card>

      <Card title="Companies">
        <DataTable
          data={companies}
          columns={[
            { key: 'name', header: 'Name' },
            {
              key: 'email',
              header: 'Email'
            },
            {
              key: 'phone',
              header: 'Phone'
            },
            {
              key: 'actions',
              header: '',
              render: (company: Company) => (
                <Button variant="ghost" onClick={() => handleSelectCompany(company)}>
                  Edit
                </Button>
              )
            }
          ]}
          emptyMessage="No companies. Add your primary company above."
        />
      </Card>
    </div>
  );
};
