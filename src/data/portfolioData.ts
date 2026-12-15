export type ScreenId = 'hero' | 'shelf' | 'case-study';
export type ProjectFilter = 'all' | 'toys-games' | 'brand-space' | 'digital';
export type ModalType = null | 'about' | 'contact';
export type TruckMode = 'flatbed' | 'crane' | 'mixer' | 'explode';
export type RelicsMode = 'deal' | 'relics' | 'flip';

export interface ManualPartItem {
  icon:
    | 'cards'
    | 'tuckbox'
    | 'relics'
    | 'rules'
    | 'cab'
    | 'crane'
    | 'mixer'
    | 'bed'
    | 'lego-fig'
    | 'music'
    | 'rotor'
    | 'wood-body'
    | 'totem'
    | 'map'
    | 'box-terracotta'
    | 'box-blue'
    | 'app-screen'
    | 'quiz';
  qty: string;
  label: string;
}

export interface ManualFigure {
  stamp: 'A' | 'B';
  caption: string;
  schematicId: string;
  imageSrc?: string;
}

export interface ManualStep {
  stepNumber: number;
  title: string;
  pageLeft: string;
  pageRight: string;
  parts: ManualPartItem[];
  figures: ManualFigure[];
  copy: string;
}

export interface ProjectItem {
  id: string;
  setNumber: string;
  title: string;
  shortTitle: string;
  subtitle: string;
  category: Exclude<ProjectFilter, 'all'>;
  categoryLabel: string;
  year: string;
  frameColor: 'white' | 'red' | 'yellow' | 'green' | 'blue' | 'tan';
  interactive3d?: 'relics' | 'truck';
  metaTag: string;
  externalUrl?: string;
  steps: ManualStep[];
}

export const DESIGNER_PROFILE = {
  brand: 'made.by.om',
  setTag: 'SET 2K22 · OM DAYAL · DTU',
  name: 'Om Dayal',
  role: 'Toy, Game & Industrial Design Student',
  school: 'Delhi Technological University (DTU) · B.Des 2K22',
  disciplines: 'Toys · Tabletop · Character · Spatial',
  location: 'New Delhi, India',
  email: 'om.dayal@madebyom.design',
  availability: 'Open to toy & game design internships, studio collaborations, and freelance builds.',
  bio: [
    'I am Om Dayal, a Bachelor of Design student at Delhi Technological University (2K22/BD/73) who builds physical toys, tabletop games, character systems, and tactile brand experiences.',
    'From prototyping snap-fit wooden trucks for toddlers and assembling custom LEGO characters from music emotions to playtesting pixel-art card decks on campus, every project starts with sketches, physical mockups, and hands-on iteration.',
  ],
  links: [
    {
      label: 'Behance · ECHO Case Study',
      href: 'https://www.behance.net/gallery/187604003/ECHO-Historical-Trivia-Quiz-App',
    },
    {
      label: 'Instagram (Placeholder)',
      href: 'https://instagram.com',
    },
    {
      label: 'LinkedIn (Placeholder)',
      href: 'https://linkedin.com',
    },
    {
      label: 'Resume PDF (Placeholder)',
      href: '#resume-placeholder',
    },
  ],
};

export const PROJECTS: ProjectItem[] = [
  {
    id: 'museum-of-relics',
    setNumber: 'SET 01',
    title: 'Museum of Relics',
    shortTitle: '01 · MUSEUM OF RELICS',
    subtitle: 'Archaeology Pixel-Art Card Game · Jury Project',
    category: 'toys-games',
    categoryLabel: 'TOYS & GAMES',
    year: '2025',
    frameColor: 'white',
    interactive3d: 'relics',
    metaTag: '54 CARDS · PIXEL ART · JURY SELECTION',
    steps: [
      {
        stepNumber: 1,
        title: 'AIM & CONCEPT',
        pageLeft: '02',
        pageRight: '03',
        parts: [
          { icon: 'tuckbox', qty: '1×', label: 'Tuck Box' },
          { icon: 'cards', qty: '54×', label: 'Cards' },
          { icon: 'relics', qty: '6×', label: 'Relics' },
          { icon: 'rules', qty: '1×', label: 'Rules' },
        ],
        figures: [
          {
            stamp: 'A',
            caption: 'Excavation theme & card loop diagram (Placeholder)',
            schematicId: 'relics-loop',
          },
          {
            stamp: 'B',
            caption: 'Target age & tabletop session profile (Placeholder)',
            schematicId: 'relics-scope',
          },
        ],
        copy: 'Designed a card-based game translating archaeological excavation and curation into an approachable tabletop loop. Clarity, brisk pacing, and physical card feel guided every visual decision.',
      },
      {
        stepNumber: 2,
        title: 'GAME MECHANICS',
        pageLeft: '04',
        pageRight: '05',
        parts: [
          { icon: 'relics', qty: '4×', label: 'Layer Sets' },
          { icon: 'cards', qty: '18×', label: 'Action' },
          { icon: 'cards', qty: '36×', label: 'Relic' },
          { icon: 'rules', qty: '1×', label: 'Turn Mat' },
        ],
        figures: [
          {
            stamp: 'A',
            caption: 'Multi-part relic restoration progression (Placeholder)',
            schematicId: 'relics-layers',
          },
          {
            stamp: 'B',
            caption: 'Turn draw, swap & steal decision flow (Placeholder)',
            schematicId: 'relics-actions',
          },
        ],
        copy: 'Players unearth incomplete fragments across four excavation layers—combining urns, fossils, masks, and crowns while defending finds against rival curators.',
      },
      {
        stepNumber: 3,
        title: 'PIXEL ART & PRINT',
        pageLeft: '06',
        pageRight: '07',
        parts: [
          { icon: 'cards', qty: '54×', label: 'Cards' },
          { icon: 'tuckbox', qty: '1×', label: 'Tuck Box' },
          { icon: 'relics', qty: '6×', label: 'Relics' },
          { icon: 'rules', qty: '1×', label: 'Rules' },
        ],
        figures: [
          {
            stamp: 'A',
            caption: 'Die-cut tuck box & card print sheet (Placeholder)',
            schematicId: 'relics-sheet',
          },
          {
            stamp: 'B',
            caption: 'Full-bleed pixel sprite relic lineup (Placeholder)',
            schematicId: 'relics-sprites',
          },
        ],
        copy: 'Carefully detach the printed relic cards and fold the custom die-cut tuck box along the scored seams. Arrange the deck onto the studded baseplate to inspect each pixel-art artifact.',
      },
      {
        stepNumber: 4,
        title: 'DTU PLAYTESTING',
        pageLeft: '08',
        pageRight: '09',
        parts: [
          { icon: 'cards', qty: '54×', label: 'Final Deck' },
          { icon: 'tuckbox', qty: '1×', label: 'Retail Box' },
          { icon: 'relics', qty: '4×', label: 'Players' },
          { icon: 'rules', qty: '1×', label: 'Jury Deck' },
        ],
        figures: [
          {
            stamp: 'A',
            caption: 'Campus table playtest layout & pacing notes (Placeholder)',
            schematicId: 'relics-playtest',
          },
          {
            stamp: 'B',
            caption: 'Final jury print pack sign-off (Placeholder)',
            schematicId: 'relics-jury',
          },
        ],
        copy: 'Validated across live student tabletop sessions at DTU to balance card rarity, simplify icon legibility, and tighten the 20-minute rematch loop.',
      },
    ],
  },
  {
    id: 'modular-toy-truck',
    setNumber: 'SET 02',
    title: 'Modular Toy Truck',
    shortTitle: '02 · MODULAR TOY TRUCK',
    subtitle: 'Internship Project · Ages 3–5 Wooden Toy',
    category: 'toys-games',
    categoryLabel: 'TOYS & GAMES',
    year: '2025',
    frameColor: 'red',
    interactive3d: 'truck',
    metaTag: 'MDF WOOD · CRANE & MIXER · AGES 3–5',
    steps: [
      {
        stepNumber: 1,
        title: 'BRIEF & ERGONOMICS',
        pageLeft: '02',
        pageRight: '03',
        parts: [
          { icon: 'cab', qty: '1×', label: 'Cab' },
          { icon: 'bed', qty: '1×', label: 'MDF Bed' },
          { icon: 'crane', qty: '1×', label: 'Crane' },
          { icon: 'mixer', qty: '1×', label: 'Mixer' },
        ],
        figures: [
          {
            stamp: 'A',
            caption: 'Ages 3–5 grip radius & pinch-safe geometry (Placeholder)',
            schematicId: 'truck-ergo',
          },
        ],
        copy: 'Created during an industrial toy internship for ages 3–5, pairing smooth vehicular motion with chunky snap-on modules that nurture fine motor and cognitive skills.',
      },
      {
        stepNumber: 2,
        title: 'DIMENSIONED SKETCH',
        pageLeft: '04',
        pageRight: '05',
        parts: [
          { icon: 'cab', qty: '1×', label: 'Cab' },
          { icon: 'crane', qty: '1×', label: 'Crane' },
          { icon: 'mixer', qty: '1×', label: 'Mixer' },
          { icon: 'bed', qty: '1×', label: 'MDF Bed' },
        ],
        figures: [
          {
            stamp: 'A',
            caption: 'Orthographic hand sketch & part tolerances (Placeholder)',
            schematicId: 'truck-sketch',
          },
        ],
        copy: 'Build, swap, and configure each module on the unified dowel-grid flatbed. Every sub-assembly is sized cleanly for small hands with rounded corner radii.',
      },
      {
        stepNumber: 3,
        title: 'MDF & DOWEL BUILD',
        pageLeft: '06',
        pageRight: '07',
        parts: [
          { icon: 'bed', qty: '1×', label: 'Chassis' },
          { icon: 'cab', qty: '1×', label: 'Red Cab' },
          { icon: 'crane', qty: '1×', label: 'Boom Arm' },
          { icon: 'mixer', qty: '1×', label: 'Drum' },
        ],
        figures: [
          {
            stamp: 'A',
            caption: 'Exploded dowel pin alignment & axle assembly (Placeholder)',
            schematicId: 'truck-exploded',
          },
          {
            stamp: 'B',
            caption: 'Non-toxic primary coat finish spec (Placeholder)',
            schematicId: 'truck-paint',
          },
        ],
        copy: 'Precision-cut MDF panels interlock with wooden peg dowels and child-safe primary lacquer, allowing toddlers to disassemble and rebuild the vehicle safely.',
      },
      {
        stepNumber: 4,
        title: 'MODULAR PLAY MODES',
        pageLeft: '08',
        pageRight: '09',
        parts: [
          { icon: 'bed', qty: '1×', label: 'Flatbed' },
          { icon: 'crane', qty: '1×', label: 'Hook Crane' },
          { icon: 'mixer', qty: '1×', label: 'Mixer' },
          { icon: 'cab', qty: '1×', label: 'Duo Rig' },
        ],
        figures: [
          {
            stamp: 'A',
            caption: 'Four swap modes: Flatbed, Crane, Mixer, Combo (Placeholder)',
            schematicId: 'truck-modes',
          },
        ],
        copy: 'Children switch freely between an open flatbed, a rotating pulley crane, a striped cement mixer drum, or a combined rig using the baseplate mode tiles.',
      },
    ],
  },
  {
    id: 'music-to-lego',
    setNumber: 'SET 03',
    title: 'Music to LEGO Character',
    shortTitle: '03 · MUSIC TO LEGO',
    subtitle: 'Design Project 4 · Emotion-Driven Character Build',
    category: 'toys-games',
    categoryLabel: 'TOYS & GAMES',
    year: '2024',
    frameColor: 'yellow',
    metaTag: 'CHARACTER DESIGN · REAL LEGO BUILD',
    steps: [
      {
        stepNumber: 1,
        title: 'GENRE TO EMOTION',
        pageLeft: '02',
        pageRight: '03',
        parts: [
          { icon: 'music', qty: '4×', label: 'Genres' },
          { icon: 'lego-fig', qty: '1×', label: 'Hero' },
        ],
        figures: [
          {
            stamp: 'A',
            caption: 'Tempo, rhythm & visual silhouette mapping (Placeholder)',
            schematicId: 'lego-music',
          },
        ],
        copy: 'Listened across contrasting musical genres to translate tempo, tension, and instrumentation into distinct character silhouettes, armor angles, and color rhythms.',
      },
      {
        stepNumber: 2,
        title: 'VECTOR CHARACTER SHEET',
        pageLeft: '04',
        pageRight: '05',
        parts: [
          { icon: 'lego-fig', qty: '1×', label: 'Front Pose' },
          { icon: 'music', qty: '3×', label: 'Palette' },
        ],
        figures: [
          {
            stamp: 'A',
            caption: 'Angular orange, crimson & steel armor sheet (Placeholder)',
            schematicId: 'lego-vector',
          },
        ],
        copy: 'Refined sharp shoulder pauldrons, horned crest geometry, and high-contrast fiery accents into a clean turnaround study before sourcing physical bricks.',
      },
      {
        stepNumber: 3,
        title: 'PHYSICAL LEGO MODEL',
        pageLeft: '06',
        pageRight: '07',
        parts: [
          { icon: 'lego-fig', qty: '1×', label: 'Brick Build' },
          { icon: 'lego-fig', qty: '8×', label: 'Ball Joints' },
        ],
        figures: [
          {
            stamp: 'A',
            caption: 'Torso core & articulated ball-joint rig (Placeholder)',
            schematicId: 'lego-joints',
          },
        ],
        copy: 'Engineered a poseable physical LEGO figure with brick-built horned head, translucent green eye studs, layered chest armor, and articulated limbs.',
      },
      {
        stepNumber: 4,
        title: 'FINAL POSE STUDY',
        pageLeft: '08',
        pageRight: '09',
        parts: [
          { icon: 'lego-fig', qty: '1×', label: 'Complete' },
          { icon: 'rules', qty: '1×', label: 'Deck' },
        ],
        figures: [
          {
            stamp: 'A',
            caption: '2D illustration to standing 3D brick comparison (Placeholder)',
            schematicId: 'lego-compare',
          },
        ],
        copy: 'Compared the flat character sheet side-by-side with the physical ABS sculpture to verify silhouette readability from every tabletop viewing angle.',
      },
    ],
  },
  {
    id: 'toddler-helicopter',
    setNumber: 'SET 04',
    title: 'Toddler Helicopter-Car',
    shortTitle: '04 · TODDLER HELICOPTER',
    subtitle: 'Toy Design Studio · Hand-Built Workshop Prototype',
    category: 'toys-games',
    categoryLabel: 'TOYS & GAMES',
    year: '2024',
    frameColor: 'green',
    metaTag: 'HANDCRAFTED WOOD · SPINNING ROTOR',
    steps: [
      {
        stepNumber: 1,
        title: 'TODDLER PLAY RESEARCH',
        pageLeft: '02',
        pageRight: '03',
        parts: [
          { icon: 'wood-body', qty: '1×', label: 'Hull' },
          { icon: 'rotor', qty: '1×', label: 'Rotor' },
        ],
        figures: [
          {
            stamp: 'A',
            caption: 'Push-and-spin hybrid vehicle study (Placeholder)',
            schematicId: 'heli-concept',
          },
        ],
        copy: 'Explored sensory play cues for toddlers by merging a sturdy push-along wooden body with a tactile overhead spinning rotor and soft chamfered windows.',
      },
      {
        stepNumber: 2,
        title: 'WORKSHOP FABRICATION',
        pageLeft: '04',
        pageRight: '05',
        parts: [
          { icon: 'wood-body', qty: '5×', label: 'Cut Panels' },
          { icon: 'rotor', qty: '1×', label: 'Hub Pin' },
        ],
        figures: [
          {
            stamp: 'A',
            caption: 'Sanding, priming & bench assembly sequence (Placeholder)',
            schematicId: 'heli-workshop',
          },
        ],
        copy: 'Cut, sanded, and dry-fitted each wooden body panel by hand in the DTU workshop before installing the smooth-rolling rubber wheels and rotor axle.',
      },
      {
        stepNumber: 3,
        title: 'PRIMARY COLOR COAT',
        pageLeft: '06',
        pageRight: '07',
        parts: [
          { icon: 'wood-body', qty: '1×', label: 'Red Coat' },
          { icon: 'rotor', qty: '1×', label: 'Green Blade' },
        ],
        figures: [
          {
            stamp: 'A',
            caption: 'Primary red, sky blue & emerald color blocking (Placeholder)',
            schematicId: 'heli-paint',
          },
        ],
        copy: 'Hand-painted in bold primary red, blue cockpit panels, and a bright green rotor blade to maximize visual contrast and instant play affordance.',
      },
      {
        stepNumber: 4,
        title: 'PROTOTYPE TEST',
        pageLeft: '08',
        pageRight: '09',
        parts: [
          { icon: 'wood-body', qty: '1×', label: 'Toy Unit' },
          { icon: 'rotor', qty: '1×', label: 'Tail Fin' },
        ],
        figures: [
          {
            stamp: 'A',
            caption: 'Completed rolling & spinning toy test (Placeholder)',
            schematicId: 'heli-final',
          },
        ],
        copy: 'Tested rotor spin resistance and rolling stability on tabletop and floor surfaces, refining balance around the rear tail fin and front bevel.',
      },
    ],
  },
  {
    id: 'dtu-wayfinding',
    setNumber: 'SET 05',
    title: 'DTU Wayfinding System',
    shortTitle: '05 · DTU WAYFINDING',
    subtitle: 'Environmental Graphics · Bilingual Campus Signage',
    category: 'brand-space',
    categoryLabel: 'BRAND & SPACE',
    year: '2024',
    frameColor: 'blue',
    metaTag: 'SPATIAL SYSTEM · ENGLISH + HINDI',
    steps: [
      {
        stepNumber: 1,
        title: 'CAMPUS WALK AUDIT',
        pageLeft: '02',
        pageRight: '03',
        parts: [
          { icon: 'map', qty: '1×', label: 'Campus Grid' },
          { icon: 'totem', qty: '3×', label: 'Sign Tiers' },
        ],
        figures: [
          {
            stamp: 'A',
            caption: 'Decision-point pinch map across DTU junctions (Placeholder)',
            schematicId: 'dtu-audit',
          },
        ],
        copy: 'Audited pedestrian crossroads across the DTU campus to identify missed junctions, cluttered temporary posters, and unclear building hierarchy for new visitors.',
      },
      {
        stepNumber: 2,
        title: 'BILINGUAL TYPOGRAPHY',
        pageLeft: '04',
        pageRight: '05',
        parts: [
          { icon: 'totem', qty: '2×', label: 'Scripts' },
          { icon: 'map', qty: '12×', label: 'Icons' },
        ],
        figures: [
          {
            stamp: 'A',
            caption: 'English & Devanagari directional arrow lockups (Placeholder)',
            schematicId: 'dtu-type',
          },
        ],
        copy: 'Paired high-contrast navy panels with clean English and Hindi Devanagari labels alongside consistent directional arrows and distance indicators.',
      },
      {
        stepNumber: 3,
        title: 'MODULAR SIGN FAMILY',
        pageLeft: '06',
        pageRight: '07',
        parts: [
          { icon: 'map', qty: '1×', label: 'Map Kiosk' },
          { icon: 'totem', qty: '2×', label: 'Pylons' },
        ],
        figures: [
          {
            stamp: 'A',
            caption: 'Kiosk, building marker & directional post scales (Placeholder)',
            schematicId: 'dtu-family',
          },
        ],
        copy: 'Designed a modular three-tier sign family—full campus map kiosks, mid-height building identifiers, and tall directional blade totems sharing common rails.',
      },
      {
        stepNumber: 4,
        title: '3D CAMPUS RENDERS',
        pageLeft: '08',
        pageRight: '09',
        parts: [
          { icon: 'totem', qty: '3×', label: 'Renders' },
          { icon: 'map', qty: '1×', label: 'Master Map' },
        ],
        figures: [
          {
            stamp: 'A',
            caption: 'Daylight aluminum & navy powder-coat spec (Placeholder)',
            schematicId: 'dtu-renders',
          },
        ],
        copy: 'Modeled full-scale 3D renders under bright daylight to validate sightlines, shadow legibility, and replaceable slate inserts for future campus updates.',
      },
    ],
  },
  {
    id: 'kafe-sa-rebrand',
    setNumber: 'SET 06',
    title: 'Kafe Sa Rebranding',
    shortTitle: '06 · KAFE SA REBRAND',
    subtitle: 'Identity & Packaging · Rajasthani Cafe Near DTU',
    category: 'brand-space',
    categoryLabel: 'BRAND & SPACE',
    year: '2024',
    frameColor: 'tan',
    metaTag: 'BRAND IDENTITY · PACKAGING',
    steps: [
      {
        stepNumber: 1,
        title: 'CAFE FIELD STUDY',
        pageLeft: '02',
        pageRight: '03',
        parts: [
          { icon: 'box-terracotta', qty: '1×', label: 'Brief' },
          { icon: 'box-blue', qty: '1×', label: 'Audit' },
        ],
        figures: [
          {
            stamp: 'A',
            caption: 'Student hangout culture & founder story notes (Placeholder)',
            schematicId: 'kafe-research',
          },
        ],
        copy: 'Studied Kafe Sa—a beloved Rajasthani-themed student cafe beside DTU—to refresh its identity with warmth and craft without losing its welcoming personality.',
      },
      {
        stepNumber: 2,
        title: 'TURBAN & KULHAD MARK',
        pageLeft: '04',
        pageRight: '05',
        parts: [
          { icon: 'box-terracotta', qty: '1×', label: 'Wordmark' },
          { icon: 'box-blue', qty: '1×', label: 'Mascot' },
        ],
        figures: [
          {
            stamp: 'A',
            caption: 'Bilingual KAFE सा crest & moustache emblem (Placeholder)',
            schematicId: 'kafe-logo',
          },
        ],
        copy: 'Refined the iconic turban-and-kulhad mascot and bilingual "KAFE सा" badge so it stamps crisply onto takeaway sleeves, menus, and signage.',
      },
      {
        stepNumber: 3,
        title: 'PACKAGING SLEEVE SYSTEM',
        pageLeft: '06',
        pageRight: '07',
        parts: [
          { icon: 'box-terracotta', qty: '1×', label: 'Terracotta' },
          { icon: 'box-blue', qty: '1×', label: 'Jodhpur Blue' },
        ],
        figures: [
          {
            stamp: 'A',
            caption: 'Wrap-around belly-band box dieline (Placeholder)',
            schematicId: 'kafe-pack',
          },
        ],
        copy: 'Created a dual-tone terracotta and Jodhpur-blue packaging suite using printed paper belly bands that wrap cleanly around standard meal trays.',
      },
      {
        stepNumber: 4,
        title: 'ROLLOUT & COLLATERAL',
        pageLeft: '08',
        pageRight: '09',
        parts: [
          { icon: 'box-terracotta', qty: '2×', label: 'Box SKUs' },
          { icon: 'rules', qty: '1×', label: 'Menu Set' },
        ],
        figures: [
          {
            stamp: 'A',
            caption: 'Takeaway trays, cups & menu mockups (Placeholder)',
            schematicId: 'kafe-rollout',
          },
        ],
        copy: 'Unified takeaway boxes, beverage sleeves, and menu cards into a cohesive street-ready system tailored for busy college orders.',
      },
    ],
  },
  {
    id: 'echo-trivia-app',
    setNumber: 'SET 07',
    title: 'ECHO Historical Trivia',
    shortTitle: '07 · ECHO TRIVIA APP',
    subtitle: 'Digital Product · Gamified History Quiz App',
    category: 'digital',
    categoryLabel: 'DIGITAL',
    year: '2024',
    frameColor: 'yellow',
    metaTag: 'UI/UX DESIGN · BEHANCE FEATURE',
    externalUrl:
      'https://www.behance.net/gallery/187604003/ECHO-Historical-Trivia-Quiz-App',
    steps: [
      {
        stepNumber: 1,
        title: 'PLAYFUL LEARNING AIM',
        pageLeft: '02',
        pageRight: '03',
        parts: [
          { icon: 'app-screen', qty: '1×', label: 'Concept' },
          { icon: 'quiz', qty: '4×', label: 'Eras' },
        ],
        figures: [
          {
            stamp: 'A',
            caption: 'Daily challenge & era progression map (Placeholder)',
            schematicId: 'echo-flow',
          },
        ],
        copy: 'Designed ECHO to turn world history trivia into crisp, tactile daily rounds—borrowing the rewarding feedback loops of board games inside a mobile interface.',
      },
      {
        stepNumber: 2,
        title: 'QUIZ INTERFACE SYSTEM',
        pageLeft: '04',
        pageRight: '05',
        parts: [
          { icon: 'app-screen', qty: '12×', label: 'Screens' },
          { icon: 'quiz', qty: '1×', label: 'Streak UI' },
        ],
        figures: [
          {
            stamp: 'A',
            caption: 'Question card & instant answer reveal UI (Placeholder)',
            schematicId: 'echo-ui',
          },
        ],
        copy: 'Built high-legibility question cards, era badges, and concise timeline facts that keep reading friction low while rewarding curiosity.',
      },
      {
        stepNumber: 3,
        title: 'GAMIFIED PROGRESSION',
        pageLeft: '06',
        pageRight: '07',
        parts: [
          { icon: 'quiz', qty: '6×', label: 'Badges' },
          { icon: 'app-screen', qty: '1×', label: 'Profile' },
        ],
        figures: [
          {
            stamp: 'A',
            caption: 'Collector relic badges & streak tracker (Placeholder)',
            schematicId: 'echo-badges',
          },
        ],
        copy: 'Structured unlockable historical artifact badges and bite-sized era decks so players build a personal cabinet of discoveries over time.',
      },
      {
        stepNumber: 4,
        title: 'BEHANCE PRESENTATION',
        pageLeft: '08',
        pageRight: '09',
        parts: [
          { icon: 'app-screen', qty: '1×', label: 'Prototype' },
          { icon: 'rules', qty: '1×', label: 'Case Study' },
        ],
        figures: [
          {
            stamp: 'A',
            caption: 'Interactive mobile flow & Behance gallery link (Placeholder)',
            schematicId: 'echo-final',
          },
        ],
        copy: 'Published the complete UX flow, visual system, and interactive prototype deck as a full digital product case study on Behance.',
      },
    ],
  },
];

export function getProjectById(id: string): ProjectItem {
  return PROJECTS.find((p) => p.id === id) ?? PROJECTS[0];
}
