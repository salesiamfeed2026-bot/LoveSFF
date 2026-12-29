import { useState } from 'react';
import { Delete, Lightbulb } from 'lucide-react';
import {
  LoveCardProject,
  MoodTheme,
  getPinCodeFromCard,
  getThaiShortDate,
} from '../types/lovesff';
import { playErrorBoop, playUnlockChime } from '../utils/chimes';
import { HeartBalloons, HeartBurst, HeartWaveAura } from './FloatingHearts';

interface HeartLockStageProps {
  card: LoveCardProject;
  theme: MoodTheme;
  onUnlocked: () => void;
}

export function HeartLockStage({
  card,
  theme,
  onUnlocked,
}: HeartLockStageProps) {
  const expectedPin = getPinCodeFromCard(card);
  const [pin, setPin] = useState('');
  const [status, setStatus] = useState<'locked' | 'wrong' | 'unlocking'>('locked');
  const overflowing = card.decorIntensity !== 'cozy';

  const checkPin = (value: string) => {
    if (value.length < 6) return;
    if (value === expectedPin) {
      playUnlockChime(card.soundEnabled);
      setStatus('unlocking');
      window.setTimeout(() => onUnlocked(), 1450);
    } else {
      playErrorBoop(card.soundEnabled);
      setStatus('wrong');
      window.setTimeout(() => {
        setPin('');
        setStatus('locked');
      }, 520);
    }
  };

  const handleDigit = (d: string) => {
    if (status === 'unlocking' || pin.length >= 6) return;
    const next = pin + d;
    setPin(next);
    checkPin(next);
  };

  const handleBack = () => {
    if (status === 'unlocking') return;
    setPin((prev) => prev.slice(0, -1));
  };

  const handleFillHint = () => {
    if (status === 'unlocking') return;
    setPin(expectedPin);
    checkPin(expectedPin);
  };

  const hintLabel = getThaiShortDate(card);

  return (
    <main className="relative z-10 min-h-screen w-full flex flex-col items-center justify-center px-5 py-16 overflow-hidden">
      <HeartBurst
        active={status === 'unlocking'}
        colors={[...theme.particleColors, '#F5B742', '#FFFFFF']}
      />
      {overflowing && <HeartBalloons theme={theme} />}

      <div
        className={`animate-soft-reveal relative w-full max-w-sm flex flex-col items-center gap-6 ${
          status === 'wrong' ? 'animate-lock-shake' : ''
        }`}
      >
        {/* Sculpted Glossy Winged Heart Padlock */}
        <div
          className={`relative flex items-center justify-center ${
            status === 'locked' ? 'animate-gentle-bob' : ''
          }`}
        >
          {overflowing && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center -z-10">
              <HeartWaveAura color={theme.swatches[0]} />
            </div>
          )}

          <div
            aria-hidden="true"
            className="absolute -inset-8 rounded-full blur-2xl opacity-80 pointer-events-none"
            style={{
              background:
                status === 'unlocking'
                  ? `radial-gradient(circle, #FFF4C7 0%, ${theme.swatches[0]} 55%, transparent 75%)`
                  : `radial-gradient(circle, ${theme.swatches[0]}77 0%, transparent 72%)`,
            }}
          />

          {/* Orbiting Sparkles around padlock */}
          {overflowing && status === 'locked' && (
            <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2 w-0 h-0">
              {[0, 1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="animate-orbit-heart absolute left-0 top-0"
                  style={{
                    ['--orbit-r' as string]: '98px',
                    ['--orbit-dur' as string]: '9s',
                    ['--orbit-delay' as string]: `${-i * 2.25}s`,
                  }}
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill={i % 2 === 0 ? '#F5B742' : theme.primary}
                    className="-ml-2.5 -mt-2.5 w-5 h-5"
                  >
                    {i % 2 === 0 ? (
                      <path d="M12 1l2.7 7.6L22 11.5l-7.3 2.9L12 22l-2.7-7.6L2 11.5l7.3-2.9L12 1z" />
                    ) : (
                      <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                    )}
                  </svg>
                </div>
              ))}
            </div>
          )}

          {/* Fluttering Cute Angel Wings */}
          {overflowing && (
            <>
              <svg
                viewBox="0 0 64 56"
                className="animate-wing-left -mr-5 w-16 h-14 relative z-0 drop-shadow-sm"
                aria-hidden="true"
              >
                <path
                  d="M62 28 C44 4 14 2 4 14 C16 20 22 24 10 30 C24 34 26 38 18 44 C34 44 50 40 62 28 Z"
                  fill="#FFFFFF"
                  stroke={theme.swatches[0]}
                  strokeWidth="2.4"
                />
              </svg>
            </>
          )}

          <svg viewBox="0 0 180 185" className="w-40 h-40 sm:w-44 sm:h-44 relative z-10">
            <defs>
              <linearGradient id="shackleGold" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#FDE6B5" />
                <stop offset="45%" stopColor="#F5B742" />
                <stop offset="100%" stopColor="#D98A1F" />
              </linearGradient>
              <radialGradient id="lockBodyDynamic" cx="35%" cy="32%" r="72%">
                <stop offset="0%" stopColor={theme.swatches[2]} />
                <stop offset="48%" stopColor={theme.swatches[0]} />
                <stop offset="100%" stopColor={theme.primary} />
              </radialGradient>
            </defs>

            {/* Padlock Metallic Shackle */}
            <g
              style={{
                transformOrigin: '60px 80px',
                transform:
                  status === 'unlocking'
                    ? 'translateY(-19px) rotate(-18deg)'
                    : 'translateY(0px) rotate(0deg)',
                transition: 'transform 520ms cubic-bezier(0.34, 1.56, 0.64, 1)',
              }}
            >
              <path
                d="M58 88 V52 C58 31 73 16 90 16 C107 16 122 31 122 52 V88"
                fill="none"
                stroke="url(#shackleGold)"
                strokeWidth="15"
                strokeLinecap="round"
              />
              <path
                d="M64 78 V52 C64 36 75 23 90 23"
                fill="none"
                stroke="#FFF7E2"
                strokeWidth="3.5"
                strokeLinecap="round"
                opacity="0.78"
              />
            </g>

            {/* Heart Lock Body */}
            <path
              d="M90 168 C90 168 20 124 20 79 C20 55 39 40 60 40 C74 40 84 48 90 59 C96 48 106 40 120 40 C141 40 160 55 160 79 C160 124 90 168 90 168 Z"
              fill="url(#lockBodyDynamic)"
              stroke="#FFFFFF"
              strokeWidth="4.8"
            />

            {/* Blushing cute cheeks */}
            <ellipse cx="52" cy="96" rx="9" ry="5" fill="#FFFFFF" opacity="0.32" />
            <ellipse cx="128" cy="96" rx="9" ry="5" fill="#FFFFFF" opacity="0.32" />

            <ellipse
              cx="56"
              cy="68"
              rx="15"
              ry="8"
              transform="rotate(-28 56 68)"
              fill="#FFFFFF"
              opacity="0.44"
            />

            {/* Keyhole */}
            <circle
              cx="90"
              cy="98"
              r="11.5"
              fill={status === 'unlocking' ? '#FFF5CC' : theme.deep}
            />
            <polygon
              points="83,104 97,104 94.5,127 85.5,127"
              fill={status === 'unlocking' ? '#FFF5CC' : theme.deep}
            />
          </svg>

          {overflowing && (
            <svg
              viewBox="0 0 64 56"
              className="animate-wing-right -ml-5 w-16 h-14 relative z-0 drop-shadow-sm"
              aria-hidden="true"
            >
              <path
                d="M2 28 C20 4 50 2 60 14 C48 20 42 24 54 30 C40 34 38 38 46 44 C30 44 14 40 2 28 Z"
                fill="#FFFFFF"
                stroke={theme.swatches[0]}
                strokeWidth="2.4"
              />
            </svg>
          )}
        </div>

        {/* Copy */}
        <div className="text-center flex flex-col gap-1">
          <h2 className="text-2xl font-semibold text-[#3B1E2B] drop-shadow-[0_1px_8px_rgba(255,255,255,0.9)]">
            แม่กุญแจหัวใจของเรา 💕
          </h2>
          <p className="font-body text-[15px] text-[#7C5266] bg-white/75 backdrop-blur-xs px-3.5 py-1 rounded-full">
            ใส่รหัสวันครบรอบ 6 หลัก (วัน·เดือน·ปี ค.ศ.) เพื่อปลดล็อค
          </p>
        </div>

        {/* 6 Heart PIN Slots */}
        <div className="grid grid-cols-6 gap-2.5 w-full">
          {Array.from({ length: 6 }).map((_, idx) => {
            const filled = idx < pin.length;
            return (
              <div
                key={idx}
                className={`h-13 rounded-2xl bg-white/95 flex items-center justify-center text-xl font-mono font-semibold shadow-sm transition-all duration-150 ${
                  filled ? 'scale-110' : ''
                }`}
                style={{
                  border:
                    status === 'wrong'
                      ? '2px solid #E11D48'
                      : filled
                        ? `2px solid ${theme.primary}`
                        : `1.5px solid ${theme.border}`,
                  color: status === 'wrong' ? '#E11D48' : filled ? theme.primary : '#B58298',
                }}
              >
                {filled ? (
                  <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 animate-pop-in" aria-hidden="true">
                    <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                  </svg>
                ) : (
                  <span className="text-[11px]">
                    {idx < 2 ? 'D' : idx < 4 ? 'M' : 'Y'}
                  </span>
                )}
              </div>
            );
          })}
        </div>

        {status === 'wrong' && (
          <p role="alert" className="text-sm font-medium text-rose-600 bg-white/90 px-3 py-1 rounded-full shadow-xs">
            เอ๊ะ ยังไม่ใช่วันครบรอบของเราน้า ลองใหม่อีกครั้งนะคะ
          </p>
        )}

        {/* Cute Candy Keypad */}
        <div className="grid grid-cols-3 gap-2.5 w-full max-w-[268px] p-3 rounded-[28px] bg-white/60 backdrop-blur-sm border" style={{ borderColor: theme.border }}>
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
            <button
              key={digit}
              type="button"
              onClick={() => handleDigit(digit)}
              className="hover-jelly h-13 rounded-2xl bg-white font-mono text-xl font-semibold shadow-sm hover:brightness-[0.98] active:scale-95 transition-all cursor-pointer"
              style={{
                border: `1.5px solid ${theme.border}`,
                color: theme.primary,
              }}
            >
              {digit}
            </button>
          ))}
          <div aria-hidden="true" />
          <button
            type="button"
            onClick={() => handleDigit('0')}
            className="hover-jelly h-13 rounded-2xl bg-white font-mono text-xl font-semibold shadow-sm hover:brightness-[0.98] active:scale-95 transition-all cursor-pointer"
            style={{
              border: `1.5px solid ${theme.border}`,
              color: theme.primary,
            }}
          >
            0
          </button>
          <button
            type="button"
            onClick={handleBack}
            aria-label="ลบตัวเลข"
            className="hover-jelly h-13 rounded-2xl inline-flex items-center justify-center active:scale-95 transition-all cursor-pointer shadow-xs"
            style={{ backgroundColor: theme.blush, color: theme.deep }}
          >
            <Delete className="w-5 h-5" />
          </button>
        </div>

        {/* Helpful Hint Chip */}
        <button
          type="button"
          onClick={handleFillHint}
          className="hover-jelly inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/95 text-xs font-medium text-[#7C5266] hover:bg-white transition-colors cursor-pointer shadow-xs"
          style={{ border: `1px solid ${theme.border}` }}
        >
          <Lightbulb className="w-3.5 h-3.5 text-[#F5B742]" aria-hidden="true" />
          <span>
            คำใบ้วันครบรอบ: {hintLabel} (แตะเพื่อกรอก {expectedPin})
          </span>
        </button>
      </div>

      {/* Radiant Heart Portal Transition */}
      {status === 'unlocking' && (
        <div className="fixed inset-0 z-50 pointer-events-none overflow-hidden">
          <div
            className="animate-light-rays absolute left-1/2 top-1/2 w-[140vmax] h-[140vmax]"
            style={{
              background: `repeating-conic-gradient(from 0deg, rgba(255,244,214,0.92) 0deg 12deg, ${theme.swatches[0]}00 12deg 28deg)`,
            }}
          />
          <svg
            viewBox="0 0 100 100"
            className="animate-heart-rush absolute left-1/2 top-1/2 w-28 h-28"
            aria-hidden="true"
          >
            <defs>
              <radialGradient id="rushHeartDyn" cx="50%" cy="45%" r="60%">
                <stop offset="0%" stopColor="#FFFFFF" />
                <stop offset="55%" stopColor={theme.swatches[2]} />
                <stop offset="100%" stopColor={theme.swatches[0]} />
              </radialGradient>
            </defs>
            <path
              d="M50 88 C50 88 12 62 12 34 C12 20 23 11 35 11 C42 11 47.5 15.5 50 21 C52.5 15.5 58 11 65 11 C77 11 88 20 88 34 C88 62 50 88 50 88 Z"
              fill="url(#rushHeartDyn)"
            />
          </svg>
        </div>
      )}
    </main>
  );
}
