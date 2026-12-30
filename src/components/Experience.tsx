import { motion, useReducedMotion } from 'framer-motion';
import { Award, FlaskConical } from 'lucide-react';
import { PROFILE } from '../data/portfolio';
import { SectionReveal } from './SectionReveal';

function BeerLambertSchematic() {
  return (
    <div className="contain-paint relative overflow-hidden rounded-[18px] border border-white/10 bg-[#0A0F17] p-5 text-white sm:p-6">
      <div
        aria-hidden="true"
        className="scientific-grid pointer-events-none absolute inset-0 opacity-60"
      />

      <div className="relative z-10 flex items-center justify-between gap-2 pb-4">
        <span className="font-mono-tech text-[10.5px] tracking-[0.12em] text-[#7DD3FC] uppercase">
          Optical Bench Schematic
        </span>
        <span className="font-mono-tech text-[10.5px] text-slate-300">
          λ = 650 nm
        </span>
      </div>

      {/* Beer-Lambert Optical Path Diagram */}
      <svg
        viewBox="0 0 420 116"
        className="relative z-10 h-auto w-full"
        role="img"
        aria-label="Beer-Lambert optical concentration meter schematic using a 650 nm LED, cuvette sample, light sensor, and Arduino"
      >
        <line
          x1="34"
          y1="56"
          x2="386"
          y2="56"
          stroke="rgba(148,163,184,0.22)"
          strokeWidth="0.8"
          strokeDasharray="3 5"
        />

        <line
          x1="76"
          y1="56"
          x2="164"
          y2="56"
          stroke="#FB7185"
          strokeWidth="3.5"
          strokeOpacity="0.9"
          strokeLinecap="round"
        />
        <line
          x1="76"
          y1="56"
          x2="164"
          y2="56"
          stroke="#FFE4E6"
          strokeWidth="1.2"
          strokeOpacity="0.85"
        />

        <defs>
          <linearGradient id="beerDecay" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#FB7185" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#FB7185" stopOpacity="0.32" />
          </linearGradient>
        </defs>
        <line
          x1="164"
          y1="56"
          x2="220"
          y2="56"
          stroke="url(#beerDecay)"
          strokeWidth="3.5"
        />

        <line
          x1="220"
          y1="56"
          x2="294"
          y2="56"
          stroke="#FB7185"
          strokeWidth="2.8"
          strokeOpacity="0.38"
          strokeLinecap="round"
        />

        <g transform="translate(26, 36)">
          <rect
            x="0"
            y="0"
            width="50"
            height="40"
            rx="8"
            fill="#111820"
            stroke="rgba(255,255,255,0.2)"
          />
          <circle cx="38" cy="20" r="6" fill="#FB7185" fillOpacity="0.9" />
          <circle cx="38" cy="20" r="10" fill="#FB7185" fillOpacity="0.2" />
          <text
            x="16"
            y="23"
            fill="#F8FAFC"
            fontSize="8.5"
            fontFamily="JetBrains Mono, monospace"
            textAnchor="middle"
          >
            LED
          </text>
        </g>

        <g transform="translate(164, 24)">
          <rect
            x="0"
            y="0"
            width="56"
            height="64"
            rx="6"
            fill="rgba(125,211,252,0.10)"
            stroke="#7DD3FC"
            strokeOpacity="0.65"
            strokeWidth="1.2"
          />
          <rect
            x="4"
            y="16"
            width="48"
            height="44"
            rx="3"
            fill="rgba(125,211,252,0.16)"
          />
          <line
            x1="4"
            y1="16"
            x2="52"
            y2="16"
            stroke="#7DD3FC"
            strokeOpacity="0.55"
            strokeWidth="0.9"
          />
          <text
            x="28"
            y="78"
            fill="#94A3B8"
            fontSize="8.5"
            fontFamily="JetBrains Mono, monospace"
            textAnchor="middle"
          >
            path l
          </text>
        </g>

        <g transform="translate(294, 36)">
          <rect
            x="0"
            y="0"
            width="42"
            height="40"
            rx="8"
            fill="#111820"
            stroke="rgba(125,211,252,0.45)"
          />
          <rect x="6" y="10" width="8" height="20" rx="2" fill="#7DD3FC" fillOpacity="0.6" />
          <text
            x="27"
            y="23"
            fill="#F8FAFC"
            fontSize="8"
            fontFamily="JetBrains Mono, monospace"
            textAnchor="middle"
          >
            PD
          </text>
        </g>

        <line
          x1="336"
          y1="56"
          x2="354"
          y2="56"
          stroke="#7DD3FC"
          strokeWidth="1.3"
        />

        <g transform="translate(354, 32)">
          <rect
            x="0"
            y="0"
            width="46"
            height="48"
            rx="8"
            fill="#111820"
            stroke="rgba(255,255,255,0.22)"
          />
          <rect x="14" y="14" width="18" height="20" rx="2" fill="#7DD3FC" fillOpacity="0.2" stroke="#7DD3FC" strokeWidth="0.9" />
          <text
            x="23"
            y="60"
            fill="#94A3B8"
            fontSize="8"
            fontFamily="JetBrains Mono, monospace"
            textAnchor="middle"
          >
            MCU
          </text>
        </g>

        <text
          x="120"
          y="46"
          fill="#FFE4E6"
          fontSize="9"
          fontFamily="JetBrains Mono, monospace"
          textAnchor="middle"
        >
          I₀
        </text>
        <text
          x="257"
          y="46"
          fill="#FDA4AF"
          fontSize="9"
          fontFamily="JetBrains Mono, monospace"
          textAnchor="middle"
        >
          I
        </text>
        <text
          x="51"
          y="92"
          fill="#94A3B8"
          fontSize="8"
          fontFamily="JetBrains Mono, monospace"
          textAnchor="middle"
        >
          650 nm
        </text>
        <text
          x="315"
          y="92"
          fill="#94A3B8"
          fontSize="8"
          fontFamily="JetBrains Mono, monospace"
          textAnchor="middle"
        >
          Sensor
        </text>
      </svg>

      <div className="relative z-10 mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3 font-mono-tech text-[11px] text-slate-300">
        <span>A = −log₁₀(I / I₀) = ε · l · c</span>
        <span className="text-[#7DD3FC]">Arduino Readout</span>
      </div>
    </div>
  );
}

export function Experience() {
  const prefersReduced = useReducedMotion();

  return (
    <section
      id="experience"
      aria-labelledby="experience-heading"
      className="contain-section relative scroll-mt-10 px-5 py-18 sm:px-8 md:py-24"
    >
      <div className="mx-auto max-w-5xl">
        <SectionReveal className="mb-10 md:mb-12">
          <h2
            id="experience-heading"
            className="text-[clamp(1.9rem,3.8vw,2.65rem)] leading-[1.1] font-semibold tracking-[-0.032em] text-[var(--text-primary)]"
          >
            Flagship Experience &amp; Recognition
          </h2>
        </SectionReveal>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-7">
          {/* WOPI 2026 First Prize */}
          <SectionReveal className="lg:col-span-7">
            <motion.article
              whileHover={prefersReduced ? undefined : { y: -2 }}
              transition={{ type: 'spring', stiffness: 380, damping: 32 }}
              className="surface-card relative flex h-full flex-col justify-between overflow-hidden rounded-[26px] p-6 sm:p-8"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-[2px]"
                style={{
                  background:
                    'linear-gradient(90deg, transparent, #7DD3FC 40%, #7DD3FC 60%, transparent)',
                  opacity: 0.72,
                }}
              />

              <div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <motion.span
                    initial={prefersReduced ? false : { opacity: 0, scale: 0.85 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true, amount: 'some' }}
                    transition={{ type: 'spring', stiffness: 420, damping: 22, delay: 0.12 }}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[var(--accent-border)] bg-[var(--accent-soft)] px-3 py-1 text-[11.5px] font-semibold tracking-[0.02em] text-[var(--accent-ink)]"
                  >
                    <Award className="h-3.5 w-3.5" strokeWidth={2.2} />
                    First Prize
                  </motion.span>

                  <span className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-lg border border-black/10 bg-white p-1">
                    <img
                      src={PROFILE.logos.cusat}
                      alt="Cochin University of Science and Technology logo"
                      width={24}
                      height={30}
                      className="h-full w-full object-contain"
                      loading="lazy"
                      decoding="async"
                    />
                  </span>
                </div>

                <h3 className="mt-5 text-[24px] leading-[1.2] font-semibold tracking-[-0.025em] text-[var(--text-primary)] sm:text-[27px]">
                  First Prize — WOPI 2026 Pre-Conference Photonics Hackathon
                </h3>

                <p className="mt-2.5 text-[14px] font-medium text-[var(--text-secondary)]">
                  International School of Photonics, CUSAT &nbsp;|&nbsp; December 2026
                </p>

                <p className="mt-5 text-[15px] leading-[1.68] text-[var(--text-secondary)]">
                  Designed, built, and calibrated a functional Beer–Lambert Optical Concentration
                  Meter prototype using a 650 nm LED, light sensor and Arduino.
                </p>
              </div>

              <div className="mt-7">
                <BeerLambertSchematic />
              </div>
            </motion.article>
          </SectionReveal>

          {/* Research Intern & Scientific Volunteer */}
          <SectionReveal delay={0.06} className="lg:col-span-5">
            <motion.article
              whileHover={prefersReduced ? undefined : { y: -2 }}
              transition={{ type: 'spring', stiffness: 380, damping: 32 }}
              className="surface-card flex h-full flex-col justify-between rounded-[26px] p-6 sm:p-8"
            >
              <div>
                <div className="flex items-center justify-between gap-3">
                  <span className="font-mono-tech text-[11px] font-medium tracking-[0.1em] text-[var(--accent-ink)] uppercase">
                    Internship
                  </span>
                  <span className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-lg border border-black/10 bg-white p-1">
                    <img
                      src={PROFILE.logos.cusat}
                      alt="CUSAT emblem"
                      width={24}
                      height={30}
                      className="h-full w-full object-contain"
                      loading="lazy"
                      decoding="async"
                    />
                  </span>
                </div>

                <h3 className="mt-5 text-[22px] leading-[1.25] font-semibold tracking-[-0.022em] text-[var(--text-primary)] sm:text-[24px]">
                  Research Intern — Computational Physics, CUSAT
                </h3>

                <p className="mt-2 font-mono-tech text-[12px] text-[var(--text-secondary)]">
                  April–May 2026
                </p>

                <p className="mt-4 text-[14px] leading-[1.65] text-[var(--text-secondary)]">
                  Department of Physics, Cochin University of Science and Technology (CUSAT).
                  Numerical and statistical methods for computational modelling and experimental
                  data analysis.
                </p>
              </div>

              <div className="mt-8 border-t border-[var(--border-subtle)] pt-6">
                <div className="flex items-start gap-3.5">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-black/10 bg-white p-1.5">
                    <img
                      src={PROFILE.logos.ipr}
                      alt="Institute for Plasma Research / DAE logo"
                      width={34}
                      height={20}
                      className="h-full w-full object-contain"
                      loading="lazy"
                      decoding="async"
                    />
                  </span>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <FlaskConical
                        className="h-3.5 w-3.5 text-[var(--accent-ink)]"
                        strokeWidth={2}
                      />
                      <h4 className="text-[15px] font-semibold tracking-[-0.01em] text-[var(--text-primary)]">
                        Scientific Volunteer
                      </h4>
                    </div>
                    <p className="mt-1.5 text-[14px] leading-[1.6] text-[var(--text-secondary)]">
                      (College–DAE Collaboration): Organised scientific exhibitions based on
                      plasma and demonstrations.
                    </p>
                  </div>
                </div>
              </div>
            </motion.article>
          </SectionReveal>
        </div>
      </div>
    </section>
  );
}
