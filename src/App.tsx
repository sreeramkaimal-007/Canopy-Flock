import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { LayoutGroup } from 'motion/react';
import {
  Layers,
  Lightbulb,
  Plus,
  RotateCcw,
  Tag,
  Undo2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  BRANCH_CAPACITY,
  BranchState,
  GameState,
  HintSuggestion,
  LevelConfig,
  MoveRecord,
  SavedProgress,
} from './types/game';
import {
  applyMove,
  canMoveBetween,
  getAllValidMoves,
  isBoardSolved,
  solveHintOrEstimate,
} from './utils/gameLogic';
import { generateLevel } from './utils/levels';
import { soundEngine } from './utils/sound';
import { ForestBackdrop } from './components/ForestBackdrop';
import { BranchPerch } from './components/BranchPerch';
import { TitleScreen } from './components/TitleScreen';
import { LevelSelectModal } from './components/LevelSelectModal';
import { VictoryModal } from './components/VictoryModal';

const STORAGE_KEY = 'canopy_flock_progress_v1';

const DEFAULT_PROGRESS: SavedProgress = {
  unlockedLevel: 1,
  totalScore: 0,
  soundEnabled: true,
  showLabels: false,
  levels: {},
};

function loadProgress(): SavedProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<SavedProgress>;
    return {
      unlockedLevel:
        typeof parsed.unlockedLevel === 'number' && parsed.unlockedLevel >= 1
          ? parsed.unlockedLevel
          : 1,
      totalScore: typeof parsed.totalScore === 'number' ? parsed.totalScore : 0,
      soundEnabled:
        typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : true,
      showLabels:
        typeof parsed.showLabels === 'boolean' ? parsed.showLabels : false,
      levels: parsed.levels && typeof parsed.levels === 'object' ? parsed.levels : {},
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

function cloneBranches(branches: BranchState[]): BranchState[] {
  return branches.map((b) => ({
    ...b,
    birds: b.birds.map((bird) => ({ ...bird })),
  }));
}

export default function App() {
  const [progress, setProgress] = useState<SavedProgress>(() => loadProgress());
  const [gameState, setGameState] = useState<GameState>('TITLE_MENU');
  const [levelConfig, setLevelConfig] = useState<LevelConfig>(() =>
    generateLevel(1)
  );
  const [branches, setBranches] = useState<BranchState[]>(() =>
    cloneBranches(generateLevel(1).initialBranches)
  );
  const [selectedBranchId, setSelectedBranchId] = useState<string | null>(null);
  const [celebratingBranchId, setCelebratingBranchId] = useState<string | null>(
    null
  );
  const [history, setHistory] = useState<MoveRecord[]>([]);
  const [moves, setMoves] = useState(0);
  const [score, setScore] = useState(0);
  const [clearedCount, setClearedCount] = useState(0);
  const [bonusUsed, setBonusUsed] = useState(false);
  const [hint, setHint] = useState<HintSuggestion | null>(null);
  const [levelSelectOpen, setLevelSelectOpen] = useState(false);
  const [earnedStars, setEarnedStars] = useState(3);

  const timersRef = useRef<number[]>([]);

  const clearPendingTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  useEffect(() => {
    soundEngine.setEnabled(progress.soundEnabled);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota errors
    }
  }, [progress]);

  useEffect(() => {
    return () => clearPendingTimers();
  }, [clearPendingTimers]);

  const startLevel = useCallback(
    (levelNumber: number) => {
      clearPendingTimers();
      const cfg = generateLevel(levelNumber);
      setLevelConfig(cfg);
      setBranches(cloneBranches(cfg.initialBranches));
      setSelectedBranchId(null);
      setCelebratingBranchId(null);
      setHistory([]);
      setMoves(0);
      setScore(0);
      setClearedCount(0);
      setBonusUsed(false);
      setHint(null);
      setGameState('PLAYING');
    },
    [clearPendingTimers]
  );

  const handleRestart = useCallback(() => {
    clearPendingTimers();
    setBranches(cloneBranches(levelConfig.initialBranches));
    setSelectedBranchId(null);
    setCelebratingBranchId(null);
    setHistory([]);
    setMoves(0);
    setScore(0);
    setClearedCount(0);
    setBonusUsed(false);
    setHint(null);
    setGameState('PLAYING');
    soundEngine.playUndo();
  }, [clearPendingTimers, levelConfig]);

  const handleUndo = useCallback(() => {
    if (celebratingBranchId || history.length === 0) return;
    const prev = history[history.length - 1];
    setBranches(cloneBranches(prev.branches));
    setMoves(prev.moves);
    setScore(prev.score);
    setClearedCount(prev.clearedCount);
    setHistory((h) => h.slice(0, -1));
    setSelectedBranchId(null);
    setHint(null);
    soundEngine.playUndo();
  }, [celebratingBranchId, history]);

  const handleAddBonusBranch = useCallback(() => {
    if (bonusUsed || celebratingBranchId) return;
    const nextSide: 'left' | 'right' =
      branches.filter((b) => b.side === 'left').length <=
      branches.filter((b) => b.side === 'right').length
        ? 'left'
        : 'right';

    setBranches((prev) => [
      ...prev,
      {
        id: `bonus-branch-${Date.now()}`,
        side: nextSide,
        birds: [],
        isBonus: true,
      },
    ]);
    setBonusUsed(true);
    setHint(null);
    soundEngine.playAddBranch();
  }, [bonusUsed, branches, celebratingBranchId]);

  const handleHint = useCallback(() => {
    if (celebratingBranchId) return;
    const result = solveHintOrEstimate(branches, 2500);
    if (result.firstMove) {
      setHint(result.firstMove);
      setSelectedBranchId(result.firstMove.fromBranchId);
      soundEngine.playSelect();
    } else {
      soundEngine.playInvalid();
    }
  }, [branches, celebratingBranchId]);

  const toggleSound = useCallback(() => {
    setProgress((p) => ({ ...p, soundEnabled: !p.soundEnabled }));
  }, []);

  const toggleLabels = useCallback(() => {
    setProgress((p) => ({ ...p, showLabels: !p.showLabels }));
  }, []);

  const finishLevel = useCallback(
    (finalMoves: number, finalScore: number) => {
      const par = levelConfig.parMoves;
      const stars =
        finalMoves <= par ? 3 : finalMoves <= Math.ceil(par * 1.45) ? 2 : 1;
      const bonus = stars * 100 + (bonusUsed ? 0 : 75);
      const totalLevelScore = finalScore + bonus;

      setEarnedStars(stars);
      setScore(totalLevelScore);

      setProgress((prev) => {
        const existing = prev.levels[levelConfig.levelNumber];
        const prevBestScore = existing?.bestScore ?? 0;
        const scoreDelta = Math.max(0, totalLevelScore - prevBestScore);

        return {
          ...prev,
          unlockedLevel: Math.max(
            prev.unlockedLevel,
            levelConfig.levelNumber + 1
          ),
          totalScore: prev.totalScore + scoreDelta,
          levels: {
            ...prev.levels,
            [levelConfig.levelNumber]: {
              stars: Math.max(existing?.stars ?? 0, stars),
              bestMoves: existing
                ? Math.min(existing.bestMoves, finalMoves)
                : finalMoves,
              bestScore: Math.max(prevBestScore, totalLevelScore),
            },
          },
        };
      });

      soundEngine.playVictory();
      setGameState('ROUND_SUMMARY');
    },
    [bonusUsed, levelConfig]
  );

  const handleSelectBranch = useCallback(
    (branchId: string) => {
      if (gameState !== 'PLAYING' || celebratingBranchId) return;

      const clickedBranch = branches.find((b) => b.id === branchId);
      if (!clickedBranch) return;

      // Deselect if clicking the currently selected branch
      if (selectedBranchId === branchId) {
        setSelectedBranchId(null);
        soundEngine.playDeselect();
        return;
      }

      // If no branch selected yet, select clicked branch if it has birds
      if (!selectedBranchId) {
        if (clickedBranch.birds.length === 0) {
          soundEngine.playInvalid();
          return;
        }
        setSelectedBranchId(branchId);
        soundEngine.playSelect();
        return;
      }

      // Try moving from selectedBranchId -> branchId
      const sourceBranch = branches.find((b) => b.id === selectedBranchId);
      if (!sourceBranch) {
        setSelectedBranchId(null);
        return;
      }

      if (!canMoveBetween(sourceBranch, clickedBranch)) {
        // Switch selection if the clicked branch has birds
        if (clickedBranch.birds.length > 0) {
          setSelectedBranchId(branchId);
          soundEngine.playSelect();
        } else {
          setSelectedBranchId(null);
          soundEngine.playInvalid();
        }
        return;
      }

      const outcome = applyMove(branches, selectedBranchId, branchId);
      if (!outcome) {
        soundEngine.playInvalid();
        return;
      }

      // Record undo snapshot before mutation
      const snapshot: MoveRecord = {
        branches: cloneBranches(branches),
        moves,
        score,
        clearedCount,
        lastClearedSpecies: null,
      };
      setHistory((prev) => [...prev, snapshot]);
      setSelectedBranchId(null);
      setHint(null);

      const nextMoves = moves + 1;
      const movePoints = outcome.movedBirds.length * 15;
      setMoves(nextMoves);

      if (outcome.clearedSpecies && outcome.clearedBranchId) {
        // First show the 4 matching birds perched together briefly, then soar away
        const preClearBranches = branches.map((b) => {
          if (b.id === selectedBranchId) {
            return {
              ...b,
              birds: b.birds.slice(0, b.birds.length - outcome.movedBirds.length),
            };
          }
          if (b.id === branchId) {
            return {
              ...b,
              birds: [...b.birds, ...outcome.movedBirds],
            };
          }
          return b;
        });

        setBranches(preClearBranches);
        soundEngine.playMove(outcome.movedBirds.length);

        const celebrateTimer = window.setTimeout(() => {
          setCelebratingBranchId(outcome.clearedBranchId);
          soundEngine.playFlockClear();
        }, 220);

        const clearTimer = window.setTimeout(() => {
          const nextCleared = clearedCount + 1;
          const nextScore = score + movePoints + 120;
          setCelebratingBranchId(null);
          setBranches(outcome.nextBranches);
          setClearedCount(nextCleared);
          setScore(nextScore);

          if (isBoardSolved(outcome.nextBranches)) {
            finishLevel(nextMoves, nextScore);
          }
        }, 700);

        timersRef.current.push(celebrateTimer, clearTimer);
      } else {
        setBranches(outcome.nextBranches);
        setScore((s) => s + movePoints);
        soundEngine.playMove(outcome.movedBirds.length);
      }
    },
    [
      branches,
      celebratingBranchId,
      clearedCount,
      finishLevel,
      gameState,
      moves,
      score,
      selectedBranchId,
    ]
  );

  // Keyboard shortcuts during active play
  useEffect(() => {
    if (gameState !== 'PLAYING' || levelSelectOpen) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'z' || e.key === 'Z') {
        handleUndo();
      } else if (e.key === 'r' || e.key === 'R') {
        handleRestart();
      } else if (e.key === 'h' || e.key === 'H') {
        handleHint();
      } else if (e.key === 'Escape') {
        setSelectedBranchId(null);
        setHint(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [gameState, handleHint, handleRestart, handleUndo, levelSelectOpen]);

  const leftBranches = useMemo(
    () => branches.filter((b) => b.side === 'left'),
    [branches]
  );
  const rightBranches = useMemo(
    () => branches.filter((b) => b.side === 'right'),
    [branches]
  );

  const selectedBranch = useMemo(
    () => branches.find((b) => b.id === selectedBranchId) ?? null,
    [branches, selectedBranchId]
  );

  const validTargetIds = useMemo(() => {
    const set = new Set<string>();
    if (!selectedBranch) return set;
    for (const b of branches) {
      if (canMoveBetween(selectedBranch, b)) {
        set.add(b.id);
      }
    }
    return set;
  }, [branches, selectedBranch]);

  const isDeadlocked = useMemo(() => {
    if (gameState !== 'PLAYING' || celebratingBranchId) return false;
    if (isBoardSolved(branches)) return false;
    return getAllValidMoves(branches).length === 0;
  }, [branches, celebratingBranchId, gameState]);

  // Responsive bird size based on branch count so everything fits comfortably
  const maxPerSide = Math.max(leftBranches.length, rightBranches.length);
  const birdSize = maxPerSide >= 5 ? 54 : maxPerSide === 4 ? 60 : 66;

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden">
      <ForestBackdrop />

      {gameState === 'TITLE_MENU' ? (
        <TitleScreen
          unlockedLevel={progress.unlockedLevel}
          totalScore={progress.totalScore}
          soundEnabled={progress.soundEnabled}
          onStartGame={startLevel}
          onOpenLevelSelect={() => setLevelSelectOpen(true)}
          onToggleSound={toggleSound}
        />
      ) : (
        <div className="relative z-10 flex min-h-screen flex-col justify-between">
          {/* Clean 3-zone Top Header */}
          <header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 border-b border-white/10 bg-slate-950/35 px-4 py-3 backdrop-blur-md sm:px-8">
            <button
              type="button"
              onClick={() => {
                clearPendingTimers();
                setGameState('TITLE_MENU');
              }}
              className="font-display text-lg font-bold tracking-tight text-white transition-colors hover:text-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 whitespace-nowrap shrink-0"
            >
              Canopy Flock
            </button>

            <div className="flex items-center gap-2 text-xs text-slate-200 sm:gap-3 sm:text-sm tabular-nums">
              <span className="font-semibold text-amber-200 whitespace-nowrap">
                Level {levelConfig.levelNumber}
              </span>
              <span className="hidden text-slate-400 sm:inline" aria-hidden="true">
                ·
              </span>
              <span className="hidden text-slate-200 sm:inline whitespace-nowrap">
                {levelConfig.title}
              </span>
              <span className="text-slate-400" aria-hidden="true">
                ·
              </span>
              <span className="whitespace-nowrap">
                Flocks {clearedCount}/{levelConfig.speciesCount}
              </span>
              <span className="text-slate-400" aria-hidden="true">
                ·
              </span>
              <span className="whitespace-nowrap">
                Moves {moves}
              </span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setLevelSelectOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 whitespace-nowrap shrink-0"
              >
                <Layers className="h-3.5 w-3.5" />
                <span>Levels</span>
              </button>
            </div>
          </header>

          {/* Main Canopy Stage */}
          <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center py-4 sm:py-6">
            <LayoutGroup>
              <div className="grid grid-cols-2 items-start gap-4 sm:gap-16 md:gap-24">
                {/* Left Side Branches */}
                <div className="flex flex-col gap-2 sm:gap-3">
                  {leftBranches.map((branch) => (
                    <BranchPerch
                      key={branch.id}
                      branch={branch}
                      isSelected={selectedBranchId === branch.id}
                      isValidTarget={validTargetIds.has(branch.id)}
                      isHintSource={hint?.fromBranchId === branch.id}
                      isHintTarget={hint?.toBranchId === branch.id}
                      isCelebrating={celebratingBranchId === branch.id}
                      showLabels={progress.showLabels}
                      birdSize={birdSize}
                      onSelect={handleSelectBranch}
                    />
                  ))}
                </div>

                {/* Right Side Branches */}
                <div className="flex flex-col gap-2 sm:gap-3">
                  {rightBranches.map((branch) => (
                    <BranchPerch
                      key={branch.id}
                      branch={branch}
                      isSelected={selectedBranchId === branch.id}
                      isValidTarget={validTargetIds.has(branch.id)}
                      isHintSource={hint?.fromBranchId === branch.id}
                      isHintTarget={hint?.toBranchId === branch.id}
                      isCelebrating={celebratingBranchId === branch.id}
                      showLabels={progress.showLabels}
                      birdSize={birdSize}
                      onSelect={handleSelectBranch}
                    />
                  ))}
                </div>
              </div>
            </LayoutGroup>

            {/* Deadlock helpful notice */}
            {isDeadlocked && (
              <div className="mx-auto mt-4 max-w-md rounded-xl border border-amber-400/40 bg-slate-950/85 px-4 py-2.5 text-center text-sm text-amber-100 shadow-lg backdrop-blur">
                No valid moves remain. Use <strong>Undo</strong>, add a{' '}
                <strong>+ Branch</strong>, or <strong>Restart</strong>.
              </div>
            )}
          </main>

          {/* Bottom Control Dock */}
          <footer className="mx-auto mb-4 flex w-fit max-w-[95vw] flex-wrap items-center justify-center gap-2 rounded-2xl border border-white/15 bg-slate-950/65 px-3 py-2 shadow-xl backdrop-blur-md sm:gap-3 sm:px-5 sm:py-2.5">
            <button
              type="button"
              onClick={handleUndo}
              disabled={history.length === 0 || Boolean(celebratingBranchId)}
              title="Undo last move (Z)"
              className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 whitespace-nowrap shrink-0"
            >
              <Undo2 className="h-4 w-4 text-amber-300" />
              <span>Undo</span>
            </button>

            <button
              type="button"
              onClick={handleHint}
              disabled={Boolean(celebratingBranchId)}
              title="Show suggested move (H)"
              className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 whitespace-nowrap shrink-0"
            >
              <Lightbulb className="h-4 w-4 text-amber-300" />
              <span>Hint</span>
            </button>

            <button
              type="button"
              onClick={handleAddBonusBranch}
              disabled={bonusUsed || Boolean(celebratingBranchId)}
              title="Add one extra empty branch"
              className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 whitespace-nowrap shrink-0"
            >
              <Plus className="h-4 w-4 text-emerald-300" />
              <span>{bonusUsed ? 'Branch Added' : 'Add Branch'}</span>
            </button>

            <button
              type="button"
              onClick={handleRestart}
              title="Restart stage (R)"
              className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-4 w-4 text-slate-300" />
              <span>Restart</span>
            </button>

            <div className="h-5 w-px bg-white/15" aria-hidden="true" />

            <button
              type="button"
              onClick={toggleLabels}
              title="Toggle species letter labels for color-blind accessibility"
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 whitespace-nowrap shrink-0 ${
                progress.showLabels
                  ? 'bg-amber-400/20 text-amber-200'
                  : 'text-slate-300 hover:bg-white/10 hover:text-white'
              }`}
              aria-pressed={progress.showLabels}
            >
              <Tag className="h-4 w-4" />
              <span className="hidden sm:inline">Labels</span>
            </button>

            <button
              type="button"
              onClick={toggleSound}
              title={progress.soundEnabled ? 'Mute sound' : 'Unmute sound'}
              className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold text-slate-300 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 whitespace-nowrap shrink-0"
              aria-label={progress.soundEnabled ? 'Mute sound' : 'Unmute sound'}
            >
              {progress.soundEnabled ? (
                <Volume2 className="h-4 w-4 text-amber-300" />
              ) : (
                <VolumeX className="h-4 w-4 text-slate-400" />
              )}
              <span className="hidden sm:inline">
                {progress.soundEnabled ? 'Sound' : 'Muted'}
              </span>
            </button>
          </footer>
        </div>
      )}

      {/* Level Selection Modal */}
      <LevelSelectModal
        isOpen={levelSelectOpen}
        progress={progress}
        currentLevel={levelConfig.levelNumber}
        onSelectLevel={startLevel}
        onClose={() => setLevelSelectOpen(false)}
      />

      {/* Victory Modal */}
      {gameState === 'ROUND_SUMMARY' && (
        <VictoryModal
          levelNumber={levelConfig.levelNumber}
          levelTitle={levelConfig.title}
          moves={moves}
          parMoves={levelConfig.parMoves}
          stars={earnedStars}
          scoreEarned={score}
          onReplay={handleRestart}
          onNextLevel={() => startLevel(levelConfig.levelNumber + 1)}
        />
      )}
    </div>
  );
}
