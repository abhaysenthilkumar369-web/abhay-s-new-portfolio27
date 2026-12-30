import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { PROFILE } from '../data/portfolio';
import type { Theme } from '../hooks/useTheme';
import { IconOpticalClose, IconOpticalExpand } from './OpticalIcons';
import { useOpticalInteraction } from './useOpticalInteraction';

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
  const { pressed, rippleNodes, handlers } = useOpticalInteraction<HTMLButtonElement>();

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
    theme === 'dark' ? 'rgba(5, 8, 13, 0.84)' : 'rgba(10, 14, 22, 0.62)';

  return (
    <>
      <div className="group/aperture relative inline-flex items-center justify-center">
        {/* Refined Apple-grade frosted glass portrait frame */}
        <motion.button
          ref={triggerRef}
          type="button"
          onClick={openPreview}
          data-pressed={pressed}
          aria-label="Expand profile picture preview"
          aria-haspopup="dialog"
          aria-expanded={isOpen}
          whileHover={prefersReduced ? undefined : { scale: 1.015, y: -2 }}
          whileTap={prefersReduced ? undefined : { scale: 0.968 }}
          transition={{ type: 'spring', stiffness: 380, damping: 28, mass: 0.85 }}
          className="lens-glass group relative block aspect-[4/5] w-[min(68vw,248px)] cursor-zoom-in overflow-hidden rounded-[32px] p-2 sm:w-[276px] sm:rounded-[36px] lg:w-[308px]"
          {...handlers}
        >
          <span className="lens-refract-ring" aria-hidden="true" />

          <div className="relative h-full w-full overflow-hidden rounded-[22px] bg-[var(--surface)] sm:rounded-[26px]">
            <img
              src={PROFILE.profileImage}
              alt="Abhay S portrait photograph"
              width={308}
              height={385}
              loading="eager"
              decoding="async"
              {...({ fetchpriority: 'high' } as Record<string, string>)}
              className="h-full w-full object-cover object-[50%_18%] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] [@media(hover:hover)]:group-hover:scale-[1.035]"
            />

            {/* Optical inner depth vignette */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'linear-gradient(to top, rgba(8,11,16,0.32) 0%, transparent 32%)',
              }}
            />

            {rippleNodes}

            {/* Quiet hover expand cue inside droplet */}
            <span
              aria-hidden="true"
              className="lens-droplet pointer-events-none absolute right-3 bottom-3 h-9 w-9 rounded-full text-white opacity-90 backdrop-blur-md transition-opacity duration-200 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100"
              style={{
                backgroundColor: 'rgba(10, 15, 23, 0.56)',
              }}
            >
              <IconOpticalExpand className="h-4 w-4" />
            </span>
          </div>

          <span className="lens-specular" aria-hidden="true" />
        </motion.button>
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
                {/* Optical Glass Close Droplet */}
                <motion.button
                  ref={closeBtnRef}
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation();
                    closePreview();
                  }}
                  aria-label="Close profile picture preview"
                  initial={prefersReduced ? { opacity: 1 } : { opacity: 0, scale: 0.88 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.88 }}
                  whileTap={prefersReduced ? undefined : { scale: 0.9 }}
                  transition={{ type: 'spring', stiffness: 380, damping: 26 }}
                  className="lens-droplet absolute top-5 right-5 z-10 h-11 w-11 cursor-pointer rounded-full text-white/95 sm:top-7 sm:right-7"
                  style={{ backgroundColor: 'rgba(14, 20, 30, 0.62)' }}
                >
                  <IconOpticalClose className="h-[18px] w-[18px]" />
                </motion.button>

                {/* Fluidly expanded optical lens portrait */}
                <motion.div
                  onClick={(event) => event.stopPropagation()}
                  initial={
                    prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.84, y: 14 }
                  }
                  animate={
                    prefersReduced ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }
                  }
                  exit={
                    prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.88, y: 8 }
                  }
                  transition={
                    prefersReduced
                      ? { duration: 0.12 }
                      : {
                          type: 'spring',
                          stiffness: 340,
                          damping: 26,
                          mass: 0.8,
                        }
                  }
                  className="lens-glass relative aspect-[4/5] w-[min(84vw,70svh,400px)] overflow-hidden rounded-[34px] p-2.5 shadow-[0_32px_90px_-18px_rgba(0,0,0,0.8)]"
                  style={{ willChange: 'transform, opacity' }}
                >
                  <span className="lens-refract-ring" aria-hidden="true" />
                  <div className="relative h-full w-full overflow-hidden rounded-[25px] bg-[#0B0F17]">
                    <img
                      src={PROFILE.profileImage}
                      alt="Abhay S portrait photograph expanded"
                      width={400}
                      height={500}
                      className="h-full w-full select-none object-cover object-[50%_18%]"
                      draggable={false}
                    />
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </>
  );
}
