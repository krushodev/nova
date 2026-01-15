import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Search, ChevronDown, LogOut, Bell, TrendingUp, ArrowUpDown, Activity, PanelRight, ChevronUp, X, Star } from 'lucide-react';
import { toast } from 'react-hot-toast';

// Components & Stores
import { ChartWidget } from '@/features/chart/components/ChartWidget';
import { SymbolSearch } from '@/features/market/components/SymbolSearch';
import { MarketOverview } from '@/features/market/components/MarketOverview';
import { Watchlist } from '@/features/favorites/components/Watchlist';
import { useAuthStore } from '@/features/auth/store/useAuthStore';
import { useChartStore } from '@/features/chart/store/useChartStore';
import { useMarketStore } from '@/features/market/store/useMarketStore';
import { useFavoritesStore } from '@/features/favorites/store/useFavoritesStore';
import { Button } from '@/shared/ui/Button';
import { ThemeToggle } from '@/components/ThemeToggle';
import { LanguageSelector } from '@/components/LanguageSelector';

export const TradePage = () => {
  const { t } = useTranslation();

  // Global State
  const { user, isAuthenticated, logout, fetchUser } = useAuthStore();
  const { symbol, interval, setInterval } = useChartStore();
  const { lastCandle } = useMarketStore();
  const { isFavorite, addToFavorites, removeFromFavorites } = useFavoritesStore();

  // Local State
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isMarketOverviewOpen, setIsMarketOverviewOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [showDetailedInfo, setShowDetailedInfo] = useState(false);
  const [iconErrorBySymbol, setIconErrorBySymbol] = useState<Record<string, boolean>>({});

  // Helpers para logos de cripto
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
    return base.slice(0, 2);
  };

  const hasIconError = iconErrorBySymbol[symbol] || false;

  const handleToggleFavorite = async () => {
    if (!isAuthenticated) {
      toast.error(t('favorites.loginRequired') || 'Debes iniciar sesión para agregar favoritos');
      return;
    }

    try {
      if (isFavorite(symbol)) {
        await removeFromFavorites(symbol);
        toast.success(t('favorites.removed') || 'Eliminado de favoritos');
      } else {
        await addToFavorites(symbol);
        toast.success(t('favorites.added') || 'Agregado a favoritos');
      }
    } catch (error) {
      toast.error(t('favorites.error') || 'Error al actualizar favoritos');
    }
  };

  // Calcular datos del mercado (usando open como precio de referencia)
  const currentPrice = lastCandle?.close ?? 0;
  const openPrice = lastCandle?.open ?? currentPrice;
  const high24h = lastCandle?.high ?? 0;
  const low24h = lastCandle?.low ?? 0;
  const volume = lastCandle?.volume ?? 0;

  // Calcular cambio porcentual usando el precio de apertura como referencia
  const priceChange = openPrice && currentPrice ? ((currentPrice - openPrice) / openPrice) * 100 : 0;
  const isPositive = priceChange >= 0;

  // Formatear números
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(price);
  };

  const formatVolume = (vol: number) => {
    if (vol >= 1_000_000) return `${(vol / 1_000_000).toFixed(2)}M`;
    if (vol >= 1_000) return `${(vol / 1_000).toFixed(2)}K`;
    return vol.toFixed(2);
  };

  // Effect: Hydrate user on load
  useEffect(() => {
    if (isAuthenticated && !user) {
      fetchUser();
    }
  }, [isAuthenticated, user, fetchUser]);

  // Effect: Keyboard Shortcut (Ctrl + K), (Ctrl + M) and (Ctrl + B)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setIsSearchOpen(true);
      }
      if ((e.ctrlKey || e.metaKey) && e.key === 'm') {
        e.preventDefault();
        setIsMarketOverviewOpen(true);
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'b') {
        e.preventDefault();
        setIsSidebarOpen(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <div className="h-screen w-screen bg-background text-foreground flex flex-col overflow-hidden">
      {/* --- MODALS --- */}
      <SymbolSearch isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
      <MarketOverview isOpen={isMarketOverviewOpen} onClose={() => setIsMarketOverviewOpen(false)} />

      {/* --- HEADER --- */}
      <header className="h-16 min-h-[4rem] border-b border-border/50 flex items-center justify-between px-6 bg-card/80 backdrop-blur-sm z-20 shadow-sm">
        {/* Left: Logo & Context */}
        <div className="flex items-center gap-6">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 group">
            <img src="/logo.png" alt="Nova" className="h-14 w-14 object-contain group-hover:scale-105 transition-transform duration-300" />
            <div className="flex flex-col">
              <span className="text-2xl font-bold tracking-tight text-primary">Nova</span>
              <span className="text-[10px] text-muted-foreground font-medium">{t('common.tagline').toUpperCase()}</span>
            </div>
          </Link>

          <div className="h-8 w-px bg-border/50"></div>

          {/* Symbol Trigger Button */}
          <button
            onClick={() => setIsSearchOpen(true)}
            className="flex items-center gap-3 hover:bg-muted/50 py-2 px-4 rounded-xl transition-all duration-200 group bg-muted/20 hover:bg-muted/40"
            title={`${t('trade.searchSymbol')} (Ctrl + K)`}
          >
            <div className="flex flex-col items-start">
              <div className="flex items-center gap-2 font-bold text-base">
                {symbol} <ChevronDown className="w-4 h-4 text-muted-foreground group-hover:text-foreground transition-colors" />
              </div>
              <span className="text-[11px] text-muted-foreground font-mono uppercase tracking-wider">{t('trade.globalMarket')}</span>
            </div>
          </button>
        </div>

        {/* Center: Toolbar */}
        <div className="hidden lg:flex items-center gap-2 bg-muted/30 rounded-xl p-1">
          <Button
            variant="ghost"
            className={`text-xs h-8 px-4 rounded-lg ${interval === '15m' ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground hover:bg-background/50'}`}
            onClick={() => setInterval('15m')}
          >
            15M
          </Button>
          <Button
            variant="ghost"
            className={`text-xs h-8 px-4 rounded-lg ${interval === '1h' ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground hover:bg-background/50'}`}
            onClick={() => setInterval('1h')}
          >
            1H
          </Button>
          <Button
            variant="ghost"
            className={`text-xs h-8 px-4 rounded-lg ${interval === '4h' ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground hover:bg-background/50'}`}
            onClick={() => setInterval('4h')}
          >
            4H
          </Button>
          <Button
            variant="ghost"
            className={`text-xs h-8 px-4 rounded-lg ${interval === '1d' ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground hover:bg-background/50'}`}
            onClick={() => setInterval('1d')}
          >
            1D
          </Button>
          <Button
            variant="ghost"
            className={`text-xs h-8 px-4 rounded-lg ${interval === '1w' ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground hover:bg-background/50'}`}
            onClick={() => setInterval('1w')}
          >
            1W
          </Button>
        </div>

        {/* Right: Auth & Actions */}
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <LanguageSelector />

          <button className="p-2.5 hover:bg-muted/50 rounded-xl text-muted-foreground hover:text-foreground transition-all duration-200">
            <Search className="w-5 h-5 md:hidden" onClick={() => setIsSearchOpen(true)} />
            <span className="hidden md:block text-xs border border-border/50 px-2.5 py-1 rounded-lg bg-muted/20 font-mono">{t('shortcuts.ctrlK')}</span>
          </button>

          <button
            className="p-2.5 hover:bg-muted/50 rounded-xl text-muted-foreground hover:text-foreground transition-all duration-200"
            onClick={() => setIsMarketOverviewOpen(true)}
            title={`${t('trade.marketOverview')} (Ctrl + M)`}
          >
            <TrendingUp className="w-5 h-5" />
          </button>

          <Link to="/exchange">
            <button className="p-2.5 hover:bg-muted/50 rounded-xl text-muted-foreground hover:text-foreground transition-all duration-200" title={t('trade.exchangeConverter')}>
              <ArrowUpDown className="w-5 h-5" />
            </button>
          </Link>

          <button
            className="p-2.5 hover:bg-muted/50 rounded-xl text-muted-foreground hover:text-foreground transition-all duration-200"
            onClick={() => setIsSidebarOpen(prev => !prev)}
            title={`${t('trade.toggleWatchlist')} (${t('shortcuts.ctrlB')})`}
          >
            <PanelRight className="w-5 h-5" />
          </button>

          {isAuthenticated ? (
            <div className="flex items-center gap-3 pl-3 border-l border-border/50">
              <div className="hidden md:flex flex-col items-end mr-1">
                <span className="text-sm font-semibold leading-none">{user?.name || 'Trader'}</span>
                <span className="text-[10px] text-muted-foreground font-mono">{user?.email}</span>
              </div>

              <div className="h-9 w-9 rounded-full bg-gradient-to-tr from-primary to-accent flex items-center justify-center text-xs font-bold text-white ring-2 ring-background shadow-lg">
                {user?.name?.[0] || user?.email?.[0] || 'U'}
              </div>

              <Button variant="ghost" size="sm" onClick={logout} className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive rounded-xl" title={t('auth.logOut')}>
                <LogOut className="w-4 h-4" />
              </Button>
            </div>
          ) : (
            <div className="flex gap-2">
              <Link to="/login">
                <Button variant="ghost" className="h-9 text-sm px-4 rounded-xl border border-border/50 hover:bg-muted/50">
                  {t('auth.logIn')}
                </Button>
              </Link>
              <Link to="/login">
                <Button className="h-9 text-sm px-4 rounded-xl bg-gradient-to-r from-primary to-accent hover:from-primary/90 hover:to-accent/90 text-white border-0 shadow-lg shadow-primary/20">
                  {t('auth.signUp')}
                </Button>
              </Link>
            </div>
          )}
        </div>
      </header>

      {/* --- MAIN WORKSPACE --- */}
      <main className="flex-1 flex overflow-hidden bg-gradient-to-br from-background via-background to-muted/20 relative">
        {/* Chart Area - Ocupa todo el ancho disponible */}
        <div className="flex-1 flex flex-col relative bg-card/50 backdrop-blur-sm transition-all duration-300">
          {/* Symbol Info Overlay */}
          {showDetailedInfo ? (
            /* Versión detallada */
            <div className="absolute top-6 left-6 z-20 bg-card/95 backdrop-blur-md rounded-xl border border-border/50 shadow-2xl overflow-hidden max-w-[320px]">
              <div className="p-4">
                <div className="flex items-start gap-3 mb-3">
                  {/* Logo de la Crypto */}
                  <div className="w-12 h-12 rounded-lg bg-background/50 border border-border flex items-center justify-center overflow-hidden flex-shrink-0">
                    {!hasIconError ? (
                      <img src={getCryptoIconUrl(symbol)} alt={getBaseAsset(symbol)} className="w-12 h-12" onError={() => setIconErrorBySymbol(prev => ({ ...prev, [symbol]: true }))} />
                    ) : (
                      <span className="text-lg font-bold text-primary">{getInitials(symbol)}</span>
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h2 className="text-lg font-bold text-foreground truncate">{getBaseAsset(symbol)}</h2>
                      <span className="px-1.5 py-0.5 text-[9px] font-semibold bg-primary/10 text-primary rounded border border-primary/20">{t('trade.spot')}</span>
                    </div>
                    <p className="text-[11px] text-muted-foreground font-mono truncate">{symbol} • Binance</p>
                  </div>

                  <button
                    onClick={() => setShowDetailedInfo(false)}
                    className="p-1 hover:bg-muted/50 rounded text-muted-foreground hover:text-foreground transition-colors flex-shrink-0"
                    title={t('trade.hideDetails')}
                  >
                    <ChevronUp className="w-4 h-4" />
                  </button>

                  {/* Favorite Button */}
                  <button
                    onClick={handleToggleFavorite}
                    className="p-1 hover:bg-muted/50 rounded text-muted-foreground hover:text-foreground transition-colors flex-shrink-0"
                    title={isFavorite(symbol) ? t('favorites.remove') : t('favorites.add')}
                  >
                    <Star className={`w-4 h-4 ${isFavorite(symbol) ? 'fill-yellow-500 text-yellow-500' : ''}`} />
                  </button>
                </div>

                <div className="flex items-baseline gap-2 mb-3">
                  <span className="text-2xl font-bold text-foreground">{currentPrice > 0 ? formatPrice(currentPrice) : '--'}</span>
                  {priceChange !== 0 && (
                    <div className={`flex items-center gap-1 px-1.5 py-0.5 rounded ${isPositive ? 'bg-emerald-500/10' : 'bg-red-500/10'}`}>
                      {isPositive ? <TrendingUp className="w-3 h-3 text-emerald-500" /> : <TrendingUp className="w-3 h-3 text-red-500 rotate-180" />}
                      <span className={`text-xs font-bold ${isPositive ? 'text-emerald-500' : 'text-red-500'}`}>
                        {isPositive ? '+' : ''}
                        {priceChange.toFixed(2)}%
                      </span>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2 pt-3 border-t border-border/50">
                  <div>
                    <p className="text-[10px] text-muted-foreground font-medium mb-0.5">{t('trade.high24h')}</p>
                    <p className="text-sm font-semibold text-foreground">{high24h > 0 ? formatPrice(high24h) : '--'}</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-muted-foreground font-medium mb-0.5">{t('trade.low24h')}</p>
                    <p className="text-sm font-semibold text-foreground">{low24h > 0 ? formatPrice(low24h) : '--'}</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-muted-foreground font-medium mb-0.5">{t('trade.volume')}</p>
                    <p className="text-sm font-semibold text-foreground">{volume > 0 ? formatVolume(volume) : '--'}</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-muted-foreground font-medium mb-0.5">{t('trade.open')}</p>
                    <p className="text-sm font-semibold text-foreground">{lastCandle?.open ? formatPrice(lastCandle.open) : '--'}</p>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            /* Versión simple */
            <div className="absolute top-4 left-4 z-20 group">
              <button
                onClick={() => setShowDetailedInfo(true)}
                className="flex items-center gap-2 bg-card/90 backdrop-blur-md px-3 py-2 rounded-lg border border-border/50 hover:bg-card hover:border-primary/30 transition-all shadow-lg"
                title={t('trade.showDetails')}
              >
                <div className="w-6 h-6 rounded bg-background/50 border border-border flex items-center justify-center overflow-hidden">
                  {!hasIconError ? (
                    <img src={getCryptoIconUrl(symbol)} alt={getBaseAsset(symbol)} className="w-6 h-6" onError={() => setIconErrorBySymbol(prev => ({ ...prev, [symbol]: true }))} />
                  ) : (
                    <span className="text-[10px] font-bold text-primary">{getInitials(symbol)}</span>
                  )}
                </div>
                <span className="text-sm font-bold text-foreground">{symbol}</span>
                <span className="text-xs text-muted-foreground">•</span>
                <span className="text-xs text-muted-foreground font-mono">{interval}</span>
                <ChevronDown className="w-3 h-3 text-muted-foreground group-hover:text-foreground transition-colors" />
              </button>
            </div>
          )}

          {/* Chart Toolbar Overlay */}
          <div className="absolute top-4 right-4 z-20 flex gap-2">
            <div className="bg-card/90 backdrop-blur-md rounded-lg border border-border/50 p-1 flex gap-1 shadow-lg">
              <button className="p-2 hover:bg-muted/50 rounded text-muted-foreground hover:text-foreground transition-colors" title={t('trade.drawingTools')}>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                </svg>
              </button>
              <button className="p-2 hover:bg-muted/50 rounded text-muted-foreground hover:text-foreground transition-colors" title={t('trade.indicators')}>
                <Activity className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="flex-1 w-full h-full relative">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/5 pointer-events-none"></div>
            <ChartWidget />
          </div>
        </div>

        {/* Right Sidebar - Sliding Panel */}
        <aside
          className={`
            fixed top-16 right-0 h-[calc(100vh-4rem)] w-80 z-30
            bg-card/95 backdrop-blur-md border-l border-border/50
            flex flex-col shadow-2xl shadow-black/20
            transition-transform duration-300 ease-out
            ${isSidebarOpen ? 'translate-x-0' : 'translate-x-full'}
          `}
        >
          {/* Sidebar Header */}
          <div className="flex items-center justify-between p-4 border-b border-border/50 bg-muted/20 flex-shrink-0">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-primary" />
              <span className="text-xs font-bold text-foreground tracking-wide">{t('sidebar.watchlist').toUpperCase()}</span>
            </div>
            <button
              className="p-1.5 hover:bg-muted/50 rounded-lg text-muted-foreground hover:text-foreground transition-colors"
              onClick={() => setIsSidebarOpen(false)}
              title={`${t('sidebar.closeSidebar')} (${t('shortcuts.ctrlB')})`}
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Sidebar Content */}
          <div className="flex-1 overflow-y-auto">
            {isAuthenticated ? (
              <div className="p-4">
                <Watchlist />
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center p-8 text-center space-y-6">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-muted to-muted/50 flex items-center justify-center shadow-lg">
                  <Bell className="w-8 h-8 text-muted-foreground" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-base font-bold text-foreground">{t('sidebar.emptyWatchlist')}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{t('sidebar.emptyWatchlistDescription')}</p>
                </div>
                <Link to="/login" className="w-full">
                  <Button className="w-full bg-gradient-to-r from-primary to-accent hover:from-primary/90 hover:to-accent/90 text-white border-0 shadow-lg shadow-primary/20 h-11 rounded-xl font-semibold">
                    {t('auth.signInRegister')}
                  </Button>
                </Link>
              </div>
            )}
          </div>

          {/* Sidebar Footer */}
          <div className="p-4 border-t border-border/50 bg-muted/10 backdrop-blur-sm flex-shrink-0">
            <div className="flex items-center justify-center gap-2 text-[11px] text-muted-foreground">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span className="font-medium">{t('sidebar.systemOperational')}</span>
            </div>
            <div className="mt-2 text-[10px] text-center text-muted-foreground font-mono">
              {t('sidebar.lastUpdate')}: {new Date().toLocaleTimeString()}
            </div>
          </div>
        </aside>

        {/* Sidebar Backdrop Overlay (mobile/tablet) */}
        {isSidebarOpen && <div className="fixed inset-0 bg-black/20 backdrop-blur-sm z-20 lg:hidden" onClick={() => setIsSidebarOpen(false)} />}
      </main>
    </div>
  );
};
