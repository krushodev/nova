import WebSocket from 'ws';
import { EventEmitter } from 'events';
import { BinanceKlinePayload, MarketData } from '@/infra/binance/types';

export class BinanceService extends EventEmitter {
  private ws: WebSocket | null = null;
  private readonly baseUrl: string = 'wss://stream.binance.com:9443/ws';
  private symbols: string[] = [];
  private readonly interval: string = '1m'; // MVP fijo a 1 minuto
  private reconnectTimeout: Timer | null = null;
  private isIntentionalClose: boolean = false;

  constructor() {
    super();
  }

  /**
   * Inicia la conexión con una lista de pares.
   * Ejemplo: ["btcusdt", "ethusdt"]
   */
  public connect(symbols: string[]) {
    this.symbols = symbols.map(s => s.toLowerCase());
    this.isIntentionalClose = false;

    // Construir URL combinada para multiplexar streams
    // Formato: /ws/btcusdt@kline_1m/ethusdt@kline_1m
    const streams = this.symbols.map(s => `${s}@kline_${this.interval}`).join('/');

    const url = `${this.baseUrl}/${streams}`;

    console.log(`🔌 Connecting to Binance WS: ${streams}`);

    this.ws = new WebSocket(url);

    this.ws.on('open', () => {
      console.log('✅ Binance WS Connected');
      this.emit('status', { status: 'connected' });
    });

    this.ws.on('message', (data: WebSocket.Data) => {
      try {
        const parsed = JSON.parse(data.toString()) as BinanceKlinePayload;
        // Solo procesamos eventos de kline
        if (parsed.e === 'kline') {
          const normalized = this.normalizeData(parsed);
          this.emit('kline', normalized);
        }
      } catch (error) {
        console.error('❌ Error parsing Binance message:', error);
      }
    });

    this.ws.on('close', () => {
      console.log('⚠️ Binance WS Closed');
      this.emit('status', { status: 'disconnected' });
      if (!this.isIntentionalClose) {
        this.attemptReconnect();
      }
    });

    this.ws.on('error', error => {
      console.error('❌ Binance WS Error:', error.message);
      this.ws?.close(); // Forzamos cierre para activar lógica de reconexión
    });
  }

  public disconnect() {
    this.isIntentionalClose = true;
    if (this.ws) {
      this.ws.close();
    }
  }

  private attemptReconnect() {
    if (this.reconnectTimeout) return; // Ya hay un intento en curso

    console.log('🔄 Attempting reconnect in 5s...');
    this.reconnectTimeout = setTimeout(() => {
      this.reconnectTimeout = null;
      this.connect(this.symbols);
    }, 5000);
  }

  private normalizeData(payload: BinanceKlinePayload): MarketData {
    const k = payload.k;
    return {
      symbol: payload.s, // BTCUSDT (Mayúsculas)
      interval: k.i,
      timestamp: k.t,
      open: parseFloat(k.o),
      high: parseFloat(k.h),
      low: parseFloat(k.l),
      close: parseFloat(k.c),
      volume: parseFloat(k.v),
      isClosed: k.x
    };
  }
}

// Exportamos una instancia Singleton para usar en toda la app
export const binanceService = new BinanceService();
