import { useCallback, useEffect, useRef, useState } from 'react';
import type { NavSectionId } from '../data/portfolio';

export function useActiveSection(sectionIds: NavSectionId[]) {
  const [activeSection, setActiveSection] = useState<NavSectionId>(sectionIds[0] ?? 'home');
  const lockTimerRef = useRef<number | null>(null);
  const lockedIdRef = useRef<NavSectionId | null>(null);

  const selectSection = useCallback((id: NavSectionId) => {
    setActiveSection(id);
    lockedIdRef.current = id;

    if (lockTimerRef.current !== null) {
      window.clearTimeout(lockTimerRef.current);
    }

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({
        behavior: prefersReduced ? 'auto' : 'smooth',
        block: 'start',
      });
    }

    lockTimerRef.current = window.setTimeout(
      () => {
        lockedIdRef.current = null;
        lockTimerRef.current = null;
      },
      prefersReduced ? 100 : 650,
    );
  }, []);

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

    const elements: HTMLElement[] = [];
    for (const id of sectionIds) {
      const el = document.getElementById(id);
      if (el) {
        observer.observe(el);
        elements.push(el);
      }
    }

    // Lightweight rAF-throttled passive listener strictly for top/bottom bounds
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
      if (rafId) window.cancelAnimationFrame(rafId);
      if (lockTimerRef.current !== null) window.clearTimeout(lockTimerRef.current);
      elements.length = 0;
    };
  }, [sectionIds]);

  return { activeSection, selectSection };
}
