import 'reflect-metadata';
import axios from 'axios';
import { AppDataSource } from '../config/data-source';
import { Instrument, MarketType } from '../domain/entities/Instrument';

const sync = async () => {
  try {
    console.log('🔄 Connecting to DB...');
    await AppDataSource.initialize();
    const repo = AppDataSource.getRepository(Instrument);

    console.log('🌍 Fetching Exchange Info from Binance...');
    const response = await axios.get('https://api.binance.com/api/v3/exchangeInfo');
    const symbols = response.data.symbols;

    // Filtramos: Solo pares cotizados en USDT y que esten TRADING
    const usdtPairs = symbols.filter((s: any) => s.quoteAsset === 'USDT' && s.status === 'TRADING');

    console.log(`📉 Found ${usdtPairs.length} USDT pairs. Syncing top 100...`);

    // Tomamos los primeros 100 para no saturar el MVP (o quita el slice para todos)
    const targetPairs = usdtPairs.slice(0, 100);

    let count = 0;
    for (const s of targetPairs) {
      const existing = await repo.findOneBy({ symbol: s.symbol });

      if (!existing) {
        const instrument = new Instrument();
        instrument.symbol = s.symbol;
        instrument.name = `${s.baseAsset} / ${s.quoteAsset}`;
        instrument.baseAsset = s.baseAsset;
        instrument.quoteAsset = s.quoteAsset;
        instrument.type = MarketType.CRYPTO;
        instrument.isActive = true;

        await repo.save(instrument);
        count++;
        process.stdout.write('.'); // Progreso visual
      }
    }

    // Agregar pares de stablecoins populares
    console.log('\n� Adding popular stablecoin pairs...');
    const stablecoinPairs = [
      { symbol: 'USDTUSDC', name: 'Tether / USD Coin', baseAsset: 'USDT', quoteAsset: 'USDC' },
      { symbol: 'USDTBUSD', name: 'Tether / Binance USD', baseAsset: 'USDT', quoteAsset: 'BUSD' },
      { symbol: 'USDTTUSD', name: 'Tether / TrueUSD', baseAsset: 'USDT', quoteAsset: 'TUSD' },
      { symbol: 'USDTDAI', name: 'Tether / Dai', baseAsset: 'USDT', quoteAsset: 'DAI' },
      { symbol: 'USDCUSDT', name: 'USD Coin / Tether', baseAsset: 'USDC', quoteAsset: 'USDT' },
      { symbol: 'USDCBUSD', name: 'USD Coin / Binance USD', baseAsset: 'USDC', quoteAsset: 'BUSD' },
      { symbol: 'BUSDTUSDT', name: 'Binance USD / Tether', baseAsset: 'BUSD', quoteAsset: 'USDT' },
      { symbol: 'TUSDUSDT', name: 'TrueUSD / Tether', baseAsset: 'TUSD', quoteAsset: 'USDT' }
    ];

    for (const stablecoin of stablecoinPairs) {
      const existing = await repo.findOneBy({ symbol: stablecoin.symbol });
      if (!existing) {
        const instrument = new Instrument();
        instrument.symbol = stablecoin.symbol;
        instrument.name = stablecoin.name;
        instrument.baseAsset = stablecoin.baseAsset;
        instrument.quoteAsset = stablecoin.quoteAsset;
        instrument.type = MarketType.CRYPTO;
        instrument.isActive = true;

        await repo.save(instrument);
        count++;
        process.stdout.write('$');
      }
    }

    // Agregar acciones populares (STOCKS)
    console.log('\n📈 Adding popular STOCK pairs...');
    const stockPairs = [
      { symbol: 'AAPLUSD', name: 'Apple Inc. / US Dollar', baseAsset: 'AAPL', quoteAsset: 'USD' },
      { symbol: 'GOOGLUSD', name: 'Alphabet Inc. / US Dollar', baseAsset: 'GOOGL', quoteAsset: 'USD' },
      { symbol: 'MSFTUSD', name: 'Microsoft Corp. / US Dollar', baseAsset: 'MSFT', quoteAsset: 'USD' },
      { symbol: 'AMZNUSD', name: 'Amazon.com Inc. / US Dollar', baseAsset: 'AMZN', quoteAsset: 'USD' },
      { symbol: 'TSLAUSD', name: 'Tesla Inc. / US Dollar', baseAsset: 'TSLA', quoteAsset: 'USD' },
      { symbol: 'METAUSD', name: 'Meta Platforms Inc. / US Dollar', baseAsset: 'META', quoteAsset: 'USD' },
      { symbol: 'NVDAUSD', name: 'NVIDIA Corp. / US Dollar', baseAsset: 'NVDA', quoteAsset: 'USD' },
      { symbol: 'BTCUSD', name: 'Bitcoin / US Dollar', baseAsset: 'BTC', quoteAsset: 'USD' }
    ];

    for (const stock of stockPairs) {
      const existing = await repo.findOneBy({ symbol: stock.symbol });
      if (!existing) {
        const instrument = new Instrument();
        instrument.symbol = stock.symbol;
        instrument.name = stock.name;
        instrument.baseAsset = stock.baseAsset;
        instrument.quoteAsset = stock.quoteAsset;
        instrument.type = MarketType.STOCK;
        instrument.isActive = true;

        await repo.save(instrument);
        count++;
        process.stdout.write('S');
      }
    }

    console.log(`\n✅ Sync Complete. Added ${count} new instruments.`);
    console.log(`📊 Summary: ${targetPairs.length} Crypto pairs, ${stablecoinPairs.length} Stablecoin pairs, ${stockPairs.length} Stock pairs`);
    console.log(`🔍 Note: Binance only supports crypto assets. 'Forex' pairs are actually crypto tokens representing fiat currencies.`);
    process.exit(0);
  } catch (error) {
    console.error('❌ Sync failed:', error);
    process.exit(1);
  }
};

sync();
