import React, { useMemo } from 'react';

interface Firefly {
  id: number;
  left: string;
  top: string;
  size: number;
  duration: string;
  delay: string;
  tint: string;
}

export const ForestBackdrop: React.FC = () => {
  const fireflies = useMemo<Firefly[]>(() => {
    const items: Firefly[] = [];
    for (let i = 0; i < 28; i++) {
      const seed = (i * 73 + 19) % 100;
      const seed2 = (i * 41 + 37) % 100;
      items.push({
        id: i,
        left: `${6 + ((seed * 88) / 100)}%`,
        top: `${8 + ((seed2 * 82) / 100)}%`,
        size: 2 + (i % 3) * 1.4,
        duration: `${4.5 + (i % 5) * 1.2}s`,
        delay: `${-(i % 7) * 0.8}s`,
        tint: i % 3 === 0 ? '#fde68a' : i % 3 === 1 ? '#e9d5ff' : '#fed7aa',
      });
    }
    return items;
  }, []);

  const stars = useMemo(
    () =>
      Array.from({ length: 34 }, (_, i) => ({
        id: i,
        cx: ((i * 137 + 23) % 1400) + 20,
        cy: ((i * 53 + 11) % 240) + 12,
        r: i % 4 === 0 ? 1.7 : 1.0,
        opacity: 0.25 + (i % 5) * 0.14,
      })),
    []
  );

  return (
    <div
      className="pointer-events-none fixed inset-0 overflow-hidden"
      aria-hidden="true"
    >
      {/* Twilight sky gradient matching enchanted dusk forest */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, #272247 0%, #443963 26%, #6e597c 48%, #9b7d8e 68%, #bfa099 84%, #574b5b 100%)',
        }}
      />

      {/* Soft dusk sun/moonlight bloom in center valley */}
      <div
        className="absolute left-1/2 top-[44%] h-[480px] w-[620px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-45 blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(255,214,179,0.55) 0%, rgba(196,154,185,0.22) 55%, transparent 75%)',
        }}
      />

      {/* Starry twilight sky & layered canopy silhouettes */}
      <svg
        className="absolute inset-0 h-full w-full"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <linearGradient id="farTrees" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#4c4365" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#323750" stopOpacity="0.88" />
          </linearGradient>
          <linearGradient id="midTrees" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2c354c" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#1b2336" stopOpacity="0.96" />
          </linearGradient>
          <linearGradient id="nearCanopy" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1c2437" />
            <stop offset="100%" stopColor="#111624" />
          </linearGradient>
        </defs>

        {/* Stars */}
        {stars.map((s) => (
          <circle
            key={s.id}
            cx={s.cx}
            cy={s.cy}
            r={s.r}
            fill="#f8f5ff"
            opacity={s.opacity}
          />
        ))}

        {/* Far misty treetops */}
        <path
          d="M0 900 L0 540 Q120 470 230 520 Q340 430 470 500 Q580 410 720 470 Q860 390 990 480 Q1120 420 1240 500 Q1350 450 1440 520 L1440 900 Z"
          fill="url(#farTrees)"
        />

        {/* Tall silhouetted jungle trunks in mid-distance */}
        <g fill="url(#midTrees)" opacity="0.88">
          <rect x="195" y="180" width="26" height="720" rx="4" />
          <rect x="330" y="290" width="18" height="610" rx="4" />
          <rect x="1080" y="210" width="28" height="690" rx="4" />
          <rect x="1215" y="140" width="34" height="760" rx="4" />
          <ellipse cx="210" cy="180" rx="135" ry="70" />
          <ellipse cx="340" cy="285" rx="95" ry="52" />
          <ellipse cx="1095" cy="215" rx="150" ry="74" />
          <ellipse cx="1235" cy="135" rx="170" ry="82" />
          {/* Center distant canopy silhouette */}
          <rect x="692" y="420" width="24" height="480" rx="4" />
          <ellipse cx="705" cy="415" rx="115" ry="62" />
          <ellipse cx="620" cy="465" rx="80" ry="44" />
          <ellipse cx="785" cy="475" rx="85" ry="46" />
        </g>

        {/* Left & Right framing foreground trunks + top foliage */}
        <g fill="url(#nearCanopy)">
          <path d="M0 0 L150 0 Q190 95 110 155 Q45 195 0 185 Z" />
          <path d="M1440 0 L1270 0 Q1220 105 1310 175 Q1385 220 1440 200 Z" />
          <rect x="-12" y="0" width="84" height="900" />
          <rect x="1368" y="0" width="84" height="900" />
          {/* Bottom lush fern & leaf silhouettes */}
          <path d="M0 900 L0 740 Q140 690 270 760 Q410 700 540 785 Q690 740 840 795 Q990 715 1150 770 Q1300 710 1440 755 L1440 900 Z" />
          {/* Stylized palm/fern leaves */}
          <path d="M60 880 Q130 760 240 750 Q165 810 135 885 Z" />
          <path d="M120 890 Q240 795 365 815 Q265 845 205 895 Z" />
          <path d="M1380 880 Q1295 755 1185 745 Q1265 808 1300 885 Z" />
          <path d="M1310 890 Q1190 795 1065 815 Q1165 845 1230 895 Z" />
        </g>
      </svg>

      {/* Glowing twilight fireflies */}
      {fireflies.map((f) => (
        <span
          key={f.id}
          className="animate-firefly absolute rounded-full"
          style={
            {
              left: f.left,
              top: f.top,
              width: `${f.size}px`,
              height: `${f.size}px`,
              backgroundColor: f.tint,
              boxShadow: `0 0 ${f.size * 3.5}px ${f.tint}`,
              '--dur': f.duration,
              '--delay': f.delay,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
};
