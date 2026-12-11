import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { BRANCH_CAPACITY, BranchState } from '../types/game';
import { getMovableGroup } from '../utils/gameLogic';
import { BirdCharacter } from './BirdCharacter';

interface BranchPerchProps {
  branch: BranchState;
  isSelected: boolean;
  isValidTarget: boolean;
  isHintSource: boolean;
  isHintTarget: boolean;
  isCelebrating: boolean;
  showLabels: boolean;
  birdSize: number;
  onSelect: (branchId: string) => void;
}

export const BranchPerch: React.FC<BranchPerchProps> = ({
  branch,
  isSelected,
  isValidTarget,
  isHintSource,
  isHintTarget,
  isCelebrating,
  showLabels,
  birdSize,
  onSelect,
}) => {
  const isLeft = branch.side === 'left';
  const movable = getMovableGroup(branch);

  // Build fixed 4 slots so spacing matches the wooden perch cleanly
  const slots = Array.from({ length: BRANCH_CAPACITY }, (_, idx) => {
    return branch.birds[idx] ?? null;
  });

  const orderedSlots = isLeft ? slots : [...slots].reverse();

  return (
    <button
      type="button"
      onClick={() => onSelect(branch.id)}
      aria-label={`${isLeft ? 'Left' : 'Right'} branch with ${branch.birds.length} birds${
        isSelected ? ', selected' : ''
      }${isValidTarget ? ', valid move target' : ''}`}
      className={`group relative flex min-h-[48px] w-full cursor-pointer touch-manipulation flex-col justify-end pt-3 pb-1 outline-none focus:outline-none sm:pt-5 sm:pb-2 ${
        isLeft ? 'items-start pl-1 sm:pl-4' : 'items-end pr-1 sm:pr-4'
      }`}
    >
      {/* Hint indicator label */}
      {(isHintSource || isHintTarget) && (
        <span
          className={`pointer-events-none absolute top-0 z-20 rounded-md px-2 py-0.5 text-[10px] font-semibold tracking-wide shadow-md sm:text-[11px] ${
            isLeft ? 'left-2 sm:left-4' : 'right-2 sm:right-4'
          } ${
            isHintSource
              ? 'bg-amber-400 text-slate-950'
              : 'bg-emerald-400 text-slate-950'
          }`}
        >
          {isHintSource ? 'Pick here' : 'Fly here'}
        </span>
      )}

      {/* Celebratory floating music notes when 4 matching birds clear */}
      <AnimatePresence>
        {isCelebrating && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.7 }}
            animate={{ opacity: 1, y: -34, scale: 1.1 }}
            exit={{ opacity: 0, y: -56 }}
            transition={{ duration: 0.45 }}
            className={`pointer-events-none absolute top-0 z-30 flex items-center gap-2 text-lg font-bold text-amber-200 drop-shadow ${
              isLeft ? 'left-1/3' : 'right-1/3'
            }`}
            aria-hidden="true"
          >
            <span>♪</span>
            <span>♫</span>
            <span>✦</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Perched Birds Row */}
      <div
        className={`relative z-10 flex items-end gap-[1px] sm:gap-1 ${
          isLeft ? 'flex-row pl-0.5 sm:pl-3' : 'flex-row pr-0.5 sm:pr-3'
        }`}
        style={{ minHeight: birdSize + 6 }}
      >
        {orderedSlots.map((bird, renderIdx) => {
          const logicalIdx = isLeft
            ? renderIdx
            : BRANCH_CAPACITY - 1 - renderIdx;
          const isMovableBird =
            isSelected &&
            bird !== null &&
            logicalIdx >= movable.startIndex;

          return (
            <div
              key={bird ? bird.id : `empty-${branch.id}-${renderIdx}`}
              className="relative flex items-end justify-center"
              style={{ width: Math.floor(birdSize * 0.92), height: birdSize }}
            >
              <AnimatePresence mode="popLayout">
                {bird && (
                  <motion.div
                    layoutId={bird.id}
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={
                      isCelebrating
                        ? {
                            y: [0, -14, -46],
                            opacity: [1, 1, 0],
                            scale: [1, 1.08, 0.75],
                          }
                        : { scale: 1, opacity: 1, y: 0 }
                    }
                    exit={{ y: -60, opacity: 0, scale: 0.7 }}
                    transition={
                      isCelebrating
                        ? { duration: 0.48, ease: 'easeOut' }
                        : { type: 'spring', stiffness: 360, damping: 26 }
                    }
                    className="relative flex items-end justify-center"
                  >
                    <BirdCharacter
                      species={bird.species}
                      facing={isLeft ? 'right' : 'left'}
                      isSelected={isMovableBird}
                      isCelebrating={isCelebrating}
                      showLabel={showLabels}
                      size={birdSize}
                      blinkOffsetMs={((logicalIdx + branch.id.length) * 650) % 4000}
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>

      {/* Wooden Branch SVG */}
      <div
        className={`relative -mt-1.5 h-4 w-full max-w-[330px] transition-transform duration-150 sm:-mt-2 sm:h-5 ${
          isValidTarget
            ? 'scale-[1.02]'
            : 'group-hover:scale-[1.01]'
        }`}
      >
        {/* Valid target / Hint / Keyboard focus glow */}
        {(isValidTarget || isHintTarget || isHintSource) && (
          <div
            className={`pointer-events-none absolute -inset-x-1 -top-1.5 bottom-0 rounded-full blur-md transition-opacity ${
              isHintSource
                ? 'bg-amber-400/35'
                : isHintTarget
                ? 'bg-emerald-400/40'
                : 'bg-amber-300/25'
            }`}
          />
        )}
        <div className="pointer-events-none absolute -inset-x-1 -top-1 bottom-0 rounded-full opacity-0 ring-2 ring-amber-300/70 transition-opacity group-focus-visible:opacity-100" />

        <svg
          viewBox="0 0 320 26"
          preserveAspectRatio="none"
          className="h-full w-full overflow-visible drop-shadow-[0_6px_8px_rgba(8,10,20,0.65)]"
        >
          <defs>
            <linearGradient
              id={`wood-${branch.id}`}
              x1="0"
              y1="0"
              x2="0"
              y2="1"
            >
              <stop
                offset="0%"
                stopColor={branch.isBonus ? '#b8875a' : '#b77442'}
              />
              <stop
                offset="45%"
                stopColor={branch.isBonus ? '#8a5d35' : '#8b4e24'}
              />
              <stop
                offset="100%"
                stopColor={branch.isBonus ? '#57371b' : '#522a11'}
              />
            </linearGradient>
          </defs>

          <g
            transform={isLeft ? undefined : 'scale(-1, 1)'}
            style={{ transformOrigin: '160px 13px' }}
          >
            {/* Main tapered wooden bough */}
            <path
              d="M -16 4 Q 140 6 298 10 Q 316 12 316 14.5 Q 315 17.5 294 18.5 Q 145 20 -16 23 Z"
              fill={`url(#wood-${branch.id})`}
              stroke={isValidTarget ? '#fde68a' : '#3a1c0a'}
              strokeWidth={isValidTarget ? '1.6' : '0.9'}
            />
            {/* Top warm bark highlight */}
            <path
              d="M 4 7 Q 140 8.5 288 11.5"
              fill="none"
              stroke="#df9f6c"
              strokeWidth="1.6"
              strokeLinecap="round"
              opacity="0.55"
            />
            {/* Subtle bark knot */}
            <ellipse
              cx="88"
              cy="14"
              rx="10"
              ry="2.2"
              fill="#4a250e"
              opacity="0.45"
            />
            {/* Small sprout leaf near root */}
            <path
              d="M 24 8 Q 34 -3 44 5 Q 34 11 24 8 Z"
              fill="#34d399"
              opacity="0.85"
            />
          </g>
        </svg>
      </div>
    </button>
  );
};
