import { create } from 'zustand';
import { socketClient } from '@/shared/api/socket';
import type { SocketMessage, Kline, MarketState } from '@/features/market/types';

export const useMarketStore = create<MarketState>(set => {
  socketClient.subscribe((rawMsg: unknown) => {
    const msg = rawMsg as SocketMessage;
    if (msg.type === 'connection_status') {
      set({ isConnected: msg.payload === 'connected' });
    }
    if (msg.type === 'market_update' && msg.data) {
      const raw = msg.data;
      const candle: Kline = {
        time: raw.timestamp,
        open: raw.open,
        high: raw.high,
        low: raw.low,
        close: raw.close,
        volume: raw.volume
      };
      set({ lastCandle: candle });
    }
  });

  return {
    lastCandle: null,
    isConnected: false,

    subscribeToSymbol: (symbol: string) => {
      set({ lastCandle: null });
      socketClient.send({ action: 'subscribe', symbol });
    },

    unsubscribeFromSymbol: (symbol: string) => {
      socketClient.send({ action: 'unsubscribe', symbol });
    }
  };
});
