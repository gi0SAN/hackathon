import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { useSQLiteContext } from 'expo-sqlite';

import { getSetting, setSetting } from '@/lib/db';
import {
  getTheme,
  type AppearanceMode,
  type ColorPaletteId,
  type ThemeColors,
} from './palettes';

/** Key used in the `settings` table to store the appearance preferences. */
const SETTINGS_KEY = 'appearance';

export type AppearanceSettings = {
  mode: AppearanceMode;
  palette: ColorPaletteId;
};

export const DEFAULT_APPEARANCE: AppearanceSettings = {
  mode: 'light',
  palette: 'light',
};

type ThemeContextValue = AppearanceSettings & {
  colors: ThemeColors;
  setMode: (mode: AppearanceMode) => void;
  setPalette: (palette: ColorPaletteId) => void;
  reset: () => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

/** Parses a persisted value, falling back to defaults for anything unexpected. */
function parseSettings(raw: string | null): AppearanceSettings {
  if (!raw) return DEFAULT_APPEARANCE;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) return DEFAULT_APPEARANCE;
    const { mode, palette } = parsed as Partial<AppearanceSettings>;
    return {
      mode: mode === 'dark' ? 'dark' : 'light',
      palette: palette === 'cool' || palette === 'bubblegum' ? palette : 'light',
    };
  } catch {
    return DEFAULT_APPEARANCE;
  }
}

/**
 * Provides the active theme and lets screens change the user's appearance.
 * Preferences are stored in the app's SQLite database so they survive restarts.
 */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const db = useSQLiteContext();
  const [settings, setSettings] = useState<AppearanceSettings>(DEFAULT_APPEARANCE);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let active = true;

    (async () => {
      let saved: string | null = null;
      try {
        saved = await getSetting(db, SETTINGS_KEY);
      } catch {
        // Fall back to defaults if the settings table cannot be read.
      }
      if (!active) return;
      setSettings(parseSettings(saved));
      setLoaded(true);
    })();

    return () => {
      active = false;
    };
  }, [db]);

  useEffect(() => {
    if (!loaded) return;
    // Preferences are best-effort: the UI still updates if saving fails.
    setSetting(db, SETTINGS_KEY, JSON.stringify(settings)).catch(() => {});
  }, [db, loaded, settings]);

  const setMode = useCallback((mode: AppearanceMode) => {
    setSettings((prev) => ({ ...prev, mode }));
  }, []);

  const setPalette = useCallback((palette: ColorPaletteId) => {
    setSettings((prev) => ({ ...prev, palette }));
  }, []);

  const reset = useCallback(() => {
    setSettings(DEFAULT_APPEARANCE);
  }, []);

  const colors = useMemo(
    () => getTheme(settings.mode, settings.palette),
    [settings.mode, settings.palette]
  );

  const value = useMemo<ThemeContextValue>(
    () => ({ ...settings, colors, setMode, setPalette, reset }),
    [settings, colors, setMode, setPalette, reset]
  );

  // Wait for the stored choice so the app does not flash the default theme.
  if (!loaded) return null;

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

/** Reads the active theme and appearance controls. */
export function useTheme(): ThemeContextValue {
  const value = useContext(ThemeContext);
  if (!value) throw new Error('useTheme must be used inside a ThemeProvider');
  return value;
}

/** Builds a StyleSheet from the active colors and memoizes it per theme. */
export function useThemedStyles<T>(factory: (colors: ThemeColors) => T): T {
  const { colors } = useTheme();
  return useMemo(() => factory(colors), [colors, factory]);
}
