import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Moon, Sun } from 'lucide-react';
import { useState } from 'react';
import type { Theme } from '../hooks/useTheme';

interface ThemeToggleProps {
  theme: Theme;
  onToggle: () => void;
  className?: string;
}

export function ThemeToggle({ theme, onToggle, className = '' }: ThemeToggleProps) {
  const isDark = theme === 'dark';
  const prefersReduced = useReducedMotion();
  const [pulseKey, setPulseKey] = useState(0);

  const handleClick = () => {
    setPulseKey((k) => k + 1);
    onToggle();
  };

  return (
    <motion.button
      type="button"
      onClick={handleClick}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to obsidian dark mode'}
      aria-pressed={isDark}
      whileHover={prefersReduced ? undefined : { scale: 1.08 }}
      whileTap={prefersReduced ? undefined : { scale: 0.86 }}
      transition={{ type: 'spring', stiffness: 520, damping: 24 }}
      className={`relative flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-full text-[var(--text-primary)] transition-colors duration-200 hover:bg-black/5 dark:hover:bg-white/10 ${className}`}
    >
      {/* Crisp Ice Blue micro click ripple — GPU transform + opacity only */}
      <AnimatePresence>
        {!prefersReduced && pulseKey > 0 && (
          <motion.span
            key={pulseKey}
            aria-hidden="true"
            initial={{ scale: 0.3, opacity: 0.55 }}
            animate={{ scale: 1.8, opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-none absolute inset-0 rounded-full bg-[#7DD3FC]/45"
          />
        )}
      </AnimatePresence>

      <AnimatePresence mode="wait" initial={false}>
        {isDark ? (
          <motion.span
            key="moon"
            initial={
              prefersReduced
                ? { opacity: 1 }
                : { opacity: 0, rotate: -70, scale: 0.55 }
            }
            animate={{ opacity: 1, rotate: 0, scale: 1 }}
            exit={
              prefersReduced
                ? { opacity: 0 }
                : { opacity: 0, rotate: 70, scale: 0.55 }
            }
            transition={{
              type: 'spring',
              stiffness: 420,
              damping: 22,
            }}
            className="relative z-10 flex items-center justify-center text-[#7DD3FC]"
          >
            <Moon className="h-[15px] w-[15px]" strokeWidth={1.9} />
          </motion.span>
        ) : (
          <motion.span
            key="sun"
            initial={
              prefersReduced
                ? { opacity: 1 }
                : { opacity: 0, rotate: 70, scale: 0.55 }
            }
            animate={{ opacity: 1, rotate: 0, scale: 1 }}
            exit={
              prefersReduced
                ? { opacity: 0 }
                : { opacity: 0, rotate: -70, scale: 0.55 }
            }
            transition={{
              type: 'spring',
              stiffness: 420,
              damping: 22,
            }}
            className="relative z-10 flex items-center justify-center text-[#111111]"
          >
            <Sun className="h-[15px] w-[15px]" strokeWidth={1.9} />
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  );
}
