import { create } from 'zustand';
import type { ChartState } from '@/features/chart/types';

export const useChartStore = create<ChartState>(set => ({
  symbol: 'BTCUSDT',
  interval: '15m',
  setSymbol: symbol => set({ symbol }),
  setInterval: interval => set({ interval })
}));
