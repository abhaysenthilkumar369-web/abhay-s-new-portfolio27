import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import type { Theme, ThemeToggleOrigin } from '../hooks/useTheme';
import { IconPhotosphereSun, IconTerminatorMoon } from './OpticalIcons';
import { useOpticalInteraction } from './useOpticalInteraction';

interface ThemeToggleProps {
  theme: Theme;
  onToggle: (origin?: ThemeToggleOrigin) => void;
  className?: string;
}

export function ThemeToggle({ theme, onToggle, className = '' }: ThemeToggleProps) {
  const isDark = theme === 'dark';
  const prefersReduced = useReducedMotion();
  const { pressed, rippleNodes, handlers } = useOpticalInteraction<HTMLButtonElement>();

  const handleToggleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    onToggle({
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    });
  };

  return (
    <motion.button
      type="button"
      onClick={handleToggleClick}
      data-pressed={pressed}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      aria-pressed={isDark}
      whileHover={prefersReduced ? undefined : { scale: 1.07 }}
      whileTap={prefersReduced ? undefined : { scale: 0.9 }}
      transition={{ type: 'spring', stiffness: 400, damping: 26, mass: 0.85 }}
      className={`lens-droplet h-9 w-9 shrink-0 cursor-pointer overflow-hidden rounded-full text-[var(--text-primary)] ${className}`}
      {...handlers}
    >
      <span className="lens-specular" aria-hidden="true" />
      {rippleNodes}

      <AnimatePresence mode="wait" initial={false}>
        {isDark ? (
          <motion.span
            key="moon"
            initial={
              prefersReduced ? { opacity: 1 } : { opacity: 0, rotate: -65, scale: 0.6 }
            }
            animate={{ opacity: 1, rotate: 0, scale: 1 }}
            exit={
              prefersReduced ? { opacity: 0 } : { opacity: 0, rotate: 65, scale: 0.6 }
            }
            transition={{ type: 'spring', stiffness: 380, damping: 24 }}
            className="relative z-10 flex items-center justify-center text-[#7DD3FC]"
          >
            <IconTerminatorMoon className="h-[16px] w-[16px]" />
          </motion.span>
        ) : (
          <motion.span
            key="sun"
            initial={
              prefersReduced ? { opacity: 1 } : { opacity: 0, rotate: 65, scale: 0.6 }
            }
            animate={{ opacity: 1, rotate: 0, scale: 1 }}
            exit={
              prefersReduced ? { opacity: 0 } : { opacity: 0, rotate: -65, scale: 0.6 }
            }
            transition={{ type: 'spring', stiffness: 380, damping: 24 }}
            className="relative z-10 flex items-center justify-center text-[#101620]"
          >
            <IconPhotosphereSun className="h-[16px] w-[16px]" />
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  );
}
