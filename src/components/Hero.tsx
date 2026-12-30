import { motion, useReducedMotion } from 'framer-motion';
import { useEffect, useRef } from 'react';
import { PROFILE } from '../data/portfolio';
import type { Theme } from '../hooks/useTheme';
import { IconOpticalDownRight, IconOpticalDownload } from './OpticalIcons';
import { ProfilePreview } from './ProfilePreview';
import { APPLE_EASE } from './SectionReveal';
import { useOpticalInteraction } from './useOpticalInteraction';

interface HeroProps {
  theme: Theme;
  onContactClick: () => void;
}

export function Hero({ theme, onContactClick }: HeroProps) {
  const prefersReduced = useReducedMotion();
  const contentParallaxRef = useRef<HTMLDivElement>(null);
  const cvControl = useOpticalInteraction<HTMLAnchorElement>();

  // Feather-light GPU scroll parallax on desktop non-touch only (zero React re-renders)
  useEffect(() => {
    if (prefersReduced) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

    let rafId = 0;

    const applyParallax = () => {
      const y = window.scrollY;
      if (y <= window.innerHeight * 1.15 && contentParallaxRef.current) {
        const progress = Math.min(1, y / (window.innerHeight * 0.85));
        contentParallaxRef.current.style.transform = `translate3d(0, ${y * 0.05}px, 0)`;
        contentParallaxRef.current.style.opacity = `${1 - progress * 0.28}`;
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
          initial: { opacity: 0, y: 18 },
          animate: { opacity: 1, y: 0 },
          transition: {
            duration: 0.68,
            delay,
            ease: APPLE_EASE,
          },
        };

  return (
    <section
      id="home"
      aria-label="Introduction"
      className="relative flex min-h-[100svh] flex-col justify-center px-4 pt-20 pb-24 sm:px-8 sm:pt-24 sm:pb-28 lg:px-10 lg:pt-16 lg:pb-28"
    >
      <div
        ref={contentParallaxRef}
        className="mx-auto grid w-full max-w-5xl grid-cols-1 items-center gap-8 sm:gap-12 lg:grid-cols-12 lg:gap-10"
      >
        {/* Right-ordered optical portrait aperture on desktop, top on mobile */}
        <motion.div
          {...(prefersReduced
            ? {}
            : {
                initial: { opacity: 0, scale: 0.9, y: 16 },
                animate: { opacity: 1, scale: 1, y: 0 },
                transition: {
                  type: 'spring',
                  stiffness: 290,
                  damping: 26,
                  mass: 0.9,
                },
              })}
          className="flex justify-center lg:order-2 lg:col-span-5 lg:justify-end"
        >
          <ProfilePreview theme={theme} />
        </motion.div>

        {/* Left-aligned focal editorial identity column */}
        <div className="flex flex-col items-center text-center lg:order-1 lg:col-span-7 lg:items-start lg:text-left">
          {/* 1. Name — Masked Display Reveal */}
          <div className="overflow-hidden pb-1">
            <motion.h1
              initial={prefersReduced ? false : { y: '108%', opacity: 0 }}
              animate={{ y: '0%', opacity: 1 }}
              transition={{
                duration: 0.74,
                delay: 0.08,
                ease: APPLE_EASE,
              }}
              style={{ textWrap: 'balance' }}
              className="text-[clamp(2.85rem,6.6vw,4.95rem)] leading-[1.02] font-semibold tracking-[-0.042em] text-[var(--text-primary)]"
            >
              {PROFILE.name}
            </motion.h1>
          </div>

          {/* 2. Degree & Focus Title */}
          <motion.p
            {...itemMotion(0.18)}
            style={{ textWrap: 'balance' }}
            className="mt-4 max-w-xl text-[clamp(1.05rem,2vw,1.34rem)] leading-[1.48] font-normal tracking-[-0.012em] text-[var(--text-secondary)]"
          >
            {PROFILE.title}
          </motion.p>

          {/* 3. Institution directly BELOW B.Sc. (Hons) Physics line — quiet unboxed attribution */}
          <motion.div
            {...itemMotion(0.25)}
            className="mt-5 flex max-w-full items-center gap-3 border-t border-[var(--border-subtle)] pt-4 lg:pr-6"
          >
            <span className="flex h-7 w-7 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-white/95 p-[2px] ring-1 ring-white/25">
              <img
                src={PROFILE.logos.bmc}
                alt="Bharata Mata College emblem"
                width={22}
                height={30}
                className="h-full w-full object-contain"
                loading="eager"
                decoding="async"
              />
            </span>
            <p className="text-left text-[13px] leading-snug text-[var(--text-tertiary)] sm:text-[13.5px]">
              {PROFILE.institution}
            </p>
          </motion.div>

          {/* 4. Focused Action Hierarchy: ONE primary optical button + ONE quiet inline link */}
          <motion.div
            {...itemMotion(0.34)}
            className="mt-8 flex flex-wrap items-center justify-center gap-6 sm:mt-9 lg:justify-start"
          >
            <motion.a
              href={PROFILE.resumePath}
              download="abhay_resume.pdf"
              data-pressed={cvControl.pressed}
              whileHover={prefersReduced ? undefined : { y: -1.5, scale: 1.018 }}
              whileTap={prefersReduced ? undefined : { scale: 0.95 }}
              transition={{ type: 'spring', stiffness: 380, damping: 26, mass: 0.85 }}
              className="lens-button group inline-flex h-12 items-center gap-3 rounded-full pr-6 pl-2 text-[13.5px] font-medium tracking-[0.015em] whitespace-nowrap"
              {...cvControl.handlers}
            >
              <span className="lens-specular" aria-hidden="true" />
              {cvControl.rippleNodes}
              <span className="relative z-10 flex h-8 w-8 items-center justify-center rounded-full bg-current/10">
                <IconOpticalDownload className="h-4 w-4 transition-transform duration-200 [@media(hover:hover)]:group-hover:translate-y-0.5" />
              </span>
              <span className="relative z-10">Download CV</span>
            </motion.a>

            <button
              type="button"
              onClick={onContactClick}
              className="group inline-flex cursor-pointer items-center gap-1.5 border-b border-[var(--border-strong)] pb-1 text-[13.5px] font-medium whitespace-nowrap text-[var(--text-primary)] transition-colors duration-200 hover:border-[var(--accent)] hover:text-[var(--accent-ink)]"
            >
              <span>Contact</span>
              <IconOpticalDownRight className="h-3.5 w-3.5 text-[var(--accent-ink)] transition-transform duration-200 [@media(hover:hover)]:group-hover:translate-x-0.5 [@media(hover:hover)]:group-hover:translate-y-0.5" />
            </button>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
