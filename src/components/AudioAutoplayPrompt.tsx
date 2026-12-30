import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useState } from 'react';
import type { BackgroundAudioState } from '../hooks/useBackgroundAudio';
import { IconAudioHigh, IconOpticalClose } from './OpticalIcons';

interface AudioAutoplayPromptProps {
  audio: BackgroundAudioState;
}

/**
 * Subtle frosted Apple-glass pill shown only when the browser blocks
 * unmuted autoplay on initial load. Dismisses instantly on tap or playback.
 */
export function AudioAutoplayPrompt({ audio }: AudioAutoplayPromptProps) {
  const { autoplayBlocked, isPlaying, togglePlay } = audio;
  const [dismissed, setDismissed] = useState(false);
  const prefersReduced = useReducedMotion();

  const visible = autoplayBlocked && !isPlaying && !dismissed;

  return (
    <AnimatePresence>
      {visible && (
        <div
          key="autoplay-sound-prompt"
          className="pointer-events-none fixed inset-x-0 bottom-[calc(5.3rem+env(safe-area-inset-bottom))] z-40 flex justify-center px-4 md:inset-x-auto md:bottom-5 md:left-5 md:justify-start md:px-0"
        >
          <motion.div
            data-audio-control="true"
            initial={
              prefersReduced
                ? { opacity: 0 }
                : { opacity: 0, y: 12, scale: 0.94 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              prefersReduced
                ? { opacity: 0 }
                : { opacity: 0, y: 8, scale: 0.95 }
            }
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            className="pointer-events-auto"
          >
            <div className="lens-glass relative flex items-center gap-1 rounded-full py-1 pr-1 pl-1.5">
              <span className="lens-refract-ring" aria-hidden="true" />

              <button
                type="button"
                data-audio-control="true"
                onClick={togglePlay}
                className="relative z-10 flex h-8 cursor-pointer items-center gap-2 rounded-full pr-2.5 pl-1 text-[12px] font-medium whitespace-nowrap text-[var(--text-primary)] transition-colors hover:text-[var(--accent-ink)]"
              >
                <span className="lens-droplet h-6 w-6 rounded-full text-[var(--accent-ink)]">
                  <IconAudioHigh className="h-[13px] w-[13px]" />
                </span>
                <span>Enable sound</span>
              </button>

              <button
                type="button"
                data-audio-control="true"
                onClick={() => setDismissed(true)}
                aria-label="Dismiss sound prompt"
                className="relative z-10 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-[var(--text-tertiary)] transition-colors hover:bg-[var(--droplet-fill)] hover:text-[var(--text-primary)]"
              >
                <IconOpticalClose className="h-3.5 w-3.5" />
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
