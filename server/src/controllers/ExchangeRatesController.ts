import { FastifyReply, FastifyRequest } from 'fastify';
import { z } from 'zod';
import redis from '../infra/redis';
import { AppDataSource } from '../config/data-source';
import { Instrument } from '../domain/entities/Instrument';

export const GetExchangeRatesSchema = z.object({
  symbols: z.string().optional().default('BTCUSDT,ETHUSDT,BNBUSDT')
});

export class ExchangeRatesController {
  static async getExchangeRates(req: FastifyRequest<{ Querystring: any }>, reply: FastifyReply) {
    const { symbols } = req.query as any;

    try {
      const cacheKey = `exchange:rates:${symbols}`;

      const cachedData = await redis.get(cacheKey);
      if (cachedData) {
        reply.header('X-Cache', 'HIT');
        return reply.send(JSON.parse(cachedData));
      }

      const instrumentRepo = AppDataSource.getRepository(Instrument);
      const symbolsArray = symbols.split(',').map((s: string) => s.trim());

      const validSymbols = await Promise.all(
        symbolsArray.map(async (symbol: string) => {
          const instrument = await instrumentRepo.findOne({ where: { symbol, isActive: true } });
          return instrument ? symbol : null;
        })
      ).then(symbols => symbols.filter(Boolean));

      const rates = [];
      for (const symbol of validSymbols) {
        const cachedPrice = await redis.get(`market:klines:${symbol}:15m:latest`);
        if (cachedPrice) {
          const priceData = JSON.parse(cachedPrice);
          rates.push({
            symbol: symbol,
            price: priceData.close,
            priceChange: priceData.priceChange || 0,
            high24h: priceData.high || priceData.close,
            low24h: priceData.low || priceData.close,
            volume: priceData.volume || 0,
            quoteVolume: priceData.quoteVolume || 0,
            openTime: priceData.time || Date.now(),
            closeTime: Date.now(),
            count: 1
          });
        }
      }

      const payload = {
        success: true,
        data: rates,
        timestamp: Date.now()
      };

      await redis.set(cacheKey, JSON.stringify(payload), 'EX', 3);

      reply.header('X-Cache', 'MISS');
      return reply.send(payload);
    } catch (error) {
      console.error('❌ Exchange Rates Error:', error);
      return reply.status(502).send({
        success: false,
        message: 'Failed to fetch exchange rates'
      });
    }
  }

  static async getFiatRates(req: FastifyRequest, reply: FastifyReply) {
    try {
      const cacheKey = 'exchange:fiat-rates';

      const cachedData = await redis.get(cacheKey);
      if (cachedData) {
        reply.header('X-Cache', 'HIT');
        return reply.send(JSON.parse(cachedData));
      }

      const fiatRates = {
        base: 'USD',
        rates: {
          USD: 1,
          EUR: 0.92,
          GBP: 0.79,
          JPY: 149.5,
          CHF: 0.88,
          CAD: 1.36,
          AUD: 1.52,
          NZD: 1.63,
          CNY: 7.24,
          INR: 83.12,
          BRL: 5.08,
          MXN: 17.15,
          ARS: 890.5,
          KRW: 1350.0
        }
      };

      const payload = {
        success: true,
        data: fiatRates,
        timestamp: Date.now()
      };

      await redis.set(cacheKey, JSON.stringify(payload), 'EX', 60);

      reply.header('X-Cache', 'MISS');
      return reply.send(payload);
    } catch (error) {
      console.error('❌ Fiat Rates Error:', error);
      return reply.status(502).send({
        success: false,
        message: 'Failed to fetch fiat rates'
      });
    }
  }
}
