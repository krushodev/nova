export interface Favorite {
  id: string;
  symbol: string;
  name?: string;
  type?: string;
  baseAsset?: string;
  quoteAsset?: string;
  addedAt: string;
}

export interface FavoritesResponse {
  success: boolean;
  data: Favorite[];
  message?: string;
}

export interface FavoriteResponse {
  success: boolean;
  data?: { id: string; symbol: string };
  message?: string;
}

export interface FavoriteButtonProps {
  symbol: string;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export interface WatchlistProps {
  className?: string;
}

export interface FavoritesState {
  favorites: Favorite[];
  loading: boolean;
  error: string | null;

  fetchFavorites: () => Promise<void>;
  addToFavorites: (symbol: string) => Promise<void>;
  removeFromFavorites: (symbol: string) => Promise<void>;
  isFavorite: (symbol: string) => boolean;
  clearError: () => void;
}
