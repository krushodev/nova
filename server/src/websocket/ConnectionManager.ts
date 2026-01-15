import { WebSocket } from 'ws';
import { binanceService } from '@/infra/binance/BinanceService';
import { MarketData } from '@/infra/binance/types';

interface WSMessage {
  action: 'subscribe' | 'unsubscribe';
  symbol: string;
}

export class ConnectionManager {
  // Mapa: Symbol -> Set de WebSockets suscritos
  private subscriptions: Map<string, Set<WebSocket>> = new Map();
  // Mapa inverso: WebSocket -> Set de Symbols (para limpieza rápida al desconectar)
  private clientSubscriptions: Map<WebSocket, Set<string>> = new Map();

  constructor() {
    this.initBinanceListeners();
  }

  private initBinanceListeners() {
    // Escuchar eventos del servicio de Binance y propagar
    binanceService.on('kline', (data: MarketData) => {
      this.broadcast(data);
    });

    binanceService.on('status', status => {
      console.log(`📡 Upstream Status: ${status.status}`);
      // Opcional: Notificar al frontend del estado de la conexión a Binance
    });
  }

  public handleConnection(socket: WebSocket) {
    this.clientSubscriptions.set(socket, new Set());

    socket.on('close', () => {
      this.handleDisconnect(socket);
    });

    socket.on('error', err => {
      console.error('❌ Client Socket Error:', err);
      this.handleDisconnect(socket);
    });
  }

  public handleMessage(socket: WebSocket, message: string) {
    try {
      const parsed = JSON.parse(message) as WSMessage;

      if (!parsed.action || !parsed.symbol) return;

      const symbol = parsed.symbol.toUpperCase();

      if (parsed.action === 'subscribe') {
        this.subscribe(socket, symbol);
      } else if (parsed.action === 'unsubscribe') {
        this.unsubscribe(socket, symbol);
      }
    } catch (error) {
      console.error('❌ Invalid message format:', message);
    }
  }

  private subscribe(socket: WebSocket, symbol: string) {
    // 1. Añadir al mapa de suscripciones por símbolo
    if (!this.subscriptions.has(symbol)) {
      this.subscriptions.set(symbol, new Set());
    }
    this.subscriptions.get(symbol)?.add(socket);

    // 2. Añadir al mapa inverso del cliente
    const clientSubs = this.clientSubscriptions.get(socket);
    clientSubs?.add(symbol);

    // console.log(`➕ Client subscribed to ${symbol}`);
  }

  private unsubscribe(socket: WebSocket, symbol: string) {
    this.subscriptions.get(symbol)?.delete(socket);
    this.clientSubscriptions.get(socket)?.delete(symbol);
  }

  private handleDisconnect(socket: WebSocket) {
    // Limpieza eficiente usando el mapa inverso
    const symbols = this.clientSubscriptions.get(socket);
    if (symbols) {
      symbols.forEach(symbol => {
        this.subscriptions.get(symbol)?.delete(socket);
      });
    }
    this.clientSubscriptions.delete(socket);
    // console.log("👋 Client disconnected");
  }

  private broadcast(data: MarketData) {
    const subscribers = this.subscriptions.get(data.symbol);
    if (!subscribers || subscribers.size === 0) return;

    const payload = JSON.stringify({
      type: 'market_update',
      data: data
    });

    subscribers.forEach(client => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(payload);
      }
    });
  }
}

export const connectionManager = new ConnectionManager();
