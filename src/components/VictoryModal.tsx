import React from 'react';
import { motion } from 'motion/react';
import { ArrowRight, RotateCcw, Star } from 'lucide-react';
import { BirdCharacter } from './BirdCharacter';

interface VictoryModalProps {
  levelNumber: number;
  levelTitle: string;
  moves: number;
  parMoves: number;
  stars: number;
  scoreEarned: number;
  onReplay: () => void;
  onNextLevel: () => void;
}

export const VictoryModal: React.FC<VictoryModalProps> = ({
  levelNumber,
  levelTitle,
  moves,
  parMoves,
  stars,
  scoreEarned,
  onReplay,
  onNextLevel,
}) => {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="victory-heading"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.92, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-md rounded-3xl border border-white/15 bg-slate-900/95 p-7 text-center shadow-2xl"
      >
        <div className="flex justify-center gap-2">
          <BirdCharacter species="yellow" facing="right" isCelebrating size={56} />
          <BirdCharacter species="pink" facing="left" isCelebrating size={56} />
        </div>

        <p className="mt-3 text-xs font-medium text-amber-300/90 tabular-nums">
          Level {levelNumber} · {levelTitle}
        </p>
        <h2
          id="victory-heading"
          className="font-display mt-1 text-3xl font-extrabold text-white"
        >
          Flock Reunited!
        </h2>

        {/* Stars */}
        <div
          className="mt-5 flex items-center justify-center gap-3"
          aria-label={`${stars} out of 3 stars earned`}
        >
          {[1, 2, 3].map((idx) => (
            <motion.div
              key={idx}
              initial={{ scale: 0.4, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.1 * idx, type: 'spring', stiffness: 300 }}
            >
              <Star
                className={`h-9 w-9 ${
                  stars >= idx
                    ? 'fill-amber-400 text-amber-400 drop-shadow-[0_0_10px_rgba(251,191,36,0.5)]'
                    : 'text-slate-700'
                }`}
              />
            </motion.div>
          ))}
        </div>

        {/* Clean tabular metrics */}
        <div className="mt-6 grid grid-cols-3 divide-x divide-white/10 rounded-xl border border-white/10 bg-white/[0.04] py-3">
          <div>
            <div className="text-[11px] text-slate-400">Moves</div>
            <div className="mt-0.5 font-display text-lg font-bold text-white tabular-nums">
              {moves}
            </div>
          </div>
          <div>
            <div className="text-[11px] text-slate-400">Par</div>
            <div className="mt-0.5 font-display text-lg font-bold text-slate-200 tabular-nums">
              {parMoves}
            </div>
          </div>
          <div>
            <div className="text-[11px] text-slate-400">Score</div>
            <div className="mt-0.5 font-display text-lg font-bold text-amber-300 tabular-nums">
              +{scoreEarned}
            </div>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={onReplay}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Replay</span>
          </button>

          <button
            type="button"
            onClick={onNextLevel}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-amber-400 px-6 py-3 text-sm font-bold text-slate-950 shadow-lg shadow-amber-500/20 transition-transform hover:scale-[1.02] hover:bg-amber-300 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200 whitespace-nowrap shrink-0"
          >
            <span>Next Level</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </motion.div>
    </div>
  );
};
