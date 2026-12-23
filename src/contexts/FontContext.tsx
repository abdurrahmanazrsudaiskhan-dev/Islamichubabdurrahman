import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  ALL_STATIC_FONTS,
  buildCustomCssFamily,
  DEFAULT_GLOBAL_FONT_ID,
  FONT_SIZE_PRESETS,
  type FontSizePreset,
  type GlobalFontEntry,
} from '../lib/fontCatalog';
import {
  cleanFontDisplayName,
  deleteCustomFont,
  detectFontFormat,
  getAllCustomFonts,
  registerFontFaceFromBuffer,
  saveCustomFont,
  type StoredCustomFont,
} from '../lib/customFontStore';

const STORAGE_KEY = 'islamic_world_ai_v1_font_system';

interface PersistedFontState {
  selectedFontId: string;
  sizePreset: FontSizePreset;
  lineSpacingDelta: number; // multiplier offset: 0.75 to 1.45
  cssFamily: string;
  scale: number;
  lineHeight: number;
  wordSpacing: string;
  isNastaliq: boolean;
}

interface FontContextValue {
  allFonts: GlobalFontEntry[];
  requestedFonts: GlobalFontEntry[];
  bonusFonts: GlobalFontEntry[];
  customFonts: GlobalFontEntry[];
  selectedFont: GlobalFontEntry;
  selectedFontId: string;
  sizePreset: FontSizePreset;
  lineSpacingDelta: number;
  computedLineHeight: number;
  loadedFontIds: Set<string>;
  importBusy: boolean;
  fontNotice: { type: 'ok' | 'err'; text: string } | null;
  clearFontNotice: () => void;
  selectFont: (id: string) => void;
  setSizePreset: (preset: FontSizePreset) => void;
  setLineSpacingDelta: (delta: number) => void;
  resetToDefault: () => void;
  importFontFromFile: (file: File, targetRequestedId?: string) => Promise<boolean>;
  removeImportedFont: (id: string) => Promise<void>;
}

const DEFAULT_PERSISTED: PersistedFontState = {
  selectedFontId: DEFAULT_GLOBAL_FONT_ID,
  sizePreset: 'md',
  lineSpacingDelta: 1.0,
  cssFamily: ALL_STATIC_FONTS[0].cssFamily,
  scale: 1.0,
  lineHeight: ALL_STATIC_FONTS[0].baseLineHeight,
  wordSpacing: ALL_STATIC_FONTS[0].wordSpacing,
  isNastaliq: true,
};

function readPersistedState(): PersistedFontState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PERSISTED;
    const parsed = JSON.parse(raw) as Partial<PersistedFontState>;
    const validSize: FontSizePreset =
      parsed.sizePreset === 'sm' ||
      parsed.sizePreset === 'md' ||
      parsed.sizePreset === 'lg' ||
      parsed.sizePreset === 'xl'
        ? parsed.sizePreset
        : 'md';
    const validDelta =
      typeof parsed.lineSpacingDelta === 'number' &&
      parsed.lineSpacingDelta >= 0.75 &&
      parsed.lineSpacingDelta <= 1.45
        ? parsed.lineSpacingDelta
        : 1.0;
    return {
      ...DEFAULT_PERSISTED,
      ...parsed,
      selectedFontId:
        typeof parsed.selectedFontId === 'string' && parsed.selectedFontId.trim()
          ? parsed.selectedFontId
          : DEFAULT_GLOBAL_FONT_ID,
      sizePreset: validSize,
      lineSpacingDelta: validDelta,
    };
  } catch {
    return DEFAULT_PERSISTED;
  }
}

function writePersistedState(state: PersistedFontState) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota errors
  }
}

const FontContext = createContext<FontContextValue | null>(null);

export const FontProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initial = useMemo(() => readPersistedState(), []);
  const [selectedFontId, setSelectedFontId] = useState<string>(initial.selectedFontId);
  const [sizePreset, setSizePresetState] = useState<FontSizePreset>(initial.sizePreset);
  const [lineSpacingDelta, setLineSpacingDeltaState] = useState<number>(initial.lineSpacingDelta);
  const [storedCustom, setStoredCustom] = useState<StoredCustomFont[]>([]);
  const [loadedFontIds, setLoadedFontIds] = useState<Set<string>>(() => new Set());
  const [importBusy, setImportBusy] = useState(false);
  const [fontNotice, setFontNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Restore any user-imported font binaries from IndexedDB on launch
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const list = await getAllCustomFonts();
      if (cancelled || list.length === 0) return;
      const loadedIds: string[] = [];
      for (const item of list) {
        try {
          await registerFontFaceFromBuffer(item.familyName, item.data);
          loadedIds.push(item.id);
        } catch {
          // ignore unreadable legacy entries
        }
      }
      if (!cancelled) {
        setStoredCustom(list);
        if (loadedIds.length > 0) {
          setLoadedFontIds((prev) => {
            const next = new Set(prev);
            loadedIds.forEach((id) => next.add(id));
            return next;
          });
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // Build merged catalog where user-imported fonts fulfill missing requested slots OR appear as custom
  const { requestedFonts, bonusFonts, customFonts, allFonts } = useMemo(() => {
    const customMap = new Map<string, StoredCustomFont>();
    const standaloneCustom: GlobalFontEntry[] = [];

    for (const c of storedCustom) {
      const matchesRequested = ALL_STATIC_FONTS.some(
        (f) => f.group === 'requested' && f.id === c.id,
      );
      if (matchesRequested) {
        customMap.set(c.id, c);
      } else {
        standaloneCustom.push({
          id: c.id,
          name: c.name,
          nativeName: c.fileName,
          group: 'custom',
          status: 'custom',
          license: 'Imported from Device',
          familyName: c.familyName,
          cssFamily: buildCustomCssFamily(c.familyName),
          formats: [c.format],
          isNastaliq: c.isNastaliq,
          baseLineHeight: c.isNastaliq ? 2.35 : 1.85,
          wordSpacing: c.isNastaliq ? '0.2em' : '0.06em',
        });
      }
    }

    const req = ALL_STATIC_FONTS.filter((f) => f.group === 'requested').map((f) => {
      const imported = customMap.get(f.id);
      if (!imported) return f;
      return {
        ...f,
        status: 'custom' as const,
        license: 'Imported from Device',
        formats: [imported.format],
        familyName: imported.familyName,
        cssFamily: buildCustomCssFamily(imported.familyName),
        missingReason: undefined,
      };
    });

    const bon = ALL_STATIC_FONTS.filter((f) => f.group === 'bonus');
    return {
      requestedFonts: req,
      bonusFonts: bon,
      customFonts: standaloneCustom,
      allFonts: [...req, ...standaloneCustom, ...bon],
    };
  }, [storedCustom]);

  const selectedFont = useMemo(() => {
    const exact = allFonts.find((f) => f.id === selectedFontId);
    if (exact && exact.status !== 'missing') return exact;
    return allFonts.find((f) => f.id === DEFAULT_GLOBAL_FONT_ID) || allFonts[0];
  }, [allFonts, selectedFontId]);

  const computedLineHeight = useMemo(() => {
    return Number((selectedFont.baseLineHeight * lineSpacingDelta).toFixed(2));
  }, [selectedFont.baseLineHeight, lineSpacingDelta]);

  // Apply global CSS variables and attributes immediately across the entire app
  useEffect(() => {
    const root = document.documentElement;
    const scale = FONT_SIZE_PRESETS[sizePreset].scale;
    root.style.setProperty('--font-global', selectedFont.cssFamily);
    root.style.setProperty('--font-urdu', selectedFont.cssFamily);
    root.style.setProperty('--font-arabic', selectedFont.cssFamily);
    root.style.setProperty('--font-en', selectedFont.cssFamily);
    root.style.setProperty('--global-font-scale', String(scale));
    root.style.setProperty('--global-line-height', String(computedLineHeight));
    root.style.setProperty('--global-word-spacing', selectedFont.wordSpacing);
    root.setAttribute('data-global-active', 'true');
    root.setAttribute('data-global-font', selectedFont.id);
    root.setAttribute('data-urdu-font', selectedFont.id);
    root.setAttribute('data-font-nastaliq', selectedFont.isNastaliq ? 'true' : 'false');
    root.setAttribute('data-font-size', sizePreset);

    writePersistedState({
      selectedFontId: selectedFont.id,
      sizePreset,
      lineSpacingDelta,
      cssFamily: selectedFont.cssFamily,
      scale,
      lineHeight: computedLineHeight,
      wordSpacing: selectedFont.wordSpacing,
      isNastaliq: Boolean(selectedFont.isNastaliq),
    });
  }, [selectedFont, sizePreset, lineSpacingDelta, computedLineHeight]);

  // Verify bundled fonts actually load via document.fonts API (lazy, non-blocking)
  useEffect(() => {
    if (typeof document === 'undefined' || !document.fonts) return;
    let cancelled = false;
    const installed = allFonts.filter((f) => f.status === 'installed');
    for (const f of installed) {
      document.fonts
        .load(`16px "${f.familyName}"`, 'بسم الله')
        .then((faces) => {
          if (cancelled || faces.length === 0) return;
          setLoadedFontIds((prev) => {
            if (prev.has(f.id)) return prev;
            const next = new Set(prev);
            next.add(f.id);
            return next;
          });
        })
        .catch(() => {
          // keep accurate unloaded status
        });
    }
    return () => {
      cancelled = true;
    };
  }, [allFonts]);

  const selectFont = useCallback(
    (id: string) => {
      const target = allFonts.find((f) => f.id === id);
      if (!target) return;
      if (target.status === 'missing') {
        setFontNotice({
          type: 'err',
          text: `"${target.name}" font file is not bundled due to licensing. Tap "Import File" on this card to load your own .ttf / .otf / .woff / .woff2 file.`,
        });
        return;
      }
      setSelectedFontId(id);
      setFontNotice({
        type: 'ok',
        text: `Active global font changed to "${target.name}" across the entire app.`,
      });
    },
    [allFonts],
  );

  const setSizePreset = useCallback((preset: FontSizePreset) => {
    setSizePresetState(preset);
  }, []);

  const setLineSpacingDelta = useCallback((delta: number) => {
    const clamped = Math.max(0.75, Math.min(1.45, Number(delta.toFixed(2))));
    setLineSpacingDeltaState(clamped);
  }, []);

  const resetToDefault = useCallback(() => {
    setSelectedFontId(DEFAULT_GLOBAL_FONT_ID);
    setSizePresetState('md');
    setLineSpacingDeltaState(1.0);
    setFontNotice({
      type: 'ok',
      text: `Reset to default global font (${DEFAULT_GLOBAL_FONT_ID}), Medium size, and standard spacing.`,
    });
  }, []);

  const importFontFromFile = useCallback(
    async (file: File, targetRequestedId?: string): Promise<boolean> => {
      const format = detectFontFormat(file.name);
      if (!format) {
        setFontNotice({
          type: 'err',
          text: 'Unsupported file format. Please choose a valid .ttf, .otf, .woff, or .woff2 font file.',
        });
        return false;
      }
      if (file.size > 15 * 1024 * 1024) {
        setFontNotice({
          type: 'err',
          text: 'Font file is larger than 15 MB. Please select a standard font file.',
        });
        return false;
      }
      setImportBusy(true);
      try {
        const buffer = await file.arrayBuffer();
        const targetReq = targetRequestedId
          ? ALL_STATIC_FONTS.find((f) => f.id === targetRequestedId)
          : undefined;
        const displayName = targetReq ? targetReq.name : cleanFontDisplayName(file.name) || 'Custom Font';
        const familyName = targetReq
          ? targetReq.familyName
          : `Custom_${Date.now()}_${displayName.replace(/[^A-Za-z0-9]/g, '').slice(0, 20)}`;
        const id = targetReq ? targetReq.id : `custom_${familyName}`;
        const isNastaliq = targetReq
          ? Boolean(targetReq.isNastaliq)
          : /nastaliq|nastaleeq|emad|iran|mehr|sagar|jameel|gulzar/i.test(file.name + ' ' + displayName);

        // Validate real binary parses in browser FontFace engine BEFORE saving!
        await registerFontFaceFromBuffer(familyName, buffer);

        const entry: StoredCustomFont = {
          id,
          name: displayName,
          familyName,
          fileName: file.name,
          format,
          isNastaliq,
          data: buffer,
          addedAt: new Date().toISOString(),
        };
        await saveCustomFont(entry);

        setStoredCustom((prev) => {
          const filtered = prev.filter((item) => item.id !== id);
          return [...filtered, entry];
        });
        setLoadedFontIds((prev) => {
          const next = new Set(prev);
          next.add(id);
          return next;
        });
        setSelectedFontId(id);
        setFontNotice({
          type: 'ok',
          text: `"${displayName}" (${format}) imported, saved permanently on device, and applied globally!`,
        });
        return true;
      } catch {
        setFontNotice({
          type: 'err',
          text: 'Could not load that file as a valid font. Please ensure it is an uncorrupted .ttf, .otf, .woff, or .woff2 file.',
        });
        return false;
      } finally {
        setImportBusy(false);
      }
    },
    [],
  );

  const removeImportedFont = useCallback(
    async (id: string) => {
      try {
        await deleteCustomFont(id);
        setStoredCustom((prev) => prev.filter((f) => f.id !== id));
        setLoadedFontIds((prev) => {
          const next = new Set(prev);
          next.delete(id);
          return next;
        });
        if (selectedFontId === id) {
          setSelectedFontId(DEFAULT_GLOBAL_FONT_ID);
        }
        setFontNotice({
          type: 'ok',
          text: 'Removed imported font from device storage.',
        });
      } catch {
        setFontNotice({
          type: 'err',
          text: 'Could not delete the imported font file.',
        });
      }
    },
    [selectedFontId],
  );

  const clearFontNotice = useCallback(() => setFontNotice(null), []);

  const value = useMemo<FontContextValue>(
    () => ({
      allFonts,
      requestedFonts,
      bonusFonts,
      customFonts,
      selectedFont,
      selectedFontId: selectedFont.id,
      sizePreset,
      lineSpacingDelta,
      computedLineHeight,
      loadedFontIds,
      importBusy,
      fontNotice,
      clearFontNotice,
      selectFont,
      setSizePreset,
      setLineSpacingDelta,
      resetToDefault,
      importFontFromFile,
      removeImportedFont,
    }),
    [
      allFonts,
      requestedFonts,
      bonusFonts,
      customFonts,
      selectedFont,
      sizePreset,
      lineSpacingDelta,
      computedLineHeight,
      loadedFontIds,
      importBusy,
      fontNotice,
      clearFontNotice,
      selectFont,
      setSizePreset,
      setLineSpacingDelta,
      resetToDefault,
      importFontFromFile,
      removeImportedFont,
    ],
  );

  return <FontContext.Provider value={value}>{children}</FontContext.Provider>;
};

export function useFontSystem(): FontContextValue {
  const ctx = useContext(FontContext);
  if (!ctx) throw new Error('useFontSystem must be used inside <FontProvider>');
  return ctx;
}
