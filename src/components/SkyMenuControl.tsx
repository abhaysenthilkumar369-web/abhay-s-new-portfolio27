import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { Theme, ThemeToggleOrigin } from '../hooks/useTheme';
import {
  IconConstellationSky,
  IconOpticalClose,
  IconPhotosphereSun,
  IconTerminatorMoon,
} from './OpticalIcons';
import { useOpticalInteraction } from './useOpticalInteraction';

interface StarNode {
  id: string;
  label: string;
  x: number;
  y: number;
  r: number;
  tint?: string;
}

interface ConstellationSpec {
  id: string;
  abbr: string;
  name: string;
  hemisphere: string;
  principalStar: string;
  center: { x: number; y: number };
  stars: StarNode[];
  edges: [string, string][];
}

// Accurate schematic relative geometries for six iconic constellations
const CONSTELLATIONS: ConstellationSpec[] = [
  {
    id: 'orion',
    abbr: 'Ori',
    name: 'Orion',
    hemisphere: 'Equatorial',
    principalStar: 'Rigel & Betelgeuse',
    center: { x: 0, y: 0 },
    stars: [
      { id: 'betelgeuse', label: 'Betelgeuse', x: -24, y: -32, r: 2.8, tint: '#FFD6B0' },
      { id: 'bellatrix', label: 'Bellatrix', x: 20, y: -27, r: 2.1, tint: '#D8EEFF' },
      { id: 'alnitak', label: 'Alnitak', x: -10, y: 1, r: 2.0, tint: '#DCEEFF' },
      { id: 'alnilam', label: 'Alnilam', x: 0, y: -2, r: 2.2, tint: '#E6F3FF' },
      { id: 'mintaka', label: 'Mintaka', x: 10, y: -5, r: 1.9, tint: '#D8EEFF' },
      { id: 'saiph', label: 'Saiph', x: -21, y: 31, r: 2.0, tint: '#DCEEFF' },
      { id: 'rigel', label: 'Rigel', x: 23, y: 29, r: 2.9, tint: '#CBE6FF' },
    ],
    edges: [
      ['betelgeuse', 'bellatrix'],
      ['betelgeuse', 'alnitak'],
      ['bellatrix', 'mintaka'],
      ['alnitak', 'alnilam'],
      ['alnilam', 'mintaka'],
      ['alnitak', 'saiph'],
      ['mintaka', 'rigel'],
      ['saiph', 'rigel'],
    ],
  },
  {
    id: 'ursa-major',
    abbr: 'UMa',
    name: 'Ursa Major',
    hemisphere: 'Northern',
    principalStar: 'Alioth',
    center: { x: -112, y: -52 },
    stars: [
      { id: 'dubhe', label: 'Dubhe', x: -144, y: -74, r: 2.4, tint: '#FFE7C9' },
      { id: 'merak', label: 'Merak', x: -141, y: -52, r: 2.0, tint: '#F4F8FF' },
      { id: 'phecda', label: 'Phecda', x: -116, y: -47, r: 1.9, tint: '#F4F8FF' },
      { id: 'megrez', label: 'Megrez', x: -114, y: -64, r: 1.6, tint: '#F0F6FF' },
      { id: 'alioth', label: 'Alioth', x: -97, y: -61, r: 2.5, tint: '#EAF4FF' },
      { id: 'mizar', label: 'Mizar', x: -83, y: -52, r: 2.0, tint: '#E6F2FF' },
      { id: 'alkaid', label: 'Alkaid', x: -72, y: -33, r: 2.3, tint: '#CFE6FF' },
    ],
    edges: [
      ['dubhe', 'merak'],
      ['merak', 'phecda'],
      ['phecda', 'megrez'],
      ['megrez', 'dubhe'],
      ['megrez', 'alioth'],
      ['alioth', 'mizar'],
      ['mizar', 'alkaid'],
    ],
  },
  {
    id: 'cassiopeia',
    abbr: 'Cas',
    name: 'Cassiopeia',
    hemisphere: 'Northern',
    principalStar: 'Schedar',
    center: { x: 108, y: -56 },
    stars: [
      { id: 'caph', label: 'Caph', x: 76, y: -64, r: 2.1, tint: '#FFF2DE' },
      { id: 'schedar', label: 'Schedar', x: 92, y: -46, r: 2.5, tint: '#FFDDBA' },
      { id: 'gamma', label: 'Gamma Cas', x: 109, y: -58, r: 2.2, tint: '#D8EEFF' },
      { id: 'ruchbah', label: 'Ruchbah', x: 124, y: -44, r: 1.9, tint: '#EFF6FF' },
      { id: 'segin', label: 'Segin', x: 141, y: -62, r: 1.8, tint: '#D4EBFF' },
    ],
    edges: [
      ['caph', 'schedar'],
      ['schedar', 'gamma'],
      ['gamma', 'ruchbah'],
      ['ruchbah', 'segin'],
    ],
  },
  {
    id: 'cygnus',
    abbr: 'Cyg',
    name: 'Cygnus',
    hemisphere: 'Northern',
    principalStar: 'Deneb',
    center: { x: -102, y: 58 },
    stars: [
      { id: 'deneb', label: 'Deneb', x: -102, y: 26, r: 2.8, tint: '#E6F3FF' },
      { id: 'sadr', label: 'Sadr', x: -102, y: 54, r: 2.2, tint: '#FFF2DC' },
      { id: 'albireo', label: 'Albireo', x: -102, y: 88, r: 1.9, tint: '#FFD9AE' },
      { id: 'gienah', label: 'Gienah', x: -134, y: 58, r: 2.0, tint: '#FFE7CB' },
      { id: 'fawaris', label: 'Fawaris', x: -70, y: 49, r: 1.9, tint: '#E4F2FF' },
    ],
    edges: [
      ['deneb', 'sadr'],
      ['sadr', 'albireo'],
      ['gienah', 'sadr'],
      ['sadr', 'fawaris'],
    ],
  },
  {
    id: 'scorpius',
    abbr: 'Sco',
    name: 'Scorpius',
    hemisphere: 'Southern',
    principalStar: 'Antares',
    center: { x: 108, y: 56 },
    stars: [
      { id: 'graffias', label: 'Graffias', x: 82, y: 31, r: 2.0, tint: '#D8EEFF' },
      { id: 'dschubba', label: 'Dschubba', x: 88, y: 42, r: 2.0, tint: '#DCEEFF' },
      { id: 'antares', label: 'Antares', x: 102, y: 50, r: 2.9, tint: '#FFC299' },
      { id: 'eps-sco', label: 'Larawag', x: 112, y: 65, r: 2.0, tint: '#FFE4C4' },
      { id: 'zeta-sco', label: 'Zeta Sco', x: 114, y: 80, r: 1.7, tint: '#DCEEFF' },
      { id: 'sargas', label: 'Sargas', x: 127, y: 84, r: 2.1, tint: '#FFF2DC' },
      { id: 'shaula', label: 'Shaula', x: 136, y: 71, r: 2.4, tint: '#CFE6FF' },
    ],
    edges: [
      ['graffias', 'dschubba'],
      ['dschubba', 'antares'],
      ['antares', 'eps-sco'],
      ['eps-sco', 'zeta-sco'],
      ['zeta-sco', 'sargas'],
      ['sargas', 'shaula'],
    ],
  },
  {
    id: 'crux',
    abbr: 'Cru',
    name: 'Crux',
    hemisphere: 'Southern',
    principalStar: 'Acrux',
    center: { x: 0, y: 84 },
    stars: [
      { id: 'gacrux', label: 'Gacrux', x: 0, y: 66, r: 2.3, tint: '#FFCEAA' },
      { id: 'acrux', label: 'Acrux', x: 0, y: 102, r: 2.7, tint: '#CBE6FF' },
      { id: 'mimosa', label: 'Mimosa', x: -16, y: 82, r: 2.4, tint: '#D4EBFF' },
      { id: 'imai', label: 'Imai', x: 15, y: 81, r: 1.8, tint: '#E6F2FF' },
    ],
    edges: [
      ['gacrux', 'acrux'],
      ['mimosa', 'imai'],
    ],
  },
];

// Fixed faint background dust stars for authentic dome depth
const DOME_DUST = [
  { x: -158, y: -12, r: 0.7, a: 0.35 },
  { x: -128, y: -18, r: 0.8, a: 0.28 },
  { x: -64, y: -90, r: 0.9, a: 0.36 },
  { x: -46, y: -62, r: 0.7, a: 0.3 },
  { x: -34, y: 42, r: 0.7, a: 0.26 },
  { x: -58, y: 92, r: 0.8, a: 0.3 },
  { x: 42, y: -88, r: 0.8, a: 0.36 },
  { x: 58, y: -22, r: 0.7, a: 0.28 },
  { x: 52, y: 18, r: 0.85, a: 0.34 },
  { x: 152, y: -10, r: 0.8, a: 0.32 },
  { x: 148, y: 26, r: 0.7, a: 0.25 },
  { x: 44, y: 96, r: 0.75, a: 0.3 },
  { x: -12, y: -92, r: 0.75, a: 0.34 },
  { x: 18, y: -64, r: 0.65, a: 0.24 },
  { x: -68, y: 12, r: 0.75, a: 0.32 },
  { x: 74, y: -4, r: 0.7, a: 0.26 },
];

interface SkyMenuControlProps {
  theme: Theme;
  onToggleTheme: (origin?: ThemeToggleOrigin) => void;
  showStars: boolean;
  onToggleStars: () => void;
  placement: 'top' | 'bottom';
  className?: string;
}

export function SkyMenuControl({
  theme,
  onToggleTheme,
  showStars,
  onToggleStars,
  placement,
  className = '',
}: SkyMenuControlProps) {
  const prefersReduced = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [activeId, setActiveId] = useState<string>('orion');
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);

  const wrapRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{ active: boolean; startX: number; startY: number; originX: number; originY: number }>({
    active: false,
    startX: 0,
    startY: 0,
    originX: 0,
    originY: 0,
  });

  const { pressed, rippleNodes, handlers } = useOpticalInteraction<HTMLButtonElement>();

  const activeConstellation =
    CONSTELLATIONS.find((c) => c.id === activeId) ?? CONSTELLATIONS[0];

  const closeMenu = useCallback(() => setOpen(false), []);

  useEffect(() => {
    if (!open) return;

    const onPointerDown = (event: PointerEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(event.target as Node)) {
        closeMenu();
      }
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeMenu();
    };

    document.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, closeMenu]);

  const focusConstellation = useCallback((spec: ConstellationSpec) => {
    setActiveId(spec.id);
    setPan({ x: -spec.center.x, y: -spec.center.y });
  }, []);

  const handleMapPointerDown = (event: React.PointerEvent<SVGSVGElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = {
      active: true,
      startX: event.clientX,
      startY: event.clientY,
      originX: pan.x,
      originY: pan.y,
    };
    setIsDragging(true);
  };

  const handleMapPointerMove = (event: React.PointerEvent<SVGSVGElement>) => {
    if (!dragRef.current.active) return;
    const dx = event.clientX - dragRef.current.startX;
    const dy = event.clientY - dragRef.current.startY;
    const nextX = Math.max(-135, Math.min(135, dragRef.current.originX + dx * 0.85));
    const nextY = Math.max(-92, Math.min(92, dragRef.current.originY + dy * 0.85));
    setPan({ x: nextX, y: nextY });
  };

  const handleMapPointerEnd = () => {
    dragRef.current.active = false;
    setIsDragging(false);
  };

  const handleModePick = (targetTheme: Theme, event: React.MouseEvent<HTMLButtonElement>) => {
    if (theme === targetTheme) return;
    const rect = event.currentTarget.getBoundingClientRect();
    onToggleTheme({
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    });
  };

  const popoverPosition =
    placement === 'top'
      ? 'top-[calc(100%+12px)] -right-[42px] sm:right-0 origin-top-right'
      : 'bottom-[calc(100%+14px)] right-0 origin-bottom-right';

  const isDark = theme === 'dark';

  return (
    <div ref={wrapRef} className="relative inline-flex shrink-0 items-center">
      <motion.button
        type="button"
        data-pressed={pressed}
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Open background and constellation star map menu"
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
            open ? 'text-[var(--accent-ink)]' : 'text-[var(--text-primary)]'
          }`}
        >
          <IconConstellationSky className="h-[16px] w-[16px]" />
        </span>
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-label="Background and celestial star map"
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
            transition={{ type: 'spring', stiffness: 410, damping: 28, mass: 0.82 }}
            className={`lens-glass absolute ${popoverPosition} z-50 w-[296px] max-w-[calc(100vw-24px)] rounded-[26px] p-3.5`}
          >
            <span className="lens-refract-ring" aria-hidden="true" />

            <div className="relative z-10 flex flex-col gap-3">
              {/* Header */}
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-[12.5px] font-semibold tracking-[-0.01em] text-[var(--text-primary)]">
                    Celestial Sky
                  </p>
                  <p className="text-[10.5px] text-[var(--text-tertiary)]">
                    Drag map or select a constellation
                  </p>
                </div>

                <button
                  type="button"
                  onClick={closeMenu}
                  aria-label="Close celestial sky menu"
                  className="lens-droplet h-7 w-7 shrink-0 cursor-pointer rounded-full text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
                >
                  <IconOpticalClose className="h-3.5 w-3.5" />
                </button>
              </div>

              {/* Background Theme Switch + Starfield Toggle */}
              <div className="flex items-center gap-2">
                <div className="flex flex-1 rounded-full bg-[var(--droplet-fill)] p-0.5 ring-1 ring-[var(--border-subtle)]">
                  <button
                    type="button"
                    onClick={(e) => handleModePick('dark', e)}
                    className={`flex h-7 flex-1 cursor-pointer items-center justify-center gap-1 rounded-full text-[11px] font-medium transition-colors ${
                      isDark
                        ? 'bg-[#F5F7FA] text-[#0B0F17] shadow-sm'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <IconTerminatorMoon className="h-3 w-3" />
                    <span>Dark</span>
                  </button>
                  <button
                    type="button"
                    onClick={(e) => handleModePick('light', e)}
                    className={`flex h-7 flex-1 cursor-pointer items-center justify-center gap-1 rounded-full text-[11px] font-medium transition-colors ${
                      !isDark
                        ? 'bg-[#111318] text-white shadow-sm'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <IconPhotosphereSun className="h-3 w-3" />
                    <span>Light</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={onToggleStars}
                  aria-pressed={showStars}
                  className={`h-8 shrink-0 cursor-pointer rounded-full px-3 text-[11px] font-medium transition-colors ring-1 ${
                    showStars
                      ? 'bg-[var(--accent-soft)] text-[var(--accent-ink)] ring-[var(--accent-border)]'
                      : 'bg-[var(--droplet-fill)] text-[var(--text-secondary)] ring-[var(--border-subtle)]'
                  }`}
                >
                  Stars {showStars ? 'On' : 'Off'}
                </button>
              </div>

              {/* Interactive Circular Mini Celestial Star Map Viewport */}
              <div className="relative overflow-hidden rounded-[20px] border border-white/12 bg-[#05080F] shadow-[inset_0_2px_18px_rgba(0,0,0,0.85)]">
                <svg
                  viewBox="-118 -86 236 172"
                  className={`h-[186px] w-full select-none ${
                    isDragging ? 'cursor-grabbing' : 'cursor-grab'
                  }`}
                  style={{ touchAction: 'none' }}
                  role="img"
                  aria-label={`Interactive star map highlighting ${activeConstellation.name}`}
                  onPointerDown={handleMapPointerDown}
                  onPointerMove={handleMapPointerMove}
                  onPointerUp={handleMapPointerEnd}
                  onPointerCancel={handleMapPointerEnd}
                >
                  <defs>
                    <radialGradient id="skyDomeGlow" cx="50%" cy="50%" r="60%">
                      <stop offset="0%" stopColor="#102038" stopOpacity="0.65" />
                      <stop offset="68%" stopColor="#070B14" stopOpacity="0.3" />
                      <stop offset="100%" stopColor="#030509" stopOpacity="0" />
                    </radialGradient>
                    <radialGradient id="starHalo" cx="50%" cy="50%" r="50%">
                      <stop offset="0%" stopColor="#E0F2FE" stopOpacity="0.7" />
                      <stop offset="100%" stopColor="#7DD3FC" stopOpacity="0" />
                    </radialGradient>
                  </defs>

                  <rect x="-118" y="-86" width="236" height="172" fill="url(#skyDomeGlow)" />

                  {/* Subtle equatorial reticle circles */}
                  <circle cx="0" cy="0" r="46" fill="none" stroke="rgba(125,211,252,0.09)" strokeWidth="0.6" strokeDasharray="2 4" />
                  <circle cx="0" cy="0" r="82" fill="none" stroke="rgba(125,211,252,0.08)" strokeWidth="0.6" />

                  {/* Pannable celestial sphere group */}
                  <g
                    style={{
                      transform: `translate3d(${pan.x}px, ${pan.y}px, 0)`,
                      transition: isDragging || prefersReduced ? 'none' : 'transform 560ms cubic-bezier(0.22, 1, 0.36, 1)',
                    }}
                  >
                    {/* Ambient faint dust stars */}
                    {DOME_DUST.map((d, i) => (
                      <circle key={i} cx={d.x} cy={d.y} r={d.r} fill="#E6F2FF" opacity={d.a} />
                    ))}

                    {/* All Constellations */}
                    {CONSTELLATIONS.map((c) => {
                      const isActive = c.id === activeId;
                      const starById = new Map(c.stars.map((s) => [s.id, s]));

                      return (
                        <g
                          key={c.id}
                          onClick={(e) => {
                            e.stopPropagation();
                            focusConstellation(c);
                          }}
                          className="cursor-pointer"
                        >
                          {/* Invisible hit zone for easy tapping on mobile */}
                          <circle cx={c.center.x} cy={c.center.y} r="34" fill="transparent" />

                          {/* Connecting asterism lines */}
                          {c.edges.map(([fromId, toId]) => {
                            const a = starById.get(fromId);
                            const b = starById.get(toId);
                            if (!a || !b) return null;
                            return (
                              <line
                                key={`${fromId}-${toId}`}
                                x1={a.x}
                                y1={a.y}
                                x2={b.x}
                                y2={b.y}
                                stroke={isActive ? '#7DD3FC' : 'rgba(226, 238, 255, 0.25)'}
                                strokeWidth={isActive ? 1.15 : 0.7}
                                strokeLinecap="round"
                                style={{ transition: 'stroke 260ms ease, stroke-width 260ms ease' }}
                              />
                            );
                          })}

                          {/* Stars */}
                          {c.stars.map((star) => (
                            <g key={star.id}>
                              {isActive && (
                                <circle
                                  cx={star.x}
                                  cy={star.y}
                                  r={star.r * 3.1}
                                  fill="url(#starHalo)"
                                />
                              )}
                              <circle
                                cx={star.x}
                                cy={star.y}
                                r={isActive ? star.r : star.r * 0.78}
                                fill={star.tint ?? '#F0F6FF'}
                                opacity={isActive ? 1 : 0.58}
                                style={{ transition: 'r 260ms ease, opacity 260ms ease' }}
                              />
                            </g>
                          ))}

                          {/* Constellation Abbreviation Label */}
                          <text
                            x={c.center.x}
                            y={c.center.y - 40}
                            textAnchor="middle"
                            fill={isActive ? '#7DD3FC' : 'rgba(203, 213, 225, 0.45)'}
                            fontSize="7.5"
                            fontFamily="JetBrains Mono, monospace"
                            letterSpacing="0.08em"
                          >
                            {c.abbr.toUpperCase()}
                          </text>
                        </g>
                      );
                    })}
                  </g>

                  {/* Tiny corner compass ticks */}
                  <text x="0" y="-75" textAnchor="middle" fill="rgba(226,238,255,0.38)" fontSize="6.5" fontFamily="JetBrains Mono, monospace">
                    N
                  </text>
                  <text x="0" y="80" textAnchor="middle" fill="rgba(226,238,255,0.32)" fontSize="6.5" fontFamily="JetBrains Mono, monospace">
                    S
                  </text>
                </svg>

                {/* Quiet bottom readout overlaid inside map aperture */}
                <div className="pointer-events-none flex items-center justify-between gap-2 border-t border-white/10 bg-[#05080F]/92 px-3 py-2 text-[10.5px]">
                  <div className="min-w-0 truncate">
                    <span className="font-semibold text-white">
                      {activeConstellation.name}
                    </span>
                    <span className="ml-1.5 font-mono-tech text-[#7DD3FC]">
                      {activeConstellation.abbr}
                    </span>
                  </div>
                  <span className="shrink-0 text-[10px] text-slate-300">
                    {activeConstellation.hemisphere} · {activeConstellation.principalStar}
                  </span>
                </div>
              </div>

              {/* Quick Constellation Selector Chips */}
              <div className="grid grid-cols-6 gap-1">
                {CONSTELLATIONS.map((c) => {
                  const active = c.id === activeId;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => focusConstellation(c)}
                      className={`flex h-7 cursor-pointer items-center justify-center rounded-full font-mono-tech text-[10px] font-medium transition-colors ${
                        active
                          ? 'bg-[#7DD3FC]/20 text-[var(--accent-ink)] ring-1 ring-[var(--accent-border)]'
                          : 'bg-[var(--droplet-fill)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {c.abbr}
                    </button>
                  );
                })}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
