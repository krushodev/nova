import { binanceService } from '../infra/binance/BinanceService';

console.log('🧪 Testing Binance Service...');

binanceService.on('kline', data => {
  console.log(`📊 [${data.symbol}] Price: ${data.close} | Vol: ${data.volume} | Closed: ${data.isClosed}`);
});

binanceService.connect(['BTCUSDT', 'ETHUSDT']);
