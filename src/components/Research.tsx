import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { PROJECTS, type ProjectItem } from '../data/portfolio';
import {
  IconOpticalArrow,
  IconOpticalClose,
  IconOpticalExpand,
} from './OpticalIcons';
import { BlackHoleVisual, TurifyVisual } from './ResearchVisuals';
import { APPLE_EASE, SectionReveal } from './SectionReveal';
import { useOpticalInteraction } from './useOpticalInteraction';

function ResearchCard({
  project,
  index,
  onExpand,
}: {
  project: ProjectItem;
  index: number;
  onExpand: (project: ProjectItem) => void;
}) {
  const prefersReduced = useReducedMotion();
  const cardGlass = useOpticalInteraction<HTMLElement>();
  const previewControl = useOpticalInteraction<HTMLButtonElement>();
  const demoControl = useOpticalInteraction<HTMLAnchorElement>();

  return (
    <SectionReveal delay={index * 0.06}>
      <motion.article
        whileHover={prefersReduced ? undefined : { y: -4, scale: 1.004 }}
        transition={{ type: 'spring', stiffness: 320, damping: 28, mass: 0.9 }}
        className="apple-glass-pane research-card group relative overflow-hidden rounded-[28px] sm:rounded-[32px]"
        {...cardGlass.handlers}
      >
        <span className="lens-refract-ring" aria-hidden="true" />
        <span className="lens-specular" aria-hidden="true" />

        <div className="relative z-10 grid grid-cols-1 gap-6 p-5 sm:p-7 md:grid-cols-12 md:items-stretch md:gap-8 md:p-9 lg:p-10">
          {/* Editorial Copy & Action Column */}
          <div
            className={`flex flex-col justify-between md:col-span-6 ${
              index === 1 ? 'md:order-2' : ''
            }`}
          >
            <div>
              <p className="text-[12.5px] font-medium tracking-[0.02em] text-[var(--accent-ink)]">
                {project.category}
              </p>

              <h3
                style={{ textWrap: 'balance' }}
                className="mt-3 text-[clamp(1.45rem,2.6vw,1.95rem)] leading-[1.18] font-semibold tracking-[-0.028em] text-[var(--text-primary)]"
              >
                {project.title}
              </h3>

              <p className="mt-4 text-[14.5px] leading-[1.68] text-[var(--text-secondary)] sm:text-[15.5px]">
                {project.description}
              </p>
            </div>

            <div className="mt-7 space-y-5 border-t border-[var(--border-subtle)] pt-5 sm:mt-8 sm:pt-6">
              {/* Unboxed inline metadata ledger */}
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 font-mono-tech text-[11.5px] text-[var(--text-tertiary)]">
                {project.tags.map((tag, i) => (
                  <span key={tag} className="inline-flex items-center gap-3">
                    {i > 0 && (
                      <span aria-hidden="true" className="opacity-45">
                        ·
                      </span>
                    )}
                    <span>{tag}</span>
                  </span>
                ))}
              </div>

              {/* Prominent Interactive Preview + Live Demo Actions */}
              <div className="flex flex-wrap items-center gap-3">
                <motion.button
                  type="button"
                  onClick={() => onExpand(project)}
                  data-pressed={previewControl.pressed}
                  whileHover={prefersReduced ? undefined : { scale: 1.025, y: -1 }}
                  whileTap={prefersReduced ? undefined : { scale: 0.96 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 26 }}
                  className="research-preview-btn group/preview relative inline-flex h-11 flex-1 cursor-pointer items-center justify-center gap-2 overflow-hidden rounded-full px-5 text-[13px] font-semibold tracking-[0.01em] whitespace-nowrap text-[var(--text-primary)] sm:flex-none"
                  {...previewControl.handlers}
                >
                  <span className="lens-specular" aria-hidden="true" />
                  {previewControl.rippleNodes}
                  <IconOpticalExpand className="relative z-10 h-4 w-4 text-[var(--accent-ink)] transition-transform duration-200 [@media(hover:hover)]:group-hover/preview:scale-110" />
                  <span className="relative z-10">Interactive Preview</span>
                </motion.button>

                {project.liveDemoUrl && (
                  <motion.a
                    href={project.liveDemoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-pressed={demoControl.pressed}
                    whileHover={prefersReduced ? undefined : { scale: 1.025, y: -1 }}
                    whileTap={prefersReduced ? undefined : { scale: 0.96 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 26 }}
                    className="lens-button group/btn relative inline-flex h-11 flex-1 items-center justify-center gap-2 overflow-hidden rounded-full px-5 text-[13px] font-semibold tracking-[0.01em] whitespace-nowrap sm:flex-none"
                    {...demoControl.handlers}
                  >
                    <span className="lens-specular" aria-hidden="true" />
                    {demoControl.rippleNodes}
                    <span className="relative z-10">Live Demo</span>
                    <IconOpticalArrow className="relative z-10 h-3.5 w-3.5 transition-transform duration-200 [@media(hover:hover)]:group-hover/btn:translate-x-0.5 [@media(hover:hover)]:group-hover/btn:-translate-y-0.5" />
                  </motion.a>
                )}
              </div>
            </div>
          </div>

          {/* Interactive Simulation Stage */}
          <div
            className={`relative md:col-span-6 ${
              index === 1 ? 'md:order-1' : ''
            }`}
          >
            {project.id === 'black-hole' ? (
              <BlackHoleVisual instanceId="card-bh" />
            ) : (
              <TurifyVisual instanceId="card-turify" />
            )}
          </div>
        </div>
      </motion.article>
    </SectionReveal>
  );
}

export function Research() {
  const prefersReduced = useReducedMotion();
  const [expandedProject, setExpandedProject] = useState<ProjectItem | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  const closeModal = useCallback(() => setExpandedProject(null), []);

  useEffect(() => {
    if (!expandedProject) return;

    const { body, documentElement } = document;
    const prevOverflow = body.style.overflow;
    const prevPaddingRight = body.style.paddingRight;
    const scrollbarWidth = window.innerWidth - documentElement.clientWidth;

    body.style.overflow = 'hidden';
    if (scrollbarWidth > 0) {
      body.style.paddingRight = `${scrollbarWidth}px`;
    }

    const focusTimer = window.setTimeout(() => {
      closeBtnRef.current?.focus({ preventScroll: true });
    }, 40);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeModal();
      }
    };

    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', onKeyDown);
      body.style.overflow = prevOverflow;
      body.style.paddingRight = prevPaddingRight;
    };
  }, [expandedProject, closeModal]);

  return (
    <section
      id="research"
      aria-labelledby="research-heading"
      className="contain-section relative scroll-mt-16 px-4 py-16 sm:px-8 md:py-24 lg:px-10 lg:py-28"
    >
      <div className="mx-auto max-w-5xl">
        {/* Quiet Apple-style editorial opener matching About */}
        <SectionReveal className="mb-10 flex flex-col justify-between gap-3 border-t border-[var(--border-subtle)] pt-12 sm:flex-row sm:items-end md:mb-14 md:pt-16">
          <div>
            <p className="text-[12.5px] font-medium tracking-[0.02em] text-[var(--accent-ink)]">
              Research
            </p>
            <h2
              id="research-heading"
              style={{ textWrap: 'balance' }}
              className="mt-2 text-[clamp(1.9rem,4vw,2.85rem)] leading-[1.08] font-semibold tracking-[-0.035em] text-[var(--text-primary)]"
            >
              Highlighted Research &amp; Engineering
            </h2>
          </div>
          <p className="max-w-xs text-[13.5px] leading-relaxed text-[var(--text-tertiary)] sm:text-right">
            Interactive simulations and live platforms
          </p>
        </SectionReveal>

        <div className="space-y-6 md:space-y-9">
          {PROJECTS.map((project, idx) => (
            <ResearchCard
              key={project.id}
              project={project}
              index={idx}
              onExpand={setExpandedProject}
            />
          ))}
        </div>
      </div>

      {/* Expanded Apple-grade Frosted Glass Simulation Modal */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {expandedProject && (
              <motion.div
                key="simulation-preview-modal"
                role="dialog"
                aria-modal="true"
                aria-label={`${expandedProject.title} — Interactive Preview`}
                onClick={closeModal}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: prefersReduced ? 0.12 : 0.24, ease: APPLE_EASE }}
                style={{ backgroundColor: 'rgba(6, 9, 14, 0.78)' }}
                className="preview-scrim fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6"
              >
                <motion.div
                  onClick={(event) => event.stopPropagation()}
                  initial={
                    prefersReduced
                      ? { opacity: 0 }
                      : { opacity: 0, scale: 0.92, y: 18 }
                  }
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={
                    prefersReduced
                      ? { opacity: 0 }
                      : { opacity: 0, scale: 0.95, y: 10 }
                  }
                  transition={
                    prefersReduced
                      ? { duration: 0.12 }
                      : { type: 'spring', stiffness: 330, damping: 28, mass: 0.85 }
                  }
                  className="apple-glass-pane relative flex max-h-[90svh] w-full max-w-3xl flex-col overflow-hidden rounded-[28px] p-4 sm:rounded-[32px] sm:p-7"
                >
                  <span className="lens-refract-ring" aria-hidden="true" />

                  {/* Modal header */}
                  <div className="relative z-10 flex items-start justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
                    <div className="min-w-0">
                      <p className="text-[12px] font-medium tracking-[0.02em] text-[var(--accent-ink)]">
                        {expandedProject.category}
                      </p>
                      <h3 className="mt-1 truncate text-[18px] font-semibold tracking-[-0.022em] text-[var(--text-primary)] sm:text-[22px]">
                        {expandedProject.title}
                      </h3>
                    </div>

                    <motion.button
                      ref={closeBtnRef}
                      type="button"
                      onClick={closeModal}
                      aria-label="Close interactive preview"
                      whileTap={prefersReduced ? undefined : { scale: 0.9 }}
                      className="lens-droplet h-10 w-10 shrink-0 cursor-pointer rounded-full text-[var(--text-primary)]"
                    >
                      <IconOpticalClose className="h-[18px] w-[18px]" />
                    </motion.button>
                  </div>

                  {/* Interactive body */}
                  <div className="relative z-10 mt-5 overflow-y-auto">
                    {expandedProject.id === 'black-hole' ? (
                      <BlackHoleVisual expanded instanceId="modal-bh" />
                    ) : (
                      <TurifyVisual expanded instanceId="modal-turify" />
                    )}

                    <p className="mt-5 text-[14px] leading-[1.65] text-[var(--text-secondary)] sm:text-[15px]">
                      {expandedProject.description}
                    </p>
                  </div>

                  {/* Modal footer */}
                  <div className="relative z-10 mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-4">
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono-tech text-[11px] text-[var(--text-tertiary)]">
                      {expandedProject.tags.map((tag, i) => (
                        <span key={tag} className="inline-flex items-center gap-2.5">
                          {i > 0 && (
                            <span aria-hidden="true" className="opacity-45">
                              ·
                            </span>
                          )}
                          <span>{tag}</span>
                        </span>
                      ))}
                    </div>

                    {expandedProject.liveDemoUrl && (
                      <a
                        href={expandedProject.liveDemoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="lens-button group inline-flex h-10 items-center gap-2 rounded-full px-5 text-[12.5px] font-semibold whitespace-nowrap"
                      >
                        <span>Launch Live Demo</span>
                        <IconOpticalArrow className="h-3.5 w-3.5 transition-transform duration-200 [@media(hover:hover)]:group-hover:translate-x-0.5 [@media(hover:hover)]:group-hover:-translate-y-0.5" />
                      </a>
                    )}
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </section>
  );
}
