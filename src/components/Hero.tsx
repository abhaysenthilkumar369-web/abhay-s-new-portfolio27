import { motion, useReducedMotion } from 'framer-motion';
import { ArrowDownRight, Download } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { PROFILE } from '../data/portfolio';
import type { Theme } from '../hooks/useTheme';
import { GravitationalLensingBg } from './GravitationalLensingBg';
import { ProfilePreview } from './ProfilePreview';
import { APPLE_EASE } from './SectionReveal';

interface HeroProps {
  theme: Theme;
  onContactClick: () => void;
}

export function Hero({ theme, onContactClick }: HeroProps) {
  const prefersReduced = useReducedMotion();
  const bgParallaxRef = useRef<HTMLDivElement>(null);
  const contentParallaxRef = useRef<HTMLDivElement>(null);

  // Feather-light GPU scroll parallax (desktop non-touch only, zero React re-renders)
  useEffect(() => {
    if (prefersReduced) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

    let rafId = 0;

    const applyParallax = () => {
      const y = window.scrollY;
      if (y <= window.innerHeight * 1.15) {
        if (bgParallaxRef.current) {
          bgParallaxRef.current.style.transform = `translate3d(0, ${y * 0.16}px, 0)`;
        }
        if (contentParallaxRef.current) {
          const progress = Math.min(1, y / (window.innerHeight * 0.8));
          contentParallaxRef.current.style.transform = `translate3d(0, ${y * 0.06}px, 0)`;
          contentParallaxRef.current.style.opacity = `${1 - progress * 0.35}`;
        }
      }
      rafId = 0;
    };

    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(applyParallax);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [prefersReduced]);

  const itemMotion = (delay: number) =>
    prefersReduced
      ? {}
      : {
          initial: { opacity: 0, y: 16 },
          animate: { opacity: 1, y: 0 },
          transition: {
            duration: 0.62,
            delay,
            ease: APPLE_EASE,
          },
        };

  return (
    <section
      id="home"
      aria-label="Introduction"
      className="relative flex min-h-[100svh] flex-col items-center justify-center px-5 pt-20 pb-24 sm:px-8 md:pt-12 md:pb-24"
    >
      <GravitationalLensingBg parallaxRef={bgParallaxRef} />

      <div
        ref={contentParallaxRef}
        className="mx-auto flex w-full max-w-4xl flex-col items-center text-center"
      >
        {/* Curvy-rectangle interactive portrait with spring opening */}
        <motion.div
          {...(prefersReduced
            ? {}
            : {
                initial: { opacity: 0, scale: 0.88, y: 16 },
                animate: { opacity: 1, scale: 1, y: 0 },
                transition: {
                  type: 'spring',
                  stiffness: 280,
                  damping: 26,
                  mass: 0.9,
                },
              })}
          className="mb-6 sm:mb-7"
        >
          <ProfilePreview theme={theme} />
        </motion.div>

        {/* Institution Eyebrow */}
        <motion.div
          {...itemMotion(0.08)}
          className="mb-4 inline-flex max-w-full items-center gap-2.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-glass-strong)] px-3.5 py-2 sm:rounded-full sm:py-1.5"
        >
          <span className="flex h-5 w-5 shrink-0 items-center justify-center overflow-hidden rounded-md bg-white p-[1px] ring-1 ring-black/10">
            <img
              src={PROFILE.logos.bmc}
              alt="Bharata Mata College emblem"
              width={20}
              height={27}
              className="h-full w-full object-contain"
              loading="eager"
              decoding="async"
            />
          </span>
          <span className="text-left text-[12px] leading-snug font-medium tracking-[0.01em] text-[var(--text-secondary)] sm:text-center sm:text-[13px]">
            {PROFILE.institution}
          </span>
        </motion.div>

        {/* Editorial Masked Name Reveal */}
        <div className="overflow-hidden pb-1">
          <motion.h1
            initial={prefersReduced ? false : { y: '108%', opacity: 0 }}
            animate={{ y: '0%', opacity: 1 }}
            transition={{
              duration: 0.72,
              delay: 0.14,
              ease: APPLE_EASE,
            }}
            className="text-[clamp(2.7rem,7vw,5rem)] leading-[1.03] font-semibold tracking-[-0.042em] text-[var(--text-primary)]"
          >
            {PROFILE.name}
          </motion.h1>
        </div>

        {/* Title */}
        <motion.p
          {...itemMotion(0.24)}
          className="mt-3.5 max-w-2xl text-[15.5px] leading-[1.52] font-normal tracking-[-0.01em] text-[var(--text-secondary)] sm:mt-4 sm:text-[18.5px] md:text-[20px]"
        >
          {PROFILE.title}
        </motion.p>

        {/* Tactile Action Controls */}
        <motion.div
          {...itemMotion(0.32)}
          className="mt-7 flex flex-wrap items-center justify-center gap-3 sm:mt-8 sm:gap-3.5"
        >
          <motion.a
            href={PROFILE.resumePath}
            download="abhay_resume.pdf"
            whileHover={prefersReduced ? undefined : { y: -2, scale: 1.02 }}
            whileTap={prefersReduced ? undefined : { scale: 0.94 }}
            transition={{ type: 'spring', stiffness: 460, damping: 24 }}
            className="group inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[#111111] px-6 text-[13px] font-medium tracking-[0.02em] text-white shadow-[0_8px_20px_-10px_rgba(0,0,0,0.38)] transition-colors duration-200 hover:bg-[#222226] dark:bg-[#7DD3FC] dark:text-[#080B10] dark:hover:bg-[#A5E1FE]"
          >
            <Download
              className="h-3.5 w-3.5 transition-transform duration-200 [@media(hover:hover)]:group-hover:translate-y-0.5"
              strokeWidth={2.2}
            />
            <span>DOWNLOAD CV</span>
          </motion.a>

          <motion.button
            type="button"
            onClick={onContactClick}
            whileHover={prefersReduced ? undefined : { y: -2, scale: 1.02 }}
            whileTap={prefersReduced ? undefined : { scale: 0.94 }}
            transition={{ type: 'spring', stiffness: 460, damping: 24 }}
            className="glass-button group inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-full px-6 text-[13px] font-medium tracking-[0.02em] text-[var(--text-primary)] transition-colors duration-200 hover:border-[var(--accent-border)]"
          >
            <span>CONTACT ME</span>
            <ArrowDownRight
              className="h-3.5 w-3.5 text-[var(--accent-ink)] transition-transform duration-200 [@media(hover:hover)]:group-hover:translate-x-0.5 [@media(hover:hover)]:group-hover:translate-y-0.5"
              strokeWidth={2.1}
            />
          </motion.button>
        </motion.div>
      </div>
    </section>
  );
}
