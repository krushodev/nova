import { FastifyInstance } from 'fastify';
import { ZodTypeProvider } from 'fastify-type-provider-zod';
import { MarketController, GetKlinesSchema } from '../controllers/MarketController';
import z from 'zod';

export async function marketRoutes(app: FastifyInstance) {
  const server = app.withTypeProvider<ZodTypeProvider>();

  server.get(
    '/klines',
    {
      schema: {
        querystring: GetKlinesSchema,
        tags: ['Market'],
        description: 'Get historical klines/candles data proxied from Binance'
      }
    },
    MarketController.getKlines
  );

  server.get('/search', { schema: { querystring: z.object({ q: z.string() }) } }, MarketController.searchInstruments);

  server.get(
    '/instruments',
    {
      schema: {
        tags: ['Market'],
        description: 'Get all available trading instruments'
      }
    },
    MarketController.getAllInstruments
  );
}
