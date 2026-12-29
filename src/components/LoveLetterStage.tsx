import { Heart, Sparkles } from 'lucide-react';
import { LoveCardProject, MoodTheme } from '../types/lovesff';
import { playHeartPopChime } from '../utils/chimes';
import { HeartBalloons, HeartWaveAura } from './FloatingHearts';

interface LoveLetterStageProps {
  card: LoveCardProject;
  theme: MoodTheme;
  onContinueToFinale: () => void;
}

export function LoveLetterStage({
  card,
  theme,
  onContinueToFinale,
}: LoveLetterStageProps) {
  const overflowing = card.decorIntensity !== 'cozy';

  return (
    <main className="relative z-10 min-h-screen w-full flex flex-col items-center justify-center px-5 py-20 overflow-hidden">
      {overflowing && <HeartBalloons theme={theme} />}

      <div className="relative w-full max-w-xl flex flex-col items-center">
        {overflowing && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center -z-10">
            <HeartWaveAura color={theme.swatches[0]} />
          </div>
        )}

        <article
          className="animate-soft-reveal relative w-full rounded-[34px] bg-[#FFFDFB]/95 backdrop-blur-xs shadow-[0_30px_82px_rgba(225,29,100,0.2)] p-3 sm:p-4 overflow-visible"
          style={{ border: `2px solid ${theme.border}` }}
        >
          {/* Floating cute corner bow */}
          {overflowing && (
            <svg
              viewBox="0 0 80 54"
              className="animate-gentle-bob absolute -top-6 left-1/2 -translate-x-1/2 w-20 h-13 z-20 drop-shadow-sm pointer-events-none"
              aria-hidden="true"
            >
              <path d="M40 27 C22 4 4 10 8 27 C12 42 26 36 40 27 Z" fill={theme.swatches[0]} stroke="#FFFFFF" strokeWidth="2.8" />
              <path d="M40 27 C58 4 76 10 72 27 C68 42 54 36 40 27 Z" fill={theme.primary} stroke="#FFFFFF" strokeWidth="2.8" />
              <circle cx="40" cy="27" r="7.5" fill="#FFFFFF" />
              <circle cx="40" cy="27" r="4.8" fill={theme.primary} />
            </svg>
          )}

          <div
            className="relative rounded-[26px] border border-dashed px-6 py-10 sm:px-11 sm:py-12 flex flex-col gap-6 overflow-hidden"
            style={{ borderColor: theme.swatches[0] }}
          >
            <div
              aria-hidden="true"
              className="absolute -top-16 -right-16 w-48 h-48 rounded-full blur-3xl opacity-50 pointer-events-none"
              style={{ background: theme.swatches[0] }}
            />
            <div
              aria-hidden="true"
              className="absolute -bottom-16 -left-16 w-48 h-48 rounded-full blur-3xl opacity-45 pointer-events-none"
              style={{ background: '#FFE2C2' }}
            />

            {/* Corner twinkling sparkles */}
            {overflowing && (
              <>
                <Sparkles className="animate-twinkle absolute top-4 left-4 w-5 h-5 text-[#F5B742]" />
                <Sparkles className="animate-twinkle absolute top-4 right-4 w-5 h-5" style={{ color: theme.swatches[0], animationDelay: '0.8s' }} />
                <Heart className="animate-gentle-bob absolute bottom-4 right-5 w-4 h-4 opacity-50" style={{ color: theme.primary }} fill="currentColor" />
              </>
            )}

            <header
              className="relative flex flex-col items-center text-center gap-3 pb-5 border-b"
              style={{ borderColor: theme.blush }}
            >
              <div
                className="w-15 h-15 rounded-full flex items-center justify-center shadow-sm"
                style={{ backgroundColor: theme.blush, color: theme.primary }}
              >
                <Heart className="w-8 h-8 animate-seal-pulse" fill="currentColor" />
              </div>
              <span
                className="font-serif-display italic text-sm"
                style={{ color: theme.primary }}
              >
                A Letter From My Heart
              </span>
              <h1 className="text-2xl sm:text-[28px] font-semibold text-[#3B1E2B] leading-snug">
                {card.letterTitle || `ถึง ${card.partnerOne} คนพิเศษของ${card.partnerTwo}`}
              </h1>
            </header>

            <div className="relative font-body text-[17px] sm:text-[18px] leading-[33px] text-[#4E2C3B] whitespace-pre-line">
              {card.letterBody}
            </div>

            <footer
              className="relative flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pt-5 border-t"
              style={{ borderColor: theme.blush }}
            >
              <span
                className="font-serif-display text-lg font-semibold"
                style={{ color: theme.primary }}
              >
                {card.letterSignature || `รักเสมอ — ${card.partnerTwo}`}
              </span>
              <span className="font-serif-display italic text-sm text-[#9F6A82]">
                Forever &amp; Always ♥
              </span>
            </footer>
          </div>
        </article>
      </div>

      <div className="mt-9 relative z-10">
        <button
          type="button"
          onClick={() => {
            playHeartPopChime(card.soundEnabled);
            onContinueToFinale();
          }}
          className="hover-jelly relative overflow-hidden h-13 px-9 rounded-full text-white text-[15px] font-semibold shadow-xl inline-flex items-center gap-2 hover:scale-105 active:scale-95 transition-all cursor-pointer"
          style={{
            background: theme.btnGradient,
            boxShadow: `0 14px 30px ${theme.swatches[0]}66`,
          }}
        >
          <span className="animate-sheen absolute inset-y-0 w-16 bg-gradient-to-r from-transparent via-white/35 to-transparent pointer-events-none" />
          <Sparkles className="relative w-4 h-4" aria-hidden="true" />
          <span className="relative">เปิดการ์ดตอนจบ 💍</span>
        </button>
      </div>
    </main>
  );
}
