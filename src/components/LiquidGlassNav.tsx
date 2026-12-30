import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  useVelocity,
} from 'framer-motion';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { NavSectionId } from '../data/portfolio';
import type { BackgroundAudioState } from '../hooks/useBackgroundAudio';
import type { Theme, ThemeToggleOrigin } from '../hooks/useTheme';
import { AudioControl } from './AudioControl';
import {
  IconApertureAbout,
  IconHorizonResearch,
  IconMatrixSkills,
  IconObservatoryHome,
  IconPrismExperience,
  IconSignalContact,
  type OpticalIconProps,
} from './OpticalIcons';
import { APPLE_EASE } from './SectionReveal';
import { SkyMenuControl } from './SkyMenuControl';
import { ThemeToggle } from './ThemeToggle';

type PrimaryTabId = NavSectionId;

const PRIMARY_TABS: {
  id: PrimaryTabId;
  label: string;
  compactLabel: string;
  Icon: (props: OpticalIconProps) => JSX.Element;
}[] = [
  { id: 'home', label: 'Home', compactLabel: 'Home', Icon: IconObservatoryHome },
  { id: 'about', label: 'About', compactLabel: 'About', Icon: IconApertureAbout },
  { id: 'research', label: 'Research', compactLabel: 'Research', Icon: IconHorizonResearch },
  { id: 'experience', label: 'Experience', compactLabel: 'Exp.', Icon: IconPrismExperience },
  { id: 'skills', label: 'Skills', compactLabel: 'Skills', Icon: IconMatrixSkills },
  { id: 'contact', label: 'Connect', compactLabel: 'Connect', Icon: IconSignalContact },
];

interface LiquidGlassNavProps {
  activeSection: NavSectionId;
  onSelect: (id: NavSectionId) => void;
  theme: Theme;
  onToggleTheme: (origin?: ThemeToggleOrigin) => void;
  showStars: boolean;
  onToggleStars: () => void;
  audio: BackgroundAudioState;
}

interface TabRect {
  id: PrimaryTabId;
  x: number;
  w: number;
  cx: number;
}

const SPRING_CAPSULE = {
  stiffness: 430,
  damping: 31,
  mass: 0.72,
};

const FOCUS_SPRING = {
  type: 'spring' as const,
  stiffness: 420,
  damping: 30,
  mass: 0.78,
};

function rubberBand(value: number, min: number, max: number): number {
  if (value < min) return min - Math.pow(min - value, 0.72) * 0.45;
  if (value > max) return max + Math.pow(value - max, 0.72) * 0.45;
  return value;
}

/**
 * Color palette for the dynamic label state machine:
 * - Approaching / Hover / Dragging over: Vibrant Optical Blue
 * - Settled / Active at rest: Crisp normal high-contrast neutral (white in dark / ink in light)
 * - Leaving / Departing: Soft Ice-Blue tint before easing back to muted inactive neutral
 */
function getLabelColor(
  state: 'approaching' | 'settled' | 'leaving' | 'inactive',
  isDark: boolean,
): string {
  if (state === 'approaching') {
    return isDark ? '#38BDF8' : '#0284C7';
  }
  if (state === 'leaving') {
    return isDark ? '#BAE6FD' : '#7DD3FC';
  }
  if (state === 'settled') {
    return isDark ? '#F5F7FA' : '#111318';
  }
  return isDark ? 'rgba(226, 232, 240, 0.62)' : 'rgba(74, 81, 92, 0.74)';
}

/**
 * Minimalist Apple iOS Camera-inspired draggable Liquid Glass pill bar.
 *
 * Uses offsetLeft/offsetWidth (relative to trackRef) instead of getBoundingClientRect()
 * so the floating liquid-glass capsule ALWAYS aligns dead-center behind every tab icon
 * regardless of parent CSS transforms, animations, or mobile viewport zoom.
 */
function LiquidGlassPillTrack({
  activeTab,
  onSelectTab,
  theme,
  compact = false,
}: {
  activeTab: PrimaryTabId;
  onSelectTab: (id: PrimaryTabId) => void;
  theme: Theme;
  compact?: boolean;
}) {
  const prefersReduced = useReducedMotion();
  const isDark = theme === 'dark';

  const trackRef = useRef<HTMLDivElement>(null);
  const contentRefs = useRef<Partial<Record<PrimaryTabId, HTMLSpanElement | null>>>({});
  const lastFocusStyleRef = useRef<Partial<Record<PrimaryTabId, string>>>({});
  const rectsRef = useRef<TabRect[]>([]);
  const activeTabRef = useRef<PrimaryTabId>(activeTab);
  activeTabRef.current = activeTab;

  const dragStateRef = useRef<{
    pointerId: number | null;
    startClientX: number;
    moved: boolean;
    downId: PrimaryTabId | null;
  }>({ pointerId: null, startClientX: 0, moved: false, downId: null });

  const [dragging, setDragging] = useState(false);
  const [hoveredId, setHoveredId] = useState<PrimaryTabId | null>(null);
  const [dragTargetId, setDragTargetId] = useState<PrimaryTabId | null>(null);
  const [departingId, setDepartingId] = useState<PrimaryTabId | null>(null);
  const [approachingId, setApproachingId] = useState<PrimaryTabId | null>(null);
  const [isSettled, setIsSettled] = useState(true);

  const prevTabRef = useRef<PrimaryTabId>(activeTab);
  const leaveTimerRef = useRef<number | null>(null);

  const rawX = useMotionValue(0);
  const rawW = useMotionValue(0);
  const readyRef = useRef(false);

  const springX = useSpring(rawX, SPRING_CAPSULE);
  const springW = useSpring(rawW, SPRING_CAPSULE);

  const xVel = useVelocity(springX);
  const scaleX = useTransform(
    xVel,
    [-850, 0, 850],
    prefersReduced ? [1, 1, 1] : compact ? [1.08, 1, 1.08] : [1.13, 1, 1.13],
  );
  const scaleY = useTransform(
    xVel,
    [-850, 0, 850],
    prefersReduced ? [1, 1, 1] : [0.94, 1, 0.94],
  );

  // Real-time GPU-accelerated blur-to-sharp & subtle optical scale with style-write deduplication
  const applyOpticalFocus = useCallback(
    (curX: number, curW: number) => {
      const rects = rectsRef.current;
      if (rects.length === 0) return;
      const lensCenter = curX + curW * 0.5;
      const spread = Math.max(compact ? 42 : 52, curW * 1.05);

      for (const r of rects) {
        const el = contentRefs.current[r.id];
        if (!el) continue;

        if (prefersReduced) {
          if (lastFocusStyleRef.current[r.id] !== 'reduced') {
            el.style.transform = 'none';
            el.style.filter = 'none';
            lastFocusStyleRef.current[r.id] = 'reduced';
          }
          continue;
        }

        const dist = Math.abs(lensCenter - r.cx);
        const focus = Math.max(0, 1 - dist / spread);
        const eased = focus * focus * (3 - 2 * focus);
        const scale = (compact ? 0.96 + eased * 0.05 : 0.96 + eased * 0.065).toFixed(3);
        const blurPx = (1 - eased) * (compact ? 0.3 : 0.5);
        const filterStr = blurPx > 0.08 ? `blur(${blurPx.toFixed(2)}px)` : 'none';
        const sig = `${scale}|${filterStr}`;

        if (lastFocusStyleRef.current[r.id] !== sig) {
          el.style.transform = `translate3d(0, 0, 0) scale(${scale})`;
          el.style.filter = filterStr;
          lastFocusStyleRef.current[r.id] = sig;
        }
      }
    },
    [compact, prefersReduced],
  );

  // Trigger approaching -> vibrant blue & departing -> soft ice-blue whenever activeTab changes
  useEffect(() => {
    if (prevTabRef.current === activeTab) return;
    const leaving = prevTabRef.current;
    prevTabRef.current = activeTab;

    if (prefersReduced) {
      setDepartingId(null);
      setApproachingId(null);
      setIsSettled(true);
      return;
    }

    setDepartingId(leaving);
    setApproachingId(activeTab);
    setIsSettled(false);

    if (leaveTimerRef.current !== null) window.clearTimeout(leaveTimerRef.current);
    leaveTimerRef.current = window.setTimeout(() => {
      setDepartingId(null);
      leaveTimerRef.current = null;
    }, 340);
  }, [activeTab, prefersReduced]);

  useEffect(() => {
    return () => {
      if (leaveTimerRef.current !== null) window.clearTimeout(leaveTimerRef.current);
    };
  }, []);

  const moveCapsuleTo = useCallback(
    (id: PrimaryTabId, snap = false) => {
      const target = rectsRef.current.find((t) => t.id === id) ?? rectsRef.current[0];
      if (!target) return;

      if (snap || !readyRef.current || prefersReduced) {
        springX.jump(target.x);
        springW.jump(target.w);
        rawX.set(target.x);
        rawW.set(target.w);
        readyRef.current = true;
        applyOpticalFocus(target.x, target.w);
        setIsSettled(true);
        setApproachingId(null);
      } else {
        rawX.set(target.x);
        rawW.set(target.w);
      }
    },
    [applyOpticalFocus, prefersReduced, rawW, rawX, springW, springX],
  );

  // Measure using offsetLeft/offsetWidth so measurements are 100% immune to CSS transform: scale()
  const measure = useCallback(
    (snap = false) => {
      const container = trackRef.current;
      if (!container) return;
      const next: TabRect[] = [];
      container.querySelectorAll<HTMLButtonElement>('[data-tab-id]').forEach((btn) => {
        const id = btn.dataset.tabId as PrimaryTabId | undefined;
        if (!id) return;
        const x = btn.offsetLeft;
        const w = btn.offsetWidth;
        if (w <= 0) return;
        next.push({ id, x, w, cx: x + w * 0.5 });
      });
      if (next.length === 0) return;
      rectsRef.current = next;
      moveCapsuleTo(activeTabRef.current, snap);
    },
    [moveCapsuleTo],
  );

  // Measure once on mount; on subsequent activeTab changes reuse cached rects (zero reflow)
  useLayoutEffect(() => {
    if (!readyRef.current || rectsRef.current.length === 0) {
      measure(true);
    } else {
      moveCapsuleTo(activeTab, false);
    }
  }, [activeTab, measure, moveCapsuleTo]);

  // Detect spring settle precisely to shift approaching vibrant blue -> crisp resting neutral
  useEffect(() => {
    const checkSettle = (curX: number) => {
      const targetRect = rectsRef.current.find((t) => t.id === activeTab);
      if (!targetRect) return;
      const curW = springW.get();
      applyOpticalFocus(curX, curW);

      const close = Math.abs(curX - targetRect.x) < 1.2;
      const slow = Math.abs(xVel.get()) < 16;
      if (close && slow && !dragging) {
        setIsSettled((prev) => (prev ? prev : true));
        setApproachingId((prev) => (prev === null ? prev : null));
      }
    };

    const unsubX = springX.on('change', checkSettle);
    const unsubW = springW.on('change', (w) => applyOpticalFocus(springX.get(), w));
    return () => {
      unsubX();
      unsubW();
    };
  }, [activeTab, applyOpticalFocus, dragging, springW, springX, xVel]);

  useEffect(() => {
    const container = trackRef.current;
    if (!container) return;

    const ro = new ResizeObserver(() => measure(true));
    ro.observe(container);
    const onResize = () => measure(true);
    window.addEventListener('resize', onResize, { passive: true });
    document.fonts?.ready?.then(() => measure(true));

    return () => {
      ro.disconnect();
      window.removeEventListener('resize', onResize);
    };
  }, [measure]);

  const findNearest = useCallback((cx: number): TabRect | null => {
    const rects = rectsRef.current;
    if (rects.length === 0) return null;
    let best = rects[0];
    let bestDist = Math.abs(cx - best.cx);
    for (let i = 1; i < rects.length; i++) {
      const d = Math.abs(cx - rects[i].cx);
      if (d < bestDist) {
        bestDist = d;
        best = rects[i];
      }
    }
    return best;
  }, []);

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 && event.pointerType === 'mouse') return;
    const container = trackRef.current;
    if (!container || rectsRef.current.length === 0) return;

    const btn = (event.target as HTMLElement | null)?.closest<HTMLButtonElement>('[data-tab-id]');
    const downId = (btn?.dataset.tabId as PrimaryTabId | undefined) ?? null;

    container.setPointerCapture(event.pointerId);
    dragStateRef.current = {
      pointerId: event.pointerId,
      startClientX: event.clientX,
      moved: false,
      downId,
    };
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const state = dragStateRef.current;
    if (state.pointerId !== event.pointerId) return;

    const dx = event.clientX - state.startClientX;
    if (!state.moved && Math.abs(dx) > 6) {
      state.moved = true;
      setDragging(true);
      setIsSettled(false);
      setDepartingId(activeTab);
    }

    if (!state.moved) return;

    const container = trackRef.current;
    const rects = rectsRef.current;
    if (!container || rects.length === 0) return;

    const first = rects[0];
    const last = rects[rects.length - 1];
    const bounds = container.getBoundingClientRect();
    const scaleFactor = bounds.width > 0 ? container.offsetWidth / bounds.width : 1;
    const curW = rawW.get() || first.w;
    const minX = first.x;
    const maxX = last.x + last.w - curW;
    const desired = (event.clientX - bounds.left) * scaleFactor - curW * 0.5;
    const nextX = rubberBand(desired, minX, maxX);

    rawX.set(nextX);
    springX.jump(nextX);
    applyOpticalFocus(nextX, curW);

    const nearest = findNearest(nextX + curW * 0.5);
    if (nearest) {
      setDragTargetId(nearest.id);
      if (nearest.id !== activeTab) {
        setDepartingId(activeTab);
        setApproachingId(nearest.id);
      }
      if (Math.abs(rawW.get() - nearest.w) > 0.5) {
        rawW.set(nearest.w);
      }
    }
  };

  const finishPointer = (event: React.PointerEvent<HTMLDivElement>) => {
    const state = dragStateRef.current;
    if (state.pointerId !== event.pointerId) return;

    const container = trackRef.current;
    if (container?.hasPointerCapture(event.pointerId)) {
      container.releasePointerCapture(event.pointerId);
    }

    const wasDrag = state.moved;
    const downId = state.downId;
    dragStateRef.current = {
      pointerId: null,
      startClientX: 0,
      moved: false,
      downId: null,
    };
    setDragging(false);
    setDragTargetId(null);

    if (wasDrag) {
      const target = findNearest(springX.get() + springW.get() * 0.5);
      if (target) {
        if (target.id === activeTab) {
          setDepartingId(null);
          setApproachingId(null);
        } else {
          setDepartingId(activeTab);
          setApproachingId(target.id);
          setIsSettled(false);
          if (leaveTimerRef.current !== null) window.clearTimeout(leaveTimerRef.current);
          leaveTimerRef.current = window.setTimeout(() => setDepartingId(null), 340);
        }
        rawX.set(target.x);
        rawW.set(target.w);
        onSelectTab(target.id);
      }
      return;
    }

    if (downId) {
      if (downId !== activeTab) {
        setDepartingId(activeTab);
        setApproachingId(downId);
        setIsSettled(false);
        if (leaveTimerRef.current !== null) window.clearTimeout(leaveTimerRef.current);
        leaveTimerRef.current = window.setTimeout(() => setDepartingId(null), 340);
      }
      const targetRect = rectsRef.current.find((t) => t.id === downId);
      if (targetRect) {
        rawX.set(targetRect.x);
        rawW.set(targetRect.w);
      }
      onSelectTab(downId);
    }
  };

  const resolveTabColorState = (
    id: PrimaryTabId,
  ): 'approaching' | 'settled' | 'leaving' | 'inactive' => {
    if (dragging && dragTargetId === id) {
      return 'approaching';
    }
    if (approachingId === id && !isSettled) {
      return 'approaching';
    }
    if (hoveredId === id && id !== activeTab && !dragging) {
      return 'approaching';
    }
    if (departingId === id && id !== (dragTargetId ?? activeTab)) {
      return 'leaving';
    }
    if (id === activeTab && isSettled && !dragging) {
      return 'settled';
    }
    return 'inactive';
  };

  return (
    <div
      ref={trackRef}
      style={{ touchAction: 'none' }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={finishPointer}
      onPointerCancel={finishPointer}
      onPointerLeave={() => setHoveredId(null)}
      className={`relative flex items-center select-none ${
        compact ? 'w-full' : 'gap-0.5'
      }`}
    >
      {/* Floating Raised Liquid Glass Capsule */}
      <motion.span
        aria-hidden="true"
        data-dragging={dragging}
        style={{
          x: springX,
          width: springW,
          scaleX,
          scaleY,
          transformOrigin: '50% 50%',
        }}
        className={`ios-liquid-capsule pointer-events-none absolute top-0 left-0 will-change-transform ${
          compact ? 'h-[52px] rounded-[20px]' : 'h-10 rounded-full'
        }`}
      />

      {PRIMARY_TABS.map(({ id, label, compactLabel, Icon }) => {
        const isActive = activeTab === id;
        const colorState = resolveTabColorState(id);
        const textColor = getLabelColor(colorState, isDark);

        return (
          <button
            key={id}
            type="button"
            data-tab-id={id}
            aria-current={isActive ? 'location' : undefined}
            aria-label={label}
            onPointerEnter={(e) => {
              if (e.pointerType === 'mouse') setHoveredId(id);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelectTab(id);
              }
            }}
            className={
              compact
                ? 'relative z-10 flex h-[52px] min-w-0 flex-1 basis-0 cursor-pointer items-center justify-center rounded-[20px] p-0 whitespace-nowrap focus-visible:outline-offset-[-2px]'
                : 'relative z-10 flex h-10 shrink-0 cursor-pointer items-center justify-center rounded-full px-2.5 text-[12.5px] font-medium whitespace-nowrap lg:px-3.5 lg:text-[13px]'
            }
          >
            <span
              ref={(el) => {
                contentRefs.current[id] = el;
              }}
              style={{
                color: textColor,
                transition: 'color 260ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
              className={
                compact
                  ? 'flex flex-col items-center justify-center gap-[3.5px] leading-none will-change-transform'
                  : 'flex items-center justify-center gap-1.5 leading-none will-change-transform'
              }
            >
              <Icon
                className={
                  compact
                    ? 'h-[17px] w-[17px] shrink-0'
                    : 'h-[14px] w-[14px] shrink-0'
                }
              />
              <span
                className={
                  compact
                    ? 'text-[9px] leading-none font-semibold tracking-[0.01em] min-[375px]:text-[9.5px]'
                    : undefined
                }
              >
                {compact ? compactLabel : label}
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}

export function LiquidGlassNav({
  activeSection,
  onSelect,
  theme,
  onToggleTheme,
  showStars,
  onToggleStars,
  audio,
}: LiquidGlassNavProps) {
  const prefersReduced = useReducedMotion();

  return (
    <>
      {/* Desktop Floating iOS-style 6-Tab Liquid Glass Bottom Bar */}
      <div className="pointer-events-none fixed inset-x-0 bottom-5 z-40 hidden justify-center px-4 md:flex">
        <motion.nav
          aria-label="Primary navigation"
          initial={prefersReduced ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.14, ease: APPLE_EASE }}
          className="ios-liquid-track pointer-events-auto relative flex items-center rounded-full p-1.5"
        >
          <span className="lens-refract-ring" aria-hidden="true" />

          <LiquidGlassPillTrack
            activeTab={activeSection}
            onSelectTab={onSelect}
            theme={theme}
          />

          <span
            aria-hidden="true"
            className="mx-2 h-5 w-px bg-[var(--border-subtle)]"
          />

          {/* Theme Toggle -> Sound Control (immediately right of Theme) -> Celestial Sky Menu */}
          <div className="relative z-10 flex items-center gap-1.5 pr-0.5">
            <ThemeToggle theme={theme} onToggle={onToggleTheme} />
            <AudioControl audio={audio} placement="bottom" />
            <SkyMenuControl
              theme={theme}
              onToggleTheme={onToggleTheme}
              showStars={showStars}
              onToggleStars={onToggleStars}
              placement="bottom"
            />
          </div>
        </motion.nav>
      </div>

      {/* Mobile Minimal Safe-Area Top Bar — unified 36px height across all controls */}
      <header className="mobile-top-safe pointer-events-none fixed inset-x-0 z-40 flex items-center justify-between px-3.5 md:hidden">
        <motion.button
          type="button"
          onClick={() => onSelect('home')}
          initial={prefersReduced ? false : { opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          whileTap={prefersReduced ? undefined : { scale: 0.94 }}
          transition={FOCUS_SPRING}
          className="ios-liquid-track pointer-events-auto relative inline-flex h-9 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-full px-3.5 text-[13px] leading-none font-semibold tracking-[-0.01em] whitespace-nowrap text-[var(--text-primary)]"
          aria-label="Scroll to top — Abhay S"
        >
          <span className="lens-refract-ring" aria-hidden="true" />
          <span className="relative z-10">Abhay S</span>
        </motion.button>

        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.05, ease: APPLE_EASE }}
          className="pointer-events-auto flex items-center gap-1.5"
        >
          <ThemeToggle theme={theme} onToggle={onToggleTheme} className="h-9 w-9" />
          <AudioControl audio={audio} placement="top" className="h-9 w-9" />
          <SkyMenuControl
            theme={theme}
            onToggleTheme={onToggleTheme}
            showStars={showStars}
            onToggleStars={onToggleStars}
            placement="top"
            className="h-9 w-9"
          />
        </motion.div>
      </header>

      {/* Mobile Floating iOS Camera-style 6-Tab Liquid Glass Bottom Dock */}
      <div className="mobile-nav-safe pointer-events-none fixed inset-x-0 z-40 flex justify-center px-2.5 md:hidden">
        <motion.nav
          aria-label="Mobile navigation"
          initial={prefersReduced ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.48, delay: 0.12, ease: APPLE_EASE }}
          className="ios-liquid-track pointer-events-auto relative flex w-full max-w-[420px] items-center rounded-[24px] p-1"
        >
          <span className="lens-refract-ring" aria-hidden="true" />

          <LiquidGlassPillTrack
            activeTab={activeSection}
            onSelectTab={onSelect}
            theme={theme}
            compact
          />
        </motion.nav>
      </div>
    </>
  );
}
