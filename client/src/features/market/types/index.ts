export interface Instrument {
  id: string;
  symbol: string;
  name: string;
  type: 'CRYPTO' | 'FOREX' | 'STOCK';
  baseAsset: string;
  quoteAsset: string;
  isActive: boolean;
}

export interface Kline {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface MarketOverviewProps {
  isOpen: boolean;
  onClose: () => void;
}

export interface SocketMessage {
  type: string;
  payload?: string;
  data?: {
    timestamp: number;
    open: number;
    high: number;
    low: number;
    close: number;
    volume: number;
  };
}

export interface MarketState {
  lastCandle: Kline | null;
  isConnected: boolean;
  subscribeToSymbol: (symbol: string) => void;
  unsubscribeFromSymbol: (symbol: string) => void;
}

export interface SymbolSearchProps {
  isOpen: boolean;
  onClose: () => void;
}
