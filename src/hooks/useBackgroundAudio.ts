import { useCallback, useEffect, useRef, useState } from 'react';

export const AMBIENT_TRACK_SRC = '/assets/aistudio/2_5299040172023786464_7de69c73.m4a';
const DEFAULT_VOLUME = 0.5;

export interface BackgroundAudioState {
  volume: number;
  isMuted: boolean;
  isPlaying: boolean;
  autoplayBlocked: boolean;
  setVolume: (next: number) => void;
  toggleMute: () => void;
  togglePlay: () => void;
}

export function useBackgroundAudio(): BackgroundAudioState {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const lastVolumeRef = useRef<number>(DEFAULT_VOLUME);
  const manualPauseRef = useRef<boolean>(false);

  const [volume, setVolumeState] = useState<number>(DEFAULT_VOLUME);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [autoplayBlocked, setAutoplayBlocked] = useState<boolean>(false);

  // Initialize single shared looping HTMLAudioElement and attempt 50% volume autoplay
  useEffect(() => {
    const audio = new Audio(AMBIENT_TRACK_SRC);
    audio.loop = true;
    audio.preload = 'metadata';
    audio.volume = DEFAULT_VOLUME;
    audio.muted = false;
    audioRef.current = audio;

    const onPlay = () => {
      setIsPlaying(true);
      setAutoplayBlocked(false);
    };
    const onPause = () => setIsPlaying(false);

    audio.addEventListener('play', onPlay);
    audio.addEventListener('pause', onPause);

    let cleanupUnlockListeners: (() => void) | null = null;

    const tryAutoplay = () => {
      const promise = audio.play();
      if (promise !== undefined) {
        promise
          .then(() => {
            setIsPlaying(true);
            setAutoplayBlocked(false);
          })
          .catch(() => {
            // Browser blocked unmuted autoplay — unlock seamlessly on first user gesture
            setIsPlaying(false);
            setAutoplayBlocked(true);

            const unlockOnGesture = (event: Event) => {
              if (manualPauseRef.current) {
                cleanupUnlockListeners?.();
                return;
              }
              const target = event.target as HTMLElement | null;
              if (target?.closest('[data-audio-control="true"]')) {
                return;
              }
              audio
                .play()
                .then(() => {
                  setIsPlaying(true);
                  setAutoplayBlocked(false);
                  cleanupUnlockListeners?.();
                })
                .catch(() => {
                  // Still restricted; user can tap audio control manually
                });
            };

            const events: (keyof WindowEventMap)[] = ['pointerdown', 'touchstart', 'keydown'];
            events.forEach((ev) => window.addEventListener(ev, unlockOnGesture, { passive: true }));

            cleanupUnlockListeners = () => {
              events.forEach((ev) => window.removeEventListener(ev, unlockOnGesture));
              cleanupUnlockListeners = null;
            };
          });
      }
    };

    tryAutoplay();

    return () => {
      cleanupUnlockListeners?.();
      audio.removeEventListener('play', onPlay);
      audio.removeEventListener('pause', onPause);
      audio.pause();
      audio.src = '';
      audioRef.current = null;
    };
  }, []);

  const setVolume = useCallback((nextRaw: number) => {
    const next = Math.min(1, Math.max(0, nextRaw));
    setVolumeState(next);
    if (next > 0) {
      lastVolumeRef.current = next;
    }
    const audio = audioRef.current;
    if (audio) {
      audio.volume = next;
      if (next === 0) {
        audio.muted = true;
        setIsMuted(true);
      } else {
        audio.muted = false;
        setIsMuted(false);
        if (audio.paused && !manualPauseRef.current) {
          audio.play().catch(() => {});
        }
      }
    } else {
      setIsMuted(next === 0);
    }
  }, []);

  const toggleMute = useCallback(() => {
    const audio = audioRef.current;
    setIsMuted((prevMuted) => {
      const nextMuted = !prevMuted;
      if (audio) {
        audio.muted = nextMuted;
        if (!nextMuted) {
          const restoreVol = volume === 0 ? (lastVolumeRef.current || DEFAULT_VOLUME) : volume;
          audio.volume = restoreVol;
          setVolumeState(restoreVol);
          if (audio.paused && !manualPauseRef.current) {
            audio.play().catch(() => {});
          }
        }
      } else if (!nextMuted && volume === 0) {
        setVolumeState(lastVolumeRef.current || DEFAULT_VOLUME);
      }
      return nextMuted;
    });
  }, [volume]);

  const togglePlay = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      manualPauseRef.current = false;
      if (audio.muted) {
        audio.muted = false;
        setIsMuted(false);
      }
      if (audio.volume === 0) {
        const restore = lastVolumeRef.current || DEFAULT_VOLUME;
        audio.volume = restore;
        setVolumeState(restore);
      }
      audio.play().catch(() => {
        setAutoplayBlocked(true);
      });
    } else {
      manualPauseRef.current = true;
      audio.pause();
    }
  }, []);

  return {
    volume,
    isMuted,
    isPlaying,
    autoplayBlocked,
    setVolume,
    toggleMute,
    togglePlay,
  };
}
