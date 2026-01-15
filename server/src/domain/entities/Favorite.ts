import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn, Unique, JoinColumn } from 'typeorm';
import type { User } from '@/domain/entities/User';

@Entity('favorites')
@Unique(['userId', 'symbol']) // Constraint: Un usuario no puede repetir el mismo par
export class Favorite {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'uuid' })
  userId!: string;

  @Column({ type: 'varchar' })
  symbol!: string;

  @CreateDateColumn()
  createdAt!: Date;

  @ManyToOne('User', (user: User) => user.favorites, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user!: User;
}
