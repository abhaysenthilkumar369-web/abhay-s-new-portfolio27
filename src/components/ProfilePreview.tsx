import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Expand, X } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { PROFILE } from '../data/portfolio';
import type { Theme } from '../hooks/useTheme';

interface ProfilePreviewProps {
  theme: Theme;
}

const HISTORY_STATE_KEY = 'abhayProfilePreviewOpen';

export function ProfilePreview({ theme }: ProfilePreviewProps) {
  const [isOpen, setIsOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const pushedHistoryRef = useRef(false);
  const closingViaPopStateRef = useRef(false);
  const prefersReduced = useReducedMotion();

  const openPreview = useCallback(() => {
    setIsOpen(true);
    try {
      if (!pushedHistoryRef.current) {
        window.history.pushState({ [HISTORY_STATE_KEY]: true }, '');
        pushedHistoryRef.current = true;
      }
    } catch {
      // Ignore History API restrictions
    }
  }, []);

  const closePreview = useCallback(() => {
    setIsOpen(false);
    if (pushedHistoryRef.current && !closingViaPopStateRef.current) {
      pushedHistoryRef.current = false;
      try {
        if (window.history.state && window.history.state[HISTORY_STATE_KEY]) {
          window.history.back();
        }
      } catch {
        // Ignore History API restrictions
      }
    }
    closingViaPopStateRef.current = false;
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    const { body, documentElement } = document;
    const previousOverflow = body.style.overflow;
    const previousPaddingRight = body.style.paddingRight;
    const scrollbarWidth = window.innerWidth - documentElement.clientWidth;

    body.style.overflow = 'hidden';
    if (scrollbarWidth > 0) {
      body.style.paddingRight = `${scrollbarWidth}px`;
    }

    const focusTimer = window.setTimeout(() => {
      closeBtnRef.current?.focus({ preventScroll: true });
    }, 30);

    return () => {
      window.clearTimeout(focusTimer);
      body.style.overflow = previousOverflow;
      body.style.paddingRight = previousPaddingRight;
      triggerRef.current?.focus({ preventScroll: true });
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closePreview();
      }
    };

    const onPopState = () => {
      closingViaPopStateRef.current = true;
      pushedHistoryRef.current = false;
      setIsOpen(false);
      closingViaPopStateRef.current = false;
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('popstate', onPopState);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('popstate', onPopState);
    };
  }, [isOpen, closePreview]);

  const backdropBg =
    theme === 'dark' ? 'rgba(4, 6, 10, 0.84)' : 'rgba(10, 12, 16, 0.62)';

  return (
    <>
      <div className="group/avatar relative inline-flex items-center justify-center">
        {/* Subtle concentric rounded-rectangle hairline frame */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -inset-2 rounded-[30px] border border-[var(--border-subtle)] opacity-80 sm:rounded-[34px]"
        />

        {/* Curvy Rectangle (Squircle) Portrait Button */}
        <motion.button
          ref={triggerRef}
          type="button"
          onClick={openPreview}
          aria-label="Expand profile picture preview"
          aria-haspopup="dialog"
          aria-expanded={isOpen}
          whileHover={prefersReduced ? undefined : { scale: 1.022 }}
          whileTap={prefersReduced ? undefined : { scale: 0.97 }}
          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
          className="group relative block h-[144px] w-[116px] cursor-zoom-in overflow-hidden rounded-[24px] border border-[var(--border-strong)] bg-[var(--surface)] shadow-[0_14px_34px_-14px_rgba(0,0,0,0.22)] focus-visible:ring-2 focus-visible:ring-[#7DD3FC] focus-visible:ring-offset-4 focus-visible:ring-offset-[var(--bg)] focus-visible:outline-none sm:h-[164px] sm:w-[132px] sm:rounded-[26px] md:h-[178px] md:w-[144px] md:rounded-[28px]"
        >
          <img
            src={PROFILE.profileImage}
            alt="Abhay S portrait photograph"
            width={144}
            height={178}
            loading="eager"
            decoding="async"
            fetchPriority="high"
            className="h-full w-full object-cover object-[50%_20%] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] [@media(hover:hover)]:group-hover:scale-[1.04]"
          />

          {/* Subtle interactive cue on hover (desktop only) */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 hidden items-center justify-center bg-black/22 opacity-0 transition-opacity duration-200 [@media(hover:hover)]:flex [@media(hover:hover)]:group-hover:opacity-100"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-black/50 text-white">
              <Expand className="h-3.5 w-3.5" strokeWidth={2} />
            </span>
          </span>
        </motion.button>

        {/* Minimal corner indicator showing tap-to-expand */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -right-1 -bottom-1 flex h-6 w-6 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] shadow-sm"
        >
          <Expand className="h-2.5 w-2.5" strokeWidth={2} />
        </span>
      </div>

      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {isOpen && (
              <motion.div
                key="profile-preview-overlay"
                role="dialog"
                aria-modal="true"
                aria-label="Expanded profile photograph of Abhay S"
                onClick={closePreview}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{
                  duration: prefersReduced ? 0.12 : 0.28,
                  ease: [0.22, 1, 0.36, 1],
                }}
                style={{
                  backgroundColor: backdropBg,
                  touchAction: 'manipulation',
                }}
                className="preview-scrim fixed inset-0 z-[100] flex items-center justify-center p-6 sm:p-10"
              >
                {/* Close button in top-right corner */}
                <motion.button
                  ref={closeBtnRef}
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation();
                    closePreview();
                  }}
                  aria-label="Close profile picture preview"
                  initial={prefersReduced ? { opacity: 1 } : { opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.9 }}
                  transition={{
                    duration: prefersReduced ? 0.1 : 0.22,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="absolute top-5 right-5 z-10 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-black/45 text-white/90 transition-colors duration-200 hover:bg-black/65 hover:text-white focus-visible:ring-2 focus-visible:ring-[#7DD3FC] focus-visible:outline-none sm:top-7 sm:right-7"
                >
                  <X className="h-[18px] w-[18px]" strokeWidth={1.9} />
                </motion.button>

                {/* Centered curvy-rectangle expanded photograph — transform + opacity ONLY */}
                <motion.div
                  onClick={(event) => event.stopPropagation()}
                  initial={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.82, y: 12 }}
                  animate={prefersReduced ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }}
                  exit={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.86, y: 8 }}
                  transition={
                    prefersReduced
                      ? { duration: 0.12 }
                      : {
                          type: 'spring',
                          stiffness: 340,
                          damping: 26,
                          mass: 0.78,
                        }
                  }
                  className="relative aspect-[4/5] w-[min(82vw,68svh,380px)] overflow-hidden rounded-[30px] border border-white/20 shadow-[0_32px_84px_-16px_rgba(0,0,0,0.7)] sm:rounded-[34px]"
                  style={{ willChange: 'transform, opacity' }}
                >
                  <img
                    src={PROFILE.profileImage}
                    alt="Abhay S portrait photograph expanded"
                    width={380}
                    height={475}
                    className="h-full w-full select-none object-cover object-[50%_20%]"
                    draggable={false}
                  />
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </>
  );
}
