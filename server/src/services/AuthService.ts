import bcrypt from 'bcryptjs';
import { Repository } from 'typeorm';
import { AppDataSource } from '../config/data-source';
import { User } from '../domain/entities/User';

export class AuthService {
  private userRepo: Repository<User>;

  constructor() {
    this.userRepo = AppDataSource.getRepository(User);
  }

  async register(email: string, password: string, name?: string): Promise<User> {
    const existingUser = await this.userRepo.findOneBy({ email });
    if (existingUser) {
      throw new Error('User already exists');
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = this.userRepo.create({
      email,
      password: hashedPassword,
      name
    });

    return await this.userRepo.save(newUser);
  }

  async validateUser(email: string, password: string): Promise<User | null> {
    const user = await this.userRepo.findOneBy({ email });
    if (!user) return null;

    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) return null;

    return user;
  }

  async getUserById(id: string): Promise<User | null> {
    return await this.userRepo.findOne({
      where: { id },
      relations: ['favorites'] // Cargamos favoritos automáticamente
    });
  }

  async findOrCreateGoogleUser(email: string, name?: string, googleId?: string): Promise<User | null> {
    // Primero buscar si ya existe un usuario con ese email
    let user = await this.userRepo.findOneBy({ email });

    if (user) {
      // Si el usuario existe pero no es de Google, actualizarlo
      if (!user.isGoogleUser && googleId) {
        user.googleId = googleId;
        user.isGoogleUser = true;
        if (name) user.name = name;
        await this.userRepo.save(user);
      }
      return user;
    }

    // Si no existe, crear nuevo usuario de Google
    const newUser = this.userRepo.create({
      email,
      name: name || email.split('@')[0],
      googleId: googleId || '',
      isGoogleUser: true,
      password: '' // Usuarios de Google no tienen password
    });

    return await this.userRepo.save(newUser);
  }
}
