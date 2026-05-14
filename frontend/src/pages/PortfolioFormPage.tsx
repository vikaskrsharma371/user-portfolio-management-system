import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm, useFieldArray, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { TrashIcon, PlusIcon } from '@heroicons/react/24/outline';
import { portfolioApi } from '@/api/portfolios';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader } from '@/components/ui/Card';

const assetSchema = z.object({
  symbol:        z.string().min(1, 'Symbol required').toUpperCase(),
  name:          z.string().min(1, 'Name required'),
  quantity:      z.coerce.number().positive('Must be positive'),
  purchasePrice: z.coerce.number().positive('Must be positive'),
  currentPrice:  z.coerce.number().nonnegative().optional(),
  assetType:     z.enum(['STOCK', 'CRYPTO', 'BOND', 'ETF']),
});

const schema = z.object({
  portfolioName: z.string().min(2).max(100),
  description:   z.string().max(500).optional(),
  status:        z.enum(['ACTIVE', 'INACTIVE', 'ARCHIVED']).default('ACTIVE'),
  assets:        z.array(assetSchema).optional(),
});

type FormData = z.infer<typeof schema>;

const STATUS_OPTS   = [{ label: 'Active', value: 'ACTIVE' }, { label: 'Inactive', value: 'INACTIVE' }, { label: 'Archived', value: 'ARCHIVED' }];
const ASSET_TYPE_OPTS = [{ label: 'Stock', value: 'STOCK' }, { label: 'Crypto', value: 'CRYPTO' }, { label: 'Bond', value: 'BOND' }, { label: 'ETF', value: 'ETF' }];

export const PortfolioFormPage: React.FC = () => {
  const navigate = useNavigate();
  const { id }   = useParams<{ id: string }>();
  const isEdit   = Boolean(id);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(isEdit);

  const { register, handleSubmit, control, reset, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { status: 'ACTIVE', assets: [] },
  });

  const { fields, append, remove } = useFieldArray({ control, name: 'assets' });

  useEffect(() => {
    if (!isEdit || !id) return;
    portfolioApi.getById(id).then((res) => {
      const p = res.data.data;
      reset({
        portfolioName: p.portfolioName,
        description:   p.description,
        status:        p.status,
        assets:        p.assets.map((a) => ({
          symbol:        a.symbol,
          name:          a.name,
          quantity:      a.quantity,
          purchasePrice: a.purchasePrice,
          currentPrice:  a.currentPrice ?? undefined,
          assetType:     a.assetType,
        })),
      });
      setFetching(false);
    }).catch(() => {
      toast.error('Failed to load portfolio');
      navigate('/portfolios');
    });
  }, [id, isEdit, reset, navigate]);

  const onSubmit = async (data: FormData) => {
    setLoading(true);
    try {
      if (isEdit && id) {
        await portfolioApi.update(id, data);
        toast.success('Portfolio updated!');
      } else {
        await portfolioApi.create(data);
        toast.success('Portfolio created!');
      }
      navigate('/portfolios');
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      toast.error(msg || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  if (fetching) return (
    <div className="flex items-center justify-center h-64">
      <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-600" />
    </div>
  );

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">{isEdit ? 'Edit Portfolio' : 'New Portfolio'}</h1>
        <p className="text-gray-500 mt-1">{isEdit ? 'Update portfolio details and assets' : 'Create a new investment portfolio'}</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Basic Info */}
        <Card>
          <CardHeader title="Portfolio Details" />
          <div className="space-y-4">
            <Input label="Portfolio Name" placeholder="e.g. Tech Growth Portfolio" required
              error={errors.portfolioName?.message} {...register('portfolioName')} />
            <div className="space-y-1">
              <label className="block text-sm font-medium text-gray-700">Description</label>
              <textarea rows={3} placeholder="Optional description…"
                className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none"
                {...register('description')} />
              {errors.description && <p className="text-xs text-red-600">{errors.description.message}</p>}
            </div>
            <Controller control={control} name="status" render={({ field }) => (
              <Select label="Status" options={STATUS_OPTS} {...field} error={errors.status?.message} />
            )} />
          </div>
        </Card>

        {/* Assets */}
        <Card>
          <CardHeader title="Assets" subtitle={`${fields.length} asset${fields.length !== 1 ? 's' : ''}`}
            action={
              <Button type="button" variant="secondary" size="sm"
                onClick={() => append({ symbol: '', name: '', quantity: 0, purchasePrice: 0, currentPrice: undefined, assetType: 'STOCK' })}>
                <PlusIcon className="w-4 h-4" /> Add Asset
              </Button>
            }
          />

          {fields.length === 0 ? (
            <div className="text-center py-8 text-gray-400 border-2 border-dashed border-gray-200 rounded-lg">
              <p className="text-3xl mb-2">📦</p>
              <p className="text-sm">No assets added yet</p>
              <button type="button"
                onClick={() => append({ symbol: '', name: '', quantity: 0, purchasePrice: 0, currentPrice: undefined, assetType: 'STOCK' })}
                className="mt-3 text-sm text-primary-600 hover:underline">
                + Add your first asset
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {fields.map((field, i) => (
                <div key={field.id} className="p-4 bg-gray-50 rounded-lg border border-gray-200 relative">
                  <div className="absolute top-3 right-3">
                    <button type="button" onClick={() => remove(i)}
                      className="text-red-400 hover:text-red-600 p-1 rounded hover:bg-red-50 transition-colors">
                      <TrashIcon className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Asset {i + 1}</p>
                  <div className="grid grid-cols-2 gap-3">
                    <Input label="Symbol" placeholder="AAPL" required
                      error={errors.assets?.[i]?.symbol?.message} {...register(`assets.${i}.symbol`)} />
                    <Input label="Name" placeholder="Apple Inc." required
                      error={errors.assets?.[i]?.name?.message} {...register(`assets.${i}.name`)} />
                    <Input label="Quantity" type="number" step="0.0001" placeholder="10" required
                      error={errors.assets?.[i]?.quantity?.message} {...register(`assets.${i}.quantity`)} />
                    <Input label="Purchase Price ($)" type="number" step="0.01" placeholder="150.00" required
                      error={errors.assets?.[i]?.purchasePrice?.message} {...register(`assets.${i}.purchasePrice`)} />
                    <Input label="Current Price ($)" type="number" step="0.01" placeholder="175.50"
                      error={errors.assets?.[i]?.currentPrice?.message} {...register(`assets.${i}.currentPrice`)} />
                    <Controller control={control} name={`assets.${i}.assetType`} render={({ field }) => (
                      <Select label="Asset Type" options={ASSET_TYPE_OPTS} {...field}
                        error={errors.assets?.[i]?.assetType?.message} />
                    )} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Actions */}
        <div className="flex gap-3 justify-end">
          <Button type="button" variant="secondary" onClick={() => navigate('/portfolios')}>Cancel</Button>
          <Button type="submit" loading={loading}>{isEdit ? 'Save Changes' : 'Create Portfolio'}</Button>
        </div>
      </form>
    </div>
  );
};
