import 'reflect-metadata';
import { AppDataSource } from '@/config/data-source';
import { Instrument } from '@/domain/entities/Instrument';

const seed = async () => {
  try {
    console.log('Starting seed...');
    await AppDataSource.initialize();

    const repo = AppDataSource.getRepository(Instrument);

    const initialPairs = [
      { symbol: 'BTCUSDT', base: 'BTC', quote: 'USDT' },
      { symbol: 'ETHUSDT', base: 'ETH', quote: 'USDT' },
      { symbol: 'SOLUSDT', base: 'SOL', quote: 'USDT' },
      { symbol: 'BNBUSDT', base: 'BNB', quote: 'USDT' },
      { symbol: 'ADAUSDT', base: 'ADA', quote: 'USDT' }
    ];

    for (const pair of initialPairs) {
      const exists = await repo.findOneBy({ symbol: pair.symbol });
      if (!exists) {
        const instrument = new Instrument();
        instrument.symbol = pair.symbol;
        instrument.baseAsset = pair.base;
        instrument.quoteAsset = pair.quote;
        instrument.isActive = true;

        await repo.save(instrument);
        console.log(`Created: ${pair.symbol}`);
      } else {
        console.log(`Skipped: ${pair.symbol} (Already exists)`);
      }
    }

    console.log('Seed completed successfully');
    process.exit(0);
  } catch (error) {
    console.error('Seed failed:', error);
    process.exit(1);
  }
};

seed();
