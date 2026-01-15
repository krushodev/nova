import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { TrendingUp, Search, X, Star } from 'lucide-react';

import { getAllInstruments } from '../api/marketApi';
import { useChartStore } from '@/features/chart/store/useChartStore';
import type { MarketOverviewProps, Instrument } from '@/features/market/types';

export const MarketOverview = ({ isOpen, onClose }: MarketOverviewProps) => {
  const { t } = useTranslation();
  const [searchQuery, setSearchQuery] = useState('');
  const [instruments, setInstruments] = useState<Instrument[]>([]);
  const [groupedInstruments, setGroupedInstruments] = useState<Record<string, Instrument[]>>({});
  const [loading, setLoading] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [activeTab, setActiveTab] = useState<'all' | 'most-viewed' | 'non-crypto'>('all');

  const setSymbol = useChartStore(state => state.setSymbol);

  useEffect(() => {
    const fetchInstruments = async () => {
      if (!isOpen) return;

      setLoading(true);
      try {
        const data = await getAllInstruments();
        setInstruments(data.all);
        setGroupedInstruments(data.grouped);
      } catch (error) {
        console.error('Failed to fetch instruments', error);
      } finally {
        setLoading(false);
      }
    };

    fetchInstruments();
  }, [isOpen]);

  const getRankedInstruments = () => {
    const cryptoRanking = [
      'BTCUSDT',
      'ETHUSDT',
      'BNBUSDT',
      'USDTUSDT',
      'USDCUSDT',
      'SOLUSDT',
      'ADAUSDT',
      'XRPUSDT',
      'DOTUSDT',
      'AVAXUSDT',
      'MATICUSDT',
      'LINKUSDT',
      'TUSDUSDT',
      'FDUSDUSDT',
      'LTCUSDT'
    ];

    const forexRanking = ['EURUSD', 'GBPUSD', 'USDJPY', 'USDCHF', 'AUDUSD'];
    const stockRanking = ['AAPLUSD', 'GOOGLUSD', 'MSFTUSD', 'AMZNUSD', 'TSLAUSD'];

    const ranked = [...cryptoRanking, ...forexRanking, ...stockRanking];

    return instruments
      .filter(instrument => ranked.includes(instrument.symbol))
      .sort((a, b) => ranked.indexOf(a.symbol) - ranked.indexOf(b.symbol))
      .slice(0, 20);
  };

  const filteredInstruments =
    activeTab === 'all'
      ? instruments.filter(instrument => {
          const matchesSearch = searchQuery === '' || instrument.symbol.toLowerCase().includes(searchQuery.toLowerCase()) || instrument.name.toLowerCase().includes(searchQuery.toLowerCase());

          const matchesCategory = selectedCategory === 'ALL' || instrument.type === selectedCategory;

          return matchesSearch && matchesCategory;
        })
      : activeTab === 'most-viewed'
      ? getRankedInstruments().filter(instrument => {
          const matchesSearch = searchQuery === '' || instrument.symbol.toLowerCase().includes(searchQuery.toLowerCase()) || instrument.name.toLowerCase().includes(searchQuery.toLowerCase());

          return matchesSearch;
        })
      : instruments
          .filter(instrument => instrument.type !== 'CRYPTO')
          .filter(instrument => {
            const matchesSearch = searchQuery === '' || instrument.symbol.toLowerCase().includes(searchQuery.toLowerCase()) || instrument.name.toLowerCase().includes(searchQuery.toLowerCase());

            return matchesSearch;
          });

  const categories = ['ALL', ...Object.keys(groupedInstruments)];

  const handleSelect = (symbol: string) => {
    setSymbol(symbol);
    onClose();
    setSearchQuery('');
    setSelectedCategory('ALL');
  };

  const getBaseAsset = (symbol: string) => {
    const m = symbol.toUpperCase().match(/^(.*?)(USDT|USD|USDC|BUSD|EUR|BTC|ETH)$/);
    return (m?.[1] ?? symbol).toUpperCase();
  };

  const getCryptoIconUrl = (symbol: string) => {
    const base = getBaseAsset(symbol).toLowerCase();
    return `https://assets.coincap.io/assets/icons/${base}@2x.png`;
  };

  const getForexIconUrl = (baseAsset: string) => {
    return baseAsset.slice(0, 3);
  };

  const getStockIconUrl = (baseAsset: string) => {
    return baseAsset.slice(0, 3);
  };

  const getInitials = (symbol: string) => {
    const base = getBaseAsset(symbol);
    return base.slice(0, 3);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 bg-black/50 backdrop-blur-sm">
      <div className="w-full max-w-6xl bg-card border border-border rounded-xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200 max-h-[80vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-border">
          <div className="flex items-center gap-3">
            <TrendingUp className="w-5 h-5 text-primary" />
            <h2 className="text-lg font-bold">{t('market.overview')}</h2>
            <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded">
              {instruments.length} {t('market.instruments')}
            </span>
          </div>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex border-b border-border">
          <button
            onClick={() => setActiveTab('all')}
            className={`flex-1 py-3 text-sm font-medium transition-colors ${
              activeTab === 'all' ? 'border-b-2 border-primary text-foreground bg-muted/10' : 'text-muted-foreground hover:text-foreground hover:bg-muted/5'
            }`}
          >
            <div className="flex items-center justify-center gap-2">
              <Search className="w-4 h-4" />
              {t('market.allInstruments')}
            </div>
          </button>
          <button
            onClick={() => setActiveTab('most-viewed')}
            className={`flex-1 py-3 text-sm font-medium transition-colors ${
              activeTab === 'most-viewed' ? 'border-b-2 border-primary text-foreground bg-muted/10' : 'text-muted-foreground hover:text-foreground hover:bg-muted/5'
            }`}
          >
            <div className="flex items-center justify-center gap-2">
              <TrendingUp className="w-4 h-4" />
              {t('market.mostViewed')}
            </div>
          </button>
          <button
            onClick={() => setActiveTab('non-crypto')}
            className={`flex-1 py-3 text-sm font-medium transition-colors ${
              activeTab === 'non-crypto' ? 'border-b-2 border-primary text-foreground bg-muted/10' : 'text-muted-foreground hover:text-foreground hover:bg-muted/5'
            }`}
          >
            <div className="flex items-center justify-center gap-2">
              <Star className="w-4 h-4" />
              {t('market.forexStocks')}
            </div>
          </button>
        </div>

        {activeTab === 'all' && (
          <div className="p-4 border-b border-border space-y-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                className="w-full pl-10 pr-4 py-2 bg-muted border border-border rounded-md text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
                placeholder={t('market.searchPlaceholder')}
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
              />
            </div>

            <div className="flex gap-2 flex-wrap">
              {categories.map(category => (
                <button
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
                    selectedCategory === category ? 'bg-primary text-white' : 'bg-muted text-muted-foreground hover:bg-muted/80 hover:text-foreground'
                  }`}
                >
                  {category === 'ALL' ? t('market.all') : category}
                  {category !== 'ALL' && <span className="ml-1 text-xs opacity-70">({groupedInstruments[category]?.length || 0})</span>}
                </button>
              ))}
            </div>
          </div>
        )}

        {(activeTab === 'most-viewed' || activeTab === 'non-crypto') && (
          <div className="p-4 border-b border-border">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                className="w-full pl-10 pr-4 py-2 bg-muted border border-border rounded-md text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
                placeholder={t('market.searchPlaceholder')}
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
              />
            </div>
          </div>
        )}

        <div className="flex-1 overflow-y-auto">
          {loading ? (
            <div className="p-8 text-center text-sm text-muted-foreground">{t('market.loadingInstruments')}</div>
          ) : filteredInstruments.length === 0 ? (
            <div className="p-8 text-center text-sm text-muted-foreground">{searchQuery ? t('market.noInstrumentsFound') : t('market.noInstrumentsAvailable')}</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 p-4">
              {filteredInstruments.map(instrument => (
                <button
                  key={instrument.id}
                  onClick={() => handleSelect(instrument.symbol)}
                  className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted/50 transition-colors border border-border/50 text-left"
                >
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary overflow-hidden flex-shrink-0">
                    {instrument.type === 'CRYPTO' ? (
                      <img
                        src={getCryptoIconUrl(instrument.symbol)}
                        alt={instrument.name}
                        className="w-10 h-10"
                        onError={e => {
                          e.currentTarget.style.display = 'none';
                          e.currentTarget.nextElementSibling?.classList.remove('hidden');
                        }}
                      />
                    ) : instrument.type === 'FOREX' ? (
                      <div className="text-xs font-bold text-primary">{getForexIconUrl(instrument.baseAsset)}</div>
                    ) : instrument.type === 'STOCK' ? (
                      <div className="text-xs font-bold text-primary">{getStockIconUrl(instrument.baseAsset)}</div>
                    ) : null}
                    <span className="text-xs font-bold text-muted-foreground hidden">{getInitials(instrument.symbol)}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-baseline gap-2">
                      <div className="font-bold text-sm truncate">{getBaseAsset(instrument.symbol)}</div>
                      <div className="text-[10px] text-muted-foreground font-mono truncate">{instrument.symbol}</div>
                    </div>
                    <div className="text-xs text-muted-foreground truncate">{instrument.name || `${getBaseAsset(instrument.symbol)} / ${instrument.quoteAsset}`}</div>
                  </div>
                  <div className="text-xs px-2 py-1 rounded bg-secondary text-secondary-foreground font-mono flex-shrink-0">{instrument.type}</div>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="p-3 border-t border-border bg-muted/30 text-[10px] text-muted-foreground text-center">
          {activeTab === 'all' && t('market.allInstrumentsFooter')}
          {activeTab === 'most-viewed' && t('market.mostViewedFooter')}
          {activeTab === 'non-crypto' && t('market.forexStocksFooter')}
          {' • '}
          {t('common.poweredBy')}
        </div>
      </div>
    </div>
  );
};
