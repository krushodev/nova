import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowUpDown, RefreshCw } from 'lucide-react';
import type { ExchangeRate, FiatRates } from '@/features/exchange/types';
import { getFiatRates } from '@/features/exchange/api/exchangeApi';

export const ExchangeConverter = () => {
  const { t } = useTranslation();
  const [fromAmount, setFromAmount] = useState<string>('1');
  const [toAmount, setToAmount] = useState<string>('0');
  const [fromCurrency, setFromCurrency] = useState<string>('BTC');
  const [toCurrency, setToCurrency] = useState<string>('USDT');
  const [cryptoRates, setCryptoRates] = useState<ExchangeRate[]>([]);
  const [fiatRates, setFiatRates] = useState<FiatRates | null>(null);
  const [ws, setWs] = useState<WebSocket | null>(null);
  const [subscribedSymbols, setSubscribedSymbols] = useState<Set<string>>(new Set());
  const [isLoading, setIsLoading] = useState(true);
  const subscriptionTimeoutRef = useRef<number | null>(null);

  const cryptoCurrencies = useMemo(() => ['BTC', 'ETH', 'BNB', 'SOL', 'XRP', 'ADA', 'DOGE', 'DOT', 'AVAX', 'MATIC', 'LINK', 'ATOM', 'LTC', 'UNI', 'NEAR', 'USDT', 'USDC'], []);
  const fiatCurrencies = useMemo(() => ['USD', 'EUR', 'GBP', 'JPY', 'AUD', 'CAD', 'CHF', 'CNY', 'KRW', 'MXN', 'BRL', 'ARS'], []);

  const allCurrencies = useMemo(() => [...cryptoCurrencies, ...fiatCurrencies], [cryptoCurrencies, fiatCurrencies]);

  const getRequiredSymbols = useCallback(
    (from: string, to: string) => {
      const symbols: string[] = [];
      const isCryptoFrom = cryptoCurrencies.includes(from);
      const isCryptoTo = cryptoCurrencies.includes(to);

      if (isCryptoFrom && from !== 'USDT' && from !== 'USDC') {
        symbols.push(`${from}USDT`);
      }
      if (isCryptoTo && to !== 'USDT' && to !== 'USDC') {
        symbols.push(`${to}USDT`);
      }
      return symbols;
    },
    [cryptoCurrencies]
  );

  useEffect(() => {
    const envWsUrl = import.meta.env.VITE_WS_URL as string | undefined;
    const wsUrl = envWsUrl ? envWsUrl : `${window.location.protocol === 'https:' ? 'wss' : 'ws'}://${window.location.host}/ws`;
    const socket = new WebSocket(wsUrl);

    socket.onopen = () => {
      setWs(socket);
      setIsLoading(false);
    };

    socket.onmessage = event => {
      try {
        const data = JSON.parse(event.data);

        if (data?.type === 'market_update' && data?.data?.symbol && data?.data?.close != null) {
          const price = Number(data.data.close);
          if (!Number.isFinite(price)) return;
          const symbol = String(data.data.symbol).toUpperCase();

          const newRate: ExchangeRate = {
            symbol,
            price,
            priceChange: 0,
            high24h: 0,
            low24h: 0,
            volume: 0,
            quoteVolume: 0,
            openTime: Date.now(),
            closeTime: Date.now(),
            count: 1
          };
          setCryptoRates(prev => {
            const existing = prev.findIndex(r => r.symbol === symbol);
            if (existing >= 0) {
              const updated = [...prev];
              updated[existing] = newRate;
              return updated;
            }
            return [...prev, newRate];
          });
          return;
        }

        if (data?.type === 'ticker' && data?.symbol && data?.price != null) {
          const price = Number(data.price);
          if (!Number.isFinite(price)) return;
          const symbol = String(data.symbol).toUpperCase();

          const newRate: ExchangeRate = {
            symbol,
            price,
            priceChange: 0,
            high24h: 0,
            low24h: 0,
            volume: 0,
            quoteVolume: 0,
            openTime: Date.now(),
            closeTime: Date.now(),
            count: 1
          };
          setCryptoRates(prev => {
            const existing = prev.findIndex(r => r.symbol === symbol);
            if (existing >= 0) {
              const updated = [...prev];
              updated[existing] = newRate;
              return updated;
            }
            return [...prev, newRate];
          });
        }
      } catch (e) {
        console.error('Error parsing WS message:', e);
      }
    };

    socket.onerror = () => {
      setIsLoading(false);
    };
    socket.onclose = () => {
      setWs(null);
      setIsLoading(false);
    };

    return () => {
      socket.close();
    };
  }, []);

  useEffect(() => {
    if (!ws || ws.readyState !== WebSocket.OPEN) return;

    if (subscriptionTimeoutRef.current) {
      clearTimeout(subscriptionTimeoutRef.current);
    }

    subscriptionTimeoutRef.current = window.setTimeout(() => {
      const requiredSymbols = new Set(getRequiredSymbols(fromCurrency, toCurrency));

      subscribedSymbols.forEach(symbol => {
        if (!requiredSymbols.has(symbol)) {
          ws.send(JSON.stringify({ action: 'unsubscribe', symbol }));
        }
      });

      requiredSymbols.forEach(symbol => {
        if (!subscribedSymbols.has(symbol)) {
          ws.send(JSON.stringify({ action: 'subscribe', symbol }));
        }
      });

      setSubscribedSymbols(requiredSymbols);
    }, 100);

    return () => {
      if (subscriptionTimeoutRef.current) {
        clearTimeout(subscriptionTimeoutRef.current);
      }
    };
  }, [ws, fromCurrency, toCurrency, getRequiredSymbols, subscribedSymbols]);

  useEffect(() => {
    const fetchFiatRates = async () => {
      try {
        const envApiUrl = import.meta.env.VITE_API_URL as string | undefined;
        const baseUrl = envApiUrl ? envApiUrl.replace(/\/$/, '') : '';
        const response = await fetch(`${baseUrl}/api/exchange/fiat-rates`);

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }

        const result = await response.json();
        if (result?.success && result?.data) {
          setFiatRates(result.data);
          return;
        }

        const fallback = await getFiatRates();
        setFiatRates(fallback);
      } catch (error) {
        console.error('Error fetching fiat rates:', error);
        try {
          const fallback = await getFiatRates();
          setFiatRates(fallback);
        } catch {
          // ignore
        }
      }
    };

    fetchFiatRates();
    const interval = setInterval(fetchFiatRates, 60000);
    return () => clearInterval(interval);
  }, []);

  const getPriceInUSD = useCallback(
    (currency: string): number | null => {
      if (currency === 'USD') return 1;
      if (currency === 'USDT' || currency === 'USDC') return 1;

      if (cryptoCurrencies.includes(currency)) {
        const rate = cryptoRates.find(r => r.symbol === `${currency}USDT`);
        return rate?.price ?? null;
      }

      if (fiatRates && fiatRates.rates[currency]) {
        return 1 / fiatRates.rates[currency];
      }

      return null;
    },
    [cryptoCurrencies, cryptoRates, fiatRates]
  );

  useEffect(() => {
    const fromPrice = getPriceInUSD(fromCurrency);
    const toPrice = getPriceInUSD(toCurrency);

    if (fromPrice !== null && toPrice !== null && fromAmount) {
      const amountInUSD = parseFloat(fromAmount) * fromPrice;
      const converted = amountInUSD / toPrice;
      setToAmount(converted.toFixed(8));
    }
  }, [fromAmount, fromCurrency, toCurrency, getPriceInUSD]);

  const handleSwap = () => {
    setFromCurrency(toCurrency);
    setToCurrency(fromCurrency);
    setFromAmount(toAmount);
  };

  const getExchangeRateDisplay = () => {
    const fromPrice = getPriceInUSD(fromCurrency);
    const toPrice = getPriceInUSD(toCurrency);
    if (fromPrice && toPrice) {
      const rate = fromPrice / toPrice;
      return `1 ${fromCurrency} = ${rate.toLocaleString(undefined, { maximumFractionDigits: 8 })} ${toCurrency}`;
    }
    return '';
  };

  const formatUSDValue = () => {
    const price = getPriceInUSD(fromCurrency);
    if (price && fromAmount) {
      const usdValue = parseFloat(fromAmount) * price;
      return `$${usdValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    }
    return '';
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <RefreshCw className="w-6 h-6 animate-spin text-primary" />
        <span className="ml-2 text-sm text-muted-foreground">{t('exchange.loadingRates')}</span>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <label className="text-[10px] font-bold text-muted-foreground tracking-wider">{t('exchange.from')}</label>
        <div className="flex gap-2">
          <input
            type="number"
            value={fromAmount}
            onChange={e => setFromAmount(e.target.value)}
            className="flex-1 h-11 px-3 bg-background border border-border rounded-lg text-base font-medium focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
            placeholder={t('exchange.amount')}
          />
          <select
            value={fromCurrency}
            onChange={e => setFromCurrency(e.target.value)}
            className="w-28 h-11 px-2 bg-background border border-border rounded-lg text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary cursor-pointer"
          >
            {allCurrencies.map(currency => (
              <option key={currency} value={currency}>
                {currency}
              </option>
            ))}
          </select>
        </div>
        {formatUSDValue() && <p className="text-xs text-muted-foreground">{formatUSDValue()}</p>}
      </div>

      <div className="flex items-center justify-center">
        <button
          onClick={handleSwap}
          className="p-2 rounded-full bg-gradient-to-r from-primary to-accent text-white hover:shadow-lg hover:shadow-primary/20 transition-all hover:scale-105 active:scale-95"
          title="Swap currencies"
        >
          <ArrowUpDown className="w-4 h-4" />
        </button>
      </div>

      <div className="space-y-2">
        <label className="text-[10px] font-bold text-muted-foreground tracking-wider">{t('exchange.to')}</label>
        <div className="flex gap-2">
          <input
            type="text"
            value={toAmount}
            readOnly
            className="flex-1 h-11 px-3 bg-primary/5 border border-border rounded-lg text-base font-medium cursor-not-allowed"
            placeholder={t('exchange.convertedAmount')}
          />
          <select
            value={toCurrency}
            onChange={e => setToCurrency(e.target.value)}
            className="w-28 h-11 px-2 bg-background border border-border rounded-lg text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary cursor-pointer"
          >
            {allCurrencies.map(currency => (
              <option key={currency} value={currency}>
                {currency}
              </option>
            ))}
          </select>
        </div>
        {getExchangeRateDisplay() && <p className="text-xs text-muted-foreground">{getExchangeRateDisplay()}</p>}
      </div>
    </div>
  );
};
