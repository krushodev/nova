export interface ExchangeRate {
  symbol: string;
  price: number;
  priceChange: number;
  high24h: number;
  low24h: number;
  volume: number;
  quoteVolume: number;
  openTime: number;
  closeTime: number;
  count: number;
}

export interface FiatRates {
  base: string;
  rates: Record<string, number>;
}
