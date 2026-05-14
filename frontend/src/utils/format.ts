export const formatCurrency = (value: number, currency = 'USD') =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(value);

export const formatPercent = (value: number) =>
  `${value >= 0 ? '+' : ''}${value.toFixed(2)}%`;

export const formatDate = (iso: string) =>
  new Intl.DateTimeFormat('en-US', { year: 'numeric', month: 'short', day: 'numeric' }).format(new Date(iso));

export const gainLossPercent = (gain: number, totalValue: number): number => {
  const costBasis = totalValue - gain;
  if (costBasis === 0) return 0;
  return (gain / costBasis) * 100;
};

export const assetTypeLabel: Record<string, string> = {
  STOCK: '📈 Stock',
  CRYPTO: '🪙 Crypto',
  BOND: '🏛️ Bond',
  ETF: '📦 ETF',
};

export const statusColor: Record<string, string> = {
  ACTIVE:   'bg-success-100 text-green-700',
  INACTIVE: 'bg-warning-100 text-yellow-700',
  ARCHIVED: 'bg-gray-100 text-gray-600',
};
