import React from 'react';
import { motion } from 'motion/react';
import { Play, Layers, Volume2, VolumeX } from 'lucide-react';
import { BirdCharacter } from './BirdCharacter';
import { BirdSpecies } from '../types/game';

interface TitleScreenProps {
  unlockedLevel: number;
  totalScore: number;
  soundEnabled: boolean;
  onStartGame: (levelNumber: number) => void;
  onOpenLevelSelect: () => void;
  onToggleSound: () => void;
}

const SHOWCASE_BIRDS: BirdSpecies[] = [
  'pink',
  'blue',
  'green',
  'brown',
  'purple',
  'white',
  'yellow',
  'red',
];

export const TitleScreen: React.FC<TitleScreenProps> = ({
  unlockedLevel,
  totalScore,
  soundEnabled,
  onStartGame,
  onOpenLevelSelect,
  onToggleSound,
}) => {
  return (
    <div className="relative z-10 flex min-h-dvh flex-col items-center justify-center px-3 py-6 sm:px-4 sm:py-10">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-2xl rounded-3xl border border-white/15 bg-slate-950/60 p-5 shadow-2xl backdrop-blur-xl sm:p-10"
      >
        {/* Top quiet utility bar */}
        <div className="flex items-center justify-between gap-4 text-xs text-slate-300">
          <div className="flex items-center gap-2 tabular-nums">
            <span>Stage {unlockedLevel}</span>
            <span aria-hidden="true">·</span>
            <span>{totalScore.toLocaleString()} pts</span>
          </div>
          <button
            type="button"
            onClick={onToggleSound}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-slate-200 transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
            aria-label={soundEnabled ? 'Mute sound' : 'Enable sound'}
          >
            {soundEnabled ? (
              <Volume2 className="h-4 w-4 text-amber-300" />
            ) : (
              <VolumeX className="h-4 w-4 text-slate-400" />
            )}
            <span className="whitespace-nowrap">
              {soundEnabled ? 'Sound On' : 'Muted'}
            </span>
          </button>
        </div>

        {/* Title & Subtitle */}
        <div className="mt-4 text-center sm:mt-6">
          <h1
            className="font-display text-3xl font-extrabold tracking-tight text-white sm:text-5xl"
            style={{ textWrap: 'balance' }}
          >
            Canopy Flock
          </h1>
          <p className="mx-auto mt-2.5 max-w-md text-sm leading-relaxed text-slate-200/90 sm:mt-3 sm:text-base">
            Reunite each woodland bird species on its own branch so the flock
            can soar into the twilight sky together.
          </p>
        </div>

        {/* Expressive Bird Lineup on a Wooden Perch */}
        <div className="mt-6 flex flex-col items-center sm:mt-8">
          <div className="grid grid-cols-4 items-end justify-items-center gap-1 sm:flex sm:flex-wrap sm:justify-center sm:gap-2">
            {SHOWCASE_BIRDS.map((sp, idx) => (
              <motion.div
                key={sp}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.05 * idx, duration: 0.3 }}
              >
                <BirdCharacter
                  species={sp}
                  facing={idx < 4 ? 'right' : 'left'}
                  size={50}
                  blinkOffsetMs={idx * 450}
                />
              </motion.div>
            ))}
          </div>
          <div
            className="-mt-1.5 h-3 w-full max-w-lg rounded-full shadow-lg"
            style={{
              background:
                'linear-gradient(180deg, #b77442 0%, #7d431d 60%, #4d260d 100%)',
            }}
          />
        </div>

        {/* Clean 3-rule guide */}
        <div className="mt-6 grid gap-3 border-t border-white/10 pt-5 text-sm text-slate-200 sm:mt-8 sm:grid-cols-3 sm:gap-4 sm:pt-6">
          <div>
            <p className="font-semibold text-amber-200">1. Tap a branch</p>
            <p className="mt-1 text-slate-300">
              Select the front-most matching birds perched on the tip.
            </p>
          </div>
          <div>
            <p className="font-semibold text-amber-200">2. Match &amp; fly</p>
            <p className="mt-1 text-slate-300">
              Move them onto an empty branch or onto the same species.
            </p>
          </div>
          <div>
            <p className="font-semibold text-amber-200">3. Clear 4-of-a-kind</p>
            <p className="mt-1 text-slate-300">
              Fill a branch with 4 identical birds to send them flying free.
            </p>
          </div>
        </div>

        {/* Primary CTA & Level Select */}
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <button
            type="button"
            onClick={() => onStartGame(unlockedLevel)}
            className="inline-flex w-full items-center justify-center gap-2.5 rounded-xl bg-amber-400 px-7 py-3.5 text-base font-bold text-slate-950 shadow-lg shadow-amber-500/20 transition-transform hover:scale-[1.02] hover:bg-amber-300 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200 sm:w-auto whitespace-nowrap shrink-0"
          >
            <Play className="h-5 w-5 fill-current" />
            <span>
              {unlockedLevel > 1
                ? `Continue Level ${unlockedLevel}`
                : 'Start Game'}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenLevelSelect}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200 sm:w-auto whitespace-nowrap shrink-0"
          >
            <Layers className="h-4 w-4" />
            <span>Choose Level</span>
          </button>
        </div>
      </motion.div>
    </div>
  );
};
