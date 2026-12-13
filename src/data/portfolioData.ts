export type ScreenId = 'hero' | 'shelf' | 'case-study';
export type ProjectFilter = 'all' | 'board-games' | 'toys' | 'puzzles';
export type TimelineStage = 'sketch' | 'mold' | 'playtest';
export type ModalType = null | 'about' | 'contact' | 'playtest' | 'card-preview';

export interface ProjectItem {
  id: string;
  title: string;
  subtitle: string;
  category: Exclude<ProjectFilter, 'all'>;
  categoryLabel: string;
  year: number;
  accentColor: string;
  summary: string;
  highlights: string[];
  hasCaseStudy: boolean;
}

export interface HeroCardData {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  color: 'red' | 'blue' | 'yellow';
  year: number;
  description: string;
}

export interface TimelineNodeData {
  id: TimelineStage;
  label: string;
  color: string;
  duration: string;
  title: string;
  description: string;
  deliverable: string;
}

export interface MetricBarData {
  id: string;
  label: string;
  value: number; // 0 to 100
  displayValue: string;
  colorKey: 'red' | 'blue' | 'yellow' | 'green';
}

export const DESIGNER_PROFILE = {
  brand: 'made.by.om',
  name: 'Om Dayal',
  role: 'Design Student · Brick Builder · Toy & Game Designer',
  university: 'Delhi Technological University (DTU)',
  headline: 'I DESIGN THINGS YOU PLAY WITH',
  tagline:
    'Tactile play systems, modular toys, voxel worlds, and tabletop experiences crafted with precision and joy.',
  stats: [
    { number: '4+', label: 'Projects' },
    { number: '3', label: 'Disciplines' },
    { number: 'DTU', label: 'University' },
  ],
  bio: [
    "I'm Om, a design student at Delhi Technological University with a deep love for building — whether it's snapping together ABS bricks late at night, sculpting voxel worlds, or prototyping the next tactile toy or tabletop game.",
    'My work sits at the intersection of industrial craft, architecture, and play. I believe the best designs feel like they were built with your hands — tangible, joyful, and full of character.',
    "Across board games, modular toys, character systems, and spatial wayfinding, I focus on clear visual language, satisfying physical feedback, and playful curiosity.",
  ],
  availability: 'Open to freelance, toy & game design, and studio collaboration',
};

export const HERO_CARDS: HeroCardData[] = [
  {
    id: 'card-hexa',
    title: 'HEXA-FOUNDRY',
    subtitle: 'Modular Tabletop Strategy',
    category: 'Board Game',
    color: 'red',
    year: 2026,
    description:
      'Interlocking ABS-inspired hex tiles, weighted custom dice, and geometric pawns engineered for rapid 30-minute resource-forging duels.',
  },
  {
    id: 'card-toy',
    title: 'KINETIC TOY SYSTEM',
    subtitle: 'Snap-Fit Mechanical Play',
    category: 'Toy Design',
    color: 'blue',
    year: 2025,
    description:
      'An original modular toy concept exploring snap-fit tolerances, primary color blocking, ergonomic grip, and child-safe mechanical motion.',
  },
  {
    id: 'card-wayfinding',
    title: 'DTU WAYFINDING & DICE',
    subtitle: 'Spatial Puzzle & Identity',
    category: 'Puzzles & Spatial',
    color: 'yellow',
    year: 2025,
    description:
      'Translating campus wayfinding totems and Kafesa modular craft into a tactile polyhedral puzzle and directional tile set.',
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'hexa-foundry',
    title: 'Hexa-Foundry',
    subtitle: 'Modular Hex-Tile Board Game',
    category: 'board-games',
    categoryLabel: 'BOARD GAMES',
    year: 2026,
    accentColor: '#D92B2B',
    summary:
      'A tactile tabletop strategy game built around snap-together hexagonal foundry tiles, custom high-contrast pips dice, and abstract turned pawns.',
    highlights: [
      '19 modular double-beveled hex terrain tiles',
      'Color-coded resource economy with zero text dependency',
      '30-minute play loop validated across 24 playtests',
    ],
    hasCaseStudy: true,
  },
  {
    id: 'kinetic-toy',
    title: 'Kinetic Desk Toy',
    subtitle: 'Toy & Character Design Exploration',
    category: 'toys',
    categoryLabel: 'TOYS',
    year: 2025,
    accentColor: '#1B64D0',
    summary:
      'An original tactile toy concept from ideation to working prototype — combining interlocking spur gears, ergonomic levers, and personality-driven character forms.',
    highlights: [
      'Modular snap-fit components with primary color focus',
      'Ergonomic hand-crank & dual-gear mechanical feedback',
      'Inspired by Om’s Toy Design & Character Design studies',
    ],
    hasCaseStudy: false,
  },
  {
    id: 'spatial-puzzle',
    title: 'Poly-Grid & Wayfinding Set',
    subtitle: 'Tabletop Puzzle · DTU Spatial System',
    category: 'puzzles',
    categoryLabel: 'PUZZLES',
    year: 2025,
    accentColor: '#1A9948',
    summary:
      'A polyhedral dice cluster and fanned spatial puzzle card set distilling modular signage logic from the DTU Wayfinding System and Kafesa brand craft.',
    highlights: [
      'Color-coded directional cards & polyhedral dice ruleset',
      'Dual-tone yellow/green modular storage tray',
      'Bridges environmental wayfinding with pocket puzzle play',
    ],
    hasCaseStudy: false,
  },
];

export const CASE_STUDY_METRICS: MetricBarData[] = [
  {
    id: 'playtime',
    label: 'PLAYTIME',
    value: 76,
    displayValue: '30m',
    colorKey: 'red',
  },
  {
    id: 'strategy',
    label: 'STRATEGY',
    value: 92,
    displayValue: '9.2',
    colorKey: 'blue',
  },
  {
    id: 'replay',
    label: 'REPLAY',
    value: 84,
    displayValue: '8.4',
    colorKey: 'yellow',
  },
  {
    id: 'tactile',
    label: 'TACTILE',
    value: 98,
    displayValue: '9.8',
    colorKey: 'green',
  },
];

export const CASE_STUDY_TIMELINE: TimelineNodeData[] = [
  {
    id: 'sketch',
    label: 'SKETCH',
    color: '#D92B2B',
    duration: 'Weeks 1–2',
    title: 'Grid Rules & Silhouette Blocking',
    description:
      'Mapped core hex adjacency rules on dot-grid notebooks and tested 6 color-blind-safe primary palettes before touching CAD.',
    deliverable: '12 paper rule sheets + low-fi foam hex boards',
  },
  {
    id: 'mold',
    label: 'MOLD',
    color: '#F2C200',
    duration: 'Weeks 3–5',
    title: 'ABS Tolerances & Chamfer Studies',
    description:
      'Dialed in 0.15 mm edge chamfers, smooth unbranded top studs, and crisp high-contrast die pips so pieces snap cleanly and catch studio light.',
    deliverable: 'Resin-cast master hexes, custom 16 mm dice & cone pawns',
  },
  {
    id: 'playtest',
    label: 'PLAYTEST',
    color: '#1A9948',
    duration: 'Weeks 6–8',
    title: '24 Live DTU Tabletop Sessions',
    description:
      'Iterated turn economy with 40+ student playtesters. Trimmed setup from 9 minutes to 90 seconds using self-nesting brick risers.',
    deliverable: 'Balanced 2–4 player edition & tactile storage tray',
  },
];

export const PLAYTEST_NOTES = [
  {
    session: 'Session #04 — First Paper Prototype',
    finding: 'Players loved stacking hex tiles physically to show foundry elevation.',
    fix: 'Added recessed center studs on every hex tile so pawns and risers lock in place.',
  },
  {
    session: 'Session #12 — Blind Playtest at DTU Studio',
    finding: 'Text-heavy resource cards slowed down turn transitions by 40%.',
    fix: 'Replaced text with pure geometric iconography and 4 primary ABS color channels.',
  },
  {
    session: 'Session #24 — Final Balance Lock',
    finding: 'Average match settled at 28 minutes with 94% immediate rematch rate.',
    fix: 'Locked final 16 mm weighted dice pip distribution and orange action tokens.',
  },
];
