import { motion, useReducedMotion } from 'framer-motion';
import { Award, Cpu, Home, Mail, Telescope, User } from 'lucide-react';
import { useState } from 'react';
import type { NavSectionId } from '../data/portfolio';
import { NAV_ITEMS } from '../data/portfolio';
import type { Theme } from '../hooks/useTheme';
import { APPLE_EASE } from './SectionReveal';
import { ThemeToggle } from './ThemeToggle';

const SECTION_ICONS: Record<NavSectionId, typeof Home> = {
  home: Home,
  about: User,
  research: Telescope,
  experience: Award,
  skills: Cpu,
  contact: Mail,
};

interface LiquidGlassNavProps {
  activeSection: NavSectionId;
  onSelect: (id: NavSectionId) => void;
  theme: Theme;
  onToggleTheme: () => void;
}

const SPRING_PILL = {
  type: 'spring' as const,
  stiffness: 420,
  damping: 32,
  mass: 0.74,
};

export function LiquidGlassNav({
  activeSection,
  onSelect,
  theme,
  onToggleTheme,
}: LiquidGlassNavProps) {
  const prefersReduced = useReducedMotion();
  const [popCounts, setPopCounts] = useState<Partial<Record<NavSectionId, number>>>({});

  const handleSelect = (id: NavSectionId) => {
    setPopCounts((prev) => ({ ...prev, [id]: (prev[id] ?? 0) + 1 }));
    onSelect(id);
  };

  return (
    <>
      {/* Desktop Floating Liquid Glass Bottom Dock */}
      <div className="pointer-events-none fixed inset-x-0 bottom-5 z-40 hidden justify-center px-4 md:flex">
        <motion.nav
          aria-label="Primary navigation"
          initial={prefersReduced ? false : { opacity: 0, y: 26, scale: 0.94 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.56, delay: 0.24, ease: APPLE_EASE }}
          className="liquid-glass pointer-events-auto flex items-center gap-0.5 rounded-full px-1.5 py-1.5"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = SECTION_ICONS[item.id];
            const isActive = activeSection === item.id;
            const popKey = popCounts[item.id] ?? 0;

            return (
              <motion.button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                aria-current={isActive ? 'location' : undefined}
                whileTap={prefersReduced ? undefined : { scale: 0.92 }}
                transition={{ type: 'spring', stiffness: 520, damping: 28 }}
                className="relative flex h-9 cursor-pointer items-center justify-center rounded-full px-3.5 text-[13px] font-medium whitespace-nowrap select-none"
              >
                {isActive && (
                  <motion.span
                    layoutId="desktop-nav-active-pill"
                    transition={prefersReduced ? { duration: 0 } : SPRING_PILL}
                    className="nav-pill-surface absolute inset-0 rounded-full"
                  />
                )}

                <motion.span
                  className={`relative z-10 flex items-center gap-1.5 transition-colors duration-200 ${
                    isActive
                      ? 'text-[var(--text-primary)] dark:text-[#7DD3FC]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                  animate={
                    prefersReduced
                      ? { opacity: isActive ? 1 : 0.78 }
                      : {
                          opacity: isActive ? 1 : 0.76,
                          x: isActive ? 0 : -1,
                        }
                  }
                  initial={false}
                  transition={{ duration: prefersReduced ? 0 : 0.24, ease: APPLE_EASE }}
                >
                  <motion.span
                    key={popKey}
                    className="flex items-center justify-center"
                    initial={
                      prefersReduced || popKey === 0
                        ? false
                        : { scale: 0.72, rotate: -10 }
                    }
                    animate={
                      prefersReduced
                        ? undefined
                        : { scale: isActive ? 1 : 0.92, rotate: 0 }
                    }
                    transition={{
                      type: 'spring',
                      stiffness: 500,
                      damping: 20,
                    }}
                  >
                    <Icon
                      className="h-[14px] w-[14px]"
                      strokeWidth={isActive ? 2.15 : 1.75}
                    />
                  </motion.span>
                  <span>{item.label}</span>
                </motion.span>
              </motion.button>
            );
          })}

          <span
            aria-hidden="true"
            className="mx-1 h-4 w-px bg-[var(--border-subtle)]"
          />

          <ThemeToggle theme={theme} onToggle={onToggleTheme} />
        </motion.nav>
      </div>

      {/* Mobile Top Minimal Bar */}
      <header className="pointer-events-none fixed inset-x-0 top-3 z-40 flex items-center justify-between px-4 md:hidden">
        <motion.button
          type="button"
          onClick={() => handleSelect('home')}
          initial={prefersReduced ? false : { opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          whileTap={prefersReduced ? undefined : { scale: 0.94 }}
          transition={{ duration: 0.45, ease: APPLE_EASE }}
          className="liquid-glass pointer-events-auto flex h-10 cursor-pointer items-center gap-2 rounded-full px-3.5 text-[13px] font-semibold tracking-tight text-[var(--text-primary)]"
          aria-label="Scroll to top — Abhay S"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-[#7DD3FC]" aria-hidden="true" />
          <span>Abhay S</span>
        </motion.button>

        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.05, ease: APPLE_EASE }}
          className="liquid-glass pointer-events-auto flex h-10 w-10 items-center justify-center rounded-full"
        >
          <ThemeToggle theme={theme} onToggle={onToggleTheme} />
        </motion.div>
      </header>

      {/* Mobile Floating Bottom Liquid Glass Dock */}
      <motion.nav
        aria-label="Mobile navigation"
        initial={prefersReduced ? false : { opacity: 0, y: 28, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.52, delay: 0.2, ease: APPLE_EASE }}
        className="mobile-nav-safe liquid-glass fixed left-1/2 z-40 flex w-[calc(100%-24px)] max-w-[420px] -translate-x-1/2 items-center justify-between rounded-[24px] px-1.5 py-1.5 md:hidden"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = SECTION_ICONS[item.id];
          const isActive = activeSection === item.id;
          const popKey = popCounts[item.id] ?? 0;

          return (
            <motion.button
              key={item.id}
              type="button"
              onClick={() => handleSelect(item.id)}
              aria-current={isActive ? 'location' : undefined}
              aria-label={item.label}
              whileTap={prefersReduced ? undefined : { scale: 0.88 }}
              transition={{ type: 'spring', stiffness: 520, damping: 26 }}
              className="relative flex h-12 flex-1 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-[18px] select-none"
            >
              {isActive && (
                <motion.span
                  layoutId="mobile-nav-active-pill"
                  transition={prefersReduced ? { duration: 0 } : SPRING_PILL}
                  className="nav-pill-surface absolute inset-0 rounded-[18px]"
                />
              )}

              <motion.span
                className={`relative z-10 flex flex-col items-center justify-center gap-0.5 ${
                  isActive
                    ? 'text-[var(--text-primary)] dark:text-[#7DD3FC]'
                    : 'text-[var(--text-secondary)]'
                }`}
                animate={
                  prefersReduced
                    ? { opacity: isActive ? 1 : 0.76 }
                    : {
                        opacity: isActive ? 1 : 0.72,
                        y: isActive ? -0.5 : 0,
                      }
                }
                initial={false}
                transition={{ duration: prefersReduced ? 0 : 0.22, ease: APPLE_EASE }}
              >
                <motion.span
                  key={popKey}
                  initial={
                    prefersReduced || popKey === 0 ? false : { scale: 0.7 }
                  }
                  animate={{ scale: isActive ? 1.04 : 0.96 }}
                  transition={{ type: 'spring', stiffness: 520, damping: 20 }}
                  className="flex items-center justify-center"
                >
                  <Icon
                    className="h-[17px] w-[17px]"
                    strokeWidth={isActive ? 2.15 : 1.7}
                  />
                </motion.span>
                <span className="text-[10px] leading-none font-medium tracking-[0.01em]">
                  {item.label === 'Experience' ? 'Exp.' : item.label}
                </span>
              </motion.span>
            </motion.button>
          );
        })}
      </motion.nav>
    </>
  );
}
