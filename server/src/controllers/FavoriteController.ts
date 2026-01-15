import { FastifyReply, FastifyRequest } from 'fastify';
import { z } from 'zod';
import { AppDataSource } from '../config/data-source';
import { Favorite } from '../domain/entities/Favorite';
import { Instrument } from '../domain/entities/Instrument';

const favoriteRepo = AppDataSource.getRepository(Favorite);
const instrumentRepo = AppDataSource.getRepository(Instrument);

const AddFavoriteSchema = z.object({
  symbol: z.string().min(1)
});

export class FavoriteController {
  static async addFavorite(req: FastifyRequest, reply: FastifyReply) {
    try {
      const { symbol } = AddFavoriteSchema.parse(req.body);
      const userId = req.user.id;

      const instrument = await instrumentRepo.findOneBy({
        symbol,
        isActive: true
      });

      if (!instrument) {
        return reply.status(404).send({
          success: false,
          message: 'Instrument not found or not available'
        });
      }

      const invalidSymbols = ['USDTUSDC', 'USDTBUSD', 'USDTDAI', 'USDCBUSD'];
      if (invalidSymbols.includes(symbol.toUpperCase())) {
        return reply.status(400).send({
          success: false,
          message: 'This symbol is not supported for trading'
        });
      }

      const existingFavorite = await favoriteRepo.findOneBy({
        userId,
        symbol
      });

      if (existingFavorite) {
        return reply.status(400).send({
          success: false,
          message: 'Instrument already in favorites'
        });
      }

      const favorite = favoriteRepo.create({
        userId,
        symbol
      });

      await favoriteRepo.save(favorite);

      return reply.status(201).send({
        success: true,
        data: { id: favorite.id, symbol: favorite.symbol }
      });
    } catch (error: any) {
      return reply.status(400).send({
        success: false,
        message: error.message
      });
    }
  }

  static async removeFavorite(req: FastifyRequest, reply: FastifyReply) {
    try {
      const { symbol } = AddFavoriteSchema.parse(req.body);
      const userId = req.user.id;

      const favorite = await favoriteRepo.findOneBy({
        userId,
        symbol
      });

      if (!favorite) {
        return reply.status(404).send({
          success: false,
          message: 'Favorite not found'
        });
      }

      await favoriteRepo.remove(favorite);

      return reply.send({
        success: true,
        message: 'Favorite removed successfully'
      });
    } catch (error: any) {
      return reply.status(400).send({
        success: false,
        message: error.message
      });
    }
  }

  static async getFavorites(req: FastifyRequest, reply: FastifyReply) {
    try {
      const userId = req.user.id;

      const favorites = await favoriteRepo.find({
        where: { userId },
        order: { createdAt: 'DESC' }
      });

      const symbols = favorites.map(f => f.symbol);
      const instruments = await instrumentRepo.findBy({
        symbol: symbols.length > 0 ? ({ $in: symbols } as any) : undefined
      });

      const result = favorites.map(favorite => {
        const instrument = instruments.find(i => i.symbol === favorite.symbol);
        return {
          id: favorite.id,
          symbol: favorite.symbol,
          name: instrument?.name,
          type: instrument?.type,
          baseAsset: instrument?.baseAsset,
          quoteAsset: instrument?.quoteAsset,
          addedAt: favorite.createdAt
        };
      });

      return reply.send({
        success: true,
        data: result
      });
    } catch (error: any) {
      return reply.status(400).send({
        success: false,
        message: error.message
      });
    }
  }
}
