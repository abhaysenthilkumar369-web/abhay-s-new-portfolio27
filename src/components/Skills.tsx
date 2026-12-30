import { motion, useReducedMotion } from 'framer-motion';
import { SKILL_GROUPS } from '../data/portfolio';
import {
  IconBracketLens,
  IconChipMicro,
  IconConstellationSky,
  IconDataStack,
  IconGitNodes,
  IconHorizonResearch,
  IconLightCurve,
  IconOrbitalCaustic,
  IconPhotosphereSun,
  IconTelescopeLens,
  IconVernierCaliper,
  IconWaveLayer,
  type OpticalIconProps,
} from './OpticalIcons';
import { SectionReveal, StaggerGroup, StaggerItem } from './SectionReveal';
import { useOpticalInteraction } from './useOpticalInteraction';

type IconComponent = (props: OpticalIconProps) => JSX.Element;

const GROUP_ICONS: Record<string, IconComponent> = {
  physics: IconOrbitalCaustic,
  technical: IconBracketLens,
  tools: IconVernierCaliper,
};

const ITEM_ICONS: Record<string, IconComponent> = {
  'Black Hole Thermodynamics': IconHorizonResearch,
  'Solar & Stellar Physics': IconPhotosphereSun,
  'Light Curve Analysis': IconLightCurve,
  'Atmospheric & Ionospheric Science': IconWaveLayer,
  'Python (NumPy, Matplotlib)': IconBracketLens,
  FastAPI: IconVernierCaliper,
  'C++': IconChipMicro,
  Arduino: IconChipMicro,
  'Git & GitHub': IconGitNodes,
  'Data Reduction': IconDataStack,
  'Telescope Observation': IconTelescopeLens,
  'Antigravity & Codex': IconConstellationSky,
};

function SkillGlassCard({
  group,
}: {
  group: (typeof SKILL_GROUPS)[number];
}) {
  const prefersReduced = useReducedMotion();
  const cardGlass = useOpticalInteraction<HTMLDivElement>();
  const GroupIcon = GROUP_ICONS[group.id] ?? IconOrbitalCaustic;

  return (
    <motion.div
      whileHover={prefersReduced ? undefined : { y: -3 }}
      transition={{ type: 'spring', stiffness: 320, damping: 28, mass: 0.9 }}
      className="apple-glass-pane research-card group relative flex h-full flex-col overflow-hidden rounded-[26px] p-6 sm:rounded-[30px] sm:p-7"
      {...cardGlass.handlers}
    >
      <span className="lens-refract-ring" aria-hidden="true" />
      <span className="lens-specular" aria-hidden="true" />

      <div className="relative z-10 flex items-center gap-3 border-b border-[var(--border-subtle)] pb-4">
        <span className="lens-droplet h-9 w-9 shrink-0 rounded-full text-[var(--accent-ink)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] [@media(hover:hover)]:group-hover:scale-105">
          <GroupIcon className="h-[17px] w-[17px]" />
        </span>
        <h3 className="text-[16.5px] font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
          {group.title}
        </h3>
      </div>

      <ul className="relative z-10 mt-5 space-y-3.5" aria-label={group.title}>
        {group.items.map((skill) => {
          const ItemIcon = ITEM_ICONS[skill] ?? IconVernierCaliper;
          return (
            <li
              key={skill}
              className="group/item flex items-center gap-3 text-[14px] leading-[1.42] text-[var(--text-secondary)] transition-colors duration-200 hover:text-[var(--text-primary)]"
            >
              <span className="lens-droplet h-7 w-7 shrink-0 rounded-full text-[var(--text-primary)] transition-colors duration-200 [@media(hover:hover)]:group-hover/item:text-[var(--accent-ink)]">
                <ItemIcon className="h-[14px] w-[14px]" />
              </span>
              <span className="min-w-0">{skill}</span>
            </li>
          );
        })}
      </ul>
    </motion.div>
  );
}

export function Skills() {
  return (
    <section
      id="skills"
      aria-labelledby="skills-heading"
      className="contain-section relative scroll-mt-16 px-4 py-16 sm:px-8 md:py-24 lg:px-10 lg:py-28"
    >
      <div className="mx-auto max-w-5xl">
        {/* Quiet Apple-style editorial opener matching About, Research & Experience */}
        <SectionReveal className="mb-10 flex flex-col justify-between gap-3 border-t border-[var(--border-subtle)] pt-12 sm:flex-row sm:items-end md:mb-14 md:pt-16">
          <div>
            <p className="text-[12.5px] font-medium tracking-[0.02em] text-[var(--accent-ink)]">
              Capabilities
            </p>
            <h2
              id="skills-heading"
              style={{ textWrap: 'balance' }}
              className="mt-2 text-[clamp(1.9rem,4vw,2.85rem)] leading-[1.08] font-semibold tracking-[-0.035em] text-[var(--text-primary)]"
            >
              Skills &amp; Technical Stack
            </h2>
          </div>
          <p className="max-w-xs text-[13.5px] leading-relaxed text-[var(--text-tertiary)] sm:text-right">
            Domain research, code, and instrumentation
          </p>
        </SectionReveal>

        <StaggerGroup
          stagger={0.07}
          delayChildren={0.04}
          className="grid grid-cols-1 gap-5 md:grid-cols-3 md:gap-6"
        >
          {SKILL_GROUPS.map((group) => (
            <StaggerItem key={group.id} yOffset={18}>
              <SkillGlassCard group={group} />
            </StaggerItem>
          ))}
        </StaggerGroup>
      </div>
    </section>
  );
}
