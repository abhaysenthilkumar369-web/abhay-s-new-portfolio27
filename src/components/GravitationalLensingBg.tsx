import { motion, useReducedMotion } from 'framer-motion';
import { APPLE_EASE } from './SectionReveal';

interface GravitationalLensingBgProps {
  parallaxRef?: React.RefObject<HTMLDivElement>;
}

export function GravitationalLensingBg({ parallaxRef }: GravitationalLensingBgProps) {
  const prefersReduced = useReducedMotion();

  return (
    <div
      aria-hidden="true"
      className="contain-paint pointer-events-none absolute inset-0 -z-10 overflow-hidden"
    >
      <div
        ref={parallaxRef}
        className="absolute inset-0"
        style={{ transform: 'translate3d(0, 0, 0)' }}
      >
        {/* Lightweight static radial highlight */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, scale: 0.84 }}
          animate={{ opacity: 0.55, scale: 1 }}
          transition={{ duration: 1.05, ease: APPLE_EASE }}
          className="absolute top-1/2 left-1/2 h-[600px] w-[600px] -translate-x-1/2 -translate-y-1/2 rounded-full dark:opacity-45 sm:h-[780px] sm:w-[780px]"
          style={{
            background:
              'radial-gradient(circle, rgba(125, 211, 252, 0.13) 0%, rgba(125, 211, 252, 0.035) 40%, transparent 68%)',
          }}
        />

        {/* Static Schwarzschild light-deflection & Einstein ring geometry with opening bloom */}
        <motion.svg
          viewBox="0 0 960 640"
          fill="none"
          initial={prefersReduced ? false : { opacity: 0, scale: 0.93 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.95, ease: APPLE_EASE }}
          className="absolute top-1/2 left-1/2 h-[520px] w-[780px] -translate-x-1/2 -translate-y-1/2 opacity-[0.4] dark:opacity-[0.34] sm:h-[640px] sm:w-[980px]"
        >
          <defs>
            <radialGradient id="lensFade" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="currentColor" stopOpacity="0.9" />
              <stop offset="68%" stopColor="currentColor" stopOpacity="0.45" />
              <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
            </radialGradient>
          </defs>

          <g className="text-neutral-900 dark:text-[#7DD3FC]" stroke="url(#lensFade)">
            <line x1="120" y1="320" x2="840" y2="320" strokeWidth="0.6" strokeDasharray="3 8" />
            <line x1="480" y1="60" x2="480" y2="580" strokeWidth="0.6" strokeDasharray="3 8" />

            <circle cx="480" cy="320" r="142" strokeWidth="0.7" />
            <circle cx="480" cy="320" r="198" strokeWidth="0.6" strokeOpacity="0.65" />
            <circle cx="480" cy="320" r="258" strokeWidth="0.55" strokeOpacity="0.4" />

            <path
              d="M 80 180 C 260 180, 390 120, 480 120 C 570 120, 700 180, 880 180"
              strokeWidth="0.75"
              strokeOpacity="0.55"
            />
            <path
              d="M 80 460 C 260 460, 390 520, 480 520 C 570 520, 700 460, 880 460"
              strokeWidth="0.75"
              strokeOpacity="0.55"
            />
            <path
              d="M 60 250 C 290 250, 380 176, 480 176 C 580 176, 670 250, 900 250"
              strokeWidth="0.65"
              strokeOpacity="0.4"
            />
            <path
              d="M 60 390 C 290 390, 380 464, 480 464 C 580 464, 670 390, 900 390"
              strokeWidth="0.65"
              strokeOpacity="0.4"
            />

            <ellipse
              cx="480"
              cy="320"
              rx="236"
              ry="74"
              transform="rotate(-14 480 320)"
              strokeWidth="0.75"
              strokeOpacity="0.55"
            />
          </g>

          <g transform="translate(480 320)">
            <g className="animate-orbit-slow">
              <circle
                cx="0"
                cy="-198"
                r="2.4"
                className="fill-[#0284C7] dark:fill-[#7DD3FC]"
                opacity="0.7"
              />
              <circle
                cx="0"
                cy="198"
                r="1.8"
                className="fill-[#0284C7] dark:fill-[#7DD3FC]"
                opacity="0.48"
              />
            </g>
          </g>
        </motion.svg>
      </div>

      {/* Bottom fade into next section */}
      <div
        className="absolute inset-x-0 bottom-0 h-24"
        style={{
          background: 'linear-gradient(to bottom, transparent, var(--bg))',
        }}
      />
    </div>
  );
}
