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
  URDU_FONTS,
} from './lib/fonts';
import {
  BrandEmblem,
  LedIconBadge,
  OfflineIndicator,
  PWAInstallButton,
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
    html.style.setProperty('--font-urdu', resolveFontFamily(URDU_FONTS, prefs.urduFont));
    html.style.setProperty('--font-arabic', resolveFontFamily(ARABIC_FONTS, prefs.arabicFont));
    html.style.setProperty('--font-en', resolveFontFamily(ENGLISH_FONTS, prefs.englishFont));
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', prefs.theme === 'dark' ? '#061210' : '#064E3B');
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
    <nav className="flex-1 overflow-y-auto px-4 py-4 space-y-5">
      {NAV_GROUPS.map((group, gIdx) => (
        <div key={group.groupKey} className="space-y-1.5">
          <p className="px-3 text-xs font-semibold text-[#5B736A] dark:text-[#7E9C90] tracking-wide">
            {t.groups[group.groupKey]}
          </p>
          <div className="space-y-1">
            {group.items.map((item, iIdx) => {
              const active = activeModule === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => navigate(item.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-2xl text-sm font-semibold transition-all cursor-pointer ${
                    active
                      ? 'bg-emerald-700/14 text-emerald-900 dark:bg-[#C89B3C]/20 dark:text-[#F3D587]'
                      : 'text-[#284239] dark:text-[#C5DBD2] hover:bg-emerald-700/8 dark:hover:bg-white/6'
                  }`}
                >
                  <LedIconBadge size="sm" delaySec={(gIdx * 2 + iIdx) * 1.15}>
                    {item.icon}
                  </LedIconBadge>
                  <span className="leading-normal text-start">{t.nav[item.id]}</span>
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
    <div className="min-h-screen flex flex-col bg-[#F4F7F5] dark:bg-[#061210] text-[#0F241D] dark:text-[#EAF3EF]">
      {/* Unified Slide-Out Navigation Drawer (No desktop sidebar anywhere) */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMobileMenuOpen(false);
          }}
        >
          <aside className="w-[86vw] max-w-sm h-full bg-white dark:bg-[#091815] flex flex-col shadow-2xl">
            <div className="px-5 py-4 flex items-center justify-between border-b border-emerald-900/10 dark:border-[#C89B3C]/15">
              <div className="flex items-center gap-3">
                <BrandEmblem size={42} />
                <div>
                  <p className="text-base font-bold text-[#0F241D] dark:text-white leading-tight">
                    {t.appName}
                  </p>
                  <p className="text-xs font-arabic text-[#C89B3C]">{t.appNameNative}</p>
                </div>
              </div>
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="p-2.5 rounded-xl hover:bg-emerald-700/10 cursor-pointer"
                aria-label="Close navigation"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {renderDrawerNav()}
            <div className="p-4 border-t border-emerald-900/10 dark:border-[#C89B3C]/12">
              <PWAInstallButton label={t.common.installApp} language={prefs.language} />
            </div>
          </aside>
        </div>
      )}

      {/* Bold Unified Android App Top Bar */}
      <header className="sticky top-0 z-30 pt-safe select-none glass-surface border-b border-emerald-900/10 dark:border-[#C89B3C]/15">
        <div className="h-16 px-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            onClick={() => setMobileMenuOpen(true)}
            className="p-2 -ml-1 rounded-xl hover:bg-emerald-700/10 cursor-pointer shrink-0"
            aria-label="Open menu"
          >
            <Menu className="w-6 h-6" />
          </button>
          <button
            onClick={() => navigate('dashboard')}
            className="flex items-center gap-2.5 min-w-0 cursor-pointer"
          >
            <BrandEmblem size={34} />
            <span className="text-base sm:text-lg font-bold tracking-tight text-[#0F241D] dark:text-white truncate">
              {activeModule === 'dashboard' ? t.appName : t.nav[activeModule]}
            </span>
          </button>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <PWAInstallButton label={t.common.installApp} compact language={prefs.language} />
          <button
            onClick={cycleLanguage}
            className="px-3 py-2 rounded-xl bg-[#EBF1EE] dark:bg-[#122925] hover:bg-emerald-100 dark:hover:bg-emerald-900/40 text-xs font-semibold text-[#0F241D] dark:text-[#E5C267] whitespace-nowrap cursor-pointer"
            title="Switch language (EN / Urdu / Arabic)"
          >
            {langBadgeLabel}
          </button>
          <button
            onClick={() => updatePrefs({ theme: prefs.theme === 'dark' ? 'light' : 'dark' })}
            aria-label="Toggle light or dark mode"
            className="p-2.5 rounded-xl bg-[#EBF1EE] dark:bg-[#122925] hover:bg-emerald-100 dark:hover:bg-emerald-900/40 text-[#0F241D] dark:text-[#E5C267] cursor-pointer"
          >
            {prefs.theme === 'dark' ? <Sun className="w-4.5 h-4.5" /> : <Moon className="w-4.5 h-4.5" />}
          </button>
        </div>
        </div>
      </header>

      {/* Spacious Full-Width App Body */}
      <main className="flex-1 w-full max-w-4xl mx-auto px-3.5 sm:px-5 py-5 pb-28 min-w-0">
        {renderActiveView()}
      </main>

      {/* Bold Unified Android Bottom Thumb Navigation with Glowing Circular LED Icons */}
      <nav className="fixed bottom-0 left-0 right-0 z-30 select-none glass-surface border-t border-emerald-900/10 dark:border-[#C89B3C]/15 pb-safe">
        <div className="max-w-4xl mx-auto grid grid-cols-5 h-[72px]">
          {(
            [
              { id: 'dashboard', label: t.common.home, icon: Home, delay: 0 },
              { id: 'ai-chat', label: t.common.aiTab, icon: MessageSquareText, delay: 1.5 },
              { id: 'prayer', label: t.common.prayerTab, icon: Compass, delay: 3 },
              { id: 'quran', label: t.common.quranTab, icon: BookOpen, delay: 4.5 },
            ] as const
          ).map(({ id, label, icon: Icon, delay }) => {
            const active = activeModule === id;
            return (
              <button
                key={id}
                onClick={() => navigate(id)}
                className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold cursor-pointer transition-all active:scale-95 ${
                  active
                    ? 'text-emerald-700 dark:text-[#F3D587]'
                    : 'text-[#5B736A] dark:text-[#86A397]'
                }`}
              >
                {active ? (
                  <LedIconBadge size="sm" delaySec={delay} className="!w-8 !h-8">
                    <Icon className="w-4.5 h-4.5" />
                  </LedIconBadge>
                ) : (
                  <span className="w-8 h-8 rounded-full flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </span>
                )}
                <span className="leading-normal">{label}</span>
              </button>
            );
          })}
          <button
            onClick={() => setMobileMenuOpen(true)}
            className="flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold text-[#5B736A] dark:text-[#86A397] cursor-pointer transition-transform active:scale-95"
          >
            <span className="w-8 h-8 rounded-full flex items-center justify-center">
              <Menu className="w-5 h-5" />
            </span>
            <span className="leading-normal">{t.common.more}</span>
          </button>
        </div>
      </nav>

      <OfflineIndicator message={t.common.offline} />
    </div>
  );
}
