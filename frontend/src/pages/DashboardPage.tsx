import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  PieChart, Pie, Cell, Legend, Tooltip, ResponsiveContainer,
} from 'recharts';
import { PlusIcon } from '@heroicons/react/24/outline';
import { portfolioApi } from '@/api/portfolios';
import { useAuth } from '@/hooks/useAuth';
import { StatCard } from '@/components/ui/StatCard';
import { Card, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { formatCurrency, formatDate, gainLossPercent } from '@/utils/format';
import type { Portfolio } from '@/types';

const COLORS = ['#3b82f6', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [portfolios, setPortfolios] = useState<Portfolio[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const res = await portfolioApi.getAll(0, 50);
      setPortfolios(res.data.data.content);
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const totalValue = portfolios.reduce((s, p) => s + p.totalValue, 0);
  const totalGain  = portfolios.reduce((s, p) => s + (p.totalGainLoss ?? 0), 0);
  const totalGainPct = gainLossPercent(totalGain, totalValue);
  const activeCount  = portfolios.filter((p) => p.status === 'ACTIVE').length;
  const totalAssets  = portfolios.reduce((s, p) => s + p.assets.length, 0);

  const pieData = portfolios.filter((p) => p.totalValue > 0)
    .map((p) => ({ name: p.portfolioName, value: p.totalValue }));

  const assetTypeCounts: Record<string, number> = {};
  portfolios.forEach((p) => p.assets.forEach((a) => {
    assetTypeCounts[a.assetType] = (assetTypeCounts[a.assetType] || 0) + 1;
  }));
  const assetTypeData = Object.entries(assetTypeCounts).map(([name, value]) => ({ name, value }));

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-600" />
    </div>
  );

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {greeting}, {user?.fullName?.split(' ')[0]} 👋
          </h1>
          <p className="text-gray-500 mt-1">Here's your investment overview</p>
        </div>
        <Button onClick={() => navigate('/portfolios/new')}>
          <PlusIcon className="w-4 h-4" /> New Portfolio
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Portfolio Value"    value={formatCurrency(totalValue)}
          subtitle={`${totalGain >= 0 ? '+' : ''}${formatCurrency(totalGain)} (${totalGainPct.toFixed(2)}%)`}
          trend={totalGain >= 0 ? 'up' : 'down'} icon={<span className="text-xl">💰</span>} />
        <StatCard title="Active Portfolios"        value={String(activeCount)}
          subtitle={`${portfolios.length} total`} trend="neutral" icon={<span className="text-xl">📊</span>} />
        <StatCard title="Total Assets"             value={String(totalAssets)}
          subtitle="across all portfolios"        trend="neutral" icon={<span className="text-xl">🏦</span>} />
        <StatCard title="Overall P&L"
          value={formatCurrency(Math.abs(totalGain))}
          subtitle={totalGain >= 0 ? 'Gain' : 'Loss'}
          trend={totalGain >= 0 ? 'up' : 'down'} icon={<span className="text-xl">{totalGain >= 0 ? '📈' : '📉'}</span>} />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader title="Portfolio Allocation" subtitle="Value distribution" />
          {pieData.length > 0 ? (
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" outerRadius={90} dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                  {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip formatter={(v: number) => formatCurrency(v)} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-64 flex items-center justify-center text-gray-400 flex-col gap-2">
              <span className="text-4xl">📭</span><p>No portfolio data yet</p>
            </div>
          )}
        </Card>

        <Card>
          <CardHeader title="Asset Type Breakdown" subtitle="Holdings by category" />
          {assetTypeData.length > 0 ? (
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie data={assetTypeData} cx="50%" cy="50%" innerRadius={60} outerRadius={90} dataKey="value" label>
                  {assetTypeData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip /><Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-64 flex items-center justify-center text-gray-400 flex-col gap-2">
              <span className="text-4xl">📊</span><p>Add assets to see breakdown</p>
            </div>
          )}
        </Card>
      </div>

      {/* Recent Portfolios */}
      <Card>
        <CardHeader title="Recent Portfolios" subtitle={`${portfolios.length} total`}
          action={<Button variant="secondary" size="sm" onClick={() => navigate('/portfolios')}>View All</Button>} />
        {portfolios.length === 0 ? (
          <div className="text-center py-12 text-gray-400">
            <p className="text-5xl mb-3">📁</p>
            <p className="font-medium">No portfolios yet</p>
            <p className="text-sm mt-1">Create your first portfolio to get started</p>
            <Button className="mt-4" onClick={() => navigate('/portfolios/new')}>
              <PlusIcon className="w-4 h-4" /> Create Portfolio
            </Button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-100">
              <thead>
                <tr className="text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {['Portfolio', 'Value', 'P&L', 'Assets', 'Status', 'Created'].map((h) => (
                    <th key={h} className="pb-3 pr-4">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {portfolios.slice(0, 5).map((p) => (
                  <tr key={p.id} onClick={() => navigate(`/portfolios/${p.id}`)}
                    className="hover:bg-gray-50 cursor-pointer transition-colors">
                    <td className="py-3 pr-4">
                      <p className="font-medium text-gray-900 text-sm">{p.portfolioName}</p>
                      {p.description && <p className="text-xs text-gray-400 truncate max-w-xs">{p.description}</p>}
                    </td>
                    <td className="py-3 pr-4 text-sm font-semibold text-gray-900">{formatCurrency(p.totalValue)}</td>
                    <td className="py-3 pr-4">
                      <span className={`text-sm font-medium ${(p.totalGainLoss ?? 0) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {(p.totalGainLoss ?? 0) >= 0 ? '+' : ''}{formatCurrency(p.totalGainLoss ?? 0)}
                      </span>
                    </td>
                    <td className="py-3 pr-4 text-sm text-gray-600">{p.assets.length}</td>
                    <td className="py-3 pr-4">
                      <Badge variant={p.status === 'ACTIVE' ? 'green' : p.status === 'INACTIVE' ? 'yellow' : 'gray'}>
                        {p.status}
                      </Badge>
                    </td>
                    <td className="py-3 text-sm text-gray-500">{formatDate(p.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
};
