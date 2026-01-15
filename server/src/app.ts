import 'reflect-metadata';
import Fastify from 'fastify';
import websocket from '@fastify/websocket';
import cors from '@fastify/cors';
import fastifyJwt from '@fastify/jwt';
import fastifyCookie from '@fastify/cookie';
import fastifyOauth2 from '@fastify/oauth2';
import { serializerCompiler, validatorCompiler } from 'fastify-type-provider-zod';
import dotenv from 'dotenv';

// Config & Infra
import { initDB, AppDataSource } from './config/data-source';
import { binanceService } from './infra/binance/BinanceService';
import { Instrument } from './domain/entities/Instrument';
import './infra/redis';

// Routes & Handlers
import { websocketHandler } from './websocket/ws-handler';
import { marketRoutes } from './routes/market.routes';
import { authRoutes } from './routes/auth.routes';
import { favoritesRoutes } from './routes/favorites.routes';
import { exchangeRatesRoutes } from './routes/exchangeRates.routes';

dotenv.config();

const app = Fastify({ logger: true });

// 1. Configuración de Validación (Zod)
app.setValidatorCompiler(validatorCompiler);
app.setSerializerCompiler(serializerCompiler);

// 2. Plugins Globales
app.register(cors, { origin: '*' });
app.register(fastifyCookie);
app.register(websocket);
app.register(marketRoutes, { prefix: '/api/market' });
app.register(authRoutes, { prefix: '/api/auth' });
app.register(favoritesRoutes, { prefix: '/api/favorites' });
app.register(exchangeRatesRoutes, { prefix: '/api/exchange' });

// 3. Google OAuth Configuration
app.register(fastifyOauth2, {
  name: 'googleOAuth2',
  credentials: {
    client: {
      id: process.env.GOOGLE_CLIENT_ID || '',
      secret: process.env.GOOGLE_CLIENT_SECRET || ''
    },
    auth: fastifyOauth2.GOOGLE_CONFIGURATION
  },
  startRedirectPath: '/api/auth/google',
  callbackUri: `${process.env.NODE_ENV === 'production' ? 'https://yourdomain.com' : 'http://localhost:3000'}/api/auth/google/callback`
});

// 4. Autenticación JWT
app.register(fastifyJwt, {
  secret: process.env.JWT_SECRET || 'super_secret_dev_key'
});

// 5. Rutas WebSocket
app.register(async fastify => {
  fastify.get('/ws', { websocket: true }, websocketHandler);
});

// Health Check
app.get('/health', async () => {
  return { status: 'ok', runtime: 'Bun', version: '1.0.0' };
});

const start = async () => {
  try {
    // Inicializar DB (TypeORM)
    await initDB();

    // Iniciar conexión con Binance para pares activos
    const instrumentRepo = AppDataSource.getRepository(Instrument);
    const activeInstruments = await instrumentRepo.findBy({ isActive: true });

    if (activeInstruments.length > 0) {
      const symbols = activeInstruments.map(i => i.symbol);
      console.log(`🚀 Starting Market Stream for: ${symbols.join(', ')}`);
      binanceService.connect(symbols);
    }

    const port = parseInt(process.env.PORT || '8080');
    await app.listen({ port, host: '0.0.0.0' });
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }
};

start();
