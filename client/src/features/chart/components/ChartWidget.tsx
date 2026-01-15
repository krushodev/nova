import { useEffect, useRef } from 'react';
import { createChart, ColorType, CandlestickSeries } from 'lightweight-charts';
import type { ISeriesApi, UTCTimestamp } from 'lightweight-charts';
import { useChartStore } from '@/features/chart/store/useChartStore';
import { useMarketStore } from '@/features/market/store/useMarketStore';
import { getKlines } from '@/features/market/api/marketApi';
import { useTheme } from '@/hooks/useTheme';
import { getThemeColors } from '@/features/chart/utils';

export const ChartWidget = () => {
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const seriesRef = useRef<ISeriesApi<'Candlestick'> | null>(null);
  const chartRef = useRef<unknown | null>(null);

  const { symbol, interval } = useChartStore();
  const { subscribeToSymbol, unsubscribeFromSymbol, lastCandle } = useMarketStore();
  const { theme } = useTheme();

  useEffect(() => {
    if (!chartContainerRef.current) return;

    const colors = getThemeColors(theme);

    const chart = createChart(chartContainerRef.current, {
      layout: {
        background: { type: ColorType.Solid, color: colors.background },
        textColor: colors.textColor
      },
      grid: {
        vertLines: { color: colors.gridColor },
        horzLines: { color: colors.gridColor }
      },
      width: chartContainerRef.current.clientWidth,
      height: chartContainerRef.current.clientHeight,
      timeScale: {
        timeVisible: true,
        secondsVisible: false
      }
    });

    const candlestickSeries = chart.addSeries(CandlestickSeries, {
      upColor: colors.upColor,
      downColor: colors.downColor,
      borderVisible: false,
      wickUpColor: colors.wickUpColor,
      wickDownColor: colors.wickDownColor
    });

    seriesRef.current = candlestickSeries;
    chartRef.current = chart;

    const handleResize = () => {
      if (chartContainerRef.current && chartRef.current) {
        const newWidth = chartContainerRef.current.clientWidth;
        const newHeight = chartContainerRef.current.clientHeight;

        (chartRef.current as unknown as { applyOptions: (options: { width: number; height: number }) => void }).applyOptions({
          width: newWidth,
          height: newHeight
        });
      }
    };

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(chartContainerRef.current);

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      resizeObserver.disconnect();
      chart.remove();
    };
  }, []);

  useEffect(() => {
    const updateChartTheme = () => {
      if (chartRef.current) {
        const isDarkTheme = document.documentElement.classList.contains('dark');
        const currentTheme = isDarkTheme ? 'dark' : 'light';
        const colors = getThemeColors(currentTheme);

        (
          chartRef.current as unknown as {
            applyOptions: (options: {
              layout: { background: { type: ColorType.Solid; color: string }; textColor: string };
              grid: { vertLines: { color: string }; horzLines: { color: string } };
            }) => void;
          }
        ).applyOptions({
          layout: {
            background: { type: ColorType.Solid, color: colors.background },
            textColor: colors.textColor
          },
          grid: {
            vertLines: { color: colors.gridColor },
            horzLines: { color: colors.gridColor }
          }
        });

        if (seriesRef.current) {
          seriesRef.current.applyOptions({
            upColor: colors.upColor,
            downColor: colors.downColor,
            borderVisible: false,
            wickUpColor: colors.wickUpColor,
            wickDownColor: colors.wickDownColor
          });
        }

        setTimeout(() => {
          (
            chartRef.current as unknown as {
              timeScale: () => { fitContent: () => void };
            }
          )
            .timeScale()
            .fitContent();
        }, 50);
      }
    };

    updateChartTheme();

    const observer = new MutationObserver(mutations => {
      mutations.forEach(mutation => {
        if (mutation.type === 'attributes' && mutation.attributeName === 'class') {
          updateChartTheme();
        }
      });
    });

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class']
    });

    return () => {
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const data = await getKlines(symbol, interval);

        const sorted = data.sort((a, b) => a.time - b.time);

        const formatted = sorted.map(k => ({ ...k, time: (k.time / 1000) as UTCTimestamp }));

        seriesRef.current?.setData(formatted);
      } catch (error) {
        console.error('Failed to load history', error);
      }
    };

    fetchHistory();
    subscribeToSymbol(symbol);

    return () => {
      unsubscribeFromSymbol(symbol);
    };
  }, [symbol, interval, subscribeToSymbol, unsubscribeFromSymbol]);

  useEffect(() => {
    if (lastCandle && seriesRef.current) {
      const update = {
        ...lastCandle,
        time: (lastCandle.time / 1000) as UTCTimestamp
      };
      seriesRef.current.update(update);
    }
  }, [lastCandle]);

  return (
    <div className="w-full h-full relative">
      <div ref={chartContainerRef} className="w-full h-full rounded-lg overflow-hidden border border-border" />
    </div>
  );
};
