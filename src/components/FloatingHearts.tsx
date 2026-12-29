import { CSSProperties, useMemo } from 'react';
import { BgEffectStyle, MoodTheme } from '../types/lovesff';

interface FloatingParticlesProps {
  effect: BgEffectStyle;
  colors: string[];
  count?: number;
  showClouds?: boolean;
  overflowing?: boolean;
  showHeartWaves?: boolean;
  theme?: MoodTheme;
}

export function FloatingHearts({
  effect,
  colors,
  count = 26,
  showClouds = true,
  overflowing = true,
  showHeartWaves = true,
  theme,
}: FloatingParticlesProps) {
  const actualCount = overflowing ? Math.max(count, 32) : count;

  const items = useMemo(() => {
    return Array.from({ length: actualCount }, (_, idx) => {
      const left = ((idx * 17 + 5) % 95) + 1;
      const size = effect === 'petals' ? 14 + ((idx * 5) % 16) : 12 + ((idx * 7) % 22);
      const duration = 7.5 + ((idx * 2.4) % 7);
      const delay = -((idx * 1.3) % duration);
      const driftX = (idx % 2 === 0 ? 1 : -1) * (20 + ((idx * 13) % 42));
      const driftRot =
        effect === 'petals'
          ? 160 + (idx % 3) * 80
          : (idx % 2 === 0 ? 1 : -1) * (14 + ((idx * 7) % 30));
      const color = colors[idx % colors.length];
      const variant = idx % 5; // mix hearts, sparkles, bubbles
      return { id: idx, left, size, duration, delay, driftX, driftRot, color, variant };
    });
  }, [actualCount, effect, colors]);

  const waveColor1 = theme ? `${theme.swatches[2]}66` : '#FFB3CF66';
  const waveColor2 = theme ? `${theme.swatches[0]}48` : '#FF85B348';
  const waveColor3 = theme ? `${theme.primary}2b` : '#E11D642b';
  const garlandColor = theme ? theme.swatches[0] : '#FF85B3';
  const garlandAccent = theme ? theme.primary : '#E11D64';

  return (
    <div
      className="fixed inset-0 pointer-events-none overflow-hidden z-0"
      aria-hidden="true"
    >
      {/* Dreamy pastel clouds drifting softly */}
      {showClouds && (
        <>
          <div className="animate-cloud-drift absolute top-10 -left-16 w-64 h-24 rounded-full bg-white/55 blur-lg" />
          <div
            className="animate-cloud-drift absolute top-24 -right-14 w-72 h-28 rounded-full bg-white/50 blur-lg"
            style={{ animationDelay: '-4s' }}
          />
          <div
            className="animate-cloud-drift absolute top-1/2 -left-10 w-56 h-20 rounded-full bg-white/40 blur-lg"
            style={{ animationDelay: '-2.2s' }}
          />
          <div
            className="animate-cloud-drift absolute bottom-24 right-4 w-60 h-20 rounded-full bg-white/45 blur-lg"
            style={{ animationDelay: '-6s' }}
          />
        </>
      )}

      {/* Overflowing swaying corner love garlands (top left & top right) */}
      {overflowing && (
        <>
          <svg
            viewBox="0 0 260 110"
            className="animate-garland-sway fixed top-0 left-0 w-44 sm:w-64 h-auto opacity-85"
          >
            <path
              d="M -6 8 Q 65 76 140 24 Q 195 56 262 -4"
              fill="none"
              stroke={garlandColor}
              strokeWidth="2.5"
              strokeDasharray="4 4"
            />
            {[
              { x: 32, y: 39, s: 12, c: garlandAccent },
              { x: 76, y: 50, s: 10, c: '#F5B742' },
              { x: 118, y: 38, s: 13, c: garlandColor },
              { x: 175, y: 35, s: 11, c: garlandAccent },
              { x: 222, y: 20, s: 9, c: '#FFFFFF' },
            ].map((h, i) => (
              <g key={i} transform={`translate(${h.x}, ${h.y})`}>
                <line x1="0" y1="-10" x2="0" y2="2" stroke={garlandColor} strokeWidth="1.4" />
                <path
                  d="M0 10 C0 10 -8 4 -8 -1 C-8 -4 -5.5 -6 -3.2 -6 C-1.6 -6 -0.5 -5 0 -3.8 C0.5 -5 1.6 -6 3.2 -6 C5.5 -6 8 -4 8 -1 C8 4 0 10 0 10 Z"
                  fill={h.c}
                  stroke="#FFFFFF"
                  strokeWidth="1.2"
                  transform={`scale(${h.s / 11})`}
                />
              </g>
            ))}
          </svg>

          <svg
            viewBox="0 0 260 110"
            className="animate-garland-sway fixed top-0 right-0 w-44 sm:w-64 h-auto opacity-85"
            style={{ animationDelay: '-1.8s', transform: 'scaleX(-1)' }}
          >
            <path
              d="M -6 8 Q 65 76 140 24 Q 195 56 262 -4"
              fill="none"
              stroke={garlandColor}
              strokeWidth="2.5"
              strokeDasharray="4 4"
            />
            {[
              { x: 32, y: 39, s: 12, c: garlandAccent },
              { x: 76, y: 50, s: 10, c: '#F5B742' },
              { x: 118, y: 38, s: 13, c: garlandColor },
              { x: 175, y: 35, s: 11, c: garlandAccent },
              { x: 222, y: 20, s: 9, c: '#FFFFFF' },
            ].map((h, i) => (
              <g key={i} transform={`translate(${h.x}, ${h.y})`}>
                <line x1="0" y1="-10" x2="0" y2="2" stroke={garlandColor} strokeWidth="1.4" />
                <path
                  d="M0 10 C0 10 -8 4 -8 -1 C-8 -4 -5.5 -6 -3.2 -6 C-1.6 -6 -0.5 -5 0 -3.8 C0.5 -5 1.6 -6 3.2 -6 C5.5 -6 8 -4 8 -1 C8 4 0 10 0 10 Z"
                  fill={h.c}
                  stroke="#FFFFFF"
                  strokeWidth="1.2"
                  transform={`scale(${h.s / 11})`}
                />
              </g>
            ))}
          </svg>
        </>
      )}

      {/* Ambient Floating Hearts / Petals / Stars / Bubbles */}
      {items.map((h) => {
        const isPetal = effect === 'petals';
        const style: CSSProperties = {
          left: `${h.left}%`,
          top: isPetal ? '-8vh' : undefined,
          bottom: isPetal ? undefined : '-6vh',
          width: `${h.size}px`,
          height: `${h.size}px`,
          color: h.color,
          opacity: overflowing ? 0.78 : 0.62,
          ['--float-dur' as string]: `${h.duration}s`,
          ['--float-delay' as string]: `${h.delay}s`,
          ['--drift-x' as string]: `${h.driftX}px`,
          ['--drift-rot' as string]: `${h.driftRot}deg`,
        };

        if (overflowing && h.variant === 4 && !isPetal) {
          return (
            <span
              key={h.id}
              className="floating-particle-up absolute rounded-full border-2 bg-white/40"
              style={{ ...style, borderColor: h.color }}
            />
          );
        }

        if (effect === 'stars' || (overflowing && h.variant === 3 && !isPetal)) {
          return (
            <svg
              key={h.id}
              viewBox="0 0 24 24"
              fill={h.variant === 3 ? '#F5B742' : 'currentColor'}
              className="floating-particle-up absolute"
              style={style}
            >
              <path d="M12 1l2.7 7.6L22 11.5l-7.3 2.9L12 22l-2.7-7.6L2 11.5l7.3-2.9L12 1z" />
            </svg>
          );
        }

        if (isPetal) {
          return (
            <svg
              key={h.id}
              viewBox="0 0 24 24"
              fill="currentColor"
              className="floating-petal-down absolute"
              style={style}
            >
              <path d="M12 2C8 6 5 11 7 16c1.4 3.5 5 6 5 6s3.6-2.5 5-6c2-5-1-10-5-14zm0 11c-.8 0-1.5-.7-1.5-1.5S11.2 10 12 10s1.5.7 1.5 1.5S12.8 13 12 13z" />
            </svg>
          );
        }

        return (
          <svg
            key={h.id}
            viewBox="0 0 24 24"
            fill="currentColor"
            className="floating-particle-up absolute"
            style={style}
          >
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
          </svg>
        );
      })}

      {/* Flowing Layered Heart Waves at the Bottom of the Screen */}
      {showHeartWaves && (
        <div className="fixed inset-x-0 bottom-0 h-28 sm:h-36 pointer-events-none overflow-hidden">
          {/* Slow back wave */}
          <div className="animate-wave-slow flex w-[200%] h-full items-end">
            {[0, 1].map((copy) => (
              <svg
                key={copy}
                viewBox="0 0 1200 120"
                preserveAspectRatio="none"
                className="w-1/2 h-24 sm:h-28"
              >
                <path
                  d="M0,65 C150,15 300,105 450,55 C600,5 750,95 900,48 C1050,10 1125,75 1200,65 L1200,120 L0,120 Z"
                  fill={waveColor1}
                />
                {/* Cute hearts riding the wave crest */}
                {[145, 445, 745, 1045].map((hx, i) => (
                  <path
                    key={i}
                    d={`M${hx},${i % 2 === 0 ? 44 : 52} c0,0 -8,-5.5 -8,-10.5 a4.5,4.5 0 0,1 8,-2.5 a4.5,4.5 0 0,1 8,2.5 c0,5 -8,10.5 -8,10.5 z`}
                    fill="#FFFFFF"
                    opacity="0.72"
                  />
                ))}
              </svg>
            ))}
          </div>

          {/* Mid wave moving opposite direction */}
          <div className="animate-wave-mid flex w-[200%] h-full items-end absolute inset-0">
            {[0, 1].map((copy) => (
              <svg
                key={copy}
                viewBox="0 0 1200 120"
                preserveAspectRatio="none"
                className="w-1/2 h-20 sm:h-24"
              >
                <path
                  d="M0,55 C180,105 360,15 540,60 C720,105 960,18 1200,55 L1200,120 L0,120 Z"
                  fill={waveColor2}
                />
              </svg>
            ))}
          </div>

          {/* Fast front shimmer wave */}
          <div className="animate-wave-fast flex w-[200%] h-full items-end absolute inset-0">
            {[0, 1].map((copy) => (
              <svg
                key={copy}
                viewBox="0 0 1200 120"
                preserveAspectRatio="none"
                className="w-1/2 h-14 sm:h-16"
              >
                <path
                  d="M0,62 C200,18 400,98 600,56 C800,14 1000,92 1200,62 L1200,120 L0,120 Z"
                  fill={waveColor3}
                />
              </svg>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* Concentric pulsing heart-wave aura rings behind focal cards */
export function HeartWaveAura({ color }: { color: string }) {
  return (
    <div
      className="absolute inset-0 pointer-events-none flex items-center justify-center"
      aria-hidden="true"
    >
      {[0, 1, 2].map((idx) => (
        <svg
          key={idx}
          viewBox="0 0 100 100"
          className="animate-heart-wave-ring absolute left-1/2 top-1/2 w-56 h-56 sm:w-72 sm:h-72"
          style={{ animationDelay: `${idx * 1.25}s` }}
        >
          <path
            d="M50 86 C50 86 14 61 14 35 C14 21 24 12 36 12 C43 12 47.5 16 50 21 C52.5 16 57 12 64 12 C76 12 86 21 86 35 C86 61 50 86 50 86 Z"
            fill="none"
            stroke={color}
            strokeWidth="2.4"
            strokeOpacity="0.65"
          />
        </svg>
      ))}
    </div>
  );
}

/* Floating pastel heart balloons decorating sides of desktop/tablet stages */
export function HeartBalloons({ theme }: { theme: MoodTheme }) {
  return (
    <div className="hidden md:block fixed inset-0 pointer-events-none z-0" aria-hidden="true">
      {/* Left balloon cluster */}
      <div
        className="animate-balloon-drift absolute left-6 lg:left-14 top-[22%]"
        style={{ ['--bal-dur' as string]: '4.9s' }}
      >
        <svg viewBox="0 0 80 140" className="w-16 lg:w-20 h-auto drop-shadow-md">
          <path d="M40 72 Q 34 102 44 134" fill="none" stroke={theme.swatches[0]} strokeWidth="1.8" />
          <path
            d="M40 68 C40 68 8 47 8 27 C8 15 17 8 27 8 C33 8 37.5 11.5 40 16 C42.5 11.5 47 8 53 8 C63 8 72 15 72 27 C72 47 40 68 40 68 Z"
            fill={theme.swatches[0]}
            stroke="#FFFFFF"
            strokeWidth="2.5"
          />
          <ellipse cx="24" cy="24" rx="6" ry="3.5" transform="rotate(-28 24 24)" fill="#FFFFFF" opacity="0.65" />
        </svg>
      </div>
      <div
        className="animate-balloon-drift absolute left-14 lg:left-28 top-[46%]"
        style={{ ['--bal-dur' as string]: '5.8s', ['--bal-delay' as string]: '-1.5s' }}
      >
        <svg viewBox="0 0 80 140" className="w-12 lg:w-14 h-auto opacity-85 drop-shadow-sm">
          <path d="M40 72 Q 48 100 38 134" fill="none" stroke={theme.swatches[2]} strokeWidth="1.8" />
          <path
            d="M40 68 C40 68 8 47 8 27 C8 15 17 8 27 8 C33 8 37.5 11.5 40 16 C42.5 11.5 47 8 53 8 C63 8 72 15 72 27 C72 47 40 68 40 68 Z"
            fill={theme.swatches[2]}
            stroke="#FFFFFF"
            strokeWidth="2.5"
          />
          <ellipse cx="24" cy="24" rx="6" ry="3.5" transform="rotate(-28 24 24)" fill="#FFFFFF" opacity="0.7" />
        </svg>
      </div>

      {/* Right balloon cluster */}
      <div
        className="animate-balloon-drift absolute right-6 lg:right-14 top-[25%]"
        style={{ ['--bal-dur' as string]: '5.4s', ['--bal-delay' as string]: '-2.2s' }}
      >
        <svg viewBox="0 0 80 140" className="w-16 lg:w-20 h-auto drop-shadow-md">
          <path d="M40 72 Q 46 102 36 134" fill="none" stroke={theme.primary} strokeWidth="1.8" />
          <path
            d="M40 68 C40 68 8 47 8 27 C8 15 17 8 27 8 C33 8 37.5 11.5 40 16 C42.5 11.5 47 8 53 8 C63 8 72 15 72 27 C72 47 40 68 40 68 Z"
            fill={theme.primary}
            stroke="#FFFFFF"
            strokeWidth="2.5"
          />
          <ellipse cx="24" cy="24" rx="6" ry="3.5" transform="rotate(-28 24 24)" fill="#FFFFFF" opacity="0.58" />
        </svg>
      </div>
      <div
        className="animate-balloon-drift absolute right-14 lg:right-28 top-[50%]"
        style={{ ['--bal-dur' as string]: '4.6s', ['--bal-delay' as string]: '-0.8s' }}
      >
        <svg viewBox="0 0 80 140" className="w-12 lg:w-14 h-auto opacity-85 drop-shadow-sm">
          <path d="M40 72 Q 32 100 42 134" fill="none" stroke="#F5B742" strokeWidth="1.8" />
          <path
            d="M40 68 C40 68 8 47 8 27 C8 15 17 8 27 8 C33 8 37.5 11.5 40 16 C42.5 11.5 47 8 53 8 C63 8 72 15 72 27 C72 47 40 68 40 68 Z"
            fill="#FCD34D"
            stroke="#FFFFFF"
            strokeWidth="2.5"
          />
          <ellipse cx="24" cy="24" rx="6" ry="3.5" transform="rotate(-28 24 24)" fill="#FFFFFF" opacity="0.7" />
        </svg>
      </div>
    </div>
  );
}

/* Celebratory multi-shape Heart & Sparkle Burst */
export function HeartBurst({
  active,
  colors = ['#FF85B3', '#FFB3CF', '#FF5C97', '#F5B742', '#F472B6'],
}: {
  active: boolean;
  colors?: string[];
}) {
  const particles = useMemo(() => {
    return Array.from({ length: 34 }, (_, i) => {
      const angle = (i / 34) * Math.PI * 2;
      const dist = 100 + ((i * 37) % 185);
      return {
        id: i,
        bx: Math.cos(angle) * dist,
        by: Math.sin(angle) * dist - 24,
        size: 14 + ((i * 5) % 20),
        rot: (i % 2 === 0 ? 1 : -1) * (16 + (i % 4) * 16),
        dur: 0.9 + (i % 4) * 0.16,
        isStar: i % 4 === 0,
        color: colors[i % colors.length],
      };
    });
  }, [colors]);

  if (!active) return null;

  return (
    <div
      className="fixed inset-0 pointer-events-none z-40"
      aria-hidden="true"
    >
      {particles.map((p) => (
        <svg
          key={p.id}
          viewBox="0 0 24 24"
          fill={p.color}
          className="burst-heart absolute left-1/2 top-1/2"
          style={{
            width: `${p.size}px`,
            height: `${p.size}px`,
            ['--bx' as string]: `${p.bx}px`,
            ['--by' as string]: `${p.by}px`,
            ['--br' as string]: `${p.rot}deg`,
            ['--bdur' as string]: `${p.dur}s`,
          }}
        >
          {p.isStar ? (
            <path d="M12 1l2.7 7.6L22 11.5l-7.3 2.9L12 22l-2.7-7.6L2 11.5l7.3-2.9L12 1z" />
          ) : (
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
          )}
        </svg>
      ))}
    </div>
  );
}
