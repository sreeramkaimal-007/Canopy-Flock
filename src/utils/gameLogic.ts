import {
  BRANCH_CAPACITY,
  BirdItem,
  BirdSpecies,
  BranchState,
  HintSuggestion,
} from '../types/game';

/** Returns the count and species of the outermost contiguous same-species birds. */
export function getMovableGroup(branch: BranchState): {
  species: BirdSpecies | null;
  count: number;
  startIndex: number;
} {
  const len = branch.birds.length;
  if (len === 0) {
    return { species: null, count: 0, startIndex: -1 };
  }
  const topSpecies = branch.birds[len - 1].species;
  let count = 1;
  for (let i = len - 2; i >= 0; i--) {
    if (branch.birds[i].species === topSpecies) {
      count++;
    } else {
      break;
    }
  }
  return { species: topSpecies, count, startIndex: len - count };
}

export function canMoveBetween(from: BranchState, to: BranchState): boolean {
  if (from.id === to.id) return false;
  if (from.birds.length === 0) return false;
  if (to.birds.length >= BRANCH_CAPACITY) return false;
  if (to.birds.length === 0) return true;
  const fromSpecies = from.birds[from.birds.length - 1].species;
  const toSpecies = to.birds[to.birds.length - 1].species;
  return fromSpecies === toSpecies;
}

export function isUniformBranch(branch: BranchState): boolean {
  if (branch.birds.length === 0) return false;
  const first = branch.birds[0].species;
  return branch.birds.every((b) => b.species === first);
}

export function isBranchComplete(branch: BranchState): boolean {
  return branch.birds.length === BRANCH_CAPACITY && isUniformBranch(branch);
}

export interface MoveOutcome {
  nextBranches: BranchState[];
  movedBirds: BirdItem[];
  clearedSpecies: BirdSpecies | null;
  clearedBranchId: string | null;
}

export function applyMove(
  branches: BranchState[],
  fromId: string,
  toId: string
): MoveOutcome | null {
  const fromIdx = branches.findIndex((b) => b.id === fromId);
  const toIdx = branches.findIndex((b) => b.id === toId);
  if (fromIdx === -1 || toIdx === -1) return null;

  const fromBranch = branches[fromIdx];
  const toBranch = branches[toIdx];
  if (!canMoveBetween(fromBranch, toBranch)) return null;

  const { count } = getMovableGroup(fromBranch);
  const space = BRANCH_CAPACITY - toBranch.birds.length;
  const moveCount = Math.min(count, space);
  if (moveCount <= 0) return null;

  const movedBirds = fromBranch.birds.slice(fromBranch.birds.length - moveCount);
  const remainingFrom = fromBranch.birds.slice(0, fromBranch.birds.length - moveCount);
  const updatedTo = [...toBranch.birds, ...movedBirds];

  let clearedSpecies: BirdSpecies | null = null;
  let clearedBranchId: string | null = null;

  const nextBranches = branches.map((b, idx) => {
    if (idx === fromIdx) {
      return { ...b, birds: remainingFrom };
    }
    if (idx === toIdx) {
      const candidate: BranchState = { ...b, birds: updatedTo };
      if (isBranchComplete(candidate)) {
        clearedSpecies = candidate.birds[0].species;
        clearedBranchId = candidate.id;
        return { ...candidate, birds: [] };
      }
      return candidate;
    }
    return b;
  });

  return {
    nextBranches,
    movedBirds,
    clearedSpecies,
    clearedBranchId,
  };
}

export function isBoardSolved(branches: BranchState[]): boolean {
  return branches.every((b) => b.birds.length === 0);
}

export function getAllValidMoves(branches: BranchState[]): HintSuggestion[] {
  const moves: HintSuggestion[] = [];
  for (const from of branches) {
    if (from.birds.length === 0) continue;
    for (const to of branches) {
      if (canMoveBetween(from, to)) {
        moves.push({ fromBranchId: from.id, toBranchId: to.id });
      }
    }
  }
  return moves;
}

/** Compact canonical key for BFS solver */
function encodeCompactState(state: BirdSpecies[][]): string {
  return state
    .map((b) => b.join(','))
    .sort()
    .join('|');
}

function toCompact(branches: BranchState[]): BirdSpecies[][] {
  return branches.map((b) => b.birds.map((bird) => bird.species));
}

function getCompactMovableCount(branch: BirdSpecies[]): number {
  if (branch.length === 0) return 0;
  const top = branch[branch.length - 1];
  let count = 1;
  for (let i = branch.length - 2; i >= 0; i--) {
    if (branch[i] === top) count++;
    else break;
  }
  return count;
}

function isCompactUniform(branch: BirdSpecies[]): boolean {
  if (branch.length === 0) return false;
  const s = branch[0];
  return branch.every((x) => x === s);
}

/**
 * Fast bounded search solver used both to verify generated levels are 100% solvable
 * and to provide smart hints during gameplay.
 */
export function solveHintOrEstimate(
  branches: BranchState[],
  maxIterations = 2800
): { solvable: boolean; firstMove: HintSuggestion | null; estimatedMoves: number } {
  const initial = toCompact(branches);
  if (initial.every((b) => b.length === 0)) {
    return { solvable: true, firstMove: null, estimatedMoves: 0 };
  }

  interface Node {
    state: BirdSpecies[][];
    depth: number;
    firstMoveIndices: [number, number] | null;
    score: number;
  }

  const heuristicScore = (st: BirdSpecies[][]): number => {
    let sc = 0;
    for (const b of st) {
      if (b.length === 0) {
        sc += 6;
        continue;
      }
      // Reward contiguous same-species runs
      let run = 1;
      for (let i = 1; i < b.length; i++) {
        if (b[i] === b[i - 1]) run++;
        else {
          sc += run * run;
          run = 1;
        }
      }
      sc += run * run * (isCompactUniform(b) ? 2 : 1);
    }
    return sc;
  };

  const visited = new Set<string>();
  visited.add(encodeCompactState(initial));

  const queue: Node[] = [
    {
      state: initial,
      depth: 0,
      firstMoveIndices: null,
      score: heuristicScore(initial),
    },
  ];

  let iterations = 0;
  let bestFallbackMove: [number, number] | null = null;
  let bestFallbackScore = -1;

  while (queue.length > 0 && iterations < maxIterations) {
    iterations++;
    // Greedy best-first pop (pick highest heuristic minus small depth penalty)
    let bestIdx = 0;
    let bestPriority = queue[0].score - queue[0].depth * 2.2;
    for (let i = 1; i < queue.length; i++) {
      const pr = queue[i].score - queue[i].depth * 2.2;
      if (pr > bestPriority) {
        bestPriority = pr;
        bestIdx = i;
      }
    }
    const curr = queue.splice(bestIdx, 1)[0];

    if (curr.state.every((b) => b.length === 0)) {
      const fm = curr.firstMoveIndices;
      return {
        solvable: true,
        firstMove: fm
          ? {
              fromBranchId: branches[fm[0]].id,
              toBranchId: branches[fm[1]].id,
            }
          : null,
        estimatedMoves: curr.depth,
      };
    }

    const n = curr.state.length;
    let usedEmptyTarget = false;

    for (let i = 0; i < n; i++) {
      const from = curr.state[i];
      if (from.length === 0) continue;

      const top = from[from.length - 1];
      const count = getCompactMovableCount(from);
      const fromUniform = count === from.length;

      for (let j = 0; j < n; j++) {
        if (i === j) continue;
        const to = curr.state[j];
        if (to.length >= BRANCH_CAPACITY) continue;

        if (to.length === 0) {
          // Moving an entire uniform branch to an empty branch is pointless
          if (fromUniform) continue;
          if (usedEmptyTarget) continue;
          usedEmptyTarget = true;
        } else if (to[to.length - 1] !== top) {
          continue;
        }

        const space = BRANCH_CAPACITY - to.length;
        const moveCount = Math.min(count, space);
        const nextState = curr.state.map((b) => [...b]);
        const moved = nextState[i].splice(nextState[i].length - moveCount, moveCount);
        nextState[j].push(...moved);

        // Clear complete flock of 4
        if (
          nextState[j].length === BRANCH_CAPACITY &&
          isCompactUniform(nextState[j])
        ) {
          nextState[j] = [];
        }

        const key = encodeCompactState(nextState);
        if (visited.has(key)) continue;
        visited.add(key);

        const nextFirst: [number, number] = curr.firstMoveIndices ?? [i, j];
        const sc = heuristicScore(nextState);

        if (sc > bestFallbackScore) {
          bestFallbackScore = sc;
          bestFallbackMove = nextFirst;
        }

        queue.push({
          state: nextState,
          depth: curr.depth + 1,
          firstMoveIndices: nextFirst,
          score: sc,
        });
      }
    }
  }

  // If solver timed out, still return best heuristic productive move if any
  if (bestFallbackMove) {
    return {
      solvable: false,
      firstMove: {
        fromBranchId: branches[bestFallbackMove[0]].id,
        toBranchId: branches[bestFallbackMove[1]].id,
      },
      estimatedMoves: 20,
    };
  }

  const anyMoves = getAllValidMoves(branches);
  return {
    solvable: false,
    firstMove: anyMoves[0] ?? null,
    estimatedMoves: 20,
  };
}
