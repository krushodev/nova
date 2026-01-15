import { apiClient } from '@/shared/api/client';
import type { Favorite, FavoritesResponse, FavoriteResponse } from '@/features/exchange/favorites/types';

export const getFavorites = async (): Promise<Favorite[]> => {
  const { data } = await apiClient.get<FavoritesResponse>('/favorites');
  return data.data || [];
};

export const addFavorite = async (symbol: string): Promise<{ id: string; symbol: string }> => {
  const { data } = await apiClient.post<FavoriteResponse>('/favorites/add', { symbol });
  if (!data.success || !data.data) {
    throw new Error(data.message || 'Failed to add favorite');
  }
  return data.data;
};

export const removeFavorite = async (symbol: string): Promise<void> => {
  const { data } = await apiClient.delete<FavoriteResponse>('/favorites/remove', { data: { symbol } });
  if (!data.success) {
    throw new Error(data.message || 'Failed to remove favorite');
  }
};
