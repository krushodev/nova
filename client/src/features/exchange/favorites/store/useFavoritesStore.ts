import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { getFavorites, addFavorite, removeFavorite } from '../api/favoritesApi';
import type { FavoritesState } from '@/features/exchange/favorites/types';

export const useFavoritesStore = create<FavoritesState>()(
  devtools(
    (set, get) => ({
      favorites: [],
      loading: false,
      error: null,

      fetchFavorites: async () => {
        set({ loading: true, error: null });
        try {
          const favorites = await getFavorites();
          set({ favorites, loading: false });
        } catch (error) {
          set({
            error: error instanceof Error ? error.message : 'Failed to fetch favorites',
            loading: false
          });
        }
      },

      addToFavorites: async (symbol: string) => {
        set({ loading: true, error: null });
        try {
          await addFavorite(symbol);

          const favorites = await getFavorites();
          set({ favorites, loading: false });
        } catch (error) {
          set({
            error: error instanceof Error ? error.message : 'Failed to add favorite',
            loading: false
          });
        }
      },

      removeFromFavorites: async (symbol: string) => {
        set({ loading: true, error: null });
        try {
          await removeFavorite(symbol);

          const currentFavorites = get().favorites;
          const updatedFavorites = currentFavorites.filter(fav => fav.symbol !== symbol);
          set({ favorites: updatedFavorites, loading: false });
        } catch (error) {
          set({
            error: error instanceof Error ? error.message : 'Failed to remove favorite',
            loading: false
          });
        }
      },

      isFavorite: (symbol: string) => {
        const { favorites } = get();
        return favorites.some(fav => fav.symbol === symbol);
      },

      clearError: () => set({ error: null })
    }),
    {
      name: 'favorites-store'
    }
  )
);
