import React from 'react';
import { BirdSpecies, SPECIES_META } from '../types/game';

interface BirdCharacterProps {
  species: BirdSpecies;
  facing?: 'left' | 'right';
  isSelected?: boolean;
  isCelebrating?: boolean;
  showLabel?: boolean;
  size?: number;
  blinkOffsetMs?: number;
}

const PALETTES: Record<
  BirdSpecies,
  {
    bodyTop: string;
    bodyBottom: string;
    belly: string;
    wing: string;
    tuft: string;
    shadow: string;
    cheek: string;
  }
> = {
  pink: {
    bodyTop: '#ff7ec4',
    bodyBottom: '#da2b82',
    belly: '#ffd4eb',
    wing: '#e83e94',
    tuft: '#ff5eb0',
    shadow: '#9f1457',
    cheek: '#ff9ad0',
  },
  blue: {
    bodyTop: '#6ec4ff',
    bodyBottom: '#2373cc',
    belly: '#cbe8ff',
    wing: '#3388e6',
    tuft: '#4aa8f8',
    shadow: '#154b8c',
    cheek: '#9ad6ff',
  },
  green: {
    bodyTop: '#4ae07d',
    bodyBottom: '#158f42',
    belly: '#bef7cf',
    wing: '#21ac54',
    tuft: '#36ce6b',
    shadow: '#0c5c29',
    cheek: '#7cf0a4',
  },
  brown: {
    bodyTop: '#cd7f42',
    bodyBottom: '#7c4117',
    belly: '#efc494',
    wing: '#945121',
    tuft: '#b5682f',
    shadow: '#4e270b',
    cheek: '#dfa06b',
  },
  purple: {
    bodyTop: '#b46ef7',
    bodyBottom: '#6526b3',
    belly: '#e7cdfd',
    wing: '#7d38cc',
    tuft: '#9c52eb',
    shadow: '#431480',
    cheek: '#cf9eff',
  },
  white: {
    bodyTop: '#ffffff',
    bodyBottom: '#cfd8ea',
    belly: '#f8fafc',
    wing: '#dde5f4',
    tuft: '#ffffff',
    shadow: '#94a3b8',
    cheek: '#fbcfe8',
  },
  yellow: {
    bodyTop: '#fff04d',
    bodyBottom: '#eb9400',
    belly: '#fff9b8',
    wing: '#f7b30c',
    tuft: '#ffe226',
    shadow: '#b06800',
    cheek: '#ffd670',
  },
  red: {
    bodyTop: '#ff6947',
    bodyBottom: '#c22310',
    belly: '#ffc4b5',
    wing: '#dc311b',
    tuft: '#ff4b30',
    shadow: '#851205',
    cheek: '#ff9078',
  },
};

export const BirdCharacter: React.FC<BirdCharacterProps> = ({
  species,
  facing = 'right',
  isSelected = false,
  isCelebrating = false,
  showLabel = false,
  size = 64,
  blinkOffsetMs = 0,
}) => {
  const p = PALETTES[species];
  const gradId = `bird-grad-${species}`;
  const bellyId = `bird-belly-${species}`;
  const isOwl = species === 'brown' || species === 'purple';
  const isBoxy = species === 'blue';
  const isChick = species === 'yellow';
  const isSleeping = species === 'brown' && !isSelected && !isCelebrating;

  // Birds are drawn facing right by default; flip horizontally when facing left
  const flipTransform = facing === 'left' ? 'scale(-1, 1)' : undefined;

  return (
    <div
      className={`relative inline-flex flex-col items-center justify-end transition-transform duration-200 ${
        isSelected ? 'animate-selected-hop' : 'animate-breathe'
      }`}
      style={{
        width: size,
        height: size,
        filter: isSelected
          ? 'drop-shadow(0 10px 14px rgba(253, 224, 71, 0.42))'
          : 'drop-shadow(0 5px 6px rgba(10, 12, 24, 0.48))',
      }}
    >
      <svg
        viewBox="0 0 100 100"
        className="h-full w-full overflow-visible"
        aria-label={SPECIES_META[species].name}
      >
        <defs>
          <radialGradient id={gradId} cx="38%" cy="30%" r="70%">
            <stop offset="0%" stopColor={p.bodyTop} />
            <stop offset="72%" stopColor={p.bodyBottom} />
            <stop offset="100%" stopColor={p.shadow} />
          </radialGradient>
          <linearGradient id={bellyId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={p.belly} stopOpacity="0.95" />
            <stop offset="100%" stopColor={p.belly} stopOpacity="0.55" />
          </linearGradient>
        </defs>

        <g transform={flipTransform} style={{ transformOrigin: '50px 50px' }}>
          {/* Tail feathers */}
          <path
            d="M16 62 L5 52 L11 66 L4 71 L18 72 Z"
            fill={p.bodyBottom}
            stroke={p.shadow}
            strokeWidth="1.2"
            strokeLinejoin="round"
          />

          {/* Little orange feet gripping branch */}
          <g fill="#f59e0b" stroke="#b45309" strokeWidth="1">
            <ellipse cx="42" cy="91" rx="5.5" ry="3.2" />
            <ellipse cx="58" cy="91" rx="5.5" ry="3.2" />
            <path d="M40 86 L42 91 M56 86 L58 91" strokeWidth="2.4" strokeLinecap="round" />
          </g>

          {/* Head crests / Owl ear tufts */}
          {isOwl ? (
            <g>
              <path
                d="M27 32 Q20 17 31 19 Q36 22 38 28 Z"
                fill={p.tuft}
                stroke={p.shadow}
                strokeWidth="1.2"
              />
              <path
                d="M66 30 Q74 16 79 25 Q76 32 70 35 Z"
                fill={p.tuft}
                stroke={p.shadow}
                strokeWidth="1.2"
              />
            </g>
          ) : (
            <g>
              <path
                d="M44 22 Q40 8 48 14 Q51 4 56 16 Q64 9 60 22 Z"
                fill={p.tuft}
                stroke={p.shadow}
                strokeWidth="1.1"
                strokeLinejoin="round"
              />
              {species === 'white' && (
                <>
                  <circle cx="48" cy="11" r="2.7" fill="#f472b6" />
                  <circle cx="56" cy="12" r="2.4" fill="#f472b6" />
                </>
              )}
            </g>
          )}

          {/* Main plush body silhouette */}
          {isBoxy ? (
            <rect
              x="18"
              y="22"
              width="62"
              height="65"
              rx="22"
              fill={`url(#${gradId})`}
            />
          ) : isChick ? (
            <path
              d="M50 19 C68 19 81 36 81 59 C81 79 68 88 50 88 C31 88 18 78 18 59 C18 37 33 19 50 19 Z"
              fill={`url(#${gradId})`}
            />
          ) : (
            <ellipse cx="50" cy="55" rx="32" ry="33" fill={`url(#${gradId})`} />
          )}

          {/* Soft plush top highlight */}
          <ellipse
            cx="43"
            cy="33"
            rx="16"
            ry="7"
            fill="#ffffff"
            opacity={species === 'white' ? 0.85 : 0.25}
          />

          {/* Soft belly patch */}
          <ellipse
            cx="53"
            cy="72"
            rx="19"
            ry="13"
            fill={`url(#${bellyId})`}
          />

          {/* Fluffy side wing */}
          <path
            d={
              isSelected || isCelebrating
                ? 'M20 49 Q6 37 13 57 Q18 67 30 62 Z'
                : 'M20 50 Q12 60 19 72 Q28 76 34 65 Q33 52 20 50 Z'
            }
            fill={p.wing}
            stroke={p.shadow}
            strokeWidth="1.2"
          />

          {/* Cheeks */}
          <ellipse cx="36" cy="59" rx="5.2" ry="3.2" fill={p.cheek} opacity="0.65" />
          <ellipse cx="72" cy="58" rx="4.5" ry="3" fill={p.cheek} opacity="0.65" />

          {/* Eyes */}
          <g
            className={isSleeping ? '' : 'animate-blink'}
            style={{ animationDelay: `${blinkOffsetMs}ms` }}
          >
            {isSleeping ? (
              /* Dozy Owl peaceful closed eyes */
              <g
                fill="none"
                stroke="#3d1e08"
                strokeWidth="3.2"
                strokeLinecap="round"
              >
                <path d="M35 48 Q42 54 49 48" />
                <path d="M58 48 Q65 54 72 48" />
              </g>
            ) : species === 'purple' ? (
              /* Plum Owlet wide sparkling owl eyes */
              <g>
                <circle cx="42" cy="48" r="10.5" fill="#f5eaff" stroke="#531b96" strokeWidth="1.4" />
                <circle cx="65" cy="48" r="10" fill="#f5eaff" stroke="#531b96" strokeWidth="1.4" />
                <circle cx="44" cy="48" r="6.2" fill="#2c0b59" />
                <circle cx="66" cy="48" r="5.9" fill="#2c0b59" />
                <circle cx="46" cy="45.5" r="2.3" fill="#ffffff" />
                <circle cx="68" cy="45.5" r="2.2" fill="#ffffff" />
                <circle cx="42" cy="50.5" r="1.1" fill="#ffffff" />
                <circle cx="64" cy="50.5" r="1.1" fill="#ffffff" />
              </g>
            ) : (
              /* Expressive glossy eyes for other birds */
              <g>
                {/* Eye whites */}
                <ellipse cx="43" cy="47" rx="7.8" ry="8.4" fill="#ffffff" />
                <ellipse cx="66" cy="47" rx="7.2" ry="8" fill="#ffffff" />

                {/* Iris / Pupil */}
                <circle cx="45" cy="47.5" r="4.9" fill="#1e1b2e" />
                <circle cx="67.5" cy="47.5" r="4.6" fill="#1e1b2e" />

                {/* Warm eye highlight */}
                <circle cx="46.8" cy="45.2" r="1.9" fill="#ffffff" />
                <circle cx="69" cy="45.2" r="1.8" fill="#ffffff" />
                <circle cx="43.5" cy="49.5" r="0.9" fill="#ffffff" />

                {/* Species-specific eyelids / brows */}
                {species === 'blue' && (
                  /* Chill droopy eyelids */
                  <>
                    <path d="M35 44 Q43 46 51 43 L51 37 L35 37 Z" fill={p.bodyTop} />
                    <path d="M58 43 Q66 46 74 44 L74 37 L58 37 Z" fill={p.bodyTop} />
                    <path d="M35 44 Q43 46 51 43" fill="none" stroke="#154b8c" strokeWidth="1.8" strokeLinecap="round" />
                    <path d="M58 43 Q66 46 74 44" fill="none" stroke="#154b8c" strokeWidth="1.8" strokeLinecap="round" />
                  </>
                )}

                {species === 'green' && (
                  /* Mischievous angled brows */
                  <>
                    <path d="M34 38 L51 42" stroke="#0c5c29" strokeWidth="3.4" strokeLinecap="round" />
                    <path d="M74 38 L58 42" stroke="#0c5c29" strokeWidth="3.4" strokeLinecap="round" />
                  </>
                )}

                {species === 'red' && (
                  /* Confident arched brows */
                  <>
                    <path d="M35 37 Q43 35 50 39" fill="none" stroke="#6e0e04" strokeWidth="2.8" strokeLinecap="round" />
                    <path d="M59 39 Q66 35 73 37" fill="none" stroke="#6e0e04" strokeWidth="2.8" strokeLinecap="round" />
                  </>
                )}

                {(species === 'pink' || species === 'white') && (
                  /* Sweet eyelashes & optional lavender shadow */
                  <>
                    {species === 'white' && (
                      <>
                        <path d="M35 44 Q43 40 51 44 L50 38 Q43 36 35 39 Z" fill="#a5b4fc" />
                        <path d="M59 44 Q66 40 73 44 L73 39 Q66 36 59 38 Z" fill="#a5b4fc" />
                      </>
                    )}
                    <path
                      d="M36 42 L32 39 M38 40 L35 36"
                      stroke="#3b1d4a"
                      strokeWidth="1.7"
                      strokeLinecap="round"
                    />
                    <path
                      d="M72 42 L76 39 M70 40 L73 36"
                      stroke="#3b1d4a"
                      strokeWidth="1.7"
                      strokeLinecap="round"
                    />
                  </>
                )}
              </g>
            )}
          </g>

          {/* Beak */}
          <path
            d={
              isOwl
                ? 'M52 51 L59 55 L52 61 L48 55 Z'
                : 'M52 51 L65 55.5 L53 60 Z'
            }
            fill="#fb923c"
            stroke="#c2410c"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />

          {/* Dozy Owl sleep bubble! */}
          {isSleeping && (
            <g className="animate-sleep-bubble" style={{ transformOrigin: '63px 57px' }}>
              <circle
                cx="66"
                cy="58"
                r="7.5"
                fill="rgba(147, 197, 253, 0.58)"
                stroke="rgba(224, 242, 254, 0.9)"
                strokeWidth="1.3"
              />
              <circle cx="64" cy="55.5" r="2.1" fill="#ffffff" opacity="0.85" />
            </g>
          )}
        </g>
      </svg>

      {/* Optional accessible species badge for color-blind players */}
      {showLabel && (
        <span
          className="pointer-events-none -mt-2 rounded bg-slate-950/85 px-1.5 py-0.5 text-[10px] font-bold tracking-wide text-white shadow"
          aria-hidden="true"
        >
          {SPECIES_META[species].code}
        </span>
      )}
    </div>
  );
};
