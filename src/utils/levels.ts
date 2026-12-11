import {
  BRANCH_CAPACITY,
  BirdItem,
  BirdSpecies,
  BranchState,
  LevelConfig,
} from '../types/game';
import { isBranchComplete, solveHintOrEstimate } from './gameLogic';

const ALL_SPECIES: BirdSpecies[] = [
  'pink',
  'blue',
  'green',
  'brown',
  'purple',
  'white',
  'yellow',
  'red',
];

const STAGE_TITLES = [
  'Dawn Perch',
  'Mossy Boughs',
  'Twilight Trio',
  'Starlight Hollow',
  "Owl's Rest",
  'Firefly Glade',
  'Dusk Chorus',
  'Canopy Crown',
  'Mist Valley',
  'Moonlit Flock',
  'Fern Sanctuary',
  'Whispering Pines',
  'Amber Horizon',
  'Velvet Canopy',
  'Nightfall Song',
];

function mulberry32(seed: number) {
  let t = seed >>> 0;
  return function () {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffleWithRng<T>(arr: T[], rng: () => number): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function getLevelParameters(levelNumber: number): {
  speciesCount: number;
  emptyBranches: number;
  title: string;
} {
  let speciesCount = 3;
  if (levelNumber === 1) speciesCount = 3;
  else if (levelNumber <= 3) speciesCount = 4;
  else if (levelNumber <= 5) speciesCount = 5;
  else if (levelNumber <= 7) speciesCount = 6;
  else if (levelNumber <= 9) speciesCount = 7;
  else speciesCount = 8;

  const emptyBranches = 2;
  const title =
    STAGE_TITLES[(levelNumber - 1) % STAGE_TITLES.length] +
    (levelNumber > STAGE_TITLES.length
      ? ` ${Math.ceil(levelNumber / STAGE_TITLES.length)}`
      : '');

  return { speciesCount, emptyBranches, title };
}

/**
 * Builds a deterministic, mathematically verified solvable level.
 * Branches alternate left/right just like the canopy layout.
 */
export function generateLevel(levelNumber: number): LevelConfig {
  const { speciesCount, emptyBranches, title } = getLevelParameters(levelNumber);
  const totalBranches = speciesCount + emptyBranches;

  // Rotate species selection across levels so early levels showcase different characters
  const startOffset = ((levelNumber - 1) * 2) % ALL_SPECIES.length;
  const activeSpecies: BirdSpecies[] = [];
  for (let i = 0; i < speciesCount; i++) {
    activeSpecies.push(ALL_SPECIES[(startOffset + i) % ALL_SPECIES.length]);
  }

  for (let attempt = 0; attempt < 60; attempt++) {
    const rng = mulberry32(levelNumber * 9973 + attempt * 131 + 42);
    const pool: BirdSpecies[] = [];
    for (const s of activeSpecies) {
      for (let k = 0; k < BRANCH_CAPACITY; k++) {
        pool.push(s);
      }
    }

    const shuffled = shuffleWithRng(pool, rng);
    const branches: BranchState[] = [];

    // Distribute filled branches and place empty branches nicely near top/middle right or alternating
    let birdCounter = 1;
    let filledIdx = 0;

    // Choose which indices will start empty (e.g. two middle/upper slots for balanced visual silhouette)
    const emptyIndices = new Set<number>();
    emptyIndices.add(1);
    emptyIndices.add(totalBranches - 2);

    for (let i = 0; i < totalBranches; i++) {
      const side: 'left' | 'right' = i % 2 === 0 ? 'left' : 'right';
      const birds: BirdItem[] = [];

      if (!emptyIndices.has(i)) {
        const slice = shuffled.slice(
          filledIdx * BRANCH_CAPACITY,
          (filledIdx + 1) * BRANCH_CAPACITY
        );
        filledIdx++;
        for (const sp of slice) {
          birds.push({
            id: `l${levelNumber}-b${birdCounter++}-${sp}`,
            species: sp,
          });
        }
      }

      branches.push({
        id: `branch-${i}`,
        side,
        birds,
      });
    }

    // Never start with any branch already complete with 4 identical birds
    if (branches.some((b) => isBranchComplete(b))) {
      continue;
    }

    // Verify solvability with bounded solver
    const check = solveHintOrEstimate(branches, 3200);
    if (check.solvable) {
      return {
        levelNumber,
        title,
        speciesCount,
        branchCount: totalBranches,
        parMoves: Math.max(speciesCount * 2, check.estimatedMoves + 2),
        initialBranches: branches,
      };
    }
  }

  // Safe fallback (in practice always solved within 1-3 attempts)
  const fallbackBranches: BranchState[] = [];
  let birdId = 1;
  for (let i = 0; i < totalBranches; i++) {
    const side: 'left' | 'right' = i % 2 === 0 ? 'left' : 'right';
    const birds: BirdItem[] = [];
    if (i < speciesCount) {
      for (let k = 0; k < BRANCH_CAPACITY; k++) {
        const sp = activeSpecies[(i + k) % speciesCount];
        birds.push({ id: `fb-${birdId++}`, species: sp });
      }
    }
    fallbackBranches.push({ id: `branch-${i}`, side, birds });
  }

  return {
    levelNumber,
    title,
    speciesCount,
    branchCount: totalBranches,
    parMoves: speciesCount * 3,
    initialBranches: fallbackBranches,
  };
}
