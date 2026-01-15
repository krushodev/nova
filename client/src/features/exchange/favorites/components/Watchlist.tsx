import React, { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useFavoritesStore } from '../store/useFavoritesStore';
import { useChartStore } from '@/features/chart/store/useChartStore';
import { FavoriteButton } from './FavoriteButton';
import { cn } from '@/shared/lib/utils';
import type { WatchlistProps, Favorite } from '@/features/exchange/favorites/types';

export const Watchlist: React.FC<WatchlistProps> = ({ className }) => {
  const { t } = useTranslation();
  const { favorites, loading, error, fetchFavorites } = useFavoritesStore();
  const { setSymbol } = useChartStore();

  useEffect(() => {
    fetchFavorites();
  }, [fetchFavorites]);

  const handleSelectFavorite = (symbol: string) => {
    setSymbol(symbol);
  };

  if (loading && favorites.length === 0) {
    return (
      <div className={cn('p-4', className)}>
        <div className="animate-pulse space-y-2">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-12 bg-muted rounded-lg" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={cn('p-4', className)}>
        <div className="text-destructive text-sm">{error}</div>
      </div>
    );
  }

  if (favorites.length === 0) {
    return (
      <div className={cn('p-4 text-center text-muted-foreground', className)}>
        <p className="font-medium">{t('watchlist.noFavorites')}</p>
        <p className="text-sm mt-1">{t('watchlist.addInstruments')}</p>
      </div>
    );
  }

  return (
    <div className={cn('space-y-1', className)}>
      <h3 className="text-sm font-medium text-muted-foreground px-2 py-1">{t('watchlist.title')}</h3>
      {favorites.map((favorite: Favorite) => (
        <div key={favorite.id} className="flex items-center justify-between p-2 hover:bg-muted/50 rounded-lg transition-colors cursor-pointer" onClick={() => handleSelectFavorite(favorite.symbol)}>
          <div className="flex items-center space-x-3 flex-1">
            <div>
              <div className="font-medium text-foreground">{favorite.symbol}</div>
              {favorite.name && <div className="text-sm text-muted-foreground">{favorite.name}</div>}
            </div>
          </div>

          <div className="flex items-center space-x-1" onClick={e => e.stopPropagation()}>
            <FavoriteButton symbol={favorite.symbol} size="sm" className="opacity-60 hover:opacity-100" />
          </div>
        </div>
      ))}
    </div>
  );
};
