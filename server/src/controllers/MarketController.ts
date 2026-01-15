import { FastifyReply, FastifyRequest } from 'fastify';
import axios from 'axios';
import { z } from 'zod';
import redis from '../infra/redis';
import { Like } from 'typeorm';
import { AppDataSource } from '../config/data-source';
import { Instrument } from '../domain/entities/Instrument';

export const GetKlinesSchema = z.object({
  symbol: z.string().min(1),
  interval: z.enum(['1m', '5m', '15m', '1h', '4h', '1d', '1w', '1M']).default('1m'),
  limit: z.coerce.number().min(1).max(1000).default(100)
});

export class MarketController {
  static async getKlines(req: FastifyRequest<{ Querystring: any }>, reply: FastifyReply) {
    const { symbol, interval, limit } = req.query as any;

    const cacheKey = `market:klines:${symbol.toUpperCase()}:${interval}:${limit}`;

    try {
      const cachedData = await redis.get(cacheKey);
      if (cachedData) {
        reply.header('X-Cache', 'HIT');
        return reply.send(JSON.parse(cachedData));
      }

      const targetUrl = 'https://api.binance.com/api/v3/klines';
      const response = await axios.get(targetUrl, {
        params: {
          symbol: symbol.toUpperCase(),
          interval: interval,
          limit: limit
        },
        timeout: 5000
      });

      const data = response.data.map((k: any[]) => ({
        time: k[0],
        open: parseFloat(k[1]),
        high: parseFloat(k[2]),
        low: parseFloat(k[3]),
        close: parseFloat(k[4]),
        volume: parseFloat(k[5])
      }));

      const payload = { success: true, data };

      // 3. Guardar en Redis con expiración (TTL)
      // 10 segundos es suficiente para no saturar y mantener realtime
      await redis.set(cacheKey, JSON.stringify(payload), 'EX', 10);

      reply.header('X-Cache', 'MISS');
      return reply.send(payload);
    } catch (error) {
      console.error('❌ Market Proxy Error:', error);
      return reply.status(502).send({
        success: false,
        message: 'Upstream data unavailable'
      });
    }
  }

  static async getAllInstruments(req: FastifyRequest, reply: FastifyReply) {
    try {
      const repo = AppDataSource.getRepository(Instrument);

      // Obtener todos los instrumentos ordenados por tipo y símbolo
      const instruments = await repo.find({
        order: { type: 'ASC', symbol: 'ASC' }
      });

      // Agrupar por tipo para mejor organización
      const grouped = instruments.reduce((acc, instrument) => {
        if (!acc[instrument.type]) {
          acc[instrument.type] = [];
        }
        acc[instrument.type].push(instrument);
        return acc;
      }, {} as Record<string, Instrument[]>);

      return reply.send({
        success: true,
        data: {
          all: instruments,
          grouped: grouped,
          total: instruments.length
        }
      });
    } catch (error) {
      console.error('❌ Get All Instruments Error:', error);
      return reply.status(500).send({
        success: false,
        message: 'Failed to fetch instruments'
      });
    }
  }

  static async searchInstruments(req: FastifyRequest<{ Querystring: { q: string } }>, reply: FastifyReply) {
    const { q } = req.query;
    if (!q || q.length < 1) return reply.send({ success: true, data: [] });

    const repo = AppDataSource.getRepository(Instrument);

    // Búsqueda mejorada por símbolo, nombre o baseAsset
    const results = await repo.find({
      where: [{ symbol: Like(`%${q.toUpperCase()}%`) }, { name: Like(`%${q}%`) }, { baseAsset: Like(`%${q.toUpperCase()}%`) }],
      take: 50, // Aumentado a 50 resultados
      order: { symbol: 'ASC' }
    });

    return reply.send({ success: true, data: results });
  }
}
