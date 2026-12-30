export type NavSectionId = 'home' | 'about' | 'research' | 'experience' | 'skills' | 'contact';

export interface NavItem {
  id: NavSectionId;
  label: string;
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'research', label: 'Research' },
  { id: 'experience', label: 'Experience' },
  { id: 'skills', label: 'Skills' },
  { id: 'contact', label: 'Contact' },
];

export const PROFILE = {
  name: 'Abhay S',
  title: 'B.Sc. (Hons) Physics | Space Physics & Computational Modeling',
  institution: 'Bharata Mata College (Autonomous), Thrikkakara (2024–2028)',
  resumePath: '/abhay_resume.pdf',
  profileImage: '/assets/profile.webp',
  logos: {
    bmc: '/assets/bmc-logo.webp',
    cusat: '/assets/cusat-logo.webp',
    ipr: '/assets/ipr-logo.webp',
  },
  aboutCopy:
    'Third-year B.Sc. (Hons) Physics undergraduate focusing on space physics, observational astrophysics, and atmospheric science. My work involves building interactive computational simulations, analyzing astrophysical and experimental datasets, and prototyping sensor hardware.',
} as const;

export interface ProjectItem {
  id: 'black-hole' | 'turify';
  title: string;
  subtitle: string;
  category: string;
  description: string;
  liveDemoUrl: string;
  tags: string[];
}

export const PROJECTS: ProjectItem[] = [
  {
    id: 'black-hole',
    title: 'Black Hole Reality Explorer',
    subtitle: 'General Relativity & Horizon Thermodynamics',
    category: 'Computational Astrophysics',
    description:
      'Interactive astrophysics simulation modeling Schwarzschild, Reissner–Nordström, Kerr, and Kerr–Newman metrics, horizon anatomy, and thermodynamic stability against real-world observational data (Gaia & arXiv).',
    liveDemoUrl: 'https://black-hole-reality-exp.netlify.app/',
    tags: ['Schwarzschild', 'Kerr–Newman', 'Gaia & arXiv'],
  },
  {
    id: 'turify',
    title: 'Turify: Analytical Thinking Through CAPTCHA-Inspired Logic Puzzles',
    subtitle: 'Interactive Cognitive Pattern Platform',
    category: 'Systems & Reasoning Design',
    description:
      'Unlike traditional CAPTCHA systems that simply verify whether a user is human, Turify transforms CAPTCHA-inspired logical challenges into an engaging training experience. It helps users improve logical reasoning, pattern recognition, spatial thinking, and decision-making skills while solving security inspired puzzles.',
    liveDemoUrl: 'https://abhaysenthilkumar369-web.github.io/Turify/',
    tags: ['Logic Puzzles', 'Pattern Recognition', 'Spatial Thinking'],
  },
];

export interface SkillGroup {
  id: string;
  title: string;
  items: string[];
}

export const SKILL_GROUPS: SkillGroup[] = [
  {
    id: 'physics',
    title: 'Physics & Research',
    items: [
      'Black Hole Thermodynamics',
      'Solar & Stellar Physics',
      'Light Curve Analysis',
      'Atmospheric & Ionospheric Science',
    ],
  },
  {
    id: 'technical',
    title: 'Technical & Code',
    items: ['Python (NumPy, Matplotlib)', 'FastAPI', 'C++', 'Arduino'],
  },
  {
    id: 'tools',
    title: 'Tools & Workflow',
    items: ['Git & GitHub', 'Data Reduction', 'Telescope Observation', 'Antigravity & Codex'],
  },
];
