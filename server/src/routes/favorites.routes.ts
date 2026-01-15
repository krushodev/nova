import { FastifyInstance } from 'fastify';
import { ZodTypeProvider } from 'fastify-type-provider-zod';
import { FavoriteController } from '../controllers/FavoriteController';
import { authenticate } from '../middlewares';
import { z } from 'zod';

const AddFavoriteSchema = z.object({
  symbol: z.string().min(1)
});

export async function favoritesRoutes(app: FastifyInstance) {
  const server = app.withTypeProvider<ZodTypeProvider>();

  // Todas las rutas requieren autenticación
  server.addHook('preHandler', authenticate);

  server.post(
    '/add',
    {
      schema: {
        body: AddFavoriteSchema,
        tags: ['Favorites'],
        description: 'Add instrument to user favorites'
      }
    },
    FavoriteController.addFavorite
  );

  server.delete(
    '/remove',
    {
      schema: {
        body: AddFavoriteSchema,
        tags: ['Favorites'],
        description: 'Remove instrument from user favorites'
      }
    },
    FavoriteController.removeFavorite
  );

  server.get(
    '/',
    {
      schema: {
        tags: ['Favorites'],
        description: 'Get user favorites list'
      }
    },
    FavoriteController.getFavorites
  );
}
