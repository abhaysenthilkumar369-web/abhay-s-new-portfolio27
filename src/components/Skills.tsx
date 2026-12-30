import { motion, useReducedMotion } from 'framer-motion';
import {
  Activity,
  Code2,
  Cpu,
  Database,
  GitBranch,
  Orbit,
  Sparkles,
  SunMedium,
  Telescope,
  Terminal,
  Waves,
  Wrench,
} from 'lucide-react';
import { SKILL_GROUPS } from '../data/portfolio';
import { SectionReveal, StaggerGroup, StaggerItem } from './SectionReveal';

const GROUP_ICONS: Record<string, typeof Orbit> = {
  physics: Orbit,
  technical: Code2,
  tools: Wrench,
};

const ITEM_ICONS: Record<string, typeof Orbit> = {
  'Black Hole Thermodynamics': Orbit,
  'Solar & Stellar Physics': SunMedium,
  'Light Curve Analysis': Activity,
  'Atmospheric & Ionospheric Science': Waves,
  'Python (NumPy, Matplotlib)': Terminal,
  FastAPI: Code2,
  'C++': Cpu,
  Arduino: Cpu,
  'Git & GitHub': GitBranch,
  'Data Reduction': Database,
  'Telescope Observation': Telescope,
  'Antigravity & Codex': Sparkles,
};

export function Skills() {
  const prefersReduced = useReducedMotion();

  return (
    <section
      id="skills"
      aria-labelledby="skills-heading"
      className="contain-section relative scroll-mt-16 px-4 py-16 sm:px-8 md:py-24"
    >
      <div className="mx-auto max-w-5xl">
        <SectionReveal className="mb-10 md:mb-12">
          <h2
            id="skills-heading"
            className="text-[clamp(1.9rem,3.8vw,2.65rem)] leading-[1.1] font-semibold tracking-[-0.032em] text-[var(--text-primary)]"
          >
            Skills &amp; Technical Stack
          </h2>
        </SectionReveal>

        <StaggerGroup
          stagger={0.08}
          delayChildren={0.05}
          className="grid grid-cols-1 gap-5 md:grid-cols-3 md:gap-6"
        >
          {SKILL_GROUPS.map((group) => {
            const GroupIcon = GROUP_ICONS[group.id] ?? Orbit;

            return (
              <StaggerItem key={group.id} yOffset={22}>
                <motion.div
                  whileHover={prefersReduced ? undefined : { y: -4 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 26 }}
                  className="surface-card group flex h-full flex-col rounded-[22px] p-6"
                >
                  <div className="flex items-center gap-2.5 border-b border-[var(--border-subtle)] pb-4">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent-ink)] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] [@media(hover:hover)]:group-hover:scale-110 [@media(hover:hover)]:group-hover:rotate-[-4deg]">
                      <GroupIcon className="h-4 w-4" strokeWidth={1.9} />
                    </span>
                    <h3 className="text-[16px] font-semibold tracking-[-0.015em] text-[var(--text-primary)]">
                      {group.title}
                    </h3>
                  </div>

                  <ul className="mt-5 space-y-3" aria-label={group.title}>
                    {group.items.map((skill) => {
                      const ItemIcon = ITEM_ICONS[skill] ?? Terminal;
                      return (
                        <li
                          key={skill}
                          className="group/item flex items-center gap-2.5 text-[14px] leading-[1.4] text-[var(--text-secondary)] transition-colors duration-200 hover:text-[var(--text-primary)]"
                        >
                          <ItemIcon
                            className="h-3.5 w-3.5 shrink-0 text-[var(--accent-ink)]/85 transition-transform duration-200 [@media(hover:hover)]:group-hover/item:scale-115 [@media(hover:hover)]:group-hover/item:translate-x-0.5"
                            strokeWidth={1.85}
                          />
                          <span>{skill}</span>
                        </li>
                      );
                    })}
                  </ul>
                </motion.div>
              </StaggerItem>
            );
          })}
        </StaggerGroup>
      </div>
    </section>
  );
}
