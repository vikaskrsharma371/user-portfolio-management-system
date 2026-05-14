import api from './axios';
import type { ApiResponse, PagedResponse, Portfolio, PortfolioRequest, AssetRequest } from '@/types';

export const portfolioApi = {
  create: (data: PortfolioRequest) =>
    api.post<ApiResponse<Portfolio>>('/portfolios', data),

  getAll: (page = 0, size = 10, sortBy = 'createdAt', sortDir = 'desc') =>
    api.get<ApiResponse<PagedResponse<Portfolio>>>('/portfolios', {
      params: { page, size, sortBy, sortDir },
    }),

  getById: (id: string) =>
    api.get<ApiResponse<Portfolio>>(`/portfolios/${id}`),

  update: (id: string, data: PortfolioRequest) =>
    api.put<ApiResponse<Portfolio>>(`/portfolios/${id}`, data),

  delete: (id: string) =>
    api.delete<ApiResponse<null>>(`/portfolios/${id}`),

  addAsset: (portfolioId: string, asset: AssetRequest) =>
    api.post<ApiResponse<Portfolio>>(`/portfolios/${portfolioId}/assets`, asset),

  recalculate: (id: string) =>
    api.patch<ApiResponse<Portfolio>>(`/portfolios/${id}/recalculate`),
};
