import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { PlusIcon, MagnifyingGlassIcon, FunnelIcon } from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';
import { portfolioApi } from '@/api/portfolios';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { formatCurrency, formatDate } from '@/utils/format';
import type { Portfolio, PortfolioStatus } from '@/types';

const STATUS_OPTIONS = [
  { label: 'All Statuses', value: '' },
  { label: 'Active', value: 'ACTIVE' },
  { label: 'Inactive', value: 'INACTIVE' },
  { label: 'Archived', value: 'ARCHIVED' },
];

const SORT_OPTIONS = [
  { label: 'Newest First', value: 'createdAt:desc' },
  { label: 'Oldest First', value: 'createdAt:asc' },
  { label: 'Value (High → Low)', value: 'totalValue:desc' },
  { label: 'Value (Low → High)', value: 'totalValue:asc' },
  { label: 'Name (A–Z)', value: 'portfolioName:asc' },
];

export const PortfoliosPage: React.FC = () => {
  const navigate = useNavigate();
  const [portfolios, setPortfolios] = useState<Portfolio[]>([]);
  const [filtered, setFiltered]     = useState<Portfolio[]>([]);
  const [loading, setLoading]       = useState(true);
  const [search, setSearch]         = useState('');
  const [statusFilter, setStatus]   = useState('');
  const [sort, setSort]             = useState('createdAt:desc');
  const [deleting, setDeleting]     = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await portfolioApi.getAll(0, 100);
      setPortfolios(res.data.data.content);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    let list = [...portfolios];
    if (search)       list = list.filter((p) => p.portfolioName.toLowerCase().includes(search.toLowerCase()) || p.description?.toLowerCase().includes(search.toLowerCase()));
    if (statusFilter) list = list.filter((p) => p.status === statusFilter);
    const [field, dir] = sort.split(':');
    list.sort((a, b) => {
      const av = (a as Record<string, unknown>)[field] as string | number;
      const bv = (b as Record<string, unknown>)[field] as string | number;
      if (typeof av === 'string') return dir === 'asc' ? av.localeCompare(bv as string) : (bv as string).localeCompare(av);
      return dir === 'asc' ? (av as number) - (bv as number) : (bv as number) - (av as number);
    });
    setFiltered(list);
  }, [portfolios, search, statusFilter, sort]);

  const handleDelete = async (id: string, name: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm(`Delete "${name}"? This cannot be undone.`)) return;
    setDeleting(id);
    try {
      await portfolioApi.delete(id);
      toast.success(`"${name}" deleted`);
      load();
    } catch {
      toast.error('Failed to delete portfolio');
    } finally {
      setDeleting(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Portfolios</h1>
          <p className="text-gray-500 mt-1">{portfolios.length} portfolio{portfolios.length !== 1 ? 's' : ''} total</p>
        </div>
        <Button onClick={() => navigate('/portfolios/new')}>
          <PlusIcon className="w-4 h-4" /> New Portfolio
        </Button>
      </div>

      {/* Filters */}
      <Card padding="sm">
        <div className="flex flex-wrap gap-3 items-end">
          <div className="flex-1 min-w-52">
            <Input placeholder="Search portfolios…" value={search} onChange={(e) => setSearch(e.target.value)}
              className="pl-9" />
            <MagnifyingGlassIcon className="w-4 h-4 text-gray-400 absolute mt-[-28px] ml-2.5 pointer-events-none" />
          </div>
          <div className="w-44">
            <Select options={STATUS_OPTIONS} value={statusFilter}
              onChange={(e) => setStatus(e.target.value)} />
          </div>
          <div className="w-52">
            <Select options={SORT_OPTIONS} value={sort}
              onChange={(e) => setSort(e.target.value)} />
          </div>
        </div>
      </Card>

      {/* Grid */}
      {loading ? (
        <div className="flex items-center justify-center h-48">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-600" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <p className="text-5xl mb-3">📭</p>
          <p className="font-medium text-lg">No portfolios found</p>
          <p className="text-sm mt-1">{search || statusFilter ? 'Try adjusting your filters' : 'Create your first portfolio to get started'}</p>
          {!search && !statusFilter && (
            <Button className="mt-5" onClick={() => navigate('/portfolios/new')}>
              <PlusIcon className="w-4 h-4" /> Create Portfolio
            </Button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filtered.map((p) => (
            <div key={p.id} onClick={() => navigate(`/portfolios/${p.id}`)}
              className="bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md hover:border-primary-200 transition-all cursor-pointer p-6 group">
              {/* Top row */}
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-gray-900 truncate group-hover:text-primary-700 transition-colors">
                    {p.portfolioName}
                  </h3>
                  {p.description && <p className="text-sm text-gray-400 truncate mt-0.5">{p.description}</p>}
                </div>
                <Badge variant={p.status === 'ACTIVE' ? 'green' : p.status === 'INACTIVE' ? 'yellow' : 'gray'} size="sm">
                  {p.status}
                </Badge>
              </div>

              {/* Value */}
              <div className="mt-4">
                <p className="text-xs text-gray-400 font-medium uppercase tracking-wide">Total Value</p>
                <p className="text-2xl font-bold text-gray-900 mt-0.5">{formatCurrency(p.totalValue)}</p>
                <p className={`text-sm font-medium mt-1 ${(p.totalGainLoss ?? 0) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {(p.totalGainLoss ?? 0) >= 0 ? '▲' : '▼'} {formatCurrency(Math.abs(p.totalGainLoss ?? 0))}
                  <span className="text-gray-400 font-normal ml-2">P&L</span>
                </p>
              </div>

              {/* Footer */}
              <div className="flex items-center justify-between mt-5 pt-4 border-t border-gray-100">
                <div className="flex gap-4 text-xs text-gray-500">
                  <span>{p.assets.length} asset{p.assets.length !== 1 ? 's' : ''}</span>
                  <span>{formatDate(p.createdAt)}</span>
                </div>
                <button
                  onClick={(e) => handleDelete(p.id, p.portfolioName, e)}
                  disabled={deleting === p.id}
                  className="text-xs text-red-400 hover:text-red-600 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  {deleting === p.id ? '…' : 'Delete'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
