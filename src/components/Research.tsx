import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { PROJECTS } from '../data/portfolio';
import { BlackHoleVisual, TurifyVisual } from './ResearchVisuals';
import { SectionReveal } from './SectionReveal';

export function Research() {
  const prefersReduced = useReducedMotion();

  return (
    <section
      id="research"
      aria-labelledby="research-heading"
      className="contain-section relative scroll-mt-10 px-5 py-18 sm:px-8 md:py-24"
    >
      <div className="mx-auto max-w-5xl">
        <SectionReveal className="mb-10 md:mb-12">
          <h2
            id="research-heading"
            className="text-[clamp(1.9rem,3.8vw,2.65rem)] leading-[1.1] font-semibold tracking-[-0.032em] text-[var(--text-primary)]"
          >
            Highlighted Research &amp; Engineering
          </h2>
        </SectionReveal>

        <div className="space-y-7 md:space-y-9">
          {PROJECTS.map((project, idx) => {
            const isDarkFeature = project.id === 'black-hole';

            return (
              <SectionReveal key={project.id} delay={idx * 0.06}>
                <motion.article
                  whileHover={prefersReduced ? undefined : { y: -2 }}
                  transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                  className={`contain-paint overflow-hidden rounded-[26px] border ${
                    isDarkFeature
                      ? 'border-white/10 bg-[#0A0F17] text-[#F8FAFC] shadow-[0_20px_48px_-26px_rgba(0,0,0,0.65)]'
                      : 'surface-card'
                  }`}
                >
                  <div className="grid grid-cols-1 gap-6 p-5 sm:p-7 md:grid-cols-12 md:items-stretch md:gap-8 md:p-8">
                    {/* Text Content */}
                    <div
                      className={`flex flex-col justify-between md:col-span-6 ${
                        idx === 1 ? 'md:order-2' : ''
                      }`}
                    >
                      <div>
                        <span
                          className={`inline-block font-mono-tech text-[11px] font-medium tracking-[0.1em] uppercase ${
                            isDarkFeature ? 'text-[#7DD3FC]' : 'text-[var(--accent-ink)]'
                          }`}
                        >
                          {project.category}
                        </span>

                        <h3
                          className={`mt-4 text-[24px] leading-[1.2] font-semibold tracking-[-0.025em] sm:text-[28px] ${
                            isDarkFeature ? 'text-white' : 'text-[var(--text-primary)]'
                          }`}
                        >
                          {project.title}
                        </h3>

                        <p
                          className={`mt-4 text-[15px] leading-[1.68] ${
                            isDarkFeature ? 'text-slate-300' : 'text-[var(--text-secondary)]'
                          }`}
                        >
                          {project.description}
                        </p>
                      </div>

                      <div
                        className={`mt-8 flex flex-wrap items-center justify-between gap-4 border-t pt-6 ${
                          isDarkFeature ? 'border-white/10' : 'border-[var(--border-subtle)]'
                        }`}
                      >
                        <div className="flex flex-wrap gap-1.5">
                          {project.tags.map((tag) => (
                            <span
                              key={tag}
                              className={`rounded-full border px-2.5 py-1 text-[11.5px] font-medium ${
                                isDarkFeature
                                  ? 'border-white/10 bg-white/[0.04] text-slate-300'
                                  : 'border-[var(--border-subtle)] bg-[var(--surface)] text-[var(--text-secondary)]'
                              }`}
                            >
                              {tag}
                            </span>
                          ))}
                        </div>

                        {project.liveDemoUrl && (
                          <motion.a
                            href={project.liveDemoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            whileHover={prefersReduced ? undefined : { scale: 1.04, y: -1 }}
                            whileTap={prefersReduced ? undefined : { scale: 0.94 }}
                            transition={{ type: 'spring', stiffness: 480, damping: 24 }}
                            className={`group/btn inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full px-5 text-[12.5px] font-semibold tracking-[0.03em] transition-colors duration-200 ${
                              isDarkFeature
                                ? 'bg-[#7DD3FC] text-[#080B10] hover:bg-[#A5E1FE]'
                                : 'bg-[#111111] text-white hover:bg-[#242429] dark:bg-[#7DD3FC] dark:text-[#080B10] dark:hover:bg-[#A5E1FE]'
                            }`}
                          >
                            <span>LIVE DEMO</span>
                            <ArrowUpRight
                              className="h-3.5 w-3.5 transition-transform duration-200 [@media(hover:hover)]:group-hover/btn:translate-x-0.5 [@media(hover:hover)]:group-hover/btn:-translate-y-0.5"
                              strokeWidth={2.3}
                            />
                          </motion.a>
                        )}
                      </div>
                    </div>

                    {/* Visual Module */}
                    <div
                      className={`md:col-span-6 ${
                        idx === 1 ? 'md:order-1' : ''
                      }`}
                    >
                      {project.id === 'black-hole' ? (
                        <BlackHoleVisual />
                      ) : (
                        <TurifyVisual />
                      )}
                    </div>
                  </div>
                </motion.article>
              </SectionReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
