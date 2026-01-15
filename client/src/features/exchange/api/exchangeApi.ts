import { apiClient } from '@/shared/api/client';
import type { ExchangeRate, FiatRates } from '@/features/exchange/types';

export const getCryptoRates = async () => {
  const { data } = await apiClient.get<{
    success: boolean;
    data: {
      all: Array<{
        symbol: string;
        name: string;
        type: string;
        baseAsset: string;
        quoteAsset: string;
      }>;
    };
    timestamp: number;
  }>('/market/instruments');

  const exchangeRates: ExchangeRate[] = data.data.all.map(instrument => ({
    symbol: instrument.symbol,
    price: 0,
    priceChange: 0,
    high24h: 0,
    low24h: 0,
    volume: 0,
    quoteVolume: 0,
    openTime: Date.now(),
    closeTime: Date.now(),
    count: 1
  }));

  return exchangeRates;
};

export const getFiatRates = async (): Promise<FiatRates> => {
  const fiatRates: FiatRates = {
    base: 'USD',
    rates: {
      USD: 1,
      EUR: 0.92,
      GBP: 0.79,
      JPY: 149.5,
      CHF: 0.88,
      CAD: 1.36,
      AUD: 1.52,
      NZD: 1.63,
      CNY: 7.24,
      INR: 83.12,
      BRL: 5.08,
      MXN: 17.15,
      ARS: 890.5,
      KRW: 1350.0
    }
  };

  return fiatRates;
};
