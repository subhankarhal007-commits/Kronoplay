export type ToolCategory = 'gaming' | 'social' | 'saved';

export type ToolId =
  | 'sensitivity'
  | 'crosshair'
  | 'squad'
  | 'bracket'
  | 'reaction'
  | 'tag-designer'
  | 'scheduler'
  | 'player-card';

export interface ToolDefinition {
  id: ToolId;
  category: 'gaming' | 'social';
  label: string;
  shortTitle: string;
  description: string;
  meta: string;
}

export interface SavedSensPreset {
  id: string;
  label: string;
  fromGame: string;
  toGame: string;
  dpi: number;
  sourceSens: number;
  targetSens: number;
  cm360: number;
  createdAt: string;
}

export interface SavedTagItem {
  id: string;
  text: string;
  styleName: string;
  bio: string;
  createdAt: string;
}

export interface SavedPlayerCard {
  id: string;
  displayName: string;
  handle: string;
  region: string;
  primaryGame: string;
  rank: string;
  role: string;
  secondaryGames: string;
  availability: string;
  note: string;
  accent: string;
  createdAt: string;
}

export interface ReactionRecord {
  bestMs: number | null;
  history: number[];
  bestTrainerHits: number;
}

export interface VaultData {
  sensPresets: SavedSensPreset[];
  savedTags: SavedTagItem[];
  playerCards: SavedPlayerCard[];
  reaction: ReactionRecord;
}

export const HUB_IMAGES = {
  heroLounge: '/src/assets/images/hero_gaming_lounge_1798263522609.jpg',
  aimLab: '/src/assets/images/tool_aim_lab_1798263524030.jpg',
  squadNight: '/src/assets/images/tool_squad_night_1798263524882.jpg',
  tournamentArena: '/src/assets/images/tool_tournament_arena_1798263525493.jpg',
  creatorStudio: '/src/assets/images/tool_creator_studio_1798263524485.jpg',
} as const;

export const TOOLS: ToolDefinition[] = [
  {
    id: 'sensitivity',
    category: 'gaming',
    label: 'Sensitivity',
    shortTitle: 'Sensitivity Lab',
    description: 'Convert exact mouse sensitivity for PC shooters, or calculate BGMI gyro and Free Fire drag settings.',
    meta: 'Gaming · PC, BGMI & Free Fire',
  },
  {
    id: 'crosshair',
    category: 'gaming',
    label: 'Crosshair',
    shortTitle: 'Crosshair Studio',
    description: 'Dial in dimensions, gaps, outlines, and colors over varied map backdrops and export ready codes.',
    meta: 'Gaming · Live preview',
  },
  {
    id: 'squad',
    category: 'gaming',
    label: 'Squad Balancer',
    shortTitle: 'Squad Team Balancer',
    description: 'Split custom lobbies into balanced teams with Valorant, BGMI, Free Fire, and CS2 map pools.',
    meta: 'Gaming · Fair lobbies',
  },
  {
    id: 'bracket',
    category: 'gaming',
    label: 'Bracket',
    shortTitle: 'Tournament Bracket',
    description: 'Seed 4 or 8 teams into a clean single-elimination bracket and advance winners to the final.',
    meta: 'Gaming · 4 & 8 teams',
  },
  {
    id: 'reaction',
    category: 'gaming',
    label: 'Warmup',
    shortTitle: 'Reaction & Aim Warmup',
    description: 'Measure millisecond click reaction times and run a crisp 30-second grid target drill.',
    meta: 'Gaming · Pre-queue drill',
  },
  {
    id: 'tag-designer',
    category: 'social',
    label: 'Tags & Bios',
    shortTitle: 'Gamer Tag & Bio Studio',
    description: 'Style handles with clean Unicode typefaces, add subtle dividers, and check platform character limits.',
    meta: 'Social · Profile craft',
  },
  {
    id: 'scheduler',
    category: 'social',
    label: 'Game Night',
    shortTitle: 'Session Scheduler & Poll',
    description: 'Coordinate squad sessions across global timezones, tally votes, and copy a formatted invite.',
    meta: 'Social · Timezone sync',
  },
  {
    id: 'player-card',
    category: 'social',
    label: 'Player Card',
    shortTitle: 'Shareable Player Card',
    description: 'Design a minimal gaming profile card with rank, region, and schedule, then download as PNG.',
    meta: 'Social · PNG export',
  },
];
