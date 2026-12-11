export type BirdSpecies =
  | 'pink'
  | 'blue'
  | 'green'
  | 'brown'
  | 'purple'
  | 'white'
  | 'yellow'
  | 'red';

export interface BirdItem {
  id: string;
  species: BirdSpecies;
}

export interface BranchState {
  id: string;
  side: 'left' | 'right';
  birds: BirdItem[]; // index 0 = trunk/outer-edge end, last index = open tip end
  isBonus?: boolean;
}

export interface MoveRecord {
  branches: BranchState[];
  moves: number;
  score: number;
  clearedCount: number;
  lastClearedSpecies: BirdSpecies | null;
}

export interface LevelConfig {
  levelNumber: number;
  title: string;
  speciesCount: number;
  branchCount: number;
  parMoves: number;
  initialBranches: BranchState[];
}

export interface LevelProgress {
  stars: number; // 1..3
  bestMoves: number;
  bestScore: number;
}

export interface SavedProgress {
  unlockedLevel: number;
  totalScore: number;
  soundEnabled: boolean;
  showLabels: boolean;
  levels: Record<number, LevelProgress>;
}

export type GameState = 'TITLE_MENU' | 'PLAYING' | 'ROUND_SUMMARY';

export interface HintSuggestion {
  fromBranchId: string;
  toBranchId: string;
}

export const BRANCH_CAPACITY = 4;

export const SPECIES_META: Record<
  BirdSpecies,
  { name: string; code: string; accent: string }
> = {
  pink: { name: 'Rosy Finch', code: 'P', accent: '#ff5cad' },
  blue: { name: 'Sky Jay', code: 'B', accent: '#48b2ff' },
  green: { name: 'Leaf Wren', code: 'G', accent: '#2fd068' },
  brown: { name: 'Dozy Owl', code: 'O', accent: '#c5773c' },
  purple: { name: 'Plum Owlet', code: 'V', accent: '#9d56eb' },
  white: { name: 'Pearl Dove', code: 'W', accent: '#e2e8f0' },
  yellow: { name: 'Sunny Chick', code: 'Y', accent: '#ffd833' },
  red: { name: 'Ember Robin', code: 'R', accent: '#ff5236' },
};
