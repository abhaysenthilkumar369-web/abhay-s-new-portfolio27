import { motion, useReducedMotion } from 'framer-motion';
import { useState } from 'react';
import { IconMatrixSkills, IconOpticalCheck } from './OpticalIcons';

type MetricId = 'schwarzschild' | 'rn' | 'kerr' | 'kn';

interface MetricSpec {
  id: MetricId;
  short: string;
  name: string;
  equation: string;
  innerRadius: number;
  outerRadius: number;
  photonRadius: number;
  ergoRx: number;
  ergoRy: number;
  spinLabel: string;
}

const METRICS: MetricSpec[] = [
  {
    id: 'schwarzschild',
    short: 'Schw.',
    name: 'Schwarzschild',
    equation: 'ds² = −(1−2M/r)dt² + (1−2M/r)⁻¹dr² + r²dΩ²',
    innerRadius: 0,
    outerRadius: 42,
    photonRadius: 63,
    ergoRx: 42,
    ergoRy: 42,
    spinLabel: 'a = 0, Q = 0',
  },
  {
    id: 'rn',
    short: 'R–N',
    name: 'Reissner–Nordström',
    equation: 'r± = M ± √(M² − Q²)',
    innerRadius: 18,
    outerRadius: 38,
    photonRadius: 58,
    ergoRx: 38,
    ergoRy: 38,
    spinLabel: 'a = 0, Q ≠ 0',
  },
  {
    id: 'kerr',
    short: 'Kerr',
    name: 'Kerr',
    equation: 'r± = M ± √(M² − a²)',
    innerRadius: 21,
    outerRadius: 37,
    photonRadius: 57,
    ergoRx: 58,
    ergoRy: 37,
    spinLabel: 'a ≠ 0, Q = 0',
  },
  {
    id: 'kn',
    short: 'K–N',
    name: 'Kerr–Newman',
    equation: 'r± = M ± √(M² − a² − Q²)',
    innerRadius: 24,
    outerRadius: 35,
    photonRadius: 55,
    ergoRx: 62,
    ergoRy: 35,
    spinLabel: 'a ≠ 0, Q ≠ 0',
  },
];

interface VisualProps {
  expanded?: boolean;
  instanceId?: string;
}

export function BlackHoleVisual({ expanded = false, instanceId = 'card' }: VisualProps) {
  const [selectedMetric, setSelectedMetric] = useState<MetricId>('kerr');
  const prefersReduced = useReducedMotion();
  const metric = METRICS.find((m) => m.id === selectedMetric) ?? METRICS[0];
  const shadowGradId = `bhShadow-${instanceId}`;
  const accretionGradId = `accretionArc-${instanceId}`;

  return (
    <div
      className={`contain-paint relative flex h-full flex-col justify-between overflow-hidden rounded-[22px] border border-white/10 bg-[#06090F] text-white ${
        expanded ? 'min-h-[360px] p-5 sm:min-h-[420px] sm:p-8' : 'min-h-[296px] p-4 sm:min-h-[320px] sm:p-6'
      }`}
    >
      {/* Subtle precision grid */}
      <div
        aria-hidden="true"
        className="scientific-grid pointer-events-none absolute inset-0 opacity-60"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 48%, rgba(125, 211, 252, 0.14) 0%, rgba(14, 165, 233, 0.04) 38%, transparent 68%)',
        }}
      />

      {/* Top instrumentation row */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono-tech text-[10.5px] font-medium tracking-[0.12em] text-[#7DD3FC] uppercase">
          Horizon Anatomy
        </span>
        <span className="font-mono-tech text-[10.5px] text-slate-300">
          {metric.name} · {metric.spinLabel}
        </span>
      </div>

      {/* Central Relativistic Diagram */}
      <div
        className={`relative z-10 flex flex-1 items-center justify-center ${
          expanded ? 'my-6' : 'my-3 sm:my-4'
        }`}
      >
        <svg
          viewBox="0 0 320 190"
          className={`h-auto w-full overflow-visible ${expanded ? 'max-w-[460px]' : 'max-w-[330px]'}`}
          role="img"
          aria-label={`${metric.name} black hole horizon cross-section diagram`}
        >
          <defs>
            <radialGradient id={shadowGradId} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#020408" />
              <stop offset="82%" stopColor="#020408" />
              <stop offset="100%" stopColor="#7DD3FC" stopOpacity="0.38" />
            </radialGradient>
            <linearGradient id={accretionGradId} x1="0%" y1="50%" x2="100%" y2="50%">
              <stop offset="0%" stopColor="#7DD3FC" stopOpacity="0.06" />
              <stop offset="28%" stopColor="#7DD3FC" stopOpacity="0.72" />
              <stop offset="50%" stopColor="#F0F9FF" stopOpacity="0.96" />
              <stop offset="72%" stopColor="#7DD3FC" stopOpacity="0.72" />
              <stop offset="100%" stopColor="#7DD3FC" stopOpacity="0.06" />
            </linearGradient>
          </defs>

          {/* Equatorial & polar axes */}
          <line
            x1="28"
            y1="95"
            x2="292"
            y2="95"
            stroke="rgba(148,163,184,0.22)"
            strokeWidth="0.75"
            strokeDasharray="3 5"
          />
          <line
            x1="160"
            y1="14"
            x2="160"
            y2="176"
            stroke="rgba(148,163,184,0.22)"
            strokeWidth="0.75"
            strokeDasharray="3 5"
          />

          {/* Lensed background accretion band */}
          <ellipse
            cx="160"
            cy="95"
            rx="116"
            ry="22"
            transform="rotate(-8 160 95)"
            stroke={`url(#${accretionGradId})`}
            strokeWidth="1.4"
            fill="none"
          />

          {/* Photon sphere */}
          <motion.circle
            cx="160"
            cy="95"
            fill="none"
            stroke="#7DD3FC"
            strokeOpacity="0.48"
            strokeWidth="0.95"
            strokeDasharray="3 4"
            initial={false}
            animate={{ r: metric.photonRadius }}
            transition={
              prefersReduced
                ? { duration: 0 }
                : { type: 'spring', stiffness: 260, damping: 28 }
            }
          />

          {/* Ergosphere outer boundary */}
          <motion.ellipse
            cx="160"
            cy="95"
            fill="rgba(125, 211, 252, 0.085)"
            stroke="#7DD3FC"
            strokeOpacity="0.68"
            strokeWidth="1.05"
            initial={false}
            animate={{ rx: metric.ergoRx, ry: metric.ergoRy }}
            transition={
              prefersReduced
                ? { duration: 0 }
                : { type: 'spring', stiffness: 260, damping: 28 }
            }
          />

          {/* Outer Event Horizon (r+) */}
          <motion.circle
            cx="160"
            cy="95"
            fill={`url(#${shadowGradId})`}
            stroke="#E0F2FE"
            strokeOpacity="0.88"
            strokeWidth="1.25"
            initial={false}
            animate={{ r: metric.outerRadius }}
            transition={
              prefersReduced
                ? { duration: 0 }
                : { type: 'spring', stiffness: 280, damping: 28 }
            }
          />

          {/* Inner Cauchy Horizon (r-) */}
          <motion.circle
            cx="160"
            cy="95"
            fill="none"
            stroke="#7DD3FC"
            strokeWidth="0.95"
            strokeDasharray="2 3"
            initial={false}
            animate={{
              r: metric.innerRadius,
              opacity: metric.innerRadius > 0 ? 0.78 : 0,
            }}
            transition={
              prefersReduced
                ? { duration: 0 }
                : { type: 'spring', stiffness: 280, damping: 28 }
            }
          />

          {/* Singularity center */}
          <circle cx="160" cy="95" r="2.3" fill="#7DD3FC" />

          {/* Clean schematic labels */}
          <text
            x="232"
            y="42"
            fill="rgba(224,242,254,0.75)"
            fontSize="9.5"
            fontFamily="JetBrains Mono, monospace"
          >
            r_ph
          </text>
          <text
            x="238"
            y="148"
            fill="rgba(125,211,252,0.88)"
            fontSize="9.5"
            fontFamily="JetBrains Mono, monospace"
          >
            r₊ / r₋
          </text>
        </svg>
      </div>

      {/* Bottom Metric Formula & Interactive Switcher */}
      <div className="relative z-10 space-y-3">
        <p className="font-mono-tech min-h-[2.4em] break-words text-center text-[10px] leading-relaxed text-slate-300 sm:min-h-0 sm:text-[11px]">
          {metric.equation}
        </p>

        <div
          className="grid grid-cols-4 gap-1 rounded-full border border-white/10 bg-white/[0.05] p-1"
          role="tablist"
          aria-label="Select black hole spacetime metric"
        >
          {METRICS.map((item) => {
            const active = item.id === selectedMetric;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedMetric(item.id)}
                className={`relative flex min-h-[34px] cursor-pointer items-center justify-center rounded-full px-1 text-[10.5px] font-semibold transition-colors sm:min-h-[36px] sm:text-[11px] ${
                  active ? 'text-[#080B10]' : 'text-slate-300 hover:text-white'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId={`bh-metric-pill-${instanceId}`}
                    transition={
                      prefersReduced
                        ? { duration: 0 }
                        : { type: 'spring', stiffness: 420, damping: 30 }
                    }
                    className="absolute inset-0 rounded-full bg-[#F5F7FA] shadow-[0_2px_10px_rgba(255,255,255,0.22)]"
                  />
                )}
                <span className="relative z-10 whitespace-nowrap">{item.short}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

const PATTERN_CELLS = [
  { id: 0, target: true, shape: 'ring' },
  { id: 1, target: false, shape: 'cross' },
  { id: 2, target: true, shape: 'ring' },
  { id: 3, target: false, shape: 'dot' },
  { id: 4, target: false, shape: 'square' },
  { id: 5, target: true, shape: 'ring' },
  { id: 6, target: false, shape: 'cross' },
  { id: 7, target: false, shape: 'square' },
  { id: 8, target: true, shape: 'ring' },
] as const;

export function TurifyVisual({ expanded = false }: VisualProps) {
  const [selected, setSelected] = useState<number[]>([0, 2, 5]);
  const prefersReduced = useReducedMotion();

  const toggleCell = (id: number) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const resetCells = () => setSelected([]);

  const targetIds = PATTERN_CELLS.filter((c) => c.target).map((c) => c.id);
  const solved =
    selected.length === targetIds.length &&
    targetIds.every((id) => selected.includes(id));

  return (
    <div
      className={`contain-paint relative flex h-full flex-col justify-between overflow-hidden rounded-[22px] border border-[var(--border-subtle)] bg-[var(--surface)]/80 ${
        expanded ? 'min-h-[360px] p-5 sm:min-h-[420px] sm:p-8' : 'min-h-[296px] p-4 sm:min-h-[320px] sm:p-6'
      }`}
    >
      <div
        aria-hidden="true"
        className="light-scientific-grid pointer-events-none absolute inset-0 opacity-65"
      />

      {/* Instrument Header */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 font-mono-tech text-[10.5px] font-medium tracking-[0.12em] text-[var(--accent-ink)] uppercase">
          <IconMatrixSkills className="h-3.5 w-3.5" />
          Logic Matrix
        </span>
        <span
          className={`inline-flex items-center gap-1 font-mono-tech text-[10.5px] font-medium transition-colors ${
            solved
              ? 'text-emerald-600 dark:text-emerald-400'
              : 'text-[var(--text-secondary)]'
          }`}
        >
          {solved ? (
            <>
              <IconOpticalCheck className="h-3.5 w-3.5" />
              Verified
            </>
          ) : (
            'Select rings'
          )}
        </span>
      </div>

      {/* Interactive 3x3 Spatial Pattern Verification Instrument */}
      <div className={`relative z-10 flex flex-1 items-center justify-center ${expanded ? 'my-6' : 'my-4 sm:my-5'}`}>
        <div
          className={`grid w-full grid-cols-3 gap-2.5 sm:gap-3 ${
            expanded ? 'max-w-[300px]' : 'max-w-[232px]'
          }`}
        >
          {PATTERN_CELLS.map((cell) => {
            const isSelected = selected.includes(cell.id);
            return (
              <motion.button
                key={cell.id}
                type="button"
                onClick={() => toggleCell(cell.id)}
                whileHover={prefersReduced ? undefined : { scale: 1.05 }}
                whileTap={prefersReduced ? undefined : { scale: 0.9 }}
                transition={{ type: 'spring', stiffness: 460, damping: 24 }}
                aria-pressed={isSelected}
                aria-label={`Puzzle cell ${cell.id + 1}: ${cell.shape}`}
                className={`relative flex aspect-square min-h-[54px] cursor-pointer items-center justify-center rounded-[14px] border transition-colors duration-200 ${
                  isSelected
                    ? 'border-[#0284C7]/60 bg-[#7DD3FC]/20 shadow-[0_6px_16px_-10px_rgba(125,211,252,0.55)] dark:border-[#7DD3FC]/65 dark:bg-[#7DD3FC]/16'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)]/92 hover:border-[var(--border-strong)]'
                }`}
              >
                {cell.shape === 'ring' && (
                  <span
                    className={`rounded-full border-[2px] transition-colors ${
                      expanded ? 'h-8 w-8' : 'h-6 w-6'
                    } ${
                      isSelected
                        ? 'border-[#0369A1] dark:border-[#7DD3FC]'
                        : 'border-[var(--text-primary)]/70'
                    }`}
                  />
                )}
                {cell.shape === 'square' && (
                  <span
                    className={`rounded-[4px] border-[1.75px] border-[var(--text-secondary)]/65 ${
                      expanded ? 'h-6 w-6' : 'h-5 w-5'
                    }`}
                  />
                )}
                {cell.shape === 'cross' && (
                  <svg
                    viewBox="0 0 24 24"
                    className={`text-[var(--text-secondary)]/65 ${expanded ? 'h-6 w-6' : 'h-5 w-5'}`}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.9"
                  >
                    <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
                  </svg>
                )}
                {cell.shape === 'dot' && (
                  <span
                    className={`rounded-full bg-[var(--text-secondary)]/65 ${
                      expanded ? 'h-3 w-3' : 'h-2.5 w-2.5'
                    }`}
                  />
                )}

                {isSelected && (
                  <motion.span
                    initial={prefersReduced ? false : { scale: 0, rotate: -30 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ type: 'spring', stiffness: 520, damping: 22 }}
                    className="absolute top-1.5 right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#0369A1] text-white dark:bg-[#7DD3FC] dark:text-[#080B10]"
                  >
                    <IconOpticalCheck className="h-2.5 w-2.5" strokeWidth={2.8} />
                  </motion.span>
                )}
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Footer Strip */}
      <div className="relative z-10 flex items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3 font-mono-tech text-[10.5px] text-[var(--text-secondary)]">
        <span>Pattern Rule: Topology</span>
        <div className="flex items-center gap-3">
          {selected.length > 0 && (
            <button
              type="button"
              onClick={resetCells}
              className="cursor-pointer font-medium text-[var(--accent-ink)] underline-offset-4 transition-opacity hover:underline"
            >
              Reset
            </button>
          )}
          <span>
            {selected.length}/{targetIds.length} nodes
          </span>
        </div>
      </div>
    </div>
  );
}
