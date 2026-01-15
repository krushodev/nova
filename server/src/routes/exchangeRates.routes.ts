import { FastifyInstance } from 'fastify';
import { ZodTypeProvider } from 'fastify-type-provider-zod';
import { ExchangeRatesController, GetExchangeRatesSchema } from '../controllers/ExchangeRatesController';

export async function exchangeRatesRoutes(app: FastifyInstance) {
  const server = app.withTypeProvider<ZodTypeProvider>();

  server.get(
    '/rates/crypto',
    {
      schema: {
        querystring: GetExchangeRatesSchema,
        tags: ['Exchange'],
        description: 'Get cryptocurrency exchange rates from Binance'
      }
    },
    ExchangeRatesController.getExchangeRates
  );

  server.get(
    '/fiat-rates',
    {
      schema: {
        tags: ['Exchange'],
        description: 'Get fiat currency exchange rates'
      }
    },
    ExchangeRatesController.getFiatRates
  );
}
