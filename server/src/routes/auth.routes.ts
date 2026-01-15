import { FastifyInstance } from 'fastify';
import { AuthController } from '../controllers/AuthController';
import { authenticate } from '../middlewares';

export async function authRoutes(app: FastifyInstance) {
  app.post('/register', AuthController.register);
  app.post('/login', AuthController.login);

  // Google OAuth callback route (la ruta de inicio es manejada por el plugin OAuth2)
  app.get('/google/callback', AuthController.googleOAuthCallback);

  app.get('/me', { preHandler: [authenticate] }, AuthController.getMe);
}
