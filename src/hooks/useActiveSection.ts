import { useCallback, useEffect, useRef, useState } from 'react';
import type { NavSectionId } from '../data/portfolio';

// Apple-grade fluid ease-out quartic curve for silky mobile & desktop section gliding
function easeOutQuart(t: number): number {
  return 1 - Math.pow(1 - t, 4);
}

export function useActiveSection(sectionIds: NavSectionId[]) {
  const [activeSection, setActiveSection] = useState<NavSectionId>(sectionIds[0] ?? 'home');
  const lockTimerRef = useRef<number | null>(null);
  const lockedIdRef = useRef<NavSectionId | null>(null);
  const scrollRafRef = useRef<number | null>(null);

  const cancelActiveScroll = useCallback(() => {
    if (scrollRafRef.current !== null) {
      window.cancelAnimationFrame(scrollRafRef.current);
      scrollRafRef.current = null;
    }
  }, []);

  const selectSection = useCallback(
    (id: NavSectionId) => {
      setActiveSection(id);
      lockedIdRef.current = id;

      if (lockTimerRef.current !== null) {
        window.clearTimeout(lockTimerRef.current);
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
          : Math.max(0, element.getBoundingClientRect().top + window.scrollY - rawMargin);

      if (prefersReduced) {
        window.scrollTo({ top: targetY, behavior: 'auto' });
        lockTimerRef.current = window.setTimeout(() => {
          lockedIdRef.current = null;
          lockTimerRef.current = null;
        }, 120);
        return;
      }

      const startY = window.scrollY;
      const distance = targetY - startY;
      const absDistance = Math.abs(distance);

      if (absDistance < 2) {
        lockedIdRef.current = null;
        return;
      }

      // Dynamic duration feels silky & responsive for short Home->About hops and long jumps
      const duration = Math.min(820, Math.max(460, absDistance * 0.48));
      const startTime = performance.now();

      const onUserInterrupt = () => {
        cancelActiveScroll();
        if (lockTimerRef.current !== null) {
          window.clearTimeout(lockTimerRef.current);
          lockTimerRef.current = null;
        }
        lockedIdRef.current = null;
        cleanupInterruptListeners();
      };

      const cleanupInterruptListeners = () => {
        window.removeEventListener('wheel', onUserInterrupt);
        window.removeEventListener('touchstart', onUserInterrupt);
      };

      window.addEventListener('wheel', onUserInterrupt, { passive: true, once: true });
      window.addEventListener('touchstart', onUserInterrupt, { passive: true, once: true });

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
          lockTimerRef.current = window.setTimeout(() => {
            lockedIdRef.current = null;
            lockTimerRef.current = null;
          }, 90);
        }
      };

      scrollRafRef.current = window.requestAnimationFrame(step);
    },
    [cancelActiveScroll],
  );

  useEffect(() => {
    const visibleRatios = new Map<NavSectionId, number>();

    const observer = new IntersectionObserver(
      (entries) => {
        if (lockedIdRef.current) return;

        for (const entry of entries) {
          const id = entry.target.id as NavSectionId;
          if (entry.isIntersecting) {
            visibleRatios.set(id, entry.intersectionRatio);
          } else {
            visibleRatios.delete(id);
          }
        }

        if (visibleRatios.size === 0) return;

        let bestId: NavSectionId = sectionIds[0] ?? 'home';
        let bestRatio = -1;

        for (const id of sectionIds) {
          const ratio = visibleRatios.get(id) ?? 0;
          if (ratio > bestRatio) {
            bestRatio = ratio;
            bestId = id;
          }
        }

        setActiveSection(bestId);
      },
      {
        rootMargin: '-22% 0px -38% 0px',
        threshold: [0.05, 0.25, 0.5, 0.75],
      },
    );

    for (const id of sectionIds) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }

    let rafId = 0;
    const onEdgeScroll = () => {
      if (rafId || lockedIdRef.current) return;
      rafId = window.requestAnimationFrame(() => {
        const y = window.scrollY;
        const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
        if (y < 40) {
          setActiveSection(sectionIds[0] ?? 'home');
        } else if (maxScroll > 0 && y >= maxScroll - 48) {
          setActiveSection(sectionIds[sectionIds.length - 1] ?? 'contact');
        }
        rafId = 0;
      });
    };

    window.addEventListener('scroll', onEdgeScroll, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', onEdgeScroll);
      cancelActiveScroll();
      if (rafId) window.cancelAnimationFrame(rafId);
      if (lockTimerRef.current !== null) window.clearTimeout(lockTimerRef.current);
    };
  }, [sectionIds, cancelActiveScroll]);

  return { activeSection, selectSection };
}
