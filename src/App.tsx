import { MotionConfig } from 'framer-motion';
import { useCallback, useEffect, useRef, useState } from 'react';
import { About } from './components/About';
import { AudioAutoplayPrompt } from './components/AudioAutoplayPrompt';
import { Contact } from './components/Contact';
import { Experience } from './components/Experience';
import { Hero } from './components/Hero';
import { LiquidGlassNav } from './components/LiquidGlassNav';
import { ObservatorySky } from './components/ObservatorySky';
import { OpticalDefs } from './components/OpticalDefs';
import { Research } from './components/Research';
import { Skills } from './components/Skills';
import { NAV_ITEMS } from './data/portfolio';
import { useActiveSection } from './hooks/useActiveSection';
import { useBackgroundAudio } from './hooks/useBackgroundAudio';
import { useTheme } from './hooks/useTheme';

const SECTION_IDS = NAV_ITEMS.map((item) => item.id);

export default function App() {
  const { theme, toggleTheme } = useTheme();
  const [showStars, setShowStars] = useState(true);
  const toggleStars = useCallback(() => setShowStars((prev) => !prev), []);
  const audio = useBackgroundAudio();
  const { activeSection, selectSection } = useActiveSection(SECTION_IDS);
  const progressBarRef = useRef<HTMLDivElement>(null);

  // Zero-re-render rAF-throttled passive GPU scaleX progress bar
  useEffect(() => {
    const bar = progressBarRef.current;
    if (!bar) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      bar.style.display = 'none';
      return;
    }

    let rafId = 0;

    const updateProgress = () => {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
      bar.style.transform = `scale3d(${ratio}, 1, 1)`;
      rafId = 0;
    };

    const onScrollOrResize = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(updateProgress);
    };

    updateProgress();
    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize, { passive: true });

    return () => {
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-[100svh] bg-[var(--bg)] text-[var(--text-primary)]">
        {/* Global SVG refraction & gooey droplet filter definitions */}
        <OpticalDefs />

        {/* Fixed Deep-Space Subtle Star Field */}
        <ObservatorySky theme={theme} showStars={showStars} />

        {/* Hairline GPU-composited scroll progress indicator */}
        <div
          ref={progressBarRef}
          aria-hidden="true"
          style={{ transform: 'scale3d(0, 1, 1)' }}
          className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[1.5px] origin-left bg-[#7DD3FC]/80"
        />

        {/* Skip link for keyboard accessibility */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[60] focus:rounded-full focus:bg-[#7DD3FC] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[#080B10]"
        >
          Skip to main content
        </a>

        <LiquidGlassNav
          activeSection={activeSection}
          onSelect={selectSection}
          theme={theme}
          onToggleTheme={toggleTheme}
          showStars={showStars}
          onToggleStars={toggleStars}
          audio={audio}
        />

        <AudioAutoplayPrompt audio={audio} />

        <main id="main-content" className="relative z-10">
          <Hero theme={theme} onContactClick={() => selectSection('contact')} />
          <About />
          <Research />
          <Experience />
          <Skills />
          <Contact />
        </main>
      </div>
    </MotionConfig>
  );
}
