import { CSSProperties, useMemo, useState } from 'react';
import { Heart, RotateCcw, Sparkles } from 'lucide-react';
import { LoveCardProject, MoodTheme, getThaiFullDate } from '../types/lovesff';
import { playUnlockChime } from '../utils/chimes';
import { HeartBalloons, HeartBurst, HeartWaveAura } from './FloatingHearts';

interface WeddingFinaleStageProps {
  card: LoveCardProject;
  theme: MoodTheme;
  onReplay: () => void;
}

export function WeddingFinaleStage({
  card,
  theme,
  onReplay,
}: WeddingFinaleStageProps) {
  const [burstTick, setBurstTick] = useState(0);
  const overflowing = card.decorIntensity !== 'cozy';

  const confetti = useMemo(() => {
    const colors = [...theme.particleColors, '#F5B742', '#FFFFFF'];
    return Array.from({ length: 24 }, (_, idx) => ({
      id: idx,
      left: ((idx * 13 + 3) % 96) + 2,
      size: 10 + ((idx * 5) % 12),
      dur: 6.5 + ((idx * 1.7) % 5),
      delay: -((idx * 1.1) % 6),
      driftX: (idx % 2 === 0 ? 1 : -1) * (22 + ((idx * 9) % 32)),
      rot: (idx % 2 === 0 ? 1 : -1) * (160 + (idx % 3) * 70),
      isStar: idx % 4 === 0,
      color: colors[idx % colors.length],
    }));
  }, [theme.particleColors]);

  return (
    <main className="relative z-10 min-h-screen w-full flex flex-col items-center justify-center px-5 py-20 overflow-hidden">
      <HeartBurst
        key={burstTick}
        active={burstTick > 0}
        colors={[...theme.particleColors, '#F5B742', '#FFFFFF']}
      />
      {overflowing && <HeartBalloons theme={theme} />}

      {/* Continuous Falling Heart Confetti Shower */}
      {overflowing && (
        <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden" aria-hidden="true">
          {confetti.map((c) => {
            const style: CSSProperties = {
              left: `${c.left}%`,
              width: `${c.size}px`,
              height: `${c.size}px`,
              color: c.color,
              ['--cf-dur' as string]: `${c.dur}s`,
              ['--cf-delay' as string]: `${c.delay}s`,
              ['--cf-x' as string]: `${c.driftX}px`,
              ['--cf-r' as string]: `${c.rot}deg`,
            };
            return (
              <svg
                key={c.id}
                viewBox="0 0 24 24"
                fill="currentColor"
                className="animate-confetti-fall absolute -top-6"
                style={style}
              >
                {c.isStar ? (
                  <path d="M12 1l2.7 7.6L22 11.5l-7.3 2.9L12 22l-2.7-7.6L2 11.5l7.3-2.9L12 1z" />
                ) : (
                  <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                )}
              </svg>
            );
          })}
        </div>
      )}

      <div className="relative w-full max-w-lg flex flex-col items-center">
        {overflowing && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center -z-10">
            <HeartWaveAura color={theme.swatches[0]} />
          </div>
        )}

        <article
          className="animate-soft-reveal relative w-full rounded-[38px] bg-[#FFFDFE]/95 p-3.5 sm:p-5 shadow-[0_34px_90px_rgba(225,29,100,0.22)]"
          style={{ border: `2px solid ${theme.border}` }}
        >
          {/* Floating satin ribbon bow crown */}
          {overflowing && (
            <svg
              viewBox="0 0 96 58"
              className="animate-gentle-bob absolute -top-7 left-1/2 -translate-x-1/2 w-24 h-14 z-20 drop-shadow-md pointer-events-none"
              aria-hidden="true"
            >
              <path d="M48 30 C28 4 6 10 10 30 C14 46 32 40 48 30 Z" fill={theme.swatches[0]} stroke="#FFFFFF" strokeWidth="3" />
              <path d="M48 30 C68 4 90 10 86 30 C82 46 64 40 48 30 Z" fill={theme.primary} stroke="#FFFFFF" strokeWidth="3" />
              <circle cx="48" cy="30" r="8.5" fill="#FFFFFF" />
              <circle cx="48" cy="30" r="5.5" fill="#F5B742" />
            </svg>
          )}

          <div
            className="relative rounded-[28px] px-6 py-12 sm:px-10 sm:py-16 flex flex-col items-center text-center gap-6 overflow-hidden"
            style={{ border: `1.5px dashed ${theme.swatches[0]}` }}
          >
            <div
              aria-hidden="true"
              className="absolute inset-0 pointer-events-none opacity-55"
              style={{
                background: `radial-gradient(circle at 50% 18%, ${theme.blush} 0%, transparent 56%), radial-gradient(circle at 50% 90%, #FFF2DE 0%, transparent 55%)`,
              }}
            />

            {/* Glossy sheen sweep across finale card */}
            <div aria-hidden="true" className="absolute inset-0 pointer-events-none overflow-hidden">
              <div className="animate-sheen absolute inset-y-0 w-24 bg-gradient-to-r from-transparent via-white/35 to-transparent" />
            </div>

            {overflowing && (
              <>
                <Sparkles className="animate-twinkle absolute top-5 left-5 w-5 h-5 text-[#F5B742]" />
                <Sparkles className="animate-twinkle absolute top-5 right-5 w-5 h-5" style={{ color: theme.swatches[0], animationDelay: '0.7s' }} />
                <Heart className="animate-seal-pulse absolute bottom-5 left-5 w-4 h-4 opacity-60" style={{ color: theme.swatches[0] }} fill="currentColor" />
                <Heart className="animate-seal-pulse absolute bottom-5 right-5 w-4 h-4 opacity-60" style={{ color: theme.primary, animationDelay: '0.5s' }} fill="currentColor" />
              </>
            )}

            {/* Top Floral Heart Crest SVG */}
            <svg viewBox="0 0 180 56" className="relative w-44 h-13" aria-hidden="true">
              <path
                d="M15 28 Q50 16 76 28 M165 28 Q130 16 104 28"
                fill="none"
                stroke={theme.swatches[0]}
                strokeOpacity="0.78"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
              <circle cx="42" cy="23" r="2.6" fill="#F5B742" />
              <circle cx="138" cy="23" r="2.6" fill="#F5B742" />
              <path
                d="M90 44 C90 44 73 32 73 20 C73 14 78 9.5 84 9.5 C87 9.5 89 11.5 90 14 C91 11.5 93 9.5 96 9.5 C102 9.5 107 14 107 20 C107 32 90 44 90 44 Z"
                fill={theme.primary}
              />
            </svg>

            <p
              className="relative font-serif-display italic text-sm sm:text-base tracking-wide"
              style={{ color: theme.primary }}
            >
              {card.finaleKicker || 'With All My Love, Forever'}
            </p>

            <div className="relative flex flex-col items-center gap-1 py-2">
              <h1 className="font-serif-display text-4xl sm:text-5xl font-semibold text-[#3B1E2B] leading-tight">
                {card.partnerOne}
              </h1>
              <span
                className="font-serif-display italic text-4xl sm:text-5xl leading-none my-1 select-none inline-block animate-seal-pulse"
                style={{ color: theme.swatches[0] }}
              >
                &amp;
              </span>
              <h2 className="font-serif-display text-4xl sm:text-5xl font-semibold text-[#3B1E2B] leading-tight">
                {card.partnerTwo}
              </h2>
            </div>

            <div className="relative flex items-center gap-3 w-48" aria-hidden="true">
              <span className="flex-1 h-px" style={{ backgroundColor: theme.border }} />
              <Heart className="w-4 h-4 text-[#F5B742] animate-twinkle" fill="currentColor" />
              <span className="flex-1 h-px" style={{ backgroundColor: theme.border }} />
            </div>

            <p
              className="relative font-mono text-sm sm:text-base font-medium tabular-nums tracking-wider"
              style={{ color: theme.primary }}
            >
              {getThaiFullDate(card)}
            </p>

            <p className="relative font-body text-[15px] sm:text-base text-[#7C5266] leading-relaxed max-w-sm">
              {card.finaleVow || 'ขอบคุณที่เป็นความรักที่งดงามที่สุดในชีวิต'}
            </p>

            <button
              type="button"
              onClick={() => {
                playUnlockChime(card.soundEnabled);
                setBurstTick((t) => t + 1);
              }}
              className="hover-jelly relative mt-2 px-8 py-3 rounded-full text-white text-sm font-semibold shadow-lg inline-flex items-center gap-2 hover:scale-105 active:scale-95 transition-all cursor-pointer"
              style={{
                background: theme.btnGradient,
                boxShadow: `0 12px 26px ${theme.swatches[0]}66`,
              }}
            >
              <Heart className="w-4 h-4" fill="currentColor" />
              <span>โปรยหัวใจ 💖</span>
            </button>
          </div>
        </article>
      </div>

      {/* Customer-only action: Replay (NO create/studio button visible to customers!) */}
      <div className="mt-8 relative z-10 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={onReplay}
          className="hover-jelly h-11 px-6 rounded-full bg-white/95 text-sm font-semibold inline-flex items-center gap-2 shadow-sm hover:brightness-[0.98] transition-colors cursor-pointer"
          style={{ border: `1.5px solid ${theme.border}`, color: theme.primary }}
        >
          <RotateCcw className="w-4 h-4" />
          <span>ดูอีกครั้งตั้งแต่ซองจดหมาย</span>
        </button>
      </div>
    </main>
  );
}
