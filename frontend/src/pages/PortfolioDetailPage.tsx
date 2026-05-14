import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { PencilIcon, TrashIcon, ArrowLeftIcon, ArrowPathIcon } from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';
import { portfolioApi } from '@/api/portfolios';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { StatCard } from '@/components/ui/StatCard';
import { formatCurrency, formatDate, assetTypeLabel, gainLossPercent } from '@/utils/format';
import type { Portfolio } from '@/types';

export const PortfolioDetailPage: React.FC = () => {
  const { id }   = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [portfolio, setPortfolio] = useState<Portfolio | null>(null);
  const [loading,   setLoading]   = useState(true);
  const [recalcing, setRecalcing] = useState(false);
  const [deleting,  setDeleting]  = useState(false);

  const load = useCallback(async () => {
    if (!id) return;
    try {
      const res = await portfolioApi.getById(id);
      setPortfolio(res.data.data);
    } catch {
      toast.error('Portfolio not found');
      navigate('/portfolios');
    } finally {
      setLoading(false);
    }
  }, [id, navigate]);

  useEffect(() => { load(); }, [load]);

  const handleRecalculate = async () => {
    if (!id) return;
    setRecalcing(true);
    try {
      const res = await portfolioApi.recalculate(id);
      setPortfolio(res.data.data);
      toast.success('Portfolio recalculated!');
    } catch {
      toast.error('Recalculation failed');
    } finally {
      setRecalcing(false);
    }
  };

  const handleDelete = async () => {
    if (!id || !portfolio) return;
    if (!confirm(`Delete "${portfolio.portfolioName}"? This cannot be undone.`)) return;
    setDeleting(true);
    try {
      await portfolioApi.delete(id);
      toast.success('Portfolio deleted');
      navigate('/portfolios');
    } catch {
      toast.error('Failed to delete portfolio');
      setDeleting(false);
    }
  };

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-600" />
    </div>
  );

  if (!portfolio) return null;

  const gainLossPct = gainLossPercent(portfolio.totalGainLoss ?? 0, portfolio.totalValue);
  const costBasis   = portfolio.totalValue - (portfolio.totalGainLoss ?? 0);

  return (
    <div className="space-y-6">
      {/* Back + Header */}
      <div>
        <button onClick={() => navigate('/portfolios')}
          className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-800 mb-4 transition-colors">
          <ArrowLeftIcon className="w-4 h-4" /> Back to Portfolios
        </button>
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-gray-900">{portfolio.portfolioName}</h1>
              <Badge variant={portfolio.status === 'ACTIVE' ? 'green' : portfolio.status === 'INACTIVE' ? 'yellow' : 'gray'}>
                {portfolio.status}
              </Badge>
            </div>
            {portfolio.description && <p className="text-gray-500 mt-1">{portfolio.description}</p>}
            <p className="text-xs text-gray-400 mt-1">Created {formatDate(portfolio.createdAt)} · Updated {formatDate(portfolio.updatedAt)}</p>
          </div>
          <div className="flex gap-2">
            <Button variant="secondary" size="sm" onClick={handleRecalculate} loading={recalcing}>
              <ArrowPathIcon className="w-4 h-4" /> Recalculate
            </Button>
            <Button variant="secondary" size="sm" onClick={() => navigate(`/portfolios/${id}/edit`)}>
              <PencilIcon className="w-4 h-4" /> Edit
            </Button>
            <Button variant="danger" size="sm" onClick={handleDelete} loading={deleting}>
              <TrashIcon className="w-4 h-4" /> Delete
            </Button>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Value"    value={formatCurrency(portfolio.totalValue)}    icon={<span className="text-xl">💰</span>} />
        <StatCard title="Cost Basis"     value={formatCurrency(costBasis)}               icon={<span className="text-xl">🏷️</span>} />
        <StatCard
          title="Total P&L"
          value={formatCurrency(Math.abs(portfolio.totalGainLoss ?? 0))}
          subtitle={`${gainLossPct >= 0 ? '+' : ''}${gainLossPct.toFixed(2)}%`}
          trend={(portfolio.totalGainLoss ?? 0) >= 0 ? 'up' : 'down'}
          icon={<span className="text-xl">{(portfolio.totalGainLoss ?? 0) >= 0 ? '📈' : '📉'}</span>}
        />
        <StatCard title="Total Assets"  value={String(portfolio.assets.length)}          icon={<span className="text-xl">🏦</span>} />
      </div>

      {/* Assets Table */}
      <Card>
        <CardHeader
          title="Assets"
          subtitle={`${portfolio.assets.length} holding${portfolio.assets.length !== 1 ? 's' : ''}`}
          action={
            <Button size="sm" onClick={() => navigate(`/portfolios/${id}/edit`)}>
              <PencilIcon className="w-4 h-4" /> Manage Assets
            </Button>
          }
        />

        {portfolio.assets.length === 0 ? (
          <div className="text-center py-12 text-gray-400">
            <p className="text-4xl mb-2">📭</p>
            <p>No assets in this portfolio yet</p>
            <Button className="mt-4" size="sm" onClick={() => navigate(`/portfolios/${id}/edit`)}>
              + Add Assets
            </Button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead>
                <tr className="text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b border-gray-100">
                  {['Symbol', 'Name', 'Type', 'Quantity', 'Purchase Price', 'Current Price', 'Market Value', 'P&L'].map((h) => (
                    <th key={h} className="pb-3 pr-4 whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {portfolio.assets.map((asset, i) => {
                  const mv  = (asset.currentPrice ?? asset.purchasePrice) * asset.quantity;
                  const pl  = ((asset.currentPrice ?? asset.purchasePrice) - asset.purchasePrice) * asset.quantity;
                  const plPct = asset.purchasePrice > 0 ? ((asset.currentPrice ?? asset.purchasePrice) - asset.purchasePrice) / asset.purchasePrice * 100 : 0;
                  return (
                    <tr key={i} className="hover:bg-gray-50 transition-colors">
                      <td className="py-3 pr-4">
                        <span className="font-mono font-bold text-primary-700 text-sm">{asset.symbol}</span>
                      </td>
                      <td className="py-3 pr-4 text-sm text-gray-700">{asset.name}</td>
                      <td className="py-3 pr-4">
                        <span className="text-xs">{assetTypeLabel[asset.assetType] ?? asset.assetType}</span>
                      </td>
                      <td className="py-3 pr-4 text-sm text-gray-700">{asset.quantity.toLocaleString()}</td>
                      <td className="py-3 pr-4 text-sm text-gray-700">{formatCurrency(asset.purchasePrice)}</td>
                      <td className="py-3 pr-4 text-sm text-gray-700">
                        {asset.currentPrice != null ? formatCurrency(asset.currentPrice) : <span className="text-gray-400">—</span>}
                      </td>
                      <td className="py-3 pr-4 text-sm font-semibold text-gray-900">{formatCurrency(mv)}</td>
                      <td className="py-3">
                        <div className={`text-sm font-medium ${pl >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                          {pl >= 0 ? '+' : ''}{formatCurrency(pl)}
                          <span className="text-xs ml-1 opacity-70">({plPct >= 0 ? '+' : ''}{plPct.toFixed(2)}%)</span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot className="border-t-2 border-gray-200">
                <tr>
                  <td colSpan={6} className="pt-3 text-sm font-semibold text-gray-700">Total</td>
                  <td className="pt-3 text-sm font-bold text-gray-900">{formatCurrency(portfolio.totalValue)}</td>
                  <td className="pt-3">
                    <span className={`text-sm font-bold ${(portfolio.totalGainLoss ?? 0) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {(portfolio.totalGainLoss ?? 0) >= 0 ? '+' : ''}{formatCurrency(portfolio.totalGainLoss ?? 0)}
                    </span>
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
};
