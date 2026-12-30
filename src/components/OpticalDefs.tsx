import { useEffect } from 'react';

/**
 * Provides the subtle SVG gooey alpha-matrix filter strictly for
 * merging neighboring liquid-glass droplets inside the desktop nav bar.
 * Lens distortion/displacement filters intentionally removed for an
 * ultra-clean, Apple-grade glass aesthetic.
 */
export function OpticalDefs() {
  useEffect(() => {
    const ua = navigator.userAgent;
    const isSafari = /Safari/.test(ua) && !/Chrome|Chromium|Edg/.test(ua);
    const isFirefox = /Firefox/.test(ua);
    const isTouchOnly = !window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const root = document.documentElement;

    if (!isSafari && !isFirefox && !isTouchOnly) {
      root.classList.add('supports-gooey-nav');
    } else {
      root.classList.remove('supports-gooey-nav');
    }

    return () => {
      root.classList.remove('supports-gooey-nav');
    };
  }, []);

  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none fixed h-0 w-0 overflow-hidden"
      style={{ position: 'fixed', width: 0, height: 0 }}
    >
      <defs>
        <filter id="obs-gooey-droplets" colorInterpolationFilters="sRGB">
          <feGaussianBlur in="SourceGraphic" stdDeviation="5" result="blur" />
          <feColorMatrix
            in="blur"
            mode="matrix"
            values="
              1 0 0 0 0
              0 1 0 0 0
              0 0 1 0 0
              0 0 0 18 -8
            "
            result="goo"
          />
          <feBlend in="SourceGraphic" in2="goo" />
        </filter>
      </defs>
    </svg>
  );
}
