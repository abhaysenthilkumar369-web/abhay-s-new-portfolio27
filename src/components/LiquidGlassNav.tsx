import { motion, useReducedMotion } from 'framer-motion';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { NavSectionId } from '../data/portfolio';
import { NAV_ITEMS } from '../data/portfolio';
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
import { useOpticalInteraction } from './useOpticalInteraction';

const SECTION_ICONS: Record<NavSectionId, (props: OpticalIconProps) => JSX.Element> = {
  home: IconObservatoryHome,
  about: IconApertureAbout,
  research: IconHorizonResearch,
  experience: IconPrismExperience,
  skills: IconMatrixSkills,
  contact: IconSignalContact,
};

interface LiquidGlassNavProps {
  activeSection: NavSectionId;
  onSelect: (id: NavSectionId) => void;
  theme: Theme;
  onToggleTheme: (origin?: ThemeToggleOrigin) => void;
  showStars: boolean;
  onToggleStars: () => void;
  audio: BackgroundAudioState;
}

const FOCUS_SPRING = {
  type: 'spring' as const,
  stiffness: 380,
  damping: 26,
  mass: 0.85,
};

interface DropletRect {
  x: number;
  w: number;
}

function NavButtonRipple({
  id,
  label,
  Icon,
  isActive,
  onSelect,
  onHover,
  compact = false,
}: {
  id: NavSectionId;
  label: string;
  Icon: (props: OpticalIconProps) => JSX.Element;
  isActive: boolean;
  onSelect: (id: NavSectionId) => void;
  onHover?: (id: NavSectionId | null) => void;
  compact?: boolean;
}) {
  const prefersReduced = useReducedMotion();
  const { pressed, rippleNodes, handlers } = useOpticalInteraction<HTMLButtonElement>();

  return (
    <motion.button
      type="button"
      data-nav-id={id}
      data-pressed={pressed}
      onClick={() => onSelect(id)}
      onPointerEnter={onHover ? () => onHover(id) : undefined}
      aria-current={isActive ? 'location' : undefined}
      aria-label={compact && id === 'home' ? 'Home — glide to About' : label}
      whileTap={prefersReduced ? undefined : { scale: 0.9 }}
      transition={FOCUS_SPRING}
      className={
        compact
          ? 'relative z-10 flex h-12 min-w-0 flex-1 cursor-pointer flex-col items-center justify-center gap-1 overflow-hidden rounded-[18px] px-0.5 whitespace-nowrap select-none'
          : 'relative z-10 flex h-10 shrink-0 cursor-pointer items-center gap-2 overflow-hidden rounded-full px-3.5 text-[13px] font-medium whitespace-nowrap select-none'
      }
      {...handlers}
    >
      {rippleNodes}

      {compact ? (
        <>
          <span
            className={`relative z-10 flex items-center justify-center transition-colors duration-200 ${
              isActive
                ? 'text-[var(--accent-ink)]'
                : 'text-[var(--text-secondary)]'
            }`}
          >
            <Icon className="h-[17px] w-[17px]" />
          </span>
          <span
            className={`relative z-10 text-[9.5px] leading-none font-medium tracking-[0.01em] transition-colors duration-200 ${
              isActive
                ? 'text-[var(--text-primary)]'
                : 'text-[var(--text-secondary)]'
            }`}
          >
            {label === 'Experience' ? 'Exp.' : label}
          </span>
        </>
      ) : (
        <span
          className={`relative z-10 flex items-center gap-2 transition-colors duration-200 ${
            isActive
              ? 'text-[var(--text-primary)] dark:text-[#EAF6FF]'
              : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          <span
            className="lens-droplet h-6 w-6 rounded-full"
            data-active={isActive}
          >
            <Icon
              className={`h-[13.5px] w-[13.5px] transition-colors duration-200 ${
                isActive ? 'text-[var(--accent-ink)]' : 'text-current'
              }`}
            />
          </span>
          <span className="whitespace-nowrap">{label}</span>
        </span>
      )}
    </motion.button>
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
  const desktopDockRef = useRef<HTMLDivElement>(null);
  const mobileDockRef = useRef<HTMLElement>(null);
  const dockShell = useOpticalInteraction<HTMLElement>();

  const [hoveredId, setHoveredId] = useState<NavSectionId | null>(null);
  const [desktopRects, setDesktopRects] = useState<Partial<Record<NavSectionId, DropletRect>>>({});
  const [mobileRects, setMobileRects] = useState<Partial<Record<NavSectionId, DropletRect>>>({});

  const measureDock = useCallback(
    (
      container: HTMLElement | null,
      setter: React.Dispatch<React.SetStateAction<Partial<Record<NavSectionId, DropletRect>>>>,
    ) => {
      if (!container) return;
      const baseRect = container.getBoundingClientRect();
      const next: Partial<Record<NavSectionId, DropletRect>> = {};
      container.querySelectorAll<HTMLButtonElement>('[data-nav-id]').forEach((btn) => {
        const id = btn.dataset.navId as NavSectionId | undefined;
        if (!id) return;
        const r = btn.getBoundingClientRect();
        next[id] = { x: r.left - baseRect.left, w: r.width };
      });
      setter(next);
    },
    [],
  );

  useLayoutEffect(() => {
    measureDock(desktopDockRef.current, setDesktopRects);
    measureDock(mobileDockRef.current, setMobileRects);
  }, [activeSection, measureDock]);

  useEffect(() => {
    const onResize = () => {
      measureDock(desktopDockRef.current, setDesktopRects);
      measureDock(mobileDockRef.current, setMobileRects);
    };
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, [measureDock]);

  // On phone, tapping the Home icon glides smoothly into About in Apple Liquid Glass style
  // (tapping the top-left "Abhay S" pill always returns smoothly to the top Hero)
  const handleMobileNavSelect = useCallback(
    (id: NavSectionId) => {
      if (id === 'home') {
        onSelect('about');
        return;
      }
      onSelect(id);
    },
    [onSelect],
  );

  const activeDesktop = desktopRects[activeSection];
  const hoverDesktop = hoveredId ? desktopRects[hoveredId] : null;
  const activeMobile = mobileRects[activeSection];

  const isDark = theme === 'dark';

  return (
    <>
      {/* Desktop Floating Liquid Glass Droplet Dock */}
      <div className="pointer-events-none fixed inset-x-0 bottom-5 z-40 hidden justify-center px-4 md:flex">
        <motion.nav
          aria-label="Primary navigation"
          initial={prefersReduced ? false : { opacity: 0, y: 24, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.58, delay: 0.22, ease: APPLE_EASE }}
          data-pressed={dockShell.pressed}
          className="lens-glass pointer-events-auto relative flex items-center rounded-full px-2 py-1.5"
          onPointerMove={dockShell.handlers.onPointerMove}
          onPointerDown={dockShell.handlers.onPointerDown}
          onPointerUp={dockShell.handlers.onPointerUp}
          onPointerCancel={dockShell.handlers.onPointerCancel}
          onPointerLeave={() => {
            dockShell.handlers.onPointerLeave();
            setHoveredId(null);
          }}
        >
          <span className="lens-refract-ring" aria-hidden="true" />
          <span className="lens-specular" aria-hidden="true" />

          {/* Gooey Merging Glass Droplet Stage (separate from crisp icons/text) */}
          <div ref={desktopDockRef} className="relative flex items-center gap-0.5">
            <div className="gooey-bridge-layer" aria-hidden="true">
              {activeDesktop && (
                <motion.span
                  initial={false}
                  animate={{ x: activeDesktop.x, width: activeDesktop.w }}
                  transition={prefersReduced ? { duration: 0 } : FOCUS_SPRING}
                  className="absolute top-0 left-0 h-10 rounded-full"
                  style={{
                    background: isDark
                      ? 'rgba(125, 211, 252, 0.22)'
                      : 'rgba(16, 22, 32, 0.1)',
                  }}
                />
              )}

              {hoverDesktop && hoveredId !== activeSection && (
                <motion.span
                  initial={false}
                  animate={{
                    x: hoverDesktop.x,
                    width: hoverDesktop.w,
                    opacity: 1,
                    scale: 1,
                  }}
                  exit={{ opacity: 0, scale: 0.85 }}
                  transition={
                    prefersReduced
                      ? { duration: 0 }
                      : { type: 'spring', stiffness: 360, damping: 28, mass: 0.7 }
                  }
                  className="absolute top-0 left-0 h-10 rounded-full"
                  style={{
                    background: isDark
                      ? 'rgba(125, 211, 252, 0.14)'
                      : 'rgba(16, 22, 32, 0.065)',
                  }}
                />
              )}
            </div>

            {NAV_ITEMS.map((item) => (
              <NavButtonRipple
                key={item.id}
                id={item.id}
                label={item.label}
                Icon={SECTION_ICONS[item.id]}
                isActive={activeSection === item.id}
                onSelect={onSelect}
                onHover={setHoveredId}
              />
            ))}
          </div>

          <span
            aria-hidden="true"
            className="mx-2 h-5 w-px bg-[var(--border-subtle)]"
          />

          {/* Theme Toggle + Constellation Sky Menu + Ambient Audio Control */}
          <div className="relative z-10 flex items-center gap-1.5 pr-0.5">
            <ThemeToggle theme={theme} onToggle={onToggleTheme} />
            <SkyMenuControl
              theme={theme}
              onToggleTheme={onToggleTheme}
              showStars={showStars}
              onToggleStars={onToggleStars}
              placement="bottom"
            />
            <AudioControl audio={audio} placement="bottom" />
          </div>
        </motion.nav>
      </div>

      {/* Mobile Minimal Top Bar (Safe-area aware, brand left + crisp control droplets right) */}
      <header className="mobile-top-safe pointer-events-none fixed inset-x-0 z-40 flex items-center justify-between px-3.5 md:hidden">
        <motion.button
          type="button"
          onClick={() => onSelect('home')}
          initial={prefersReduced ? false : { opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          whileTap={prefersReduced ? undefined : { scale: 0.94 }}
          transition={FOCUS_SPRING}
          className="lens-glass pointer-events-auto relative flex h-10 cursor-pointer items-center overflow-hidden rounded-full px-4 text-[13.5px] font-semibold tracking-[-0.01em] whitespace-nowrap text-[var(--text-primary)]"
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
          <SkyMenuControl
            theme={theme}
            onToggleTheme={onToggleTheme}
            showStars={showStars}
            onToggleStars={onToggleStars}
            placement="top"
            className="h-9 w-9"
          />
          <AudioControl audio={audio} placement="top" className="h-9 w-9" />
        </motion.div>
      </header>

      {/* Mobile Floating Bottom Optical Droplet Dock (centered via flex wrapper to prevent transform collisions) */}
      <div className="mobile-nav-safe pointer-events-none fixed inset-x-0 z-40 flex justify-center px-3 md:hidden">
        <motion.nav
          ref={mobileDockRef}
          aria-label="Mobile navigation"
          initial={prefersReduced ? false : { opacity: 0, y: 24, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.18, ease: APPLE_EASE }}
          className="lens-glass pointer-events-auto relative flex w-full max-w-[420px] items-center justify-between rounded-[24px] px-1 py-1"
        >
          <span className="lens-refract-ring" aria-hidden="true" />

          {/* Active droplet indicator */}
          {activeMobile && (
            <motion.span
              aria-hidden="true"
              initial={false}
              animate={{ x: activeMobile.x, width: activeMobile.w }}
              transition={prefersReduced ? { duration: 0 } : FOCUS_SPRING}
              className="nav-pill-surface pointer-events-none absolute top-1 left-0 h-12 rounded-[18px]"
            />
          )}

          {NAV_ITEMS.map((item) => (
            <NavButtonRipple
              key={item.id}
              id={item.id}
              label={item.label}
              Icon={SECTION_ICONS[item.id]}
              isActive={activeSection === item.id}
              onSelect={handleMobileNavSelect}
              compact
            />
          ))}
        </motion.nav>
      </div>
    </>
  );
}
