import { useMemo, useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Search, X, TrendingUp } from 'lucide-react';
import type { Instrument, SymbolSearchProps } from '@/features/market/types';
import { searchInstruments } from '@/features/market/api/marketApi';
import { useChartStore } from '@/features/chart/store/useChartStore';
import { FavoriteButton } from '@/features/exchange/favorites/components/FavoriteButton';

export const SymbolSearch = ({ isOpen, onClose }: SymbolSearchProps) => {
  const { t } = useTranslation();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Instrument[]>([]);
  const [loading, setLoading] = useState(false);
  const [iconErrorByKey, setIconErrorByKey] = useState<Record<string, boolean>>({});

  const setSymbol = useChartStore(state => state.setSymbol);

  useEffect(() => {
    const timer = setTimeout(async () => {
      if (query.length >= 2) {
        setLoading(true);
        try {
          const data = await searchInstruments(query);
          setResults(data);
        } catch (e) {
          console.error(e);
        } finally {
          setLoading(false);
        }
      } else {
        setResults([]);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [query]);

  const handleSelect = (symbol: string) => {
    setSymbol(symbol);
    onClose();
    setQuery('');
    setResults([]);
  };

  const popular = useMemo(
    () => [
      { symbol: 'BTCUSDT', name: 'Bitcoin' },
      { symbol: 'ETHUSDT', name: 'Ethereum' },
      { symbol: 'SOLUSDT', name: 'Solana' }
    ],
    []
  );

  const getBaseAsset = (symbol: string) => {
    const m = symbol.toUpperCase().match(/^(.*?)(USDT|USD|USDC|BUSD|EUR|BTC|ETH)$/);
    return (m?.[1] ?? symbol).toUpperCase();
  };

  const getCryptoIconUrl = (symbol: string) => {
    const base = getBaseAsset(symbol).toLowerCase();
    return `https://assets.coincap.io/assets/icons/${base}@2x.png`;
  };

  const getInitials = (symbol: string) => {
    const base = getBaseAsset(symbol);
    return base.slice(0, 3);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 bg-black/50 backdrop-blur-sm">
      <div className="w-full max-w-lg bg-card border border-border rounded-xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
        <div className="flex items-center border-b border-border px-4 py-3 gap-3">
          <Search className="w-5 h-5 text-muted-foreground" />
          <input
            className="flex-1 bg-transparent border-none outline-none text-lg placeholder:text-muted-foreground"
            placeholder={t('search.placeholder')}
            autoFocus
            value={query}
            onChange={e => setQuery(e.target.value)}
          />
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="max-h-[300px] overflow-y-auto bg-card/50">
          {loading && <div className="p-4 text-center text-sm text-muted-foreground">{t('search.searching')}</div>}

          {!loading && results.length === 0 && query.length >= 2 && <div className="p-4 text-center text-sm text-muted-foreground">{t('search.noResults')}</div>}

          {!loading && query.length < 2 && (
            <div className="p-4">
              <h3 className="text-xs font-semibold text-muted-foreground mb-2">{t('search.popularSearches').toUpperCase()}</h3>
              <div className="flex gap-2 flex-wrap">
                {popular.map(p => {
                  const iconKey = `popular:${p.symbol}`;
                  const showImage = !iconErrorByKey[iconKey];
                  return (
                    <button
                      key={p.symbol}
                      onClick={() => handleSelect(p.symbol)}
                      className="px-3 py-2 bg-muted rounded-md text-xs font-medium hover:bg-muted/80 flex items-center gap-2"
                      title={p.name}
                    >
                      <div className="w-6 h-6 rounded-full bg-background/50 border border-border flex items-center justify-center overflow-hidden">
                        {showImage ? (
                          <img src={getCryptoIconUrl(p.symbol)} alt={p.name} className="w-6 h-6" onError={() => setIconErrorByKey(prev => ({ ...prev, [iconKey]: true }))} />
                        ) : (
                          <span className="text-[10px] font-bold text-muted-foreground">{getInitials(p.symbol)}</span>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <FavoriteButton symbol={p.symbol} size="sm" />
                        <span className="font-mono">{p.symbol}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {results.map(item =>
            (() => {
              const iconKey = `result:${item.id}`;
              const showImage = item.type === 'CRYPTO' && !iconErrorByKey[iconKey];
              const base = getBaseAsset(item.symbol);
              return (
                <button
                  key={item.id}
                  onClick={() => handleSelect(item.symbol)}
                  className="w-full px-4 py-3 flex items-center justify-between hover:bg-muted/50 transition-colors border-b border-border/50 last:border-0 text-left"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center text-primary overflow-hidden">
                      {showImage ? (
                        <img src={getCryptoIconUrl(item.symbol)} alt={item.name} className="w-9 h-9" onError={() => setIconErrorByKey(prev => ({ ...prev, [iconKey]: true }))} />
                      ) : item.type === 'CRYPTO' ? (
                        <span className="text-[11px] font-bold text-muted-foreground">{getInitials(item.symbol)}</span>
                      ) : (
                        <TrendingUp className="w-4 h-4" />
                      )}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-baseline gap-2">
                        <div className="font-bold text-sm">{base}</div>
                        <div className="text-[11px] text-muted-foreground font-mono">{item.symbol}</div>
                      </div>
                      <div className="text-xs text-muted-foreground">{item.name}</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <FavoriteButton symbol={item.symbol} size="sm" />
                      <div className="text-xs px-2 py-1 rounded bg-secondary text-secondary-foreground font-mono">{item.type}</div>
                    </div>
                  </div>
                </button>
              );
            })()
          )}
        </div>

        <div className="bg-muted/30 px-4 py-2 text-[10px] text-muted-foreground border-t border-border flex justify-between">
          <span>{t('search.proTip')}</span>
          <span>{t('common.poweredBy')}</span>
        </div>
      </div>
    </div>
  );
};
