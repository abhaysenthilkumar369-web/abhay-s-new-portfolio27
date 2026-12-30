import type { SVGProps } from 'react';

export type OpticalIconProps = SVGProps<SVGSVGElement>;

const BASE = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.5,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  shapeRendering: 'geometricPrecision' as const,
  style: { display: 'block' },
  'aria-hidden': true,
};

/* ── Navigation Droplet Icons ── */

export function IconObservatoryHome(props: OpticalIconProps) {
  return (
    <svg {...BASE} {...props}>
      <circle cx="12" cy="12" r="8.2" strokeOpacity="0.45" />
      <circle cx="12" cy="12" r="2.2" />
      <path d="M12 2.5v3.2M12 18.3v3.2M2.5 12h3.2M18.3 12h3.2" />
    </svg>
  );
}

export function IconApertureAbout(props: OpticalIconProps) {
  return (
    <svg {...BASE} {...props}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 3.5l3.2 6.8M19.4 16.2l-7.1 0.8M4.6 16.2l5.2-5" strokeOpacity="0.7" />
      <circle cx="12" cy="12" r="2.6" />
    </svg>
  );
}

export function IconHorizonResearch(props: OpticalIconProps) {
  return (
    <svg {...BASE} {...props}>
      <ellipse cx="12" cy="12" rx="9.5" ry="3.4" transform="rotate(-18 12 12)" />
      <circle cx="12" cy="12" r="4.2" fill="currentColor" fillOpacity="0.16" />
      <path d="M7.6 10.6a4.8 4.8 0 0 1 8.8 0" strokeOpacity="0.9" />
    </svg>
  );
}

export function IconPrismExperience(props: OpticalIconProps) {
  return (
    <svg {...BASE} {...props}>
      <g transform="translate(0 0.7)">
        <path d="M12 4L4.2 18.5h15.6L12 4z" />
        <path d="M2 13.5l6.6-2M15.4 11.5L22 9.2M16.2 13.2L22 13.6M17 15L21.6 18" strokeOpacity="0.72" />
      </g>
    </svg>
  );
}

export function IconMatrixSkills(props: OpticalIconProps) {
  return (
    <svg {...BASE} {...props}>
      <path d="M4 8.5h16M4 15.5h16M8.5 4v16M15.5 4v16" strokeOpacity="0.55" />
      <circle cx="8.5" cy="8.5" r="1.6" fill="currentColor" />
      <circle cx="15.5" cy="15.5" r="1.6" fill="currentColor" />
    </svg>
  );
}

export function IconSignalContact(props: OpticalIconProps) {
  return (
    <svg {...BASE} {...props}>
      <path d="M4 12c0-4.4 3.6-8 8-8s8 3.6 8 8" strokeOpacity="0.5" />
      <path d="M7.4 12a4.6 4.6 0 0 1 9.2 0" />
      <circle cx="12" cy="12" r="1.5" fill="currentColor" />
      <path d="M12 13.5v6.5M8.5 20h7" />
    </svg>
  );
}

/* ── Theme Toggle Optical Icons ── */

export function IconPhotosphereSun(props: OpticalIconProps) {
  return (
    <svg {...BASE} {...props}>
      <circle cx="12" cy="12" r="4.4" />
      <path d="M12 2.8v2.1M12 19.1v2.1M2.8 12h2.1M19.1 12h2.1M5.5 5.5l1.5 1.5M17 17l1.5 1.5M18.5 5.5L17 7M7 17l-1.5 1.5" />
    </svg>
  );
}

export function IconTerminatorMoon(props: OpticalIconProps) {
  return (
    <svg {...BASE} {...props}>
      <path d="M19.5 14.2A7.8 7.8 0 0 1 9.8 4.5a7.8 7.8 0 1 0 9.7 9.7z" />
      <circle cx="16.8" cy="6.6" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  );
}

/* ── UI Affordance Icons ── */

export function IconOpticalDownload(props: OpticalIconProps) {
  return (
    <svg {...BASE} {...props}>
      <path d="M12 4v11.5M7.4 11.4L12 16l4.6-4.6" />
      <path d="M5 19.5h14" strokeOpacity="0.72" />
    </svg>
  );
}

export function IconOpticalExpand(props: OpticalIconProps) {
  return (
    <svg {...BASE} {...props}>
      <path d="M14.5 4.5H19.5v5M9.5 19.5H4.5v-5M19.2 4.8L13.5 10.5M4.8 19.2l5.7-5.7" />
    </svg>
  );
}

export function IconOpticalClose(props: OpticalIconProps) {
  return (
    <svg {...BASE} {...props}>
      <path d="M6.5 6.5l11 11M17.5 6.5l-11 11" />
    </svg>
  );
}

export function IconOpticalArrow(props: OpticalIconProps) {
  return (
    <svg {...BASE} {...props}>
      <path d="M6.5 17.5L17.5 6.5M9.5 6.5h8v8" />
    </svg>
  );
}

export function IconOpticalDownRight(props: OpticalIconProps) {
  return (
    <svg {...BASE} {...props}>
      <path d="M6.5 6.5l11 11M17.5 9.5v8h-8" />
    </svg>
  );
}

export function IconOpticalCheck(props: OpticalIconProps) {
  return (
    <svg {...BASE} {...props}>
      <path d="M5.5 12.6l4.2 4.2L18.5 7.4" />
    </svg>
  );
}

export function IconOpticalCopy(props: OpticalIconProps) {
  return (
    <svg {...BASE} {...props}>
      <rect x="8.5" y="8.5" width="11" height="11" rx="2.5" />
      <path d="M15.5 8.5V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v7.5a2 2 0 0 0 2 2h2.5" strokeOpacity="0.65" />
    </svg>
  );
}

export function IconOpticalExternal(props: OpticalIconProps) {
  return (
    <svg {...BASE} {...props}>
      <path d="M14 4.5h5.5V10M10.5 13.5l9-9" />
      <path d="M19 14v3.5a2 2 0 0 1-2 2H6.5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2H10" strokeOpacity="0.7" />
    </svg>
  );
}

/* ── Discipline Emblem Icons (for Skills Stage) ── */

export function IconOrbitalCaustic(props: OpticalIconProps) {
  return (
    <svg {...BASE} {...props}>
      <circle cx="12" cy="12" r="2.2" fill="currentColor" />
      <ellipse cx="12" cy="12" rx="9" ry="3.8" transform="rotate(-24 12 12)" />
      <ellipse cx="12" cy="12" rx="9" ry="3.8" transform="rotate(36 12 12)" strokeOpacity="0.58" />
    </svg>
  );
}

export function IconBracketLens(props: OpticalIconProps) {
  return (
    <svg {...BASE} {...props}>
      <path d="M8.5 6.5L4 12l4.5 5.5M15.5 6.5L20 12l-4.5 5.5" />
      <path d="M13.4 5.5l-2.8 13" strokeOpacity="0.68" />
    </svg>
  );
}

export function IconVernierCaliper(props: OpticalIconProps) {
  return (
    <svg {...BASE} {...props}>
      <path d="M4.5 8h15M4.5 16h15" strokeOpacity="0.55" />
      <path d="M8 8v8M16 8v8M11 8v3M13 8v3M12 13v3" />
      <circle cx="12" cy="12" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

/* ── Cohesive Single-Stroke Contact Icons (ready for Stage 6) ── */

export function IconContactMail(props: OpticalIconProps) {
  return (
    <svg {...BASE} {...props}>
      <rect x="3.5" y="6" width="17" height="12" rx="2.6" />
      <path d="M4.5 7.5L12 13l7.5-5.5" />
    </svg>
  );
}

export function IconContactMessage(props: OpticalIconProps) {
  return (
    <svg {...BASE} {...props}>
      <path d="M20 11.5a7.5 7.5 0 0 1-11.2 6.5L4 19.5l1.6-4.5A7.5 7.5 0 1 1 20 11.5z" />
      <path d="M9.5 10.5c.8 1.8 2.2 3.2 4 4" strokeOpacity="0.8" />
    </svg>
  );
}

export function IconContactPhone(props: OpticalIconProps) {
  return (
    <svg {...BASE} {...props}>
      <path d="M7.2 4.5l2.6 3.5-1.9 2.2a11.5 11.5 0 0 0 5.9 5.9l2.2-1.9 3.5 2.6-1.4 2.4c-.6.9-1.7 1.3-2.8 1-5.6-1.5-10-5.9-11.5-11.5-.3-1.1.1-2.2 1-2.8l2.4-1.4z" />
    </svg>
  );
}

export function IconContactLinkedIn(props: OpticalIconProps) {
  return (
    <svg {...BASE} {...props}>
      <rect x="4" y="4" width="16" height="16" rx="3.2" strokeOpacity="0.7" />
      <path d="M8.4 10.8v5.2M8.4 8.2v.1M12 16v-3.2a2 2 0 0 1 4 0V16M12 10.8v5.2" />
    </svg>
  );
}

export function IconContactGitHub(props: OpticalIconProps) {
  return (
    <svg {...BASE} {...props}>
      <path d="M9.5 19.5v-2.6c0-.8.3-1.4.8-1.8-2.6-.3-5.3-1.3-5.3-5.7 0-1.2.4-2.2 1.2-3-.1-.3-.5-1.5.1-3 0 0 1-.3 3.2 1.2a11 11 0 0 1 5.8 0c2.2-1.5 3.2-1.2 3.2-1.2.6 1.5.2 2.7.1 3 .8.8 1.2 1.8 1.2 3 0 4.4-2.7 5.4-5.3 5.7.5.4.8 1 .8 1.9v2.5" />
      <path d="M9.5 17c-2.2.7-3.4-.8-4.2-1.8" strokeOpacity="0.75" />
    </svg>
  );
}

/* ── Ambient Audio Control Icons ── */

export function IconAudioHigh(props: OpticalIconProps) {
  return (
    <svg {...BASE} {...props}>
      <g transform="translate(1.1 0)">
        <path d="M11 5.5L6.5 9.2H3.8v5.6h2.7L11 18.5V5.5z" />
        <path d="M14.8 9.1a4.2 4.2 0 0 1 0 5.8" strokeOpacity="0.88" />
        <path d="M17.8 6.4a8 8 0 0 1 0 11.2" strokeOpacity="0.58" />
      </g>
    </svg>
  );
}

export function IconAudioLow(props: OpticalIconProps) {
  return (
    <svg {...BASE} {...props}>
      <g transform="translate(1.6 0)">
        <path d="M11 5.5L6.5 9.2H3.8v5.6h2.7L11 18.5V5.5z" />
        <path d="M15 9.2a4.1 4.1 0 0 1 0 5.6" strokeOpacity="0.88" />
      </g>
    </svg>
  );
}

export function IconAudioMuted(props: OpticalIconProps) {
  return (
    <svg {...BASE} {...props}>
      <path d="M11 5.5L6.5 9.2H3.8v5.6h2.7L11 18.5V5.5z" strokeOpacity="0.7" />
      <path d="M15.2 9.5l5 5M20.2 9.5l-5 5" />
    </svg>
  );
}

export function IconAudioPlay(props: OpticalIconProps) {
  return (
    <svg {...BASE} {...props}>
      <path d="M7.5 5.8l11 6.2-11 6.2V5.8z" fill="currentColor" fillOpacity="0.18" />
    </svg>
  );
}

export function IconAudioPause(props: OpticalIconProps) {
  return (
    <svg {...BASE} {...props}>
      <rect x="6.8" y="5.5" width="3.6" height="13" rx="1.2" />
      <rect x="13.6" y="5.5" width="3.6" height="13" rx="1.2" />
    </svg>
  );
}

/* ── Celestial & Experience Monoline Icons ── */

export function IconConstellationSky(props: OpticalIconProps) {
  return (
    <svg {...BASE} {...props}>
      <path d="M5.5 16.5L10.5 9.8L14.8 12.6L18.8 6.8" strokeOpacity="0.62" />
      <circle cx="5.5" cy="16.5" r="1.45" fill="currentColor" stroke="none" />
      <circle cx="10.5" cy="9.8" r="1.7" fill="currentColor" stroke="none" />
      <circle cx="14.8" cy="12.6" r="1.35" fill="currentColor" stroke="none" />
      <circle cx="18.8" cy="6.8" r="1.8" fill="currentColor" stroke="none" />
      <circle cx="6.8" cy="6.8" r="0.85" fill="currentColor" fillOpacity="0.55" stroke="none" />
      <circle cx="17.8" cy="17.4" r="0.85" fill="currentColor" fillOpacity="0.55" stroke="none" />
    </svg>
  );
}

export function IconAwardMedal(props: OpticalIconProps) {
  return (
    <svg {...BASE} {...props}>
      <circle cx="12" cy="9.2" r="5.2" />
      <circle cx="12" cy="9.2" r="2.1" strokeOpacity="0.55" />
      <path d="M9.1 13.8L7.6 20.4l4.4-2.3 4.4 2.3-1.5-6.6" strokeOpacity="0.85" />
    </svg>
  );
}

export function IconFlaskOptics(props: OpticalIconProps) {
  return (
    <svg {...BASE} {...props}>
      <path d="M9.4 4.2h5.2M10.4 4.2v5.1L5.8 17.6a1.9 1.9 0 0 0 1.67 2.8h9.06a1.9 1.9 0 0 0 1.67-2.8L13.6 9.3V4.2" />
      <path d="M7.6 15.6h8.8" strokeOpacity="0.65" />
      <circle cx="10.2" cy="17.8" r="0.7" fill="currentColor" stroke="none" />
      <circle cx="13.6" cy="17.3" r="0.9" fill="currentColor" fillOpacity="0.75" stroke="none" />
    </svg>
  );
}

/* ── Additional Cohesive Skill Item Icons ── */

export function IconLightCurve(props: OpticalIconProps) {
  return (
    <svg {...BASE} {...props}>
      <path d="M3.5 9h4.6l1.9 7.2h4l1.9-7.2h4.6" />
      <path d="M3.5 18.5h17" strokeOpacity="0.38" />
    </svg>
  );
}

export function IconWaveLayer(props: OpticalIconProps) {
  return (
    <svg {...BASE} {...props}>
      <path d="M3.5 9.2c2.2-2.2 4.6-2.2 6.8 0s4.6 2.2 6.8 0c1.1-1.1 2.2-1.6 3.4-1.6" />
      <path d="M3.5 14.8c2.2-2.2 4.6-2.2 6.8 0s4.6 2.2 6.8 0c1.1-1.1 2.2-1.6 3.4-1.6" strokeOpacity="0.6" />
    </svg>
  );
}

export function IconChipMicro(props: OpticalIconProps) {
  return (
    <svg {...BASE} {...props}>
      <rect x="7.2" y="7.2" width="9.6" height="9.6" rx="2" />
      <rect x="10.2" y="10.2" width="3.6" height="3.6" rx="0.8" strokeOpacity="0.65" />
      <path d="M9.6 4.2v3M14.4 4.2v3M9.6 16.8v3M14.4 16.8v3M4.2 9.6h3M4.2 14.4h3M16.8 9.6h3M16.8 14.4h3" strokeOpacity="0.72" />
    </svg>
  );
}

export function IconGitNodes(props: OpticalIconProps) {
  return (
    <svg {...BASE} {...props}>
      <circle cx="7" cy="6.5" r="2" />
      <circle cx="7" cy="17.5" r="2" />
      <circle cx="17" cy="9.5" r="2" />
      <path d="M7 8.5v7M9 17.5c4.5 0 8-2.2 8-6" strokeOpacity="0.8" />
    </svg>
  );
}

export function IconDataStack(props: OpticalIconProps) {
  return (
    <svg {...BASE} {...props}>
      <ellipse cx="12" cy="7.2" rx="7.2" ry="2.6" />
      <path d="M4.8 7.2v9.6c0 1.44 3.22 2.6 7.2 2.6s7.2-1.16 7.2-2.6V7.2" />
      <path d="M4.8 12c0 1.44 3.22 2.6 7.2 2.6s7.2-1.16 7.2-2.6" strokeOpacity="0.62" />
    </svg>
  );
}

export function IconTelescopeLens(props: OpticalIconProps) {
  return (
    <svg {...BASE} {...props}>
      <path d="M4.8 12.8L17.4 6.2l2.1 4-12.6 6.6-2.1-4z" />
      <path d="M12.2 14.2v6M8.8 20.2h6.8M12.2 14.2l-3.4 6M12.2 14.2l3.4 6" strokeOpacity="0.72" />
    </svg>
  );
}



