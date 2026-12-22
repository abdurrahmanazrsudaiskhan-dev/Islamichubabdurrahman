import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  CalendarDays,
  Compass,
  FileText,
  Home,
  Landmark,
  Library,
  Menu,
  MessageSquareText,
  Moon,
  MoonStar,
  Scale,
  Settings,
  Sparkles,
  Sun,
  Timer,
  Wallet,
  X,
} from 'lucide-react';
import type {
  AIMode,
  AppPreferences,
  DailyPrayerLog,
  Language,
  ModuleId,
  PrayerTimesData,
} from './types/app';
import { TRANSLATIONS } from './i18n/translations';
import {
  DEFAULT_PREFERENCES,
  readStorage,
  todayIsoDate,
  writeStorage,
} from './lib/storage';
import { fetchPrayerTimes } from './lib/prayerUtils';
import {
  ARABIC_FONTS,
  ENGLISH_FONTS,
  resolveFontFamily,
  sanitizeFontId,
  URDU_FONTS,
} from './lib/fonts';
import {
  BrandEmblem,
  CraftIconBadge,
  OfflineIndicator,
  SplashScreen,
} from './components/common/UIPrimitives';
import { DashboardView } from './components/dashboard/DashboardView';
import { IslamicAIChat } from './components/ai/IslamicAIChat';
import { PrayerQiblaView } from './components/prayer/PrayerQiblaView';
import { QuranView } from './components/quran/QuranView';
import { QazaTrackerView, TahajjudNaflView } from './components/worship/TahajjudQazaView';
import { AzkarTasbeehView } from './components/worship/AzkarTasbeehView';
import { InheritanceView } from './components/calculators/InheritanceView';
import { ZakatView } from './components/calculators/ZakatView';
import { WillView } from './components/calculators/WillView';
import {
  CalendarView,
  HajjUmrahView,
  LibraryShamelaView,
} from './components/knowledge/HajjCalendarLibraryView';
import { ExplorerView } from './components/knowledge/ExplorerView';
import { SettingsAboutView } from './components/settings/SettingsAboutView';

interface NavGroup {
  groupKey: keyof (typeof TRANSLATIONS)['en']['groups'];
  items: { id: ModuleId; icon: React.ReactNode }[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    groupKey: 'overview',
    items: [
      { id: 'dashboard', icon: <Home className="w-4 h-4 shrink-0" /> },
      { id: 'ai-chat', icon: <MessageSquareText className="w-4 h-4 shrink-0" /> },
    ],
  },
  {
    groupKey: 'worship',
    items: [
      { id: 'prayer', icon: <Compass className="w-4 h-4 shrink-0" /> },
      { id: 'quran', icon: <BookOpen className="w-4 h-4 shrink-0" /> },
      { id: 'tahajjud', icon: <Sun className="w-4 h-4 shrink-0" /> },
      { id: 'qaza', icon: <Timer className="w-4 h-4 shrink-0" /> },
      { id: 'azkar', icon: <MoonStar className="w-4 h-4 shrink-0" /> },
    ],
  },
  {
    groupKey: 'calculators',
    items: [
      { id: 'inheritance', icon: <Scale className="w-4 h-4 shrink-0" /> },
      { id: 'zakat', icon: <Wallet className="w-4 h-4 shrink-0" /> },
      { id: 'will', icon: <FileText className="w-4 h-4 shrink-0" /> },
    ],
  },
  {
    groupKey: 'knowledge',
    items: [
      { id: 'hajj', icon: <Landmark className="w-4 h-4 shrink-0" /> },
      { id: 'calendar', icon: <CalendarDays className="w-4 h-4 shrink-0" /> },
      { id: 'library', icon: <Library className="w-4 h-4 shrink-0" /> },
      { id: 'explorer', icon: <Sparkles className="w-4 h-4 shrink-0" /> },
    ],
  },
  {
    groupKey: 'system',
    items: [{ id: 'settings', icon: <Settings className="w-4 h-4 shrink-0" /> }],
  },
];

const FALLBACK_PRAYER: PrayerTimesData = {
  Fajr: '05:18',
  Sunrise: '06:38',
  Dhuhr: '12:22',
  Asr: '16:12',
  Maghrib: '18:06',
  Isha: '19:36',
  city: 'Makkah',
  country: 'Saudi Arabia',
  latitude: 21.4225,
  longitude: 39.8262,
  hijriDate: '',
  hijriMonth: '',
  hijriYear: '',
  gregorianDate: '',
  methodName: 'Umm Al-Qura',
  school: 'hanafi',
  source: 'offline-cache',
};

export default function App() {
  const [showSplash, setShowSplash] = useState<boolean>(() => {
    try {
      return !sessionStorage.getItem('iw_ai_splash_seen');
    } catch {
      return false;
    }
  });
  const [prefs, setPrefs] = useState<AppPreferences>(() => {
    const rawSaved = readStorage<Partial<AppPreferences> | null>('prefs', {});
    const saved = rawSaved && typeof rawSaved === 'object' ? rawSaved : {};
    const validLang: Language =
      saved.language === 'ur' || saved.language === 'ar' || saved.language === 'en'
        ? saved.language
        : DEFAULT_PREFERENCES.language;
    return {
      ...DEFAULT_PREFERENCES,
      ...saved,
      language: validLang,
      urduFont: sanitizeFontId(URDU_FONTS, saved.urduFont),
      arabicFont: sanitizeFontId(ARABIC_FONTS, saved.arabicFont),
      englishFont: sanitizeFontId(ENGLISH_FONTS, saved.englishFont),
      widgets: { ...DEFAULT_PREFERENCES.widgets, ...(saved.widgets && typeof saved.widgets === 'object' ? saved.widgets : {}) },
    };
  });
  const [activeModule, setActiveModule] = useState<ModuleId>(() => {
    try {
      const m = new URLSearchParams(window.location.search).get('module') as ModuleId | null;
      const valid: ModuleId[] = ['dashboard', 'ai-chat', 'prayer', 'quran', 'tahajjud', 'qaza', 'azkar', 'inheritance', 'zakat', 'will', 'hajj', 'calendar', 'library', 'explorer', 'settings'];
      return m && valid.includes(m) ? m : 'dashboard';
    } catch {
      return 'dashboard';
    }
  });
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [prayerTimes, setPrayerTimes] = useState<PrayerTimesData>(() =>
    readStorage<PrayerTimesData>('prayer_last', FALLBACK_PRAYER),
  );
  const [prayerLoading, setPrayerLoading] = useState(false);
  const [allLogs, setAllLogs] = useState<Record<string, DailyPrayerLog>>(() =>
    readStorage<Record<string, DailyPrayerLog>>('prayer_logs', {}),
  );
  const [aiInitialPrompt, setAiInitialPrompt] = useState<{ text: string; mode?: AIMode } | null>(
    null,
  );

  const t = TRANSLATIONS[prefs.language] || TRANSLATIONS.en;

  const dismissSplash = () => {
    setShowSplash(false);
    try {
      sessionStorage.setItem('iw_ai_splash_seen', '1');
    } catch {
      // ignore
    }
  };

  // Sync theme, language, RTL direction, selected fonts, and Android status-bar color
  useEffect(() => {
    const html = document.documentElement;
    if (prefs.theme === 'dark') html.classList.add('dark');
    else html.classList.remove('dark');
    html.lang = prefs.language;
    html.dir = t.dir;
    html.setAttribute('data-lang', prefs.language);
    html.setAttribute('data-urdu-font', prefs.urduFont);
    html.style.setProperty('--font-urdu', resolveFontFamily(URDU_FONTS, prefs.urduFont));
    html.style.setProperty('--font-arabic', resolveFontFamily(ARABIC_FONTS, prefs.arabicFont));
    html.style.setProperty('--font-en', resolveFontFamily(ENGLISH_FONTS, prefs.englishFont));
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', prefs.theme === 'dark' ? '#0E1B16' : '#F7F4EC');
    }
    writeStorage('prefs', prefs);
  }, [prefs, t.dir]);

  // Android hardware Back button / browser history handling
  useEffect(() => {
    const onPopState = (event: PopStateEvent) => {
      if (mobileMenuOpen) {
        setMobileMenuOpen(false);
        return;
      }
      const nextMod = (event.state?.module as ModuleId | undefined) || 'dashboard';
      setActiveModule(nextMod);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [mobileMenuOpen]);

  useEffect(() => {
    writeStorage('prayer_logs', allLogs);
  }, [allLogs]);

  const loadPrayers = useCallback(async () => {
    setPrayerLoading(true);
    try {
      const data = await fetchPrayerTimes({
        latitude: prefs.latitude,
        longitude: prefs.longitude,
        city: prefs.city,
        country: prefs.country,
        method: prefs.calcMethod,
        school: prefs.madhab === 'Hanafi' ? 'hanafi' : 'standard',
        hijriOffset: prefs.hijriOffset,
      });
      setPrayerTimes(data);
    } finally {
      setPrayerLoading(false);
    }
  }, [prefs.latitude, prefs.longitude, prefs.city, prefs.country, prefs.calcMethod, prefs.madhab, prefs.hijriOffset]);

  useEffect(() => {
    void loadPrayers();
  }, [loadPrayers]);

  const updatePrefs = (patch: Partial<AppPreferences>) => {
    setPrefs((prev) => ({ ...prev, ...patch }));
  };

  const today = todayIsoDate();
  const todayLog: DailyPrayerLog = useMemo(
    () =>
      allLogs[today] || {
        date: today,
        fajr: false,
        dhuhr: false,
        asr: false,
        maghrib: false,
        isha: false,
      },
    [allLogs, today],
  );

  const togglePrayer = (key: 'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha') => {
    setAllLogs((prev) => ({
      ...prev,
      [today]: {
        ...todayLog,
        [key]: !todayLog[key],
      },
    }));
  };

  const toggleNafl = (key: 'tahajjud' | 'ishraq' | 'chasht' | 'awwabeen') => {
    setAllLogs((prev) => ({
      ...prev,
      [today]: {
        ...todayLog,
        [key]: !todayLog[key],
      },
    }));
  };

  const navigate = (mod: ModuleId, prompt?: { text: string; mode?: AIMode }) => {
    setActiveModule(mod);
    if (prompt) setAiInitialPrompt(prompt);
    setMobileMenuOpen(false);
    try {
      if (window.history.state?.module !== mod) {
        window.history.pushState({ module: mod }, '', mod === 'dashboard' ? '/' : `/?module=${mod}`);
      }
    } catch {
      // ignore history errors inside restricted frames
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const askAI = (text: string, mode: AIMode = 'general') => {
    setAiInitialPrompt({ text, mode });
    navigate('ai-chat');
  };

  const cycleLanguage = () => {
    const order: Language[] = ['en', 'ur', 'ar'];
    const next = order[(order.indexOf(prefs.language) + 1) % order.length];
    updatePrefs({ language: next });
  };

  const langBadgeLabel = prefs.language === 'en' ? 'EN' : prefs.language === 'ur' ? 'اردو' : 'عربي';

  const renderDrawerNav = () => (
    <nav className="flex-1 overflow-y-auto px-4 py-5 space-y-6">
      {NAV_GROUPS.map((group, gIdx) => (
        <div key={group.groupKey} className="space-y-2">
          <p className="px-3 text-xs font-semibold text-[#8C6825] dark:text-[#C9A75A] tracking-wide">
            {t.groups[group.groupKey]}
          </p>
          <div className="space-y-1.5">
            {group.items.map((item, iIdx) => {
              const active = activeModule === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(item.id)}
                  className={`w-full min-h-[54px] flex items-center gap-3.5 px-3 py-2.5 rounded-2xl text-sm font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#EFE8D5] text-[#163026] border border-[#A6833A]/40 dark:bg-[#1E352C] dark:text-[#E8CE8E] dark:border-[#C9A75A]/40'
                      : 'text-[#284239] dark:text-[#DED9CB] border border-transparent hover:bg-[#EFEAE0] dark:hover:bg-[#192D25]'
                  }`}
                >
                  <CraftIconBadge size="sm" delaySec={(gIdx * 2.1 + iIdx) * 1.45}>
                    {item.icon}
                  </CraftIconBadge>
                  <span className="leading-[2.05] text-start break-words">{t.nav[item.id]}</span>
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </nav>
  );

  const renderActiveView = () => {
    switch (activeModule) {
      case 'dashboard':
        return (
          <DashboardView
            prefs={prefs}
            prayerTimes={prayerTimes}
            todayLog={todayLog}
            onTogglePrayer={togglePrayer}
            onNavigate={navigate}
          />
        );
      case 'ai-chat':
        return (
          <IslamicAIChat
            language={prefs.language}
            madhab={prefs.madhab}
            initialPrompt={aiInitialPrompt}
            onClearInitialPrompt={() => setAiInitialPrompt(null)}
          />
        );
      case 'prayer':
        return (
          <PrayerQiblaView
            prefs={prefs}
            prayerTimes={prayerTimes}
            todayLog={todayLog}
            allLogs={allLogs}
            loading={prayerLoading}
            onUpdatePrefs={updatePrefs}
            onTogglePrayer={togglePrayer}
            onRefresh={() => void loadPrayers()}
          />
        );
      case 'quran':
        return (
          <QuranView
            prefs={prefs}
            onUpdatePrefs={updatePrefs}
            onAskAI={(prompt) => askAI(prompt, 'general')}
          />
        );
      case 'tahajjud':
        return (
          <TahajjudNaflView
            prayerTimes={prayerTimes}
            todayLog={todayLog}
            onToggleNafl={toggleNafl}
          />
        );
      case 'qaza':
        return <QazaTrackerView />;
      case 'azkar':
        return <AzkarTasbeehView language={prefs.language} />;
      case 'inheritance':
        return <InheritanceView />;
      case 'zakat':
        return <ZakatView />;
      case 'will':
        return <WillView language={prefs.language} />;
      case 'hajj':
        return <HajjUmrahView />;
      case 'calendar':
        return (
          <CalendarView
            prefs={prefs}
            prayerTimes={prayerTimes}
            onUpdatePrefs={updatePrefs}
          />
        );
      case 'library':
        return <LibraryShamelaView onAskAI={askAI} />;
      case 'explorer':
        return <ExplorerView prefs={prefs} onAskAI={askAI} />;
      case 'settings':
        return (
          <SettingsAboutView
            prefs={prefs}
            onUpdatePrefs={updatePrefs}
            onResetApp={() => {
              setPrefs(DEFAULT_PREFERENCES);
              setAllLogs({});
              setActiveModule('dashboard');
            }}
          />
        );
      default:
        return null;
    }
  };

  if (showSplash) {
    return <SplashScreen onDone={dismissSplash} language={prefs.language} />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F4EC] dark:bg-[#0E1B16] paper-grain text-[#163026] dark:text-[#EFECE4]">
      {/* Unified Slide-Out Navigation Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#0A1511]/65 backdrop-blur-sm flex"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMobileMenuOpen(false);
          }}
        >
          <aside className="w-[86vw] max-w-sm h-full bg-[#FFFDF8] dark:bg-[#12221C] border-e border-[#A6833A]/25 flex flex-col shadow-2xl">
            <div className="px-5 py-5 flex items-center justify-between gap-3 border-b border-[#163026]/10 dark:border-[#C9A75A]/18">
              <div className="flex items-center gap-3.5 min-w-0">
                <BrandEmblem size={44} />
                <div className="min-w-0">
                  <p className="text-base font-bold text-[#163026] dark:text-[#FFFDF8] leading-snug truncate">
                    {t.appName}
                  </p>
                  <p className="text-xs font-arabic text-[#8C6825] dark:text-[#E6CC8A]">
                    {t.appNameNative}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="w-11 h-11 inline-flex items-center justify-center rounded-xl craft-stone text-[#163026] dark:text-[#EFECE4] hover:border-[#A6833A]/45 cursor-pointer shrink-0"
                aria-label="Close navigation"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {renderDrawerNav()}
          </aside>
        </div>
      )}

      {/* Calm, Spacious Top App Bar */}
      <header className="sticky top-0 z-30 pt-safe select-none glass-surface border-b border-[#163026]/12 dark:border-[#C9A75A]/18">
        <div className="h-16 px-4 sm:px-5 max-w-4xl mx-auto flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="w-11 h-11 inline-flex items-center justify-center rounded-xl craft-stone text-[#163026] dark:text-[#EFECE4] hover:border-[#A6833A]/45 cursor-pointer shrink-0"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => navigate('dashboard')}
              className="flex items-center gap-2.5 min-w-0 cursor-pointer"
            >
              <BrandEmblem size={36} />
              <span className="text-[15px] sm:text-lg font-bold tracking-tight text-[#163026] dark:text-[#FFFDF8] truncate whitespace-nowrap leading-normal py-0.5">
                {activeModule === 'dashboard' ? t.appName : t.nav[activeModule]}
              </span>
            </button>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={cycleLanguage}
              className="min-h-[44px] px-3.5 rounded-xl craft-stone hover:border-[#A6833A]/45 text-xs font-bold text-[#163026] dark:text-[#E6CC8A] whitespace-nowrap cursor-pointer"
              title="Switch language (EN / Urdu / Arabic)"
            >
              {langBadgeLabel}
            </button>
            <button
              type="button"
              onClick={() => updatePrefs({ theme: prefs.theme === 'dark' ? 'light' : 'dark' })}
              aria-label="Toggle light or dark mode"
              className="w-11 h-11 inline-flex items-center justify-center rounded-xl craft-stone hover:border-[#A6833A]/45 text-[#163026] dark:text-[#E6CC8A] cursor-pointer"
            >
              {prefs.theme === 'dark' ? <Sun className="w-4.5 h-4.5" /> : <Moon className="w-4.5 h-4.5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Spacious App Content */}
      <main className="flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 py-6 pb-32 min-w-0">
        {renderActiveView()}
      </main>

      {/* Spacious 5-Tab Bottom Navigation Bar with Auto-Cycling Colorful LED Icons */}
      <nav className="fixed bottom-0 left-0 right-0 z-30 select-none glass-surface border-t border-[#163026]/12 dark:border-[#C9A75A]/18 pb-safe shadow-[0_-4px_16px_rgba(14,27,22,0.08)]">
        <div className="max-w-4xl mx-auto grid grid-cols-5 min-h-[82px] px-1.5 py-1.5">
          {(
            [
              { id: 'dashboard', label: t.common.home, icon: Home, delay: 0 },
              { id: 'prayer', label: t.common.prayerTab, icon: Compass, delay: 2 },
              { id: 'quran', label: t.common.quranTab, icon: BookOpen, delay: 4 },
              { id: 'ai-chat', label: t.common.aiTab, icon: MessageSquareText, delay: 6 },
            ] as const
          ).map(({ id, label, icon: Icon, delay }) => {
            const active = activeModule === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => navigate(id)}
                className={`flex flex-col items-center justify-center gap-1 min-w-0 px-1 py-0.5 cursor-pointer transition-colors active:scale-95 ${
                  active
                    ? 'text-[#163026] dark:text-[#FFFDF8]'
                    : 'text-[#5A6D64] dark:text-[#A9B2AA] hover:text-[#163026] dark:hover:text-[#EFECE4]'
                }`}
              >
                {active ? (
                  <CraftIconBadge size="sm" delaySec={delay} className="!w-10 !h-10">
                    <Icon className="w-[19px] h-[19px] shrink-0" />
                  </CraftIconBadge>
                ) : (
                  <span
                    style={{ animationDelay: `${-delay}s` }}
                    className="led-orb opacity-80 w-9 h-9 flex items-center justify-center transition-opacity hover:opacity-100"
                  >
                    <Icon className="w-[17px] h-[17px] shrink-0" />
                  </span>
                )}
                <span className="text-[11.5px] font-semibold leading-[1.85] whitespace-nowrap">
                  {label}
                </span>
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="flex flex-col items-center justify-center gap-1 min-w-0 px-1 py-0.5 text-[#5A6D64] dark:text-[#A9B2AA] hover:text-[#163026] dark:hover:text-[#EFECE4] cursor-pointer transition-colors active:scale-95"
          >
            <span
              style={{ animationDelay: '-8s' }}
              className="led-orb opacity-80 w-9 h-9 flex items-center justify-center transition-opacity hover:opacity-100"
            >
              <Menu className="w-[17px] h-[17px] shrink-0" />
            </span>
            <span className="text-[11.5px] font-semibold leading-[1.85] whitespace-nowrap">
              {t.common.more}
            </span>
          </button>
        </div>
      </nav>

      <OfflineIndicator message={t.common.offline} />
    </div>
  );
}
