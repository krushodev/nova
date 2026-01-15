export interface TimeSelectorProps {
  className?: string;
}

export interface ChartState {
  symbol: string;
  interval: string;
  setSymbol: (symbol: string) => void;
  setInterval: (interval: string) => void;
}
