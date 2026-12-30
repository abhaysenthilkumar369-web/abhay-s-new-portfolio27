import { motion, useReducedMotion } from 'framer-motion';
import { useState } from 'react';
import { PROFILE } from '../data/portfolio';
import { IconAwardMedal, IconFlaskOptics } from './OpticalIcons';
import { SectionReveal } from './SectionReveal';
import { useOpticalInteraction } from './useOpticalInteraction';

function BeerLambertSchematic() {
  // Normalized optical density c (0.0 -> 1.0 maps cleanly to Absorbance A = 0.0 -> 1.6)
  const [normConc, setNormConc] = useState(0.38);
  const absorbance = normConc * 1.6;
  const transmittance = Math.pow(10, -absorbance); // I / I0
  const transmittancePct = Math.round(transmittance * 100);

  // Curve SVG coordinates (x: 16 -> 168, y: 44 -> 10)
  const plotX = (u: number) => 16 + u * 152;
  const plotY = (val: number) => 44 - (val / 1.6) * 34;
  const transY = (t: number) => 44 - t * 34;

  const transPath = Array.from({ length: 24 }, (_, idx) => {
    const u = idx / 23;
    const t = Math.pow(10, -(u * 1.6));
    return `${idx === 0 ? 'M' : 'L'} ${plotX(u).toFixed(1)} ${transY(t).toFixed(1)}`;
  }).join(' ');

  const cuvetteOpacity = 0.1 + normConc * 0.42;
  const transmittedOpacity = Math.max(0.08, Math.min(0.92, transmittance));
  const transmittedWidth = 1.1 + transmittance * 2.4;

  return (
    <div className="contain-paint relative overflow-hidden rounded-[22px] border border-white/10 bg-[#06090F] p-4 text-white sm:p-6">
      <div
        aria-hidden="true"
        className="scientific-grid pointer-events-none absolute inset-0 opacity-60"
      />

      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 pb-3">
        <span className="font-mono-tech text-[10.5px] font-medium tracking-[0.12em] text-[#7DD3FC] uppercase">
          Optical Bench Schematic
        </span>
        <span className="font-mono-tech text-[10.5px] text-slate-300">
          λ = 650 nm
        </span>
      </div>

      {/* Beer-Lambert Optical Path Diagram */}
      <svg
        viewBox="0 0 420 112"
        className="relative z-10 h-auto w-full"
        shapeRendering="geometricPrecision"
        role="img"
        aria-label={`Beer-Lambert optical concentration meter showing ${transmittancePct}% transmittance at absorbance ${absorbance.toFixed(2)}`}
      >
        <line
          x1="34"
          y1="54"
          x2="386"
          y2="54"
          stroke="rgba(148,163,184,0.22)"
          strokeWidth="0.8"
          strokeDasharray="3 5"
        />

        {/* Incident beam I0 */}
        <g className="optical-beam-shimmer">
          <line
            x1="76"
            y1="54"
            x2="164"
            y2="54"
            stroke="#FB7185"
            strokeWidth="3.5"
            strokeOpacity="0.92"
            strokeLinecap="round"
          />
          <line
            x1="76"
            y1="54"
            x2="164"
            y2="54"
            stroke="#FFE4E6"
            strokeWidth="1.2"
            strokeOpacity="0.88"
          />
        </g>

        <defs>
          <linearGradient id="beerDecay" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#FB7185" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#FB7185" stopOpacity={transmittedOpacity} />
          </linearGradient>
        </defs>

        {/* Attenuation across cuvette path l */}
        <line
          x1="164"
          y1="54"
          x2="220"
          y2="54"
          stroke="url(#beerDecay)"
          strokeWidth="3.5"
        />

        {/* Transmitted beam I */}
        <line
          x1="220"
          y1="54"
          x2="294"
          y2="54"
          stroke="#FB7185"
          strokeWidth={transmittedWidth}
          strokeOpacity={transmittedOpacity}
          strokeLinecap="round"
        />

        {/* LED Source */}
        <g transform="translate(26, 34)">
          <rect
            x="0"
            y="0"
            width="50"
            height="40"
            rx="8"
            fill="#101721"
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

        {/* Sample Cuvette */}
        <g transform="translate(164, 22)">
          <rect
            x="0"
            y="0"
            width="56"
            height="64"
            rx="6"
            fill={`rgba(125,211,252,${cuvetteOpacity.toFixed(2)})`}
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
            fill={`rgba(125,211,252,${(cuvetteOpacity * 0.9).toFixed(2)})`}
          />
          <line
            x1="4"
            y1="16"
            x2="52"
            y2="16"
            stroke="#7DD3FC"
            strokeOpacity="0.58"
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

        {/* Photodiode Sensor */}
        <g transform="translate(294, 34)">
          <rect
            x="0"
            y="0"
            width="42"
            height="40"
            rx="8"
            fill="#101721"
            stroke="rgba(125,211,252,0.45)"
          />
          <rect
            x="6"
            y="10"
            width="8"
            height="20"
            rx="2"
            fill="#7DD3FC"
            fillOpacity={Math.max(0.2, transmittedOpacity * 0.9)}
          />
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
          y1="54"
          x2="354"
          y2="54"
          stroke="#7DD3FC"
          strokeWidth="1.3"
        />

        {/* MCU Readout */}
        <g transform="translate(354, 30)">
          <rect
            x="0"
            y="0"
            width="46"
            height="48"
            rx="8"
            fill="#101721"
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

        <text x="120" y="44" fill="#FFE4E6" fontSize="9" fontFamily="JetBrains Mono, monospace" textAnchor="middle">
          I₀
        </text>
        <text x="257" y="44" fill="#FDA4AF" fontSize="9" fontFamily="JetBrains Mono, monospace" textAnchor="middle">
          I
        </text>
        <text x="51" y="90" fill="#94A3B8" fontSize="8" fontFamily="JetBrains Mono, monospace" textAnchor="middle">
          650 nm
        </text>
        <text x="315" y="90" fill="#94A3B8" fontSize="8" fontFamily="JetBrains Mono, monospace" textAnchor="middle">
          Sensor
        </text>
      </svg>

      {/* Interactive Concentration Curve & Control Strip */}
      <div className="relative z-10 mt-3 grid grid-cols-1 items-center gap-3.5 border-t border-white/10 pt-3.5 sm:grid-cols-12">
        <div className="sm:col-span-6">
          <div className="mb-1.5 flex items-center justify-between font-mono-tech text-[10.5px]">
            <span className="text-slate-300">Sample Density (c)</span>
            <span className="text-[#7DD3FC]">
              A = {absorbance.toFixed(2)} · T = {transmittancePct}%
            </span>
          </div>

          <input
            type="range"
            min={0}
            max={100}
            step={1}
            value={Math.round(normConc * 100)}
            aria-label="Adjust sample relative concentration"
            onChange={(e) => setNormConc(Number(e.target.value) / 100)}
            style={{ '--slider-pct': `${Math.round(normConc * 100)}%` } as React.CSSProperties}
            className="glass-volume-slider h-6 w-full cursor-pointer"
          />

          <p className="mt-1 font-mono-tech text-[10px] text-slate-400">
            A = −log₁₀(I / I₀) = ε · l · c
          </p>
        </div>

        {/* Live Synchronized Curve: Linear A(c) + Exponential T(c) */}
        <div className="rounded-[12px] border border-white/10 bg-white/[0.03] px-2.5 py-1.5 sm:col-span-6">
          <svg
            viewBox="0 0 184 52"
            className="h-[50px] w-full"
            shapeRendering="geometricPrecision"
            aria-hidden="true"
          >
            {/* Axes */}
            <line x1="16" y1="44" x2="168" y2="44" stroke="rgba(148,163,184,0.35)" strokeWidth="0.75" />
            <line x1="16" y1="8" x2="16" y2="44" stroke="rgba(148,163,184,0.35)" strokeWidth="0.75" />

            {/* Transmittance decay curve T = 10^-A */}
            <path
              d={transPath}
              fill="none"
              stroke="rgba(251,113,133,0.68)"
              strokeWidth="1.2"
              strokeDasharray="2.5 2.5"
            />

            {/* Linear Beer-Lambert line A = εlc */}
            <line
              x1={plotX(0)}
              y1={plotY(0)}
              x2={plotX(1)}
              y2={plotY(1.6)}
              stroke="#7DD3FC"
              strokeWidth="1.4"
            />

            {/* Current operating guide line */}
            <line
              x1={plotX(normConc)}
              y1="44"
              x2={plotX(normConc)}
              y2={Math.min(plotY(absorbance), transY(transmittance))}
              stroke="rgba(255,255,255,0.22)"
              strokeWidth="0.75"
              strokeDasharray="2 2"
            />

            {/* Live Absorbance dot */}
            <circle cx={plotX(normConc)} cy={plotY(absorbance)} r="3.2" fill="#7DD3FC" />
            {/* Live Transmittance dot */}
            <circle cx={plotX(normConc)} cy={transY(transmittance)} r="2.8" fill="#FB7185" />

            <text x="171" y="13" fill="#7DD3FC" fontSize="6.5" fontFamily="JetBrains Mono, monospace">
              A
            </text>
            <text x="171" y="45" fill="#FDA4AF" fontSize="6.5" fontFamily="JetBrains Mono, monospace">
              T
            </text>
          </svg>
        </div>
      </div>
    </div>
  );
}

export function Experience() {
  const prefersReduced = useReducedMotion();
  const flagshipGlass = useOpticalInteraction<HTMLElement>();
  const internGlass = useOpticalInteraction<HTMLElement>();

  return (
    <section
      id="experience"
      aria-labelledby="experience-heading"
      className="contain-section relative scroll-mt-16 px-4 py-16 sm:px-8 md:py-24 lg:px-10 lg:py-28"
    >
      <div className="mx-auto max-w-5xl">
        {/* Quiet Apple-style editorial opener matching About & Research */}
        <SectionReveal className="mb-10 flex flex-col justify-between gap-3 border-t border-[var(--border-subtle)] pt-12 sm:flex-row sm:items-end md:mb-14 md:pt-16">
          <div>
            <p className="text-[12.5px] font-medium tracking-[0.02em] text-[var(--accent-ink)]">
              Experience
            </p>
            <h2
              id="experience-heading"
              style={{ textWrap: 'balance' }}
              className="mt-2 text-[clamp(1.9rem,4vw,2.85rem)] leading-[1.08] font-semibold tracking-[-0.035em] text-[var(--text-primary)]"
            >
              Flagship Experience &amp; Recognition
            </h2>
          </div>
          <p className="max-w-xs text-[13.5px] leading-relaxed text-[var(--text-tertiary)] sm:text-right">
            Photonics, computation, and outreach
          </p>
        </SectionReveal>

        <div className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-12 lg:gap-6">
          {/* WOPI 2026 First Prize — Apple Liquid Glass Feature Pane */}
          <SectionReveal className="lg:col-span-7">
            <motion.article
              whileHover={prefersReduced ? undefined : { y: -3 }}
              transition={{ type: 'spring', stiffness: 320, damping: 28, mass: 0.9 }}
              className="apple-glass-pane research-card group relative flex h-full flex-col justify-between overflow-hidden rounded-[28px] p-6 sm:rounded-[32px] sm:p-8 lg:p-9"
              {...flagshipGlass.handlers}
            >
              <span className="lens-refract-ring" aria-hidden="true" />
              <span className="lens-specular" aria-hidden="true" />

              <div className="relative z-10">
                <div className="flex items-center justify-between gap-3">
                  <div className="inline-flex items-center gap-2.5">
                    <span className="lens-droplet h-9 w-9 shrink-0 rounded-full text-[var(--accent-ink)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] [@media(hover:hover)]:group-hover:scale-105">
                      <IconAwardMedal className="h-[17px] w-[17px]" />
                    </span>
                    <span className="text-[12.5px] font-semibold tracking-[0.02em] text-[var(--accent-ink)]">
                      First Prize
                    </span>
                  </div>

                  <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-[12px] bg-white p-1.5 shadow-[0_4px_14px_-6px_rgba(0,0,0,0.3)] ring-1 ring-black/5">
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

                <h3
                  style={{ textWrap: 'balance' }}
                  className="mt-6 text-[clamp(1.42rem,2.4vw,1.82rem)] leading-[1.2] font-semibold tracking-[-0.026em] text-[var(--text-primary)]"
                >
                  First Prize — WOPI 2026 Pre-Conference Photonics Hackathon
                </h3>

                <p className="mt-2.5 text-[13.5px] font-medium text-[var(--text-tertiary)] sm:text-[14px]">
                  International School of Photonics, CUSAT · December 2026
                </p>

                <p className="mt-5 text-[14.5px] leading-[1.68] text-[var(--text-secondary)] sm:text-[15px]">
                  Designed, built, and calibrated a functional Beer–Lambert Optical Concentration
                  Meter prototype using a 650 nm LED, light sensor and Arduino.
                </p>
              </div>

              <div className="relative z-10 mt-7">
                <BeerLambertSchematic />
              </div>
            </motion.article>
          </SectionReveal>

          {/* Research Intern & Scientific Volunteer */}
          <SectionReveal delay={0.07} className="lg:col-span-5">
            <motion.article
              whileHover={prefersReduced ? undefined : { y: -3 }}
              transition={{ type: 'spring', stiffness: 320, damping: 28, mass: 0.9 }}
              className="apple-glass-pane research-card group relative flex h-full flex-col justify-between overflow-hidden rounded-[28px] p-6 sm:rounded-[32px] sm:p-8"
              {...internGlass.handlers}
            >
              <span className="lens-refract-ring" aria-hidden="true" />
              <span className="lens-specular" aria-hidden="true" />

              <div className="relative z-10">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[12.5px] font-medium tracking-[0.02em] text-[var(--accent-ink)]">
                    Internship
                  </span>
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-[12px] bg-white p-1.5 shadow-[0_4px_14px_-6px_rgba(0,0,0,0.3)] ring-1 ring-black/5">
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

                <h3
                  style={{ textWrap: 'balance' }}
                  className="mt-6 text-[21px] leading-[1.24] font-semibold tracking-[-0.024em] text-[var(--text-primary)] sm:text-[23px]"
                >
                  Research Intern — Computational Physics, CUSAT
                </h3>

                <p className="mt-2 font-mono-tech text-[12px] text-[var(--text-tertiary)]">
                  April–May 2026
                </p>

                <p className="mt-4 text-[14.5px] leading-[1.66] text-[var(--text-secondary)]">
                  Department of Physics, Cochin University of Science and Technology (CUSAT).
                  Numerical and statistical methods for computational modelling and experimental
                  data analysis.
                </p>
              </div>

              <div className="relative z-10 mt-8 border-t border-[var(--border-subtle)] pt-6">
                <div className="flex items-start gap-3.5">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-[14px] bg-white p-1.5 shadow-[0_4px_14px_-6px_rgba(0,0,0,0.28)] ring-1 ring-black/5">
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
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="lens-droplet h-7 w-7 shrink-0 rounded-full text-[var(--accent-ink)]">
                        <IconFlaskOptics className="h-[14px] w-[14px]" />
                      </span>
                      <h4 className="text-[15px] font-semibold tracking-[-0.012em] text-[var(--text-primary)]">
                        Scientific Volunteer
                      </h4>
                    </div>
                    <p className="mt-2 text-[14px] leading-[1.62] text-[var(--text-secondary)]">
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
