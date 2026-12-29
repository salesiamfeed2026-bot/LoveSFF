import { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { LoveCardProject, MoodTheme } from '../types/lovesff';
import { playSealOpenChime } from '../utils/chimes';
import { HeartBalloons, HeartBurst, HeartWaveAura } from './FloatingHearts';

interface EnvelopeStageProps {
  card: LoveCardProject;
  theme: MoodTheme;
  onOpened: () => void;
}

export function EnvelopeStage({ card, theme, onOpened }: EnvelopeStageProps) {
  const [phase, setPhase] = useState<'sealed' | 'opening' | 'portal'>('sealed');
  const overflowing = card.decorIntensity !== 'cozy';

  const handleOpen = () => {
    if (phase !== 'sealed') return;
    playSealOpenChime(card.soundEnabled);
    setPhase('opening');
    window.setTimeout(() => setPhase('portal'), 460);
    window.setTimeout(() => onOpened(), 1550);
  };

  const renderSealGraphic = () => {
    if (card.sealStyle === 'wax_gold') {
      return (
        <svg viewBox="0 0 88 88" className="w-20 h-20 sm:w-[88px] sm:h-[88px]">
          <defs>
            <radialGradient id="waxGold" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#FFE9A8" />
              <stop offset="55%" stopColor="#E5B142" />
              <stop offset="100%" stopColor="#A9741A" />
            </radialGradient>
          </defs>
          <path
            d="M44 6 C54 6 60 12 68 16 C75 20 82 29 81 40 C80 50 78 58 72 67 C65 76 54 82 44 82 C33 82 22 76 15 67 C9 58 7 49 7 39 C7 29 14 20 22 15 C30 10 35 6 44 6 Z"
            fill="url(#waxGold)"
            stroke="#FFF4D0"
            strokeWidth="2.5"
          />
          <circle cx="44" cy="44" r="26" fill="none" stroke="#FFF2C2" strokeWidth="1.5" strokeDasharray="3 3" />
          <path
            d="M44 58 C44 58 29 48 29 38 C29 33 33 29 38 29 C41 29 43 31 44 33 C45 31 47 29 50 29 C55 29 59 33 59 38 C59 48 44 58 44 58 Z"
            fill="#FFFDF5"
          />
        </svg>
      );
    }

    if (card.sealStyle === 'bow') {
      return (
        <svg viewBox="0 0 112 88" className="w-24 h-20 sm:w-[108px] sm:h-[88px]">
          <path d="M56 44 C34 10, 4 14, 10 42 C15 62, 36 58, 56 44 Z" fill={theme.swatches[0]} stroke="#FFFFFF" strokeWidth="3" />
          <path d="M56 44 C78 10, 108 14, 102 42 C97 62, 76 58, 56 44 Z" fill={theme.primary} stroke="#FFFFFF" strokeWidth="3" />
          <path d="M46 50 L32 78 L46 72 L53 56 Z" fill={theme.swatches[0]} />
          <path d="M66 50 L80 78 L66 72 L59 56 Z" fill={theme.primary} />
          <circle cx="56" cy="44" r="12" fill="#FFFFFF" />
          <circle cx="56" cy="44" r="8.5" fill={theme.primary} />
          <circle cx="53" cy="41" r="2.2" fill="#FFFFFF" opacity="0.8" />
        </svg>
      );
    }

    return (
      <svg viewBox="0 0 88 88" className="w-20 h-20 sm:w-[88px] sm:h-[88px]">
        <defs>
          <radialGradient id="sealMain" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor={theme.swatches[2]} />
            <stop offset="50%" stopColor={theme.swatches[0]} />
            <stop offset="100%" stopColor={theme.primary} />
          </radialGradient>
        </defs>
        <circle cx="44" cy="44" r="39" fill="#FFFFFF" opacity="0.96" />
        <circle cx="44" cy="44" r="33" fill="url(#sealMain)" />
        <path
          d="M44 60 C44 60 25 49 25 36.5 C25 30 30 25.5 36 25.5 C39.5 25.5 42.3 27.3 44 30 C45.7 27.3 48.5 25.5 52 25.5 C58 25.5 63 30 63 36.5 C63 49 44 60 44 60 Z"
          fill="#FFF8FB"
        />
        <ellipse
          cx="35"
          cy="33"
          rx="3.6"
          ry="2.2"
          transform="rotate(-25 35 33)"
          fill="#FFFFFF"
          opacity="0.88"
        />
      </svg>
    );
  };

  return (
    <main className="relative z-10 min-h-screen w-full flex flex-col items-center justify-center px-5 py-16 overflow-hidden">
      <HeartBurst active={phase !== 'sealed'} colors={[...theme.particleColors, '#F5B742', '#FFFFFF']} />
      {overflowing && <HeartBalloons theme={theme} />}

      {/* Cute Top Heading Badge */}
      <div
        className={`text-center mb-10 flex flex-col items-center transition-all duration-500 ${
          phase !== 'sealed' ? 'opacity-0 -translate-y-4' : 'opacity-100'
        }`}
      >
        <div
          className="hover-jelly inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white/95 border-2 shadow-sm text-xs sm:text-sm font-semibold mb-3"
          style={{ borderColor: theme.border, color: theme.primary }}
        >
          <Sparkles className="w-3.5 h-3.5 animate-twinkle" aria-hidden="true" />
          <span>จดหมายพิเศษส่งตรงถึงคนสำคัญ</span>
          <Sparkles className="w-3.5 h-3.5 animate-twinkle" style={{ animationDelay: '0.6s' }} aria-hidden="true" />
        </div>
        <h1 className="font-serif-display text-3xl sm:text-5xl font-semibold text-[#3B1E2B] tracking-tight drop-shadow-[0_2px_10px_rgba(255,255,255,0.9)]">
          {card.partnerOne}{' '}
          <span
            className="italic font-normal inline-block animate-seal-pulse"
            style={{ color: theme.swatches[0] }}
          >
            &amp;
          </span>{' '}
          {card.partnerTwo}
        </h1>
      </div>

      {/* Interactive 3D Envelope with Overflowing Heart Aura & Orbit */}
      <div
        className={`relative envelope-perspective ${
          phase === 'sealed' ? 'animate-gentle-bob' : ''
        } ${
          phase === 'portal'
            ? 'scale-[1.48] transition-transform duration-1000 ease-in'
            : 'transition-transform duration-500'
        }`}
      >
        {/* Pulsing concentric heart-wave aura rings behind the envelope */}
        {overflowing && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center -z-10">
            <HeartWaveAura color={theme.swatches[0]} />
          </div>
        )}

        {/* Ambient glow under envelope */}
        <div
          aria-hidden="true"
          className="absolute -inset-12 rounded-full blur-3xl opacity-80 pointer-events-none"
          style={{
            background: `radial-gradient(circle, ${theme.swatches[0]}88 0%, ${theme.swatches[2]}44 55%, transparent 78%)`,
          }}
        />

        {/* Orbiting mini hearts & stars circling the envelope */}
        {overflowing && phase === 'sealed' && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 w-0 h-0 z-30"
          >
            {[0, 1, 2, 3, 4, 5].map((idx) => (
              <div
                key={idx}
                className="animate-orbit-heart absolute left-0 top-0"
                style={{
                  ['--orbit-r' as string]: `${idx % 2 === 0 ? 196 : 168}px`,
                  ['--orbit-dur' as string]: `${idx % 2 === 0 ? 14 : 11}s`,
                  ['--orbit-delay' as string]: `${-idx * 2.2}s`,
                }}
              >
                <svg
                  viewBox="0 0 24 24"
                  fill={idx % 3 === 0 ? '#F5B742' : idx % 2 === 0 ? theme.primary : theme.swatches[0]}
                  className="-ml-3 -mt-3 w-6 h-6 drop-shadow-sm hidden sm:block"
                >
                  {idx % 3 === 0 ? (
                    <path d="M12 1l2.7 7.6L22 11.5l-7.3 2.9L12 22l-2.7-7.6L2 11.5l7.3-2.9L12 1z" />
                  ) : (
                    <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                  )}
                </svg>
              </div>
            ))}
          </div>
        )}

        {/* Twinkling stars */}
        {[
          { cls: '-top-9 -left-8', dur: '1.9s', delay: '0s', size: 24 },
          { cls: '-top-11 right-4', dur: '2.4s', delay: '0.4s', size: 18 },
          { cls: 'bottom-3 -left-10', dur: '2.2s', delay: '0.9s', size: 18 },
          { cls: '-bottom-8 -right-8', dur: '1.8s', delay: '0.2s', size: 26 },
          { cls: 'top-1/2 -right-11', dur: '2.6s', delay: '0.7s', size: 16 },
          { cls: '-top-4 left-1/2', dur: '2.1s', delay: '1.1s', size: 16 },
        ].map((star, idx) => (
          <svg
            key={idx}
            viewBox="0 0 24 24"
            fill={idx % 2 === 0 ? '#F5B742' : theme.primary}
            style={{
              width: `${star.size}px`,
              height: `${star.size}px`,
              ['--twinkle-dur' as string]: star.dur,
              ['--twinkle-delay' as string]: star.delay,
            }}
            className={`animate-twinkle absolute pointer-events-none z-20 ${star.cls}`}
            aria-hidden="true"
          >
            <path d="M12 1l2.8 7.5L22 11.5l-7.2 3L12 22l-2.8-7.5L2 11.5l7.2-3L12 1z" />
          </svg>
        ))}

        {/* Envelope Body */}
        <div className="relative w-[314px] h-[218px] sm:w-[392px] sm:h-[266px] rounded-2xl shadow-[0_28px_72px_rgba(225,29,100,0.28)] overflow-visible">
          {/* Cute bow sticker on top-left corner of envelope */}
          {overflowing && phase === 'sealed' && (
            <svg
              viewBox="0 0 64 48"
              className="animate-gentle-bob absolute -top-5 -left-5 w-14 h-11 z-30 drop-shadow-sm pointer-events-none -rotate-12"
              aria-hidden="true"
            >
              <path d="M32 24 C18 4 2 8 6 24 C10 36 22 32 32 24 Z" fill={theme.swatches[0]} stroke="#FFFFFF" strokeWidth="2.5" />
              <path d="M32 24 C46 4 62 8 58 24 C54 36 42 32 32 24 Z" fill={theme.primary} stroke="#FFFFFF" strokeWidth="2.5" />
              <circle cx="32" cy="24" r="6" fill="#FFFFFF" />
              <circle cx="32" cy="24" r="3.8" fill={theme.primary} />
            </svg>
          )}

          {/* Back interior */}
          <div
            className="absolute inset-0 rounded-2xl overflow-hidden"
            style={{
              background: `linear-gradient(180deg, ${theme.envLeft} 0%, ${theme.envBottom} 100%)`,
            }}
          />

          {/* Glowing inner letter peeking out + emitting portal light */}
          <div
            className={`absolute left-5 right-5 top-4 bottom-5 rounded-xl bg-white shadow-inner flex flex-col items-center justify-center transition-all duration-700 ${
              phase !== 'sealed' ? '-translate-y-14 scale-105' : 'translate-y-0'
            }`}
          >
            <div
              className={`absolute inset-0 rounded-xl transition-opacity duration-500 ${
                phase !== 'sealed' ? 'opacity-100' : 'opacity-0'
              }`}
              style={{
                background: theme.portalGradient,
                boxShadow:
                  phase !== 'sealed'
                    ? `0 0 90px 35px rgba(255,222,160,0.95), 0 0 130px 65px ${theme.swatches[0]}aa`
                    : 'none',
              }}
            />
            <span
              className="relative text-sm font-serif-display italic"
              style={{ color: theme.primary }}
            >
              For My Special One
            </span>
          </div>

          {/* Left, Right & Bottom Envelope Folds */}
          <svg
            viewBox="0 0 388 262"
            preserveAspectRatio="none"
            className="absolute inset-0 w-full h-full rounded-2xl pointer-events-none z-10"
            aria-hidden="true"
          >
            <polygon points="0,0 194,144 0,262" fill={theme.envLeft} />
            <polygon points="388,0 194,144 388,262" fill={theme.envRight} />
            <polygon points="0,262 194,124 388,262" fill={theme.envBottom} />
            <line x1="0" y1="262" x2="194" y2="124" stroke="rgba(255,255,255,0.75)" strokeWidth="2" />
            <line x1="388" y1="262" x2="194" y2="124" stroke="rgba(255,255,255,0.75)" strokeWidth="2" />
          </svg>

          {/* Diagonal glossy sheen sweeping over envelope */}
          {phase === 'sealed' && (
            <div
              aria-hidden="true"
              className="absolute inset-0 rounded-2xl overflow-hidden pointer-events-none z-10"
            >
              <div className="animate-sheen absolute inset-y-0 w-24 bg-gradient-to-r from-transparent via-white/40 to-transparent" />
            </div>
          )}

          {/* Cute tiny decorative address stamp */}
          <div
            aria-hidden="true"
            className="absolute bottom-4 right-4 z-10 px-2.5 py-1 rounded-md bg-white/85 border border-dashed text-[10px] font-mono pointer-events-none shadow-xs"
            style={{ borderColor: theme.border, color: theme.primary }}
          >
            LOvESFF ♥
          </div>

          {/* Top 3D Opening Flap */}
          <div
            className={`envelope-flap absolute left-0 right-0 top-0 h-[58%] z-20 ${
              phase !== 'sealed' ? 'is-open' : ''
            }`}
          >
            <svg
              viewBox="0 0 388 152"
              preserveAspectRatio="none"
              className="w-full h-full drop-shadow-md"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="flapDynamic" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor={theme.envTop} />
                  <stop offset="100%" stopColor={theme.envBottom} />
                </linearGradient>
              </defs>
              <polygon points="0,0 388,0 194,148" fill="url(#flapDynamic)" />
              <polyline
                points="0,0 194,148 388,0"
                fill="none"
                stroke="rgba(255,255,255,0.88)"
                strokeWidth="2.4"
              />
            </svg>
          </div>

          {/* Interactive Seal Sticker Button */}
          <button
            type="button"
            onClick={handleOpen}
            aria-label="กดเพื่อเปิดซองจดหมาย"
            className={`hover-jelly absolute left-1/2 top-[53%] -translate-x-1/2 -translate-y-1/2 z-30 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 rounded-full transition-all duration-300 ${
              phase === 'sealed'
                ? 'animate-seal-pulse hover:scale-115'
                : 'scale-0 opacity-0'
            }`}
            style={{ outlineColor: theme.primary }}
          >
            {renderSealGraphic()}
          </button>
        </div>
      </div>

      {/* Cute CTA Button under Envelope */}
      <div
        className={`mt-11 flex flex-col items-center gap-2 transition-all duration-400 ${
          phase !== 'sealed' ? 'opacity-0 translate-y-3' : 'opacity-100'
        }`}
      >
        <button
          type="button"
          onClick={handleOpen}
          className="hover-jelly relative overflow-hidden px-9 py-3.5 rounded-full text-white text-[15px] font-semibold shadow-xl transition-transform active:scale-95 hover:scale-105 cursor-pointer"
          style={{
            background: theme.btnGradient,
            boxShadow: `0 14px 32px ${theme.swatches[0]}77`,
          }}
        >
          <span className="animate-sheen absolute inset-y-0 w-16 bg-gradient-to-r from-transparent via-white/35 to-transparent pointer-events-none" />
          <span className="relative">กดเพื่อเปิดซองจดหมาย 💗</span>
        </button>
        <p className="text-xs font-medium text-[#7C5266] bg-white/70 px-3 py-1 rounded-full">
          แตะที่สติ๊กเกอร์บนซองเพื่อเข้าไปดูความลับข้างในได้เลย
        </p>
      </div>

      {/* Radiant Light Portal Sucking Viewer Inside */}
      {phase === 'portal' && (
        <div className="fixed inset-0 z-50 pointer-events-none overflow-hidden">
          <div
            className="animate-light-rays absolute left-1/2 top-1/2 w-[150vmax] h-[150vmax]"
            style={{
              background: `repeating-conic-gradient(from 0deg, rgba(255,244,214,0.92) 0deg 10deg, ${theme.swatches[0]}00 10deg 26deg)`,
            }}
          />
          <div
            className="animate-portal-light absolute left-1/2 top-1/2 w-[110vmax] h-[110vmax] rounded-full"
            style={{ background: theme.portalGradient }}
          />
        </div>
      )}
    </main>
  );
}
