import { useEffect, useMemo, useState } from 'react';
import { useForm, useFieldArray, FormProvider, useFormContext } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigate, useParams } from 'react-router-dom';

import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Select } from '@/components/ui/Select';
import { FormField } from '@/components/forms/FormField';
import { usePoCalc } from '@/hooks/usePoCalc';
import { useFormPersist } from '@/hooks/useFormPersist';
import { formatCurrency } from '@/utils/format';
import {
  createPurchaseOrderApi,
  fetchPurchaseOrder,
  updatePurchaseOrderApi,
  generatePurchaseOrderPdfApi
} from '../api';
import { fetchCompanies } from '@/features/settings/api';
import { fetchVendors } from '@/features/vendors/api';
import type { Company, Vendor } from '@/types/api';

const lineItemSchema = z.object({
  description: z.string().min(1),
  quantity: z.coerce.number().positive(),
  unit: z.string().min(1),
  unitPrice: z.coerce.number().nonnegative()
});

const addressSchema = z.object({
  name: z.string().optional(),
  line1: z.string().min(1),
  line2: z.string().optional(),
  city: z.string().min(1),
  state: z.string().min(1),
  zip: z.string().min(1),
  country: z.string().min(1),
  phone: z.string().optional(),
  email: z.string().optional()
});

const optionalAddressSchema = z
  .object({
    name: z.string().optional(),
    line1: z.string().optional(),
    line2: z.string().optional(),
    city: z.string().optional(),
    state: z.string().optional(),
    zip: z.string().optional(),
    country: z.string().optional(),
    phone: z.string().optional(),
    email: z.string().optional()
  })
  .superRefine((value, ctx) => {
    const hasValues = Object.values(value).some((val) => (val ?? '').toString().trim() !== '');
    if (!hasValues) return;
    const requiredFields: Array<keyof typeof value> = ['line1', 'city', 'state', 'zip', 'country'];
    requiredFields.forEach((field) => {
      if (!value[field]) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Required when bill to is provided',
          path: [field]
        });
      }
    });
  })
  .transform((value) => {
    const hasValues = Object.values(value).some((val) => (val ?? '').toString().trim() !== '');
    return hasValues ? value : undefined;
  });

const schema = z.object({
  companyId: z.string().min(1),
  vendorId: z.string().min(1),
  issueDate: z.string(),
  dueDate: z.string().optional(),
  currency: z.string().default('USD'),
  terms: z.string().optional(),
  notes: z.string().optional(),
  shipTo: addressSchema,
  billTo: optionalAddressSchema,
  discount: z.coerce.number().nonnegative().default(0),
  shipping: z.coerce.number().nonnegative().default(0),
  taxes: z
    .array(
      z.object({
        name: z.string().min(1),
        rate: z.coerce.number().nonnegative()
      })
    )
    .optional(),
  lineItems: z.array(lineItemSchema).min(1)
});

type FormValues = z.infer<typeof schema>;

export const PurchaseOrderEditorPage = ({ mode }: { mode: 'create' | 'edit' }) => {
  const navigate = useNavigate();
  const params = useParams();
  const poId = params.id;

  const methods = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      issueDate: new Date().toISOString().slice(0, 10),
      currency: 'USD',
      lineItems: [
        {
          description: '',
          quantity: 1,
          unit: 'ea',
          unitPrice: 0
        }
      ],
      shipTo: {
        name: 'Allied Well Drilling',
        line1: '',
        city: '',
        state: '',
        zip: '',
        country: 'USA'
      }
    }
  });

  const { control, watch, handleSubmit, reset } = methods;
  const lineItemsArray = useFieldArray({ control, name: 'lineItems' });
  const taxArray = useFieldArray({ control, name: 'taxes' });

  useFormPersist<FormValues>(`po-draft-${poId ?? 'new'}`, mode === 'create');

  const formValues = watch();

  const totals = usePoCalc({
    lineItems: formValues.lineItems.map((item) => ({
      ...item,
      lineTotal: item.quantity * item.unitPrice
    })),
    discount: formValues.discount,
    shipping: formValues.shipping,
    taxes:
      formValues.taxes?.map((tax) => ({
        ...tax,
        amount: 0
      })) ?? []
  });

  const [companies, setCompanies] = useState<Company[]>([]);
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [isLoading, setLoading] = useState(mode === 'edit');
  const [isSaving, setSaving] = useState(false);
  const [isGeneratingPdf, setGeneratingPdf] = useState(false);

  useEffect(() => {
    const loadLookups = async () => {
      const [companyResponse, vendorResponse] = await Promise.all([
        fetchCompanies(),
        fetchVendors({ limit: 100 })
      ]);
      setCompanies(companyResponse.companies);
      setVendors(vendorResponse.data);
      if (!formValues.companyId && companyResponse.companies.length) {
        methods.setValue('companyId', companyResponse.companies[0].id);
      }
    };
    loadLookups();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (mode === 'edit' && poId) {
      const load = async () => {
        setLoading(true);
        try {
          const response = await fetchPurchaseOrder(poId);
          const po = response.purchaseOrder;
          reset({
            companyId: po.companyId,
            vendorId: po.vendorId,
            issueDate: po.issueDate.slice(0, 10),
            dueDate: po.dueDate?.slice(0, 10),
            currency: po.currency,
            terms: po.terms,
            notes: po.notes,
            shipTo: po.shipTo,
            billTo: po.billTo,
            discount: po.discount ?? 0,
            shipping: po.shipping ?? 0,
            taxes: po.taxes?.map((tax) => ({
              name: tax.name,
              rate: tax.rate
            })),
            lineItems: po.lineItems.map((item) => ({
              description: item.description,
              quantity: item.quantity,
              unit: item.unit,
              unitPrice: item.unitPrice
            }))
          });
        } finally {
          setLoading(false);
        }
      };
      load();
    }
  }, [mode, poId, reset]);

  const onSubmit = async (values: FormValues) => {
    setSaving(true);
    try {
      if (mode === 'create') {
        const response = await createPurchaseOrderApi(values);
        navigate(`/purchase-orders/${response.purchaseOrder.id}`);
      } else if (poId) {
        await updatePurchaseOrderApi(poId, values);
        navigate(`/purchase-orders/${poId}`);
      }
    } finally {
      setSaving(false);
    }
  };

  const handleGeneratePdf = async () => {
    if (!poId) return;
    setGeneratingPdf(true);
    try {
      await generatePurchaseOrderPdfApi(poId);
      navigate(`/purchase-orders/${poId}`);
    } finally {
      setGeneratingPdf(false);
    }
  };

  const selectedCompany = useMemo(
    () => companies.find((company) => company.id === formValues.companyId),
    [companies, formValues.companyId]
  );

  useEffect(() => {
    if (mode === 'create' && selectedCompany) {
      methods.setValue('shipTo', {
        ...selectedCompany.address,
        name: selectedCompany.name,
        phone: selectedCompany.phone,
        email: selectedCompany.email
      });
    }
  }, [selectedCompany, mode, methods]);

  return (
    <FormProvider {...methods}>
      <form className="space-y-6" onSubmit={handleSubmit(onSubmit)}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">
              {mode === 'create' ? 'New Purchase Order' : 'Edit Purchase Order'}
            </h1>
            <p className="text-sm text-slate-500">
              Capture vendor, line items, and totals. Totals are recalculated on save.
            </p>
          </div>
          <div className="flex items-center gap-2">
            {mode === 'edit' && (
              <Button
                type="button"
                variant="secondary"
                onClick={handleGeneratePdf}
                isLoading={isGeneratingPdf}
              >
                Generate PDF
              </Button>
            )}
            <Button type="submit" isLoading={isSaving}>
              {mode === 'create' ? 'Create PO' : 'Save changes'}
            </Button>
          </div>
        </div>

        {isLoading ? (
          <div className="rounded-lg border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            Loading purchase order…
          </div>
        ) : (
          <>
            <Card title="Header" description="Company, vendor, and key dates">
              <div className="grid gap-4 md:grid-cols-2">
                <FormField label="Company" error={methods.formState.errors.companyId?.message}>
                  <Select {...methods.register('companyId')}>
                    <option value="">Select company</option>
                    {companies.map((company) => (
                      <option key={company.id} value={company.id}>
                        {company.name}
                      </option>
                    ))}
                  </Select>
                </FormField>
                <FormField label="Vendor" error={methods.formState.errors.vendorId?.message}>
                  <Select {...methods.register('vendorId')}>
                    <option value="">Select vendor</option>
                    {vendors.map((vendor) => (
                      <option key={vendor.id} value={vendor.id}>
                        {vendor.name}
                      </option>
                    ))}
                  </Select>
                </FormField>
                <FormField label="Issue date" error={methods.formState.errors.issueDate?.message}>
                  <Input type="date" {...methods.register('issueDate')} />
                </FormField>
                <FormField label="Due date" error={methods.formState.errors.dueDate?.message}>
                  <Input type="date" {...methods.register('dueDate')} />
                </FormField>
                <FormField label="Terms">
                  <Input {...methods.register('terms')} />
                </FormField>
                <FormField label="Notes">
                  <Textarea rows={3} {...methods.register('notes')} />
                </FormField>
              </div>
            </Card>

            <Card title="Addresses" description="Ship to and optional bill to locations">
              <div className="grid gap-6 md:grid-cols-2">
                <AddressFields prefix="shipTo" title="Ship to" />
                <AddressFields prefix="billTo" title="Bill to" optional />
              </div>
            </Card>

            <Card
              title="Line items"
              description="Use keyboard shortcuts: Enter adds a row, Delete removes."
            >
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200 text-sm">
                  <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                    <tr>
                      <th className="px-3 py-2 text-left">Description</th>
                      <th className="px-3 py-2 text-left">Qty</th>
                      <th className="px-3 py-2 text-left">Unit</th>
                      <th className="px-3 py-2 text-left">Unit price</th>
                      <th className="px-3 py-2 text-left">Line total</th>
                      <th className="px-3 py-2" />
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {lineItemsArray.fields.map((field, index) => (
                      <tr key={field.id} className="bg-white">
                        <td className="px-3 py-2">
                          <Input {...methods.register(`lineItems.${index}.description`)} />
                        </td>
                        <td className="px-3 py-2">
                          <Input
                            type="number"
                            step="0.01"
                            {...methods.register(`lineItems.${index}.quantity`, {
                              valueAsNumber: true
                            })}
                          />
                        </td>
                        <td className="px-3 py-2">
                          <Input {...methods.register(`lineItems.${index}.unit`)} />
                        </td>
                        <td className="px-3 py-2">
                          <Input
                            type="number"
                            step="0.01"
                            {...methods.register(`lineItems.${index}.unitPrice`, {
                              valueAsNumber: true
                            })}
                          />
                        </td>
                        <td className="px-3 py-2 text-slate-600">
                          {formatCurrency(
                            formValues.lineItems[index].quantity *
                              formValues.lineItems[index].unitPrice
                          )}
                        </td>
                        <td className="px-3 py-2 text-right">
                          <Button
                            type="button"
                            variant="ghost"
                            onClick={() => lineItemsArray.remove(index)}
                            disabled={lineItemsArray.fields.length === 1}
                          >
                            Remove
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <Button
                type="button"
                variant="secondary"
                className="mt-3"
                onClick={() =>
                  lineItemsArray.append({
                    description: '',
                    quantity: 1,
                    unit: 'ea',
                    unitPrice: 0
                  })
                }
              >
                Add line item
              </Button>
            </Card>

            <Card title="Totals" description="Discounts, shipping, and tax lines">
              <div className="grid gap-4 md:grid-cols-2">
                <FormField label="Discount">
                  <Input
                    type="number"
                    step="0.01"
                    {...methods.register('discount', { valueAsNumber: true })}
                  />
                </FormField>
                <FormField label="Shipping">
                  <Input
                    type="number"
                    step="0.01"
                    {...methods.register('shipping', { valueAsNumber: true })}
                  />
                </FormField>
              </div>

              <div className="mt-4 space-y-3">
                <p className="text-sm font-medium text-slate-700">Taxes</p>
                {taxArray.fields.map((field, index) => (
                  <div key={field.id} className="flex flex-wrap items-center gap-3">
                    <Input
                      className="w-48"
                      placeholder="Tax name"
                      {...methods.register(`taxes.${index}.name`)}
                    />
                    <Input
                      className="w-32"
                      type="number"
                      step="0.01"
                      placeholder="Rate %"
                      {...methods.register(`taxes.${index}.rate`, {
                        valueAsNumber: true
                      })}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      onClick={() => taxArray.remove(index)}
                    >
                      Remove
                    </Button>
                  </div>
                ))}
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() =>
                    taxArray.append({
                      name: 'Sales Tax',
                      rate: 5
                    })
                  }
                >
                  Add tax
                </Button>
              </div>
            </Card>

            <Card title="Summary">
              <dl className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <dt className="text-slate-500">Subtotal</dt>
                  <dd className="font-medium text-slate-900">
                    {formatCurrency(totals.subTotal)}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-500">Discount</dt>
                  <dd className="font-medium text-slate-900">
                    {formatCurrency(totals.discount)}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-500">Shipping</dt>
                  <dd className="font-medium text-slate-900">
                    {formatCurrency(totals.shipping)}
                  </dd>
                </div>
                {totals.taxes.map((tax) => (
                  <div key={tax.name} className="flex justify-between">
                    <dt className="text-slate-500">
                      {tax.name} ({tax.rate}%)
                    </dt>
                    <dd className="font-medium text-slate-900">
                      {formatCurrency(tax.amount)}
                    </dd>
                  </div>
                ))}
                <div className="flex justify-between border-t border-slate-200 pt-2 text-base">
                  <dt className="font-semibold text-slate-900">Grand total</dt>
                  <dd className="font-semibold text-slate-900">
                    {formatCurrency(totals.grandTotal)}
                  </dd>
                </div>
              </dl>
            </Card>
          </>
        )}
      </form>
    </FormProvider>
  );
};

const AddressFields = ({
  prefix,
  title,
  optional
}: {
  prefix: 'shipTo' | 'billTo';
  title: string;
  optional?: boolean;
}) => {
  const {
    register,
    formState: { errors }
  } = useFormContext<FormValues>();

  const errorObj = errors[prefix];

  return (
    <div className="space-y-3">
      <p className="text-sm font-semibold text-slate-700">{title}</p>
      <FormField label="Name" error={errorObj?.name?.message as string | undefined}>
        <Input {...register(`${prefix}.name` as const)} placeholder="Contact name" />
      </FormField>
      <FormField label="Address line 1" error={errorObj?.line1?.message as string | undefined}>
        <Input {...register(`${prefix}.line1` as const)} placeholder="Address line 1" />
      </FormField>
      <FormField label="Address line 2">
        <Input {...register(`${prefix}.line2` as const)} placeholder="Address line 2" />
      </FormField>
      <div className="grid gap-3 md:grid-cols-2">
        <FormField label="City" error={errorObj?.city?.message as string | undefined}>
          <Input {...register(`${prefix}.city` as const)} />
        </FormField>
        <FormField label="State" error={errorObj?.state?.message as string | undefined}>
          <Input {...register(`${prefix}.state` as const)} />
        </FormField>
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        <FormField label="ZIP" error={errorObj?.zip?.message as string | undefined}>
          <Input {...register(`${prefix}.zip` as const)} />
        </FormField>
        <FormField label="Country" error={errorObj?.country?.message as string | undefined}>
          <Input {...register(`${prefix}.country` as const)} />
        </FormField>
      </div>
      <FormField label="Phone">
        <Input {...register(`${prefix}.phone` as const)} />
      </FormField>
      <FormField label="Email">
        <Input type="email" {...register(`${prefix}.email` as const)} />
      </FormField>
      {optional && (
        <p className="text-xs text-slate-400">Leave blank to skip bill-to details on the PDF.</p>
      )}
    </div>
  );
};
