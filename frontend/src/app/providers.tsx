'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useState,
  type ReactNode,
} from 'react';
import Link from 'next/link';
import { MotionConfig } from 'framer-motion';
import { Theme } from '@astryxdesign/core/theme';
import { LinkProvider } from '@astryxdesign/core/Link';
import { LayerProvider } from '@astryxdesign/core/Layer';
import { themes, defaultThemeSlug } from '@/astryx-themes';

export type ThemeMode = 'light' | 'dark' | 'system';
export type ResolvedThemeMode = 'light' | 'dark';

const STORAGE_KEY = 'chequemate-theme-mode';
const LEGACY_STORAGE_KEY = 'payday-theme-mode';

interface ThemeModeContextValue {
  mode: ThemeMode;
  resolvedMode: ResolvedThemeMode;
  systemMode: ResolvedThemeMode;
  setMode: (mode: ThemeMode) => void;
}

const ThemeModeContext = createContext<ThemeModeContextValue>({
  mode: 'light',
  resolvedMode: 'light',
  systemMode: 'light',
  setMode: () => {},
});

const useIsomorphicLayoutEffect =
  typeof window !== 'undefined' ? useLayoutEffect : useEffect;

function readStoredThemeMode(): ThemeMode | null {
  try {
    const saved =
      window.localStorage.getItem(STORAGE_KEY) ??
      window.localStorage.getItem(LEGACY_STORAGE_KEY);
    if (saved === 'light' || saved === 'dark' || saved === 'system') {
      return saved;
    }
  } catch {
    // Ignore storage access restrictions
  }
  return null;
}

export function Providers({ children }: { children: ReactNode }) {
  const [mode, setModeState] = useState<ThemeMode>('light');
  const [systemMode, setSystemMode] = useState<ResolvedThemeMode>('light');

  useIsomorphicLayoutEffect(() => {
    const saved = readStoredThemeMode();
    if (saved) setModeState(saved);

    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    setSystemMode(mq.matches ? 'dark' : 'light');

    const onMediaChange = (e: MediaQueryListEvent) => {
      setSystemMode(e.matches ? 'dark' : 'light');
    };
    const onStorage = (e: StorageEvent) => {
      if (e.key !== STORAGE_KEY && e.key !== LEGACY_STORAGE_KEY) return;
      const next =
        e.newValue === 'light' || e.newValue === 'dark' || e.newValue === 'system'
          ? e.newValue
          : 'light';
      setModeState(next);
    };

    mq.addEventListener('change', onMediaChange);
    window.addEventListener('storage', onStorage);
    return () => {
      mq.removeEventListener('change', onMediaChange);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  const resolvedMode: ResolvedThemeMode = mode === 'system' ? systemMode : mode;

  useEffect(() => {
    const colorSchemeMeta = document.querySelector('meta[name="color-scheme"]');
    if (colorSchemeMeta) {
      colorSchemeMeta.setAttribute(
        'content',
        mode === 'system' ? 'light dark' : resolvedMode
      );
    }
    const themeColor = resolvedMode === 'dark' ? '#121417' : '#F7F4EF';
    for (const meta of document.querySelectorAll('meta[name="theme-color"]')) {
      meta.setAttribute('content', themeColor);
    }
  }, [mode, resolvedMode]);

  const setMode = useCallback((next: ThemeMode) => {
    setModeState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage access restrictions
    }
  }, []);

  return (
    <ThemeModeContext.Provider value={{ mode, resolvedMode, systemMode, setMode }}>
      <Theme theme={themes[defaultThemeSlug]} mode={mode}>
        <LinkProvider component={Link}>
          <LayerProvider>
            <div className="min-h-dvh bg-[var(--surface-0)] text-[var(--text-primary)]">
              <MotionConfig reducedMotion="user" transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}>
                {children}
              </MotionConfig>
            </div>
          </LayerProvider>
        </LinkProvider>
      </Theme>
    </ThemeModeContext.Provider>
  );
}

export function useThemeMode(): ThemeModeContextValue {
  return useContext(ThemeModeContext);
}
