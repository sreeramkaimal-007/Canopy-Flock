import React from 'react';
import { Lock, Star, X } from 'lucide-react';
import { SavedProgress } from '../types/game';
import { getLevelParameters } from '../utils/levels';

interface LevelSelectModalProps {
  isOpen: boolean;
  progress: SavedProgress;
  currentLevel: number;
  onSelectLevel: (level: number) => void;
  onClose: () => void;
}

export const LevelSelectModal: React.FC<LevelSelectModalProps> = ({
  isOpen,
  progress,
  currentLevel,
  onSelectLevel,
  onClose,
}) => {
  if (!isOpen) return null;

  const totalToShow = Math.max(15, progress.unlockedLevel + 3);
  const levels = Array.from({ length: totalToShow }, (_, i) => i + 1);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="level-select-title"
    >
      <div className="flex max-h-[85vh] w-full max-w-xl flex-col rounded-2xl border border-white/15 bg-slate-900/95 p-6 shadow-2xl">
        <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-4">
          <div>
            <h2
              id="level-select-title"
              className="font-display text-xl font-bold text-white"
            >
              Select Canopy Stage
            </h2>
            <p className="mt-0.5 text-xs text-slate-300 tabular-nums">
              {progress.unlockedLevel} unlocked ·{' '}
              {progress.totalScore.toLocaleString()} total points
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-300 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
            aria-label="Close level selector"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-3 overflow-y-auto pr-1 sm:grid-cols-4">
          {levels.map((lvl) => {
            const isUnlocked = lvl <= progress.unlockedLevel;
            const record = progress.levels[lvl];
            const meta = getLevelParameters(lvl);
            const isCurrent = lvl === currentLevel;

            return (
              <button
                key={lvl}
                type="button"
                disabled={!isUnlocked}
                onClick={() => {
                  onSelectLevel(lvl);
                  onClose();
                }}
                className={`flex flex-col items-center justify-between rounded-xl border p-3 text-center transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 ${
                  !isUnlocked
                    ? 'cursor-not-allowed border-white/5 bg-white/[0.03] text-slate-500'
                    : isCurrent
                    ? 'border-amber-400/70 bg-amber-400/15 text-white hover:bg-amber-400/20'
                    : 'border-white/15 bg-white/[0.07] text-white hover:border-amber-300/50 hover:bg-white/12'
                }`}
              >
                <span className="font-display text-lg font-bold tabular-nums">
                  {lvl}
                </span>
                <span className="mt-0.5 w-full truncate text-[11px] text-slate-300">
                  {meta.title}
                </span>
                <div className="mt-2 flex items-center justify-center gap-0.5">
                  {!isUnlocked ? (
                    <Lock className="h-3.5 w-3.5 text-slate-500" />
                  ) : (
                    [1, 2, 3].map((s) => (
                      <Star
                        key={s}
                        className={`h-3.5 w-3.5 ${
                          record && record.stars >= s
                            ? 'fill-amber-400 text-amber-400'
                            : 'text-slate-600'
                        }`}
                      />
                    ))
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
