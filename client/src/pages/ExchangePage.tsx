import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Globe, Shield, Zap, ArrowUpDown } from 'lucide-react';
import { ExchangeConverter } from '@/features/exchange/components/ExchangeConverter';
import { ThemeToggle } from '@/components/ThemeToggle';
import { LanguageSelector } from '@/components/LanguageSelector';

export const ExchangePage = () => {
  const { t } = useTranslation();

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/30 flex flex-col">
      <header className="border-b border-border/50 bg-card/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Link to="/" className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors group">
                <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                <span className="text-sm font-medium hidden sm:inline">{t('common.back')}</span>
              </Link>

              <div className="h-5 w-px bg-border/50"></div>

              <div className="flex items-center gap-2">
                <img src="/logo.png" alt="Nova" className="w-7 h-7 object-contain" />
                <div>
                  <h1 className="text-base font-bold text-foreground">{t('exchange.title')}</h1>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="hidden sm:flex items-center gap-1.5 bg-primary/10 text-primary px-2.5 py-1 rounded-full text-xs font-medium">
                <Zap className="w-3 h-3" />
                <span>{t('exchange.liveRates')}</span>
              </div>
              <ThemeToggle />
              <LanguageSelector />
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl mx-auto px-4 py-4 w-full">
        <div className="grid lg:grid-cols-5 gap-4 h-full">
          <div className="lg:col-span-3">
            <div className="bg-card/50 backdrop-blur-sm rounded-xl border border-border/50 p-5 shadow-lg h-full">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 bg-gradient-to-br from-primary to-accent rounded-lg flex items-center justify-center">
                  <ArrowUpDown className="w-4 h-4 text-white" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-foreground">{t('exchange.currencyConverter')}</h3>
                  <p className="text-xs text-muted-foreground">{t('exchange.converterDescription')}</p>
                </div>
              </div>

              <ExchangeConverter />
            </div>
          </div>

          <div className="lg:col-span-2 flex flex-col gap-4">
            <div className="bg-card/50 backdrop-blur-sm rounded-xl border border-border/50 p-4 shadow-lg">
              <h3 className="text-sm font-bold text-foreground mb-3">{t('exchange.whyNova')}</h3>
              <div className="grid grid-cols-3 gap-2">
                <div className="flex flex-col items-center text-center p-2 bg-muted/20 rounded-lg">
                  <div className="w-7 h-7 bg-primary/10 rounded-lg flex items-center justify-center mb-1.5">
                    <Zap className="w-3.5 h-3.5 text-primary" />
                  </div>
                  <span className="text-[10px] font-medium text-foreground">{t('exchange.realtime')}</span>
                </div>
                <div className="flex flex-col items-center text-center p-2 bg-muted/20 rounded-lg">
                  <div className="w-7 h-7 bg-accent/10 rounded-lg flex items-center justify-center mb-1.5">
                    <Globe className="w-3.5 h-3.5 text-accent" />
                  </div>
                  <span className="text-[10px] font-medium text-foreground">{t('exchange.coins')}</span>
                </div>
                <div className="flex flex-col items-center text-center p-2 bg-muted/20 rounded-lg">
                  <div className="w-7 h-7 bg-muted/50 rounded-lg flex items-center justify-center mb-1.5">
                    <Shield className="w-3.5 h-3.5 text-muted-foreground" />
                  </div>
                  <span className="text-[10px] font-medium text-foreground">{t('exchange.secure')}</span>
                </div>
              </div>
            </div>

            <div className="bg-card/50 backdrop-blur-sm rounded-xl border border-border/50 p-4 shadow-lg flex-1">
              <h3 className="text-sm font-bold text-foreground mb-3">{t('exchange.popularPairs')}</h3>
              <div className="space-y-2">
                {[
                  { from: 'BTC', to: 'USD' },
                  { from: 'ETH', to: 'USDT' },
                  { from: 'SOL', to: 'USD' },
                  { from: 'USDT', to: 'EUR' }
                ].map((conversion, index) => (
                  <div key={index} className="flex items-center justify-between p-2 bg-muted/20 rounded-lg hover:bg-muted/30 transition-colors cursor-pointer group">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 bg-gradient-to-br from-primary/20 to-accent/20 rounded flex items-center justify-center">
                        <ArrowUpDown className="w-3 h-3 text-primary" />
                      </div>
                      <span className="text-xs font-medium text-foreground">
                        {conversion.from} → {conversion.to}
                      </span>
                    </div>
                    <span className="text-[10px] text-muted-foreground group-hover:text-foreground transition-colors">→</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-gradient-to-br from-primary/10 to-accent/10 rounded-xl border border-primary/20 p-4">
              <div className="flex items-center gap-3">
                <img src="/logo.png" alt="Nova" className="w-10 h-10 object-contain flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-bold text-foreground">{t('exchange.readyToTrade')}</h4>
                  <p className="text-[10px] text-muted-foreground">{t('exchange.startTrading')}</p>
                </div>
                <Link
                  to="/"
                  className="px-3 py-1.5 bg-gradient-to-r from-primary to-accent hover:from-primary/90 hover:to-accent/90 text-white text-xs font-medium rounded-lg transition-all shadow-lg shadow-primary/20"
                >
                  {t('exchange.trade')}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
