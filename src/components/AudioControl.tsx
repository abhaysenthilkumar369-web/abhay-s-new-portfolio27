import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { BackgroundAudioState } from '../hooks/useBackgroundAudio';
import {
  IconAudioHigh,
  IconAudioLow,
  IconAudioMuted,
  IconAudioPause,
  IconAudioPlay,
} from './OpticalIcons';
import { useOpticalInteraction } from './useOpticalInteraction';

interface AudioControlProps {
  audio: BackgroundAudioState;
  placement: 'top' | 'bottom';
  className?: string;
}

export function AudioControl({ audio, placement, className = '' }: AudioControlProps) {
  const { volume, isMuted, isPlaying, setVolume, toggleMute, togglePlay } = audio;
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const hoverTimerRef = useRef<number | null>(null);
  const prefersReduced = useReducedMotion();
  const { pressed, rippleNodes, handlers } = useOpticalInteraction<HTMLButtonElement>();

  const effectivePercent = isMuted ? 0 : Math.round(volume * 100);
  const showMutedIcon = isMuted || volume === 0;

  const closePopover = useCallback(() => setOpen(false), []);

  useEffect(() => {
    if (!open) return;

    const onPointerDown = (event: PointerEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(event.target as Node)) {
        closePopover();
      }
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closePopover();
      }
    };

    document.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, closePopover]);

  useEffect(() => {
    return () => {
      if (hoverTimerRef.current !== null) window.clearTimeout(hoverTimerRef.current);
    };
  }, []);

  const handleDesktopEnter = () => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    if (hoverTimerRef.current !== null) window.clearTimeout(hoverTimerRef.current);
    setOpen(true);
  };

  const handleDesktopLeave = () => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    hoverTimerRef.current = window.setTimeout(() => setOpen(false), 180);
  };

  const handleTriggerClick = () => {
    if (!isPlaying) {
      togglePlay();
      setOpen(true);
      return;
    }
    setOpen((prev) => !prev);
  };

  // Placed directly right of ThemeToggle (left of SkyMenuControl on mobile),
  // so -right-[42px] aligns the popover flush with the top-right screen margin.
  const popoverPosition =
    placement === 'top'
      ? 'top-[calc(100%+12px)] -right-[42px] origin-top-right'
      : 'bottom-[calc(100%+14px)] right-0 origin-bottom-right';

  const SpeakerIcon = showMutedIcon
    ? IconAudioMuted
    : volume < 0.45
      ? IconAudioLow
      : IconAudioHigh;

  return (
    <div
      ref={wrapRef}
      data-audio-control="true"
      className="relative inline-flex shrink-0 items-center"
      onPointerEnter={handleDesktopEnter}
      onPointerLeave={handleDesktopLeave}
    >
      <motion.button
        type="button"
        data-audio-control="true"
        data-pressed={pressed}
        onClick={handleTriggerClick}
        aria-label={
          showMutedIcon
            ? 'Sound muted — open volume controls'
            : `Sound volume ${effectivePercent}% — open volume controls`
        }
        aria-expanded={open}
        aria-haspopup="dialog"
        whileHover={prefersReduced ? undefined : { scale: 1.07 }}
        whileTap={prefersReduced ? undefined : { scale: 0.9 }}
        transition={{ type: 'spring', stiffness: 400, damping: 26, mass: 0.85 }}
        className={`lens-droplet h-9 w-9 shrink-0 cursor-pointer overflow-hidden rounded-full text-[var(--text-primary)] ${className}`}
        {...handlers}
      >
        <span className="lens-specular" aria-hidden="true" />
        {rippleNodes}

        <span
          className={`relative z-10 flex items-center justify-center transition-colors duration-200 ${
            showMutedIcon || !isPlaying
              ? 'text-[var(--text-secondary)]'
              : 'text-[var(--accent-ink)]'
          }`}
        >
          <SpeakerIcon className="h-[16px] w-[16px]" />
        </span>
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-label="Ambient audio volume controls"
            data-audio-control="true"
            initial={
              prefersReduced
                ? { opacity: 0 }
                : {
                    opacity: 0,
                    scale: 0.92,
                    y: placement === 'top' ? -8 : 8,
                  }
            }
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={
              prefersReduced
                ? { opacity: 0 }
                : {
                    opacity: 0,
                    scale: 0.94,
                    y: placement === 'top' ? -6 : 6,
                  }
            }
            transition={{ type: 'spring', stiffness: 420, damping: 28, mass: 0.82 }}
            className={`lens-glass absolute ${popoverPosition} z-50 w-[232px] max-w-[calc(100vw-28px)] rounded-[22px] p-3.5`}
          >
            <span className="lens-refract-ring" aria-hidden="true" />

            <div className="relative z-10 flex flex-col gap-3">
              {/* Top row: Label + live numeric readout */}
              <div className="flex items-center justify-between gap-2">
                <span className="text-[12px] font-semibold tracking-[0.01em] text-[var(--text-primary)]">
                  Sound
                </span>
                <span className="font-mono-tech text-[11.5px] font-medium text-[var(--text-secondary)]">
                  {showMutedIcon ? 'Muted' : `${effectivePercent}%`}
                </span>
              </div>

              {/* Volume range slider */}
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  data-audio-control="true"
                  onClick={toggleMute}
                  aria-label={showMutedIcon ? 'Unmute audio' : 'Mute audio'}
                  className="lens-droplet flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-[var(--text-primary)] transition-transform active:scale-90"
                >
                  <SpeakerIcon className="h-[14.5px] w-[14.5px]" />
                </button>

                <input
                  type="range"
                  min={0}
                  max={100}
                  step={1}
                  value={effectivePercent}
                  aria-label="Volume level"
                  onChange={(e) => setVolume(Number(e.target.value) / 100)}
                  style={
                    {
                      '--slider-pct': `${effectivePercent}%`,
                    } as React.CSSProperties
                  }
                  className="glass-volume-slider h-6 w-full cursor-pointer"
                />
              </div>

              {/* Action row: Play/Pause + Mute toggle */}
              <div className="flex items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-2.5">
                <button
                  type="button"
                  data-audio-control="true"
                  onClick={togglePlay}
                  className="flex h-9 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[var(--droplet-fill)] px-3 text-[12px] font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--droplet-active)] active:scale-95"
                >
                  {isPlaying ? (
                    <>
                      <IconAudioPause className="h-3.5 w-3.5" />
                      <span>Pause</span>
                    </>
                  ) : (
                    <>
                      <IconAudioPlay className="h-3.5 w-3.5" />
                      <span>Play</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  data-audio-control="true"
                  onClick={toggleMute}
                  className={`flex h-9 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full px-3 text-[12px] font-medium transition-colors active:scale-95 ${
                    showMutedIcon
                      ? 'bg-[var(--accent-soft)] text-[var(--accent-ink)] ring-1 ring-[var(--accent-border)]'
                      : 'bg-[var(--droplet-fill)] text-[var(--text-primary)] hover:bg-[var(--droplet-active)]'
                  }`}
                >
                  <span>{showMutedIcon ? 'Unmute' : 'Mute'}</span>
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
