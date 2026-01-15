import { Entity, PrimaryGeneratedColumn, Column, Index, ManyToOne, JoinColumn } from 'typeorm';
import { Instrument } from '@/domain/entities/Instrument';

@Entity('candles')
@Index(['symbol', 'interval', 'openTime'], { unique: true })
export class Candle {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar' })
  symbol!: string;

  @Column({ type: 'varchar' })
  interval!: string;

  @Column({ type: 'bigint' })
  openTime!: number;

  @Column({ type: 'decimal', precision: 18, scale: 8 })
  open!: number;

  @Column({ type: 'decimal', precision: 18, scale: 8 })
  high!: number;

  @Column({ type: 'decimal', precision: 18, scale: 8 })
  low!: number;

  @Column({ type: 'decimal', precision: 18, scale: 8 })
  close!: number;

  @Column({ type: 'decimal', precision: 18, scale: 8 })
  volume!: number;

  @ManyToOne(() => Instrument)
  @JoinColumn({ name: 'instrumentId' })
  instrument!: Instrument;

  @Column({ type: 'uuid', nullable: true })
  instrumentId!: string;
}
