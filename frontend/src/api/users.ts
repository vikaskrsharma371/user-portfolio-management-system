import api from './axios';
import type { ApiResponse, User } from '@/types';

export const userApi = {
  getMe: () =>
    api.get<ApiResponse<User>>('/users/me'),

  updateMe: (id: string, data: Partial<{ fullName: string; password: string }>) =>
    api.put<ApiResponse<User>>(`/users/${id}`, data),
};
