import { useCallback, useEffect, useState } from 'react';
import { flushSync } from 'react-dom';

export type Theme = 'light' | 'dark';

export interface ThemeToggleOrigin {
  x: number;
  y: number;
}

const STORAGE_KEY = 'abhay-theme';

type DocumentWithViewTransition = Document & {
  startViewTransition?: (callback: () => void) => {
    ready: Promise<void>;
    finished: Promise<void>;
  };
};

function getInitialTheme(): Theme {
  if (typeof window === 'undefined') return 'dark';
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored === 'dark' || stored === 'light') {
      return stored;
    }
    return 'dark';
  } catch {
    return 'dark';
  }
}

function applyThemeToDom(next: Theme) {
  const root = document.documentElement;
  if (next === 'dark') {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }
  root.setAttribute('data-theme', next);
  try {
    window.localStorage.setItem(STORAGE_KEY, next);
  } catch {
    // Ignore storage failures (e.g., private browsing restrictions)
  }
}

function runFallbackWipe(next: Theme, onSwitch: () => void) {
  const existing = document.querySelector('.theme-wipe-overlay');
  if (existing) existing.remove();

  const overlay = document.createElement('div');
  overlay.className = 'theme-wipe-overlay';
  overlay.setAttribute('aria-hidden', 'true');
  overlay.style.background =
    next === 'light'
      ? 'linear-gradient(105deg, rgba(245,246,248,0) 0%, rgba(245,246,248,0.92) 45%, rgba(255,255,255,0.96) 55%, rgba(245,246,248,0) 100%)'
      : 'linear-gradient(105deg, rgba(8,11,16,0) 0%, rgba(8,11,16,0.92) 45%, rgba(16,23,35,0.96) 55%, rgba(8,11,16,0) 100%)';

  document.body.appendChild(overlay);

  const animation = overlay.animate(
    [
      { transform: 'translate3d(-115%, 0, 0)' },
      { transform: 'translate3d(115%, 0, 0)' },
    ],
    {
      duration: 620,
      easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
      fill: 'forwards',
    },
  );

  window.setTimeout(() => {
    onSwitch();
  }, 240);

  animation.onfinish = () => {
    overlay.remove();
  };
}

export function useTheme() {
  const [theme, setThemeState] = useState<Theme>(getInitialTheme);

  useEffect(() => {
    applyThemeToDom(theme);
  }, [theme]);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (event: MediaQueryListEvent) => {
      try {
        const stored = window.localStorage.getItem(STORAGE_KEY);
        if (stored !== 'light' && stored !== 'dark') {
          setThemeState(event.matches ? 'dark' : 'light');
        }
      } catch {
        setThemeState(event.matches ? 'dark' : 'light');
      }
    };
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  const toggleTheme = useCallback((origin?: ThemeToggleOrigin) => {
    const next: Theme = theme === 'dark' ? 'light' : 'dark';
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced || typeof document === 'undefined') {
      applyThemeToDom(next);
      setThemeState(next);
      return;
    }

    const doc = document as DocumentWithViewTransition;

    if (typeof doc.startViewTransition === 'function') {
      const x = origin?.x ?? window.innerWidth - 64;
      const y = origin?.y ?? (window.innerWidth < 768 ? 32 : window.innerHeight - 40);
      const endRadius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y),
      );

      document.documentElement.classList.add('theme-transitioning');

      const transition = doc.startViewTransition(() => {
        flushSync(() => {
          applyThemeToDom(next);
          setThemeState(next);
        });
      });

      transition.ready
        .then(() => {
          // Smooth Apple-grade optical radial wipe expanding from the theme icon
          document.documentElement.animate(
            {
              clipPath: [
                `circle(0px at ${x}px ${y}px)`,
                `circle(${endRadius}px at ${x}px ${y}px)`,
              ],
            },
            {
              duration: 580,
              easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
              pseudoElement: '::view-transition-new(root)',
            },
          );
        })
        .catch(() => {
          // Ignore rejected transition snapshots gracefully
        });

      transition.finished.finally(() => {
        document.documentElement.classList.remove('theme-transitioning');
      });
      return;
    }

    // Fallback GPU wiping sheen for browsers without View Transitions API
    runFallbackWipe(next, () => {
      applyThemeToDom(next);
      setThemeState(next);
    });
  }, [theme]);

  return { theme, setTheme: setThemeState, toggleTheme };
}
