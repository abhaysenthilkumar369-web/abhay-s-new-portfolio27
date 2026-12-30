import { PROFILE } from '../data/portfolio';
import { SectionReveal, StaggerGroup, StaggerItem } from './SectionReveal';

const RESEARCH_PILLARS = [
  'Space Physics',
  'Observational Astrophysics',
  'Atmospheric Science',
];

export function About() {
  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="contain-section relative scroll-mt-10 px-5 py-18 sm:px-8 md:py-24"
    >
      <div className="mx-auto max-w-5xl">
        <div className="border-t border-[var(--border-subtle)] pt-12 md:pt-16">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-12 md:gap-12">
            {/* Left Heading Column */}
            <SectionReveal className="md:col-span-4">
              <h2
                id="about-heading"
                className="text-[28px] leading-[1.15] font-semibold tracking-[-0.03em] text-[var(--text-primary)] sm:text-[32px]"
              >
                Research Profile
              </h2>

              <div className="mt-7 hidden items-center gap-3 md:flex">
                <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-white p-1">
                  <img
                    src={PROFILE.logos.bmc}
                    alt="Bharata Mata College crest"
                    width={32}
                    height={43}
                    className="h-full w-full object-contain"
                    loading="lazy"
                    decoding="async"
                  />
                </div>
                <div>
                  <p className="text-[12.5px] font-medium text-[var(--text-primary)]">
                    Bharata Mata College
                  </p>
                  <p className="text-[11.5px] text-[var(--text-secondary)]">
                    Autonomous, Thrikkakara
                  </p>
                </div>
              </div>
            </SectionReveal>

            {/* Right Editorial Statement */}
            <SectionReveal delay={0.08} className="md:col-span-8">
              <p className="font-editorial text-[clamp(1.45rem,2.9vw,2.15rem)] leading-[1.42] font-normal tracking-[-0.012em] text-[var(--text-primary)]">
                {PROFILE.aboutCopy}
              </p>

              {/* Restrained domain focus strip with staggered entrance */}
              <StaggerGroup
                stagger={0.075}
                delayChildren={0.12}
                className="mt-10 grid grid-cols-1 gap-x-6 gap-y-4 border-t border-[var(--border-subtle)] pt-7 sm:grid-cols-3"
              >
                {RESEARCH_PILLARS.map((pillar) => (
                  <StaggerItem key={pillar} yOffset={12}>
                    <span className="flex items-center gap-2 text-[13px] font-medium text-[var(--text-primary)]">
                      <span
                        aria-hidden="true"
                        className="h-1.5 w-1.5 rounded-full bg-[#7DD3FC]"
                      />
                      {pillar}
                    </span>
                  </StaggerItem>
                ))}
              </StaggerGroup>
            </SectionReveal>
          </div>
        </div>
      </div>
    </section>
  );
}
