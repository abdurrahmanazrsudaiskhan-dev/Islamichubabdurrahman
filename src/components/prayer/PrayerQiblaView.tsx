import React, { useEffect, useRef, useState } from 'react';
import { Bell, BellOff, CheckCircle2, Circle, Compass, MapPin, RefreshCw } from 'lucide-react';
import type { AppPreferences, DailyPrayerLog, PrayerTimesData } from '../../types/app';
import {
  CALCULATION_METHODS,
  POPULAR_CITIES,
  calculateDistanceToKaabaKm,
  calculateQiblaBearing,
  formatHHMMTo12h,
  getCardinalDirection,
  getDisplayHijriDate,
  shortestAngleDelta,
} from '../../lib/prayerUtils';
import { TRANSLATIONS } from '../../i18n/translations';
import { SectionHeader } from '../common/UIPrimitives';

interface Props {
  prefs: AppPreferences;
  prayerTimes: PrayerTimesData;
  todayLog: DailyPrayerLog;
  allLogs: Record<string, DailyPrayerLog>;
  loading: boolean;
  onUpdatePrefs: (patch: Partial<AppPreferences>) => void;
  onTogglePrayer: (key: 'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha') => void;
  onRefresh: () => void;
}

export const PrayerQiblaView: React.FC<Props> = ({
  prefs,
  prayerTimes,
  todayLog,
  allLogs,
  loading,
  onUpdatePrefs,
  onTogglePrayer,
  onRefresh,
}) => {
  const t = TRANSLATIONS[prefs.language];
  const isUr = prefs.language === 'ur';
  const isAr = prefs.language === 'ar';

  const [heading, setHeading] = useState<number>(0);
  const [sensorSource, setSensorSource] = useState<'none' | 'absolute' | 'webkit' | 'manual'>('none');
  const [compassActive, setCompassActive] = useState(false);
  const [locationNotice, setLocationNotice] = useState<string | null>(null);
  const [cityFilter, setCityFilter] = useState('');
  const lastRawHeadingRef = useRef<number | null>(null);

  const isDefaultMakkah =
    Math.abs(prefs.latitude - 21.4225) < 0.01 && Math.abs(prefs.longitude - 39.8262) < 0.01;

  const qiblaBearing = calculateQiblaBearing(prefs.latitude, prefs.longitude);
  const distanceKm = calculateDistanceToKaabaKm(prefs.latitude, prefs.longitude);
  const cardinal = getCardinalDirection(qiblaBearing, prefs.language);
  const displayHijri = getDisplayHijriDate(prefs, prayerTimes.hijriDate);

  // Smooth circular delta so phone turns smoothly across 359° -> 0°
  const applyHeading = (rawDeg: number, source: 'absolute' | 'webkit') => {
    const normalized = ((rawDeg % 360) + 360) % 360;
    const prev = lastRawHeadingRef.current;
    if (prev === null) {
      lastRawHeadingRef.current = normalized;
      setHeading(normalized);
    } else {
      const delta = shortestAngleDelta(prev, normalized);
      // Light low-pass smoothing to remove magnetometer jitter
      const next = ((prev + delta * 0.35) % 360 + 360) % 360;
      lastRawHeadingRef.current = next;
      setHeading(next);
    }
    setSensorSource(source);
  };

  useEffect(() => {
    if (!compassActive) return;

    let gotAbsolute = false;

    const handleAbsolute = (e: Event) => {
      const ev = e as DeviceOrientationEvent;
      if (typeof ev.alpha === 'number') {
        gotAbsolute = true;
        // Standard W3C absolute compass heading on Android Chrome: clockwise from North
        const compassHeading = (360 - ev.alpha) % 360;
        applyHeading(compassHeading, 'absolute');
      }
    };

    const handleOrientation = (e: DeviceOrientationEvent) => {
      const ev = e as DeviceOrientationEvent & { webkitCompassHeading?: number };
      if (typeof ev.webkitCompassHeading === 'number' && !Number.isNaN(ev.webkitCompassHeading)) {
        applyHeading(ev.webkitCompassHeading, 'webkit');
        return;
      }
      if (!gotAbsolute && e.absolute === true && typeof e.alpha === 'number') {
        const compassHeading = (360 - e.alpha) % 360;
        applyHeading(compassHeading, 'absolute');
      } else if (!gotAbsolute && typeof e.alpha === 'number') {
        const compassHeading = (360 - e.alpha) % 360;
        applyHeading(compassHeading, 'absolute');
      }
    };

    window.addEventListener('deviceorientationabsolute', handleAbsolute, true);
    window.addEventListener('deviceorientation', handleOrientation, true);
    return () => {
      window.removeEventListener('deviceorientationabsolute', handleAbsolute, true);
      window.removeEventListener('deviceorientation', handleOrientation, true);
    };
  }, [compassActive]);

  const enableDeviceCompass = async () => {
    setLocationNotice(null);
    if (typeof window === 'undefined' || typeof DeviceOrientationEvent === 'undefined') {
      setLocationNotice(
        isUr
          ? 'اس ڈیوائس پر کمپاس سینسر دستیاب نہیں — نیچے مینوئل سلائیڈر استعمال کریں۔'
          : 'Compass sensor is unavailable on this device. Use the manual dial slider below.',
      );
      return;
    }
    const dev = DeviceOrientationEvent as unknown as { requestPermission?: () => Promise<string> };
    if (typeof dev?.requestPermission === 'function') {
      try {
        const res = await dev.requestPermission();
        if (res === 'granted') {
          setCompassActive(true);
        } else {
          setLocationNotice(
            isUr
              ? 'کمپاس سینسر کی اجازت نہیں ملی — نیچے مینوئل سلائیڈر استعمال کریں۔'
              : 'Compass sensor permission was denied. You can use the manual calibration slider below.',
          );
        }
      } catch {
        setLocationNotice(
          isUr
            ? 'کمپاس سینسر دستیاب نہیں ہے۔'
            : 'Compass sensor permission was not granted.',
        );
      }
    } else {
      setCompassActive(true);
      setLocationNotice(
        isUr
          ? 'فون کو زمین کے متوازی (سیدھا فلیٹ) رکھیں اور 8 کی شکل میں گھما کر کیلیبریٹ کریں۔'
          : isAr
            ? 'ضع الهاتف بشكل أفقي وحرّكه على شكل الرقم 8 للمعايرة الدقيقة.'
            : 'Hold your phone flat and move it in a figure-8 to calibrate the magnetic sensor.',
      );
    }
  };

  const detectGPS = () => {
    setLocationNotice(null);
    if (!navigator.geolocation) {
      setLocationNotice(
        isUr ? 'آپ کا براؤزر GPS سپورٹ نہیں کرتا۔' : 'Geolocation is not supported by your browser.',
      );
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        onUpdatePrefs({
          latitude: Number(pos.coords.latitude.toFixed(5)),
          longitude: Number(pos.coords.longitude.toFixed(5)),
          city: isUr ? 'میرا موجودہ مقام' : isAr ? 'موقعي الحالي' : 'Current Location',
          country: `${pos.coords.latitude.toFixed(3)}°, ${pos.coords.longitude.toFixed(3)}°`,
        });
        setLocationNotice(
          isUr
            ? 'آپ کا درست GPS مقام حاصل کر لیا گیا — اب قبلہ کی سمت 100٪ درست ہے۔'
            : isAr
              ? 'تم تحديد موقعك عبر GPS بدقة عالية.'
              : 'Exact GPS location updated — Qibla bearing is now accurate for your spot.',
        );
      },
      () => {
        setLocationNotice(
          isUr
            ? 'GPS مقام تک رسائی نہیں ملی — براہِ کرم نیچے اپنا شہر منتخب کریں۔'
            : 'Could not access GPS location. Please select your city below.',
        );
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 },
    );
  };

  const toggleNotifications = async () => {
    if (prefs.prayerNotifications) {
      onUpdatePrefs({ prayerNotifications: false });
      return;
    }
    if (typeof Notification === 'undefined') {
      setLocationNotice('Browser notifications are not supported on this device.');
      return;
    }
    const perm = await Notification.requestPermission();
    if (perm === 'granted') {
      onUpdatePrefs({ prayerNotifications: true });
      new Notification('Islamic World AI', {
        body: isUr ? 'نماز کے اوقات کی یاد دہانی فعال ہو گئی۔' : 'Prayer reminders are enabled while the app is open.',
      });
    } else {
      setLocationNotice('Notification permission denied in browser settings.');
    }
  };

  const buildStats = (days: number) => {
    let prayed = 0;
    const total = days * 5;
    for (let i = 0; i < days; i++) {
      const d = new Date(Date.now() - i * 86400000).toISOString().slice(0, 10);
      const log = allLogs[d];
      if (log) {
        prayed += [log.fajr, log.dhuhr, log.asr, log.maghrib, log.isha].filter(Boolean).length;
      }
    }
    return { prayed, total, pct: Math.round((prayed / total) * 100) };
  };

  const week = buildStats(7);
  const month = buildStats(30);

  const filteredCities = POPULAR_CITIES.filter((c) =>
    `${c.city} ${c.country}`.toLowerCase().includes(cityFilter.toLowerCase()),
  );

  // Relative angle from phone's top edge to Qibla (-180..+180)
  const turnAngle = shortestAngleDelta(heading, qiblaBearing);
  const isAligned = !isDefaultMakkah && Math.abs(turnAngle) <= 5;
  // Dial rotates by -heading so N aligns with true North
  const dialRotation = -heading;

  const rows: { key?: 'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha'; label: string; time: string }[] = [
    { key: 'fajr', label: t.prayers.fajr, time: formatHHMMTo12h(prayerTimes.Fajr) },
    { label: t.prayers.sunrise, time: formatHHMMTo12h(prayerTimes.Sunrise) },
    { key: 'dhuhr', label: t.prayers.dhuhr, time: formatHHMMTo12h(prayerTimes.Dhuhr) },
    {
      key: 'asr',
      label: `${t.prayers.asr} (${prefs.madhab === 'Hanafi' ? (isUr ? 'حنفی' : isAr ? 'حنفي' : 'Hanafi') : isUr ? 'جمہور' : isAr ? 'شافعي' : 'Standard'})`,
      time: formatHHMMTo12h(prayerTimes.Asr),
    },
    { key: 'maghrib', label: t.prayers.maghrib, time: formatHHMMTo12h(prayerTimes.Maghrib) },
    { key: 'isha', label: t.prayers.isha, time: formatHHMMTo12h(prayerTimes.Isha) },
  ];

  return (
    <div className="space-y-5 animate-fade-up">
      <SectionHeader
        title={t.nav.prayer}
        subtitle={`${prayerTimes.city}, ${prayerTimes.country} · ${displayHijri}`}
        action={
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={detectGPS}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
            >
              <MapPin className="w-3.5 h-3.5" />
              <span>{isUr ? 'GPS مقام' : isAr ? 'تحديد GPS' : 'Use GPS'}</span>
            </button>
            <button
              onClick={toggleNotifications}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white dark:bg-[#0C1D1A] border border-emerald-900/15 dark:border-[#C89B3C]/20 text-xs font-semibold cursor-pointer whitespace-nowrap"
            >
              {prefs.prayerNotifications ? (
                <>
                  <Bell className="w-3.5 h-3.5 text-emerald-600" />
                  <span>{isUr ? 'اطلاعات آن' : isAr ? 'التنبيهات مفعلة' : 'Reminders On'}</span>
                </>
              ) : (
                <>
                  <BellOff className="w-3.5 h-3.5" />
                  <span>{isUr ? 'یاد دہانی' : isAr ? 'التنبيهات' : 'Reminders'}</span>
                </>
              )}
            </button>
            <button
              onClick={onRefresh}
              disabled={loading}
              aria-label="Refresh prayer times"
              className="p-2 rounded-xl bg-white dark:bg-[#0C1D1A] border border-emerald-900/15 dark:border-[#C89B3C]/20 cursor-pointer"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        }
      />

      {locationNotice && (
        <div className="rounded-2xl px-4 py-3 bg-emerald-500/12 border border-emerald-600/25 text-xs sm:text-sm text-emerald-900 dark:text-emerald-200 leading-relaxed">
          {locationNotice}
        </div>
      )}

      {/* Accurate Interactive Qibla Compass FIRST for immediate access */}
      <div
        className={`rounded-3xl bg-white dark:bg-[#0C1D1A] border-2 p-5 sm:p-6 flex flex-col items-center text-center transition-all shadow-sm ${
          isAligned
            ? 'border-emerald-500 shadow-[0_0_28px_rgba(16,185,129,0.45)]'
            : 'border-emerald-900/10 dark:border-[#C89B3C]/20'
        }`}
      >
        <div className="w-full flex items-center justify-between gap-2">
          <h3 className="text-base sm:text-lg font-bold text-[#0F241D] dark:text-white flex items-center gap-2">
            <Compass className="w-5 h-5 text-[#C89B3C]" />
            <span>{isUr ? 'درست قبلہ کمپاس' : isAr ? 'بوصلة القبلة الدقيقة' : 'Accurate Qibla Compass'}</span>
          </h3>
          <span dir="ltr" className="font-mono-num text-sm font-bold text-emerald-700 dark:text-[#F3D587]">
            {qiblaBearing.toFixed(1)}° {cardinal}
          </span>
        </div>

        {isDefaultMakkah && (
          <div className="mt-3 w-full rounded-2xl bg-amber-500/12 border border-amber-500/35 px-4 py-3 text-xs sm:text-sm text-amber-900 dark:text-amber-200 space-y-2">
            <p>
              {isUr
                ? 'ابھی ڈیفالٹ مقام "مکہ مکرمہ" منتخب ہے۔ اپنے اصل شہر کا درست قبلہ جاننے کے لیے نیچے GPS دبائیں یا شہر چنیں:'
                : isAr
                  ? 'الموقع الحالي هو مكة المكرمة افتراضياً. اضغط تحديد GPS أو اختر مدينتك بالأسفل لحساب اتجاه القبلة الدقيق:'
                  : 'Location is currently set to default Makkah. Tap GPS or pick your city below for your exact Qibla angle:'}
            </p>
            <button
              onClick={detectGPS}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold cursor-pointer"
            >
              <MapPin className="w-3.5 h-3.5" />
              <span>{isUr ? 'ابھی GPS سے مقام معلوم کریں' : isAr ? 'تحديد موقعي الآن' : 'Detect My Exact GPS Location'}</span>
            </button>
          </div>
        )}

        {/* Fixed top marker showing where the TOP of your phone points */}
        <div className="mt-4 flex flex-col items-center">
          <div
            className={`w-0 h-0 border-l-[10px] border-l-transparent border-r-[10px] border-r-transparent border-t-[14px] transition-colors ${
              isAligned ? 'border-t-emerald-500' : 'border-t-[#C89B3C]'
            }`}
          />
          <p className="text-[11px] font-semibold mt-1 text-[#546B62] dark:text-[#93B0A4]">
            {isAligned
              ? isUr
                ? 'قبلہ بالکل سامنے ہے ✓'
                : isAr
                  ? 'أنت متجه إلى القبلة تماماً ✓'
                  : 'Facing the Qibla ✓'
              : isUr
                ? turnAngle > 0
                  ? `${Math.round(Math.abs(turnAngle))}° دائیں مڑیں`
                  : `${Math.round(Math.abs(turnAngle))}° بائیں مڑیں`
                : isAr
                  ? turnAngle > 0
                    ? `استدر ${Math.round(Math.abs(turnAngle))}° يميناً`
                    : `استدر ${Math.round(Math.abs(turnAngle))}° يساراً`
                  : `Turn ${Math.round(Math.abs(turnAngle))}° ${turnAngle > 0 ? 'Right' : 'Left'}`}
          </p>
        </div>

        {/* Rotating True-North Compass Rose with Kaaba Pinned at Exact Bearing */}
        <div className="relative my-3 w-64 h-64 sm:w-72 sm:h-72 flex items-center justify-center">
          <svg viewBox="0 0 240 240" className="w-full h-full">
            <circle
              cx="120"
              cy="120"
              r="112"
              fill="none"
              stroke={isAligned ? '#10B981' : 'currentColor'}
              strokeWidth={isAligned ? '4' : '2'}
              className={isAligned ? '' : 'text-emerald-900/15 dark:text-[#C89B3C]/30'}
            />
            <circle
              cx="120"
              cy="120"
              r="94"
              fill="none"
              stroke="currentColor"
              strokeWidth="1"
              strokeDasharray="4 6"
              className="text-emerald-900/15 dark:text-emerald-200/20"
            />

            {/* Dial rotates by -heading so N always points to real geographic North */}
            <g
              transform={`rotate(${dialRotation} 120 120)`}
              style={{ transition: 'transform 140ms linear' }}
            >
              {/* 12 degree ticks */}
              {Array.from({ length: 24 }, (_, i) => i * 15).map((deg) => (
                <line
                  key={deg}
                  x1="120"
                  y1={deg % 90 === 0 ? '12' : '16'}
                  x2="120"
                  y2="24"
                  stroke="currentColor"
                  strokeWidth={deg % 90 === 0 ? '2.5' : '1.2'}
                  className={deg === 0 ? 'text-rose-500' : 'text-emerald-900/30 dark:text-emerald-100/30'}
                  transform={`rotate(${deg} 120 120)`}
                />
              ))}

              <text x="120" y="40" textAnchor="middle" className="fill-rose-500 text-sm font-bold">N</text>
              <text x="120" y="210" textAnchor="middle" className="fill-current text-xs font-semibold text-[#4A6158] dark:text-[#9BB5AA]">S</text>
              <text x="206" y="125" textAnchor="middle" className="fill-current text-xs font-semibold text-[#4A6158] dark:text-[#9BB5AA]">E</text>
              <text x="34" y="125" textAnchor="middle" className="fill-current text-xs font-semibold text-[#4A6158] dark:text-[#9BB5AA]">W</text>

              {/* Qibla vector & Kaaba icon pinned exactly at qiblaBearing */}
              <g transform={`rotate(${qiblaBearing} 120 120)`}>
                <polygon
                  points="120,26 129,120 111,120"
                  fill={isAligned ? '#10B981' : '#C89B3C'}
                />
                <polygon
                  points="120,192 126,120 114,120"
                  fill="#065F46"
                  fillOpacity="0.4"
                />
                {/* Golden-trimmed Kaaba cube badge */}
                <rect x="111" y="20" width="18" height="18" rx="3" fill="#0F241D" stroke="#F3D587" strokeWidth="2" />
                <line x1="111" y1="26" x2="129" y2="26" stroke="#F3D587" strokeWidth="2" />
              </g>
            </g>

            <circle cx="120" cy="120" r="8" fill={isAligned ? '#10B981' : '#065F46'} stroke="#F3D587" strokeWidth="1.5" />
          </svg>
        </div>

        {/* Live Telemetry & Manual Calibration */}
        <div className="w-full space-y-3">
          <div className="grid grid-cols-3 gap-2 text-xs">
            <div className="rounded-xl bg-[#F4F7F5] dark:bg-[#112622] p-2.5">
              <p className="text-[#5B736A] dark:text-[#8FAA9F]">{isUr ? 'قبلہ زاویہ' : isAr ? 'زاوية القبلة' : 'Qibla'}</p>
              <p dir="ltr" className="font-mono-num font-bold text-[#0F241D] dark:text-[#F3D587]">{qiblaBearing.toFixed(1)}°</p>
            </div>
            <div className="rounded-xl bg-[#F4F7F5] dark:bg-[#112622] p-2.5">
              <p className="text-[#5B736A] dark:text-[#8FAA9F]">{isUr ? 'فون رخ' : isAr ? 'اتجاه الهاتف' : 'Heading'}</p>
              <p dir="ltr" className="font-mono-num font-bold text-[#0F241D] dark:text-white">{Math.round(heading)}°</p>
            </div>
            <div className="rounded-xl bg-[#F4F7F5] dark:bg-[#112622] p-2.5">
              <p className="text-[#5B736A] dark:text-[#8FAA9F]">{isUr ? 'فاصلہ' : isAr ? 'المسافة' : 'Distance'}</p>
              <p dir="ltr" className="font-mono-num font-bold text-[#0F241D] dark:text-white">{Math.round(distanceKm).toLocaleString()} km</p>
            </div>
          </div>

          <button
            onClick={() => void enableDeviceCompass()}
            className={`w-full py-3 rounded-2xl text-sm font-bold cursor-pointer transition-all active:scale-95 ${
              compassActive
                ? 'bg-emerald-700 text-white'
                : 'bg-[#EBF1EE] dark:bg-[#132A26] hover:bg-emerald-100 dark:hover:bg-emerald-900/40 text-[#0F241D] dark:text-[#F3D587]'
            }`}
          >
            {compassActive
              ? isUr
                ? `لائیو کمپاس فعال (${sensorSource === 'webkit' ? 'iOS' : 'Android'})`
                : isAr
                  ? 'البوصلة الحية مفعلة'
                  : `Live Sensor Active (${sensorSource === 'webkit' ? 'iOS' : 'Android Absolute'})`
              : isUr
                ? 'لائیو کمپاس سینسر آن کریں'
                : isAr
                  ? 'تفعيل بوصلة الهاتف الحية'
                  : 'Enable Live Device Compass'}
          </button>

          <div className="pt-1 space-y-1">
            <label className="flex items-center justify-between text-[11px] text-[#5B736A] dark:text-[#8FAA9F]">
              <span>
                {isUr
                  ? 'اگر سینسر نہ چلے تو مینوئل گھما کر چیک کریں:'
                  : isAr
                    ? 'معايرة يدوية إن لم تتوفر البوصلة:'
                    : 'Manual Dial Test / Calibration:'}
              </span>
              <span dir="ltr" className="font-mono-num">{Math.round(heading)}°</span>
            </label>
            <input
              type="range"
              min={0}
              max={359}
              value={Math.round(heading)}
              onChange={(e) => {
                setCompassActive(false);
                setSensorSource('manual');
                setHeading(Number(e.target.value));
              }}
              className="w-full accent-emerald-600"
            />
          </div>
        </div>
      </div>

      {/* Daily Schedule & Tracker */}
      <div className="rounded-3xl bg-white dark:bg-[#0C1D1A] border border-emerald-900/10 dark:border-[#C89B3C]/15 p-5 sm:p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h3 className="text-base sm:text-lg font-bold text-[#0F241D] dark:text-white">
            {isUr ? 'آج کے نماز اوقات' : isAr ? 'مواقيت الصلاة اليوم' : 'Today’s Prayer Schedule'}
          </h3>
          <div className="flex items-center gap-1 p-1 rounded-xl bg-[#EBF1EE] dark:bg-[#122925]">
            {(['Hanafi', 'Shafi'] as const).map((m) => (
              <button
                key={m}
                onClick={() => onUpdatePrefs({ madhab: m })}
                className={`px-3.5 py-2 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                  (m === 'Hanafi' ? prefs.madhab === 'Hanafi' : prefs.madhab !== 'Hanafi')
                    ? 'bg-emerald-700 text-white'
                    : 'text-[#395047] dark:text-[#A9C2B8]'
                }`}
              >
                {m === 'Hanafi'
                  ? isUr
                    ? 'عصر حنفی'
                    : isAr
                      ? 'العصر (حنفي)'
                      : 'Hanafi Asr'
                  : isUr
                    ? 'عصر جمہور'
                    : isAr
                      ? 'العصر (جمهور)'
                      : 'Standard Asr'}
              </button>
            ))}
          </div>
        </div>

        <div className="divide-y divide-emerald-900/8 dark:divide-[#C89B3C]/12">
          {rows.map((r) => {
            const done = r.key ? todayLog[r.key] : false;
            return (
              <div key={r.label} className="flex items-center justify-between py-3.5 gap-3">
                <div className="flex items-center gap-3">
                  {r.key ? (
                    <button
                      onClick={() => onTogglePrayer(r.key!)}
                      className="text-emerald-700 dark:text-[#E5C267] cursor-pointer p-1"
                      aria-label={`Mark ${r.label}`}
                    >
                      {done ? (
                        <CheckCircle2 className="w-6 h-6 text-emerald-600" />
                      ) : (
                        <Circle className="w-6 h-6 opacity-45" />
                      )}
                    </button>
                  ) : (
                    <span className="w-8 h-8 inline-block" />
                  )}
                  <span className={`text-sm sm:text-base font-semibold ${done ? 'text-emerald-700 dark:text-emerald-300' : 'text-[#0F241D] dark:text-white'}`}>
                    {r.label}
                  </span>
                </div>
                <span dir="ltr" className="font-mono-num text-base font-bold text-[#0F241D] dark:text-[#F3D587]">
                  {r.time}
                </span>
              </div>
            );
          })}
        </div>

        <div className="mt-5 pt-4 border-t border-emerald-900/8 dark:border-[#C89B3C]/12 grid grid-cols-2 gap-3.5">
          <div className="rounded-2xl bg-[#F4F7F5] dark:bg-[#112622] p-4">
            <p className="text-xs text-[#546B62] dark:text-[#93B0A4]">
              {isUr ? 'پچھلے 7 دن' : isAr ? 'آخر 7 أيام' : 'Last 7 Days'}
            </p>
            <p dir="ltr" className="mt-1 text-lg font-bold text-[#0F241D] dark:text-white tabular-nums text-start">
              {week.prayed} / {week.total} ({week.pct}%)
            </p>
          </div>
          <div className="rounded-2xl bg-[#F4F7F5] dark:bg-[#112622] p-4">
            <p className="text-xs text-[#546B62] dark:text-[#93B0A4]">
              {isUr ? 'پچھلے 30 دن' : isAr ? 'آخر 30 يوماً' : 'Last 30 Days'}
            </p>
            <p dir="ltr" className="mt-1 text-lg font-bold text-[#0F241D] dark:text-white tabular-nums text-start">
              {month.prayed} / {month.total} ({month.pct}%)
            </p>
          </div>
        </div>
      </div>

      {/* City & Method Selection */}
      <div className="rounded-3xl bg-white dark:bg-[#0C1D1A] border border-emerald-900/10 dark:border-[#C89B3C]/15 p-5 space-y-4 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h3 className="text-base font-bold text-[#0F241D] dark:text-white">
            {isUr ? 'شہر اور حساب کا طریقہ منتخب کریں' : isAr ? 'اختيار المدينة وطريقة الحساب' : 'Manual City & Calculation Method'}
          </h3>
          <select
            value={prefs.calcMethod}
            onChange={(e) => onUpdatePrefs({ calcMethod: Number(e.target.value) })}
            className="rounded-xl bg-[#F4F7F5] dark:bg-[#112622] border border-emerald-900/12 dark:border-[#C89B3C]/20 px-3 py-2 text-xs text-[#0F241D] dark:text-white"
          >
            {CALCULATION_METHODS.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
        </div>
        <input
          type="text"
          value={cityFilter}
          onChange={(e) => setCityFilter(e.target.value)}
          placeholder={isUr ? 'شہر تلاش کریں...' : isAr ? 'ابحث عن مدينة...' : 'Search city...'}
          className="w-full max-w-sm rounded-xl bg-[#F4F7F5] dark:bg-[#112622] border border-emerald-900/12 dark:border-[#C89B3C]/20 px-3.5 py-2 text-sm text-[#0F241D] dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-600/35"
        />
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
          {filteredCities.map((c) => (
            <button
              key={c.city}
              onClick={() =>
                onUpdatePrefs({
                  city: c.city,
                  country: c.country,
                  latitude: c.lat,
                  longitude: c.lon,
                  calcMethod: c.method,
                })
              }
              className={`text-start rounded-xl px-3.5 py-2.5 text-xs transition-colors cursor-pointer ${
                prefs.city === c.city
                  ? 'bg-emerald-700 text-white'
                  : 'bg-[#F4F7F5] dark:bg-[#112622] hover:bg-emerald-100 dark:hover:bg-emerald-900/30 text-[#0F241D] dark:text-[#D9EAE3]'
              }`}
            >
              <p className="font-bold truncate">{c.city}</p>
              <p className={`truncate ${prefs.city === c.city ? 'text-emerald-100' : 'text-[#5C746B] dark:text-[#86A397]'}`}>
                {c.country}
              </p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
