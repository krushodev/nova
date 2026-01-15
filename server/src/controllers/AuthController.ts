import { FastifyReply, FastifyRequest } from 'fastify';
import { z } from 'zod';
import { AuthService } from '../services/AuthService';

const authService = new AuthService();

const RegisterSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  name: z.string().optional()
});

const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string()
});

export class AuthController {
  static async register(req: FastifyRequest, reply: FastifyReply) {
    try {
      const { email, password, name } = RegisterSchema.parse(req.body);
      const user = await authService.register(email, password, name);

      return reply.status(201).send({
        success: true,
        data: { id: user.id, email: user.email }
      });
    } catch (error: any) {
      return reply.status(400).send({ success: false, message: error.message });
    }
  }

  static async login(req: FastifyRequest, reply: FastifyReply) {
    try {
      const { email, password } = LoginSchema.parse(req.body);
      const user = await authService.validateUser(email, password);

      if (!user) {
        return reply.status(401).send({ success: false, message: 'Invalid credentials' });
      }

      const token = req.server.jwt.sign({ id: user.id, email: user.email });

      return reply.send({ success: true, token });
    } catch (error: any) {
      return reply.status(400).send({ success: false, message: error.message });
    }
  }

  static async getMe(req: FastifyRequest, reply: FastifyReply) {
    const user = await authService.getUserById(req.user.id);
    if (!user) return reply.status(404).send({ message: 'User not found' });

    const { password, ...safeUser } = user;
    return reply.send({ success: true, data: safeUser });
  }

  static async googleOAuthCallback(req: FastifyRequest, reply: FastifyReply) {
    try {
      const { token } = await (req.server as any).googleOAuth2.getAccessTokenFromAuthorizationCodeFlow(req);

      const googleUserInfo = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
        headers: {
          Authorization: `Bearer ${token.access_token}`
        }
      }).then(res => res.json());

      const user = await authService.findOrCreateGoogleUser(googleUserInfo.email, googleUserInfo.name, googleUserInfo.id);

      if (!user) {
        return reply.status(400).send({ success: false, message: 'Failed to create user' });
      }

      const jwtToken = req.server.jwt.sign({ id: user.id, email: user.email });

      const redirectUrl = `${process.env.NODE_ENV === 'production' ? 'https://yourdomain.com' : 'http://localhost:3000'}/auth/callback?token=${jwtToken}`;
      return reply.redirect(redirectUrl);
    } catch (error: any) {
      return reply.status(500).send({ success: false, message: error.message });
    }
  }
}
