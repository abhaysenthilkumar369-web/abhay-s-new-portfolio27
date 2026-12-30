import { motion, useReducedMotion } from 'framer-motion';
import { PROFILE } from '../data/portfolio';
import {
  IconApertureAbout,
  IconHorizonResearch,
  IconOrbitalCaustic,
  IconVernierCaliper,
  type OpticalIconProps,
} from './OpticalIcons';
import { SectionReveal, StaggerGroup, StaggerItem } from './SectionReveal';
import { useOpticalInteraction } from './useOpticalInteraction';

const RESEARCH_AREAS: {
  title: string;
  detail: string;
  Icon: (props: OpticalIconProps) => JSX.Element;
}[] = [
  {
    title: 'Space Physics',
    detail: 'Solar, stellar, and planetary space environments',
    Icon: IconOrbitalCaustic,
  },
  {
    title: 'Observational Astrophysics',
    detail: 'Light curve analysis and telescope observation',
    Icon: IconHorizonResearch,
  },
  {
    title: 'Atmospheric Science',
    detail: 'Atmospheric and ionospheric measurement studies',
    Icon: IconApertureAbout,
  },
  {
    title: 'Computational Modeling',
    detail: 'Interactive simulations and experimental datasets',
    Icon: IconVernierCaliper,
  },
];

export function About() {
  const prefersReduced = useReducedMotion();
  const statementGlass = useOpticalInteraction<HTMLDivElement>();
  const institutionGlass = useOpticalInteraction<HTMLDivElement>();

  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="contain-section relative scroll-mt-12 px-5 py-24 sm:px-8 lg:px-10 lg:py-32"
    >
      <div className="mx-auto max-w-5xl">
        {/* Quiet Apple-style editorial section opener */}
        <SectionReveal className="mb-10 flex flex-col justify-between gap-4 border-t border-[var(--border-subtle)] pt-12 sm:flex-row sm:items-end md:mb-14 md:pt-16">
          <div>
            <p className="text-[12.5px] font-medium tracking-[0.02em] text-[var(--accent-ink)]">
              Profile
            </p>
            <h2
              id="about-heading"
              style={{ textWrap: 'balance' }}
              className="mt-2 text-[clamp(2rem,4vw,3rem)] leading-[1.08] font-semibold tracking-[-0.036em] text-[var(--text-primary)]"
            >
              Physics, computation, and observation.
            </h2>
          </div>
          <p className="max-w-xs text-[13.5px] leading-relaxed text-[var(--text-tertiary)] sm:text-right">
            Third-year undergraduate · 2024–2028
          </p>
        </SectionReveal>

        {/* Asymmetric Apple Bento Glass Monograph (8/4 matched-height split) */}
        <div className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-12 lg:gap-6">
          {/* Primary Smoked Liquid-Glass Statement Sheet */}
          <SectionReveal className="lg:col-span-8">
            <motion.div
              whileHover={prefersReduced ? undefined : { y: -2 }}
              transition={{ type: 'spring', stiffness: 360, damping: 32 }}
              className="apple-glass-pane group relative flex h-full flex-col justify-between overflow-hidden rounded-[26px] p-6 sm:rounded-[32px] sm:p-10 lg:p-12"
              {...statementGlass.handlers}
            >
              <span className="lens-refract-ring" aria-hidden="true" />
              <span className="lens-specular" aria-hidden="true" />

              <div className="relative z-10">
                <p
                  style={{ textWrap: 'balance' }}
                  className="font-editorial text-[clamp(1.38rem,2.45vw,1.98rem)] leading-[1.46] font-normal tracking-[-0.012em] text-[var(--text-primary)]"
                >
                  {PROFILE.aboutCopy}
                </p>
              </div>

              <div className="relative z-10 mt-10 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[var(--border-subtle)] pt-6 text-[13px] text-[var(--text-tertiary)]">
                <span>Interactive Simulations</span>
                <span aria-hidden="true" className="opacity-45">
                  ·
                </span>
                <span>Astrophysical Data Analysis</span>
                <span aria-hidden="true" className="opacity-45">
                  ·
                </span>
                <span>Sensor Hardware Prototyping</span>
              </div>
            </motion.div>
          </SectionReveal>

          {/* Companion Education Glass Panel */}
          <SectionReveal delay={0.07} className="lg:col-span-4">
            <motion.div
              whileHover={prefersReduced ? undefined : { y: -2 }}
              transition={{ type: 'spring', stiffness: 360, damping: 32 }}
              className="apple-glass-pane relative flex h-full flex-col justify-between overflow-hidden rounded-[28px] p-7 sm:rounded-[32px] sm:p-9"
              {...institutionGlass.handlers}
            >
              <span className="lens-refract-ring" aria-hidden="true" />
              <span className="lens-specular" aria-hidden="true" />

              <div className="relative z-10 flex flex-col items-start">
                <div className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-[18px] bg-white p-2 shadow-[0_6px_18px_-8px_rgba(0,0,0,0.35)] ring-1 ring-black/5">
                  <img
                    src={PROFILE.logos.bmc}
                    alt="Bharata Mata College emblem"
                    width={40}
                    height={54}
                    className="h-full w-full object-contain"
                    loading="lazy"
                    decoding="async"
                  />
                </div>

                <h3 className="mt-7 text-[22px] leading-[1.2] font-semibold tracking-[-0.025em] text-[var(--text-primary)]">
                  B.Sc. (Hons) Physics
                </h3>

                <p className="mt-2 text-[14px] leading-[1.55] text-[var(--text-secondary)]">
                  Space Physics &amp; Computational Modeling
                </p>
              </div>

              <div className="relative z-10 mt-10 space-y-1.5 border-t border-[var(--border-subtle)] pt-5">
                <p className="text-[14px] font-medium text-[var(--text-primary)]">
                  Bharata Mata College (Autonomous)
                </p>
                <p className="text-[13px] text-[var(--text-tertiary)]">
                  Thrikkakara, Kerala · 2024–2028
                </p>
              </div>
            </motion.div>
          </SectionReveal>
        </div>

        {/* Clean Unboxed Research Focus Ledger (Apple spec-sheet rhythm, zero pill boxes) */}
        <StaggerGroup
          stagger={0.06}
          delayChildren={0.08}
          className="mt-10 grid grid-cols-1 gap-x-8 gap-y-7 border-t border-[var(--border-subtle)] pt-9 sm:grid-cols-2 lg:mt-12 lg:grid-cols-4 lg:pt-11"
        >
          {RESEARCH_AREAS.map(({ title, detail, Icon }) => (
            <StaggerItem key={title} yOffset={14}>
              <div className="group flex flex-col gap-3">
                <span className="lens-droplet h-9 w-9 rounded-[12px] text-[var(--accent-ink)]">
                  <Icon className="h-[17px] w-[17px]" />
                </span>
                <h3 className="text-[15.5px] font-semibold tracking-[-0.015em] text-[var(--text-primary)]">
                  {title}
                </h3>
                <p className="text-[13.5px] leading-[1.58] text-[var(--text-secondary)]">
                  {detail}
                </p>
              </div>
            </StaggerItem>
          ))}
        </StaggerGroup>
      </div>
    </section>
  );
}
