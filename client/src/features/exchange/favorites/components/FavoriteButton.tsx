import React from 'react';
import { Star, StarOff } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useFavoritesStore } from '../store/useFavoritesStore';
import { cn } from '@/shared/lib/utils';
import type { FavoriteButtonProps } from '@/features/exchange/favorites/types';  

export const FavoriteButton: React.FC<FavoriteButtonProps> = ({ symbol, className, size = 'md' }) => {
  const { addToFavorites, removeFromFavorites, isFavorite, loading } = useFavoritesStore();

  const isFavorited = isFavorite(symbol);

  const handleToggleFavorite = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (loading) return;

    try {
      if (isFavorited) {
        await removeFromFavorites(symbol);
        toast.success('Eliminado de favoritos');
      } else {
        await addToFavorites(symbol);
        toast.success('Añadido a favoritos');
      }
    } catch (error) {
      console.error('Failed to toggle favorite:', error);
      toast.error('Error al actualizar favoritos');
    }
  };

  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-6 h-6'
  };

  return (
    <button
      onClick={handleToggleFavorite}
      disabled={loading}
      className={cn('p-1 rounded-full transition-all duration-200 hover:bg-gray-100 dark:hover:bg-gray-800', 'disabled:opacity-50 disabled:cursor-not-allowed', className)}
      title={isFavorited ? 'Remove from favorites' : 'Add to favorites'}
    >
      {isFavorited ? <Star className={cn(sizeClasses[size], 'fill-yellow-400 text-yellow-400')} /> : <StarOff className={cn(sizeClasses[size], 'text-gray-400 hover:text-yellow-400')} />}
    </button>
  );
};
