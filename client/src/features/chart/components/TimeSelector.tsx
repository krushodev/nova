import { useChartStore } from '@/features/chart/store/useChartStore';
import { ChevronDown } from 'lucide-react';
import type { TimeSelectorProps } from '@/features/chart/types';

export const TimeSelector = ({ className = '' }: TimeSelectorProps) => {
  const { interval, setInterval } = useChartStore();

  const timeframes = [
    { value: '1m', label: '1M' },
    { value: '1h', label: '1H' },
    { value: '4h', label: '4H' },
    { value: '1d', label: '1D' },
    { value: '1w', label: '1W' },
    { value: '1M', label: '1MO' }
  ];

  return (
    <div className={`relative group ${className}`}>
      <select
        value={interval}
        onChange={e => setInterval(e.target.value)}
        className="appearance-none bg-transparent border border-border rounded-md px-3 py-1.5 text-xs font-medium text-foreground hover:bg-muted/50 transition-colors cursor-pointer pr-8 focus:outline-none focus:ring-2 focus:ring-primary/20"
      >
        {timeframes.map(tf => (
          <option key={tf.value} value={tf.value} className="bg-card text-foreground">
            {tf.label}
          </option>
        ))}
      </select>
      <div className="absolute inset-y-0 right-0 flex items-center pr-2 pointer-events-none">
        <ChevronDown className="w-3 h-3 text-muted-foreground group-hover:text-foreground transition-colors" />
      </div>
    </div>
  );
};
