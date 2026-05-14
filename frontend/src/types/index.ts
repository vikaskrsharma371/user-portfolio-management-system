// ─── Auth ─────────────────────────────────────────────────────────────────────

export interface User {
  id: string;
  fullName: string;
  email: string;
  role: 'USER' | 'ADMIN';
  enabled: boolean;
  createdAt?: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  expiresIn: number;
  user: User;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  fullName: string;
  email: string;
  password: string;
}

export interface RefreshTokenRequest {
  refreshToken: string;
}

// ─── Portfolio ────────────────────────────────────────────────────────────────

export type AssetType = 'STOCK' | 'CRYPTO' | 'BOND' | 'ETF';
export type PortfolioStatus = 'ACTIVE' | 'INACTIVE' | 'ARCHIVED';

export interface Asset {
  symbol: string;
  name: string;
  quantity: number;
  purchasePrice: number;
  currentPrice: number | null;
  assetType: AssetType;
}

export interface Portfolio {
  id: string;
  userId: string;
  portfolioName: string;
  description?: string;
  totalValue: number;
  totalGainLoss: number;
  assets: Asset[];
  status: PortfolioStatus;
  createdAt: string;
  updatedAt: string;
}

export interface PortfolioRequest {
  portfolioName: string;
  description?: string;
  status?: PortfolioStatus;
  assets?: AssetRequest[];
}

export interface AssetRequest {
  symbol: string;
  name: string;
  quantity: number;
  purchasePrice: number;
  currentPrice?: number;
  assetType: AssetType;
}

// ─── API Wrappers ─────────────────────────────────────────────────────────────

export interface ApiResponse<T> {
  status: number;
  message: string;
  data: T;
  errors?: Record<string, string> | null;
  timestamp: string;
}

export interface PagedResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  last: boolean;
}

// ─── UI helpers ───────────────────────────────────────────────────────────────

export interface SelectOption {
  label: string;
  value: string;
}
