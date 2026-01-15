import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, Index } from 'typeorm';

export enum MarketType {
  CRYPTO = 'CRYPTO',
  FOREX = 'FOREX',
  STOCK = 'STOCK'
}

@Entity('instruments')
export class Instrument {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar', unique: true })
  @Index()
  symbol!: string; // BTCUSDT

  @Column({ type: 'varchar', nullable: true })
  name!: string; // Bitcoin / Tether

  @Column({
    type: 'simple-enum', // O "text" si prefieres simpleza en Postgres
    enum: MarketType,
    default: MarketType.CRYPTO
  })
  type!: MarketType;

  @Column({ type: 'varchar' })
  baseAsset!: string; // BTC

  @Column({ type: 'varchar' })
  quoteAsset!: string; // USDT

  @Column({ type: 'boolean', default: true })
  isActive!: boolean;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
