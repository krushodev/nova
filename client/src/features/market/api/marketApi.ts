import { apiClient } from '@/shared/api/client';
import type { Kline, Instrument } from '@/features/market/types';

export const getKlines = async (symbol: string, interval: string) => {
  const { data } = await apiClient.get<{ success: boolean; data: Kline[] }>('/market/klines', {
    params: { symbol, interval, limit: 1000 }
  });
  return data.data;
};

export const searchInstruments = async (query: string) => {
  const { data } = await apiClient.get<{ success: boolean; data: Instrument[] }>('/market/search', {
    params: { q: query }
  });

  const invalidSymbols = ['USDTUSDC', 'USDTBUSD', 'USDTDAI', 'USDCBUSD'];
  const filteredData = data.data.filter(instrument => !invalidSymbols.includes(instrument.symbol.toUpperCase()));

  return filteredData;
};

export const getAllInstruments = async () => {
  const { data } = await apiClient.get<{
    success: boolean;
    data: {
      all: Instrument[];
      grouped: Record<string, Instrument[]>;
      total: number;
    };
  }>('/market/instruments');

  const invalidSymbols = ['USDTUSDC', 'USDTBUSD', 'USDTDAI', 'USDCBUSD'];
  const filteredAll = data.data.all.filter(instrument => !invalidSymbols.includes(instrument.symbol.toUpperCase()));

  const filteredGrouped = Object.fromEntries(
    Object.entries(data.data.grouped).map(([key, instruments]) => [key, instruments.filter(instrument => !invalidSymbols.includes(instrument.symbol.toUpperCase()))])
  );

  return {
    ...data.data,
    all: filteredAll,
    grouped: filteredGrouped,
    total: filteredAll.length
  };
};
