import { useCallback, useEffect, useRef, useState } from 'react';
import type { NavSectionId } from '../data/portfolio';

// Apple-grade fluid ease-out quartic curve for silky mobile & desktop section gliding
function easeOutQuart(t: number): number {
  return 1 - Math.pow(1 - t, 4);
}

/**
 * Reliable, GPU-friendly scroll-spy + smooth section navigation hook.
 *
 * Uses a deterministic reading-line check inside the usable viewport area
 * (accounting for mobile top bar, sticky bottom liquid-glass dock, and dynamic
 * mobile browser URL bars via visualViewport) so tall sections on mobile never
 * lose focus or get stuck on the last tab.
 *
 * Paired with a lightweight IntersectionObserver wakeup and rAF coalescing for
 * minimal work and zero unnecessary re-renders.
 */
export function useActiveSection(sectionIds: NavSectionId[]) {
  const [activeSection, setActiveSection] = useState<NavSectionId>(sectionIds[0] ?? 'home');
  const lockTimerRef = useRef<number | null>(null);
  const lockedIdRef = useRef<NavSectionId | null>(null);
  const scrollRafRef = useRef<number | null>(null);
  const spyRafRef = useRef<number | null>(null);

  const cancelActiveScroll = useCallback(() => {
    if (scrollRafRef.current !== null) {
      window.cancelAnimationFrame(scrollRafRef.current);
      scrollRafRef.current = null;
    }
  }, []);

  const computeActiveSection = useCallback(() => {
    if (lockedIdRef.current || sectionIds.length === 0) return;

    const scrollY = window.scrollY || document.documentElement.scrollTop || 0;
    const viewportH = window.visualViewport?.height || window.innerHeight || 0;
    const docHeight = document.documentElement.scrollHeight || document.body.scrollHeight || 0;
    const maxScroll = Math.max(0, docHeight - window.innerHeight);

    const firstId = sectionIds[0];
    const lastId = sectionIds[sectionIds.length - 1];

    // Hard boundary checks ensure Home at top and Contact at true bottom
    if (scrollY <= 24) {
      setActiveSection((prev) => (prev === firstId ? prev : firstId));
      return;
    }

    if (maxScroll > 0 && scrollY >= maxScroll - 28) {
      setActiveSection((prev) => (prev === lastId ? prev : lastId));
      return;
    }

    // Account for mobile top bar + sticky bottom liquid-glass dock when finding the reading line
    const isMobile = window.innerWidth < 768;
    const topInset = isMobile ? 56 : 0;
    const bottomInset = isMobile ? 80 : 76;
    const usableHeight = Math.max(120, viewportH - topInset - bottomInset);
    const anchorY = topInset + usableHeight * 0.36;

    // Pick the section whose top has crossed above anchorY and contains anchorY,
    // falling back to the last section whose top is at or above anchorY.
    let candidate: NavSectionId = firstId;

    for (let i = 0; i < sectionIds.length; i++) {
      const id = sectionIds[i];
      const el = document.getElementById(id);
      if (!el) continue;

      const rect = el.getBoundingClientRect();
      if (rect.top <= anchorY) {
        candidate = id;
        // Exact containment match: tall sections stay locked until we scroll past their bottom
        if (rect.bottom > anchorY) {
          break;
        }
      } else {
        break;
      }
    }

    setActiveSection((prev) => (prev === candidate ? prev : candidate));
  }, [sectionIds]);

  const scheduleSpyCheck = useCallback(() => {
    if (spyRafRef.current !== null || lockedIdRef.current) return;
    spyRafRef.current = window.requestAnimationFrame(() => {
      spyRafRef.current = null;
      computeActiveSection();
    });
  }, [computeActiveSection]);

  const selectSection = useCallback(
    (id: NavSectionId) => {
      setActiveSection((prev) => (prev === id ? prev : id));
      lockedIdRef.current = id;

      if (lockTimerRef.current !== null) {
        window.clearTimeout(lockTimerRef.current);
        lockTimerRef.current = null;
      }
      cancelActiveScroll();

      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const element = document.getElementById(id);

      if (!element) {
        lockedIdRef.current = null;
        return;
      }

      const rawMargin = parseFloat(window.getComputedStyle(element).scrollMarginTop || '0') || 0;
      const targetY =
        id === 'home'
          ? 0
          : Math.max(0, element.getBoundingClientRect().top + (window.scrollY || 0) - rawMargin);

      if (prefersReduced) {
        window.scrollTo({ top: targetY, behavior: 'auto' });
        lockTimerRef.current = window.setTimeout(() => {
          lockedIdRef.current = null;
          lockTimerRef.current = null;
          scheduleSpyCheck();
        }, 120);
        return;
      }

      const startY = window.scrollY || 0;
      const distance = targetY - startY;
      const absDistance = Math.abs(distance);

      if (absDistance < 2) {
        lockedIdRef.current = null;
        scheduleSpyCheck();
        return;
      }

      // Dynamic duration feels silky & responsive for short hops and long jumps
      const duration = Math.min(820, Math.max(440, absDistance * 0.46));
      const startTime = performance.now();

      const cleanupInterruptListeners = () => {
        window.removeEventListener('wheel', onUserInterrupt);
        window.removeEventListener('touchstart', onUserInterrupt);
        window.removeEventListener('keydown', onKeyInterrupt);
      };

      const releaseLockAndSync = () => {
        if (lockTimerRef.current !== null) {
          window.clearTimeout(lockTimerRef.current);
          lockTimerRef.current = null;
        }
        lockedIdRef.current = null;
        scheduleSpyCheck();
      };

      const onUserInterrupt = () => {
        cancelActiveScroll();
        cleanupInterruptListeners();
        releaseLockAndSync();
      };

      const onKeyInterrupt = (event: KeyboardEvent) => {
        if (
          event.key === 'ArrowDown' ||
          event.key === 'ArrowUp' ||
          event.key === 'PageDown' ||
          event.key === 'PageUp' ||
          event.key === 'Home' ||
          event.key === 'End' ||
          event.key === ' '
        ) {
          onUserInterrupt();
        }
      };

      window.addEventListener('wheel', onUserInterrupt, { passive: true, once: true });
      window.addEventListener('touchstart', onUserInterrupt, { passive: true, once: true });
      window.addEventListener('keydown', onKeyInterrupt, { passive: true });

      const step = (now: number) => {
        const elapsed = now - startTime;
        const progress = Math.min(1, elapsed / duration);
        const eased = easeOutQuart(progress);
        window.scrollTo({ top: startY + distance * eased, behavior: 'auto' });

        if (progress < 1) {
          scrollRafRef.current = window.requestAnimationFrame(step);
        } else {
          scrollRafRef.current = null;
          cleanupInterruptListeners();
          lockTimerRef.current = window.setTimeout(releaseLockAndSync, 80);
        }
      };

      scrollRafRef.current = window.requestAnimationFrame(step);
    },
    [cancelActiveScroll, scheduleSpyCheck],
  );

  useEffect(() => {
    // Immediate sync on mount (handles reloads mid-page / hash navigation)
    computeActiveSection();

    // Lightweight IntersectionObserver wakes the reading-line check on section visibility or layout changes
    const observer = new IntersectionObserver(
      () => {
        scheduleSpyCheck();
      },
      {
        rootMargin: '0px',
        threshold: [0],
      },
    );

    for (const id of sectionIds) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }

    const visualViewport = window.visualViewport;
    window.addEventListener('scroll', scheduleSpyCheck, { passive: true });
    window.addEventListener('resize', scheduleSpyCheck, { passive: true });
    window.addEventListener('orientationchange', scheduleSpyCheck, { passive: true });
    visualViewport?.addEventListener('resize', scheduleSpyCheck, { passive: true });
    document.fonts?.ready?.then(scheduleSpyCheck);

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', scheduleSpyCheck);
      window.removeEventListener('resize', scheduleSpyCheck);
      window.removeEventListener('orientationchange', scheduleSpyCheck);
      visualViewport?.removeEventListener('resize', scheduleSpyCheck);
      cancelActiveScroll();
      if (spyRafRef.current !== null) {
        window.cancelAnimationFrame(spyRafRef.current);
        spyRafRef.current = null;
      }
      if (lockTimerRef.current !== null) {
        window.clearTimeout(lockTimerRef.current);
        lockTimerRef.current = null;
      }
    };
  }, [sectionIds, computeActiveSection, scheduleSpyCheck, cancelActiveScroll]);

  return { activeSection, selectSection };
}
