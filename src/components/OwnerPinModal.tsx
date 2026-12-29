import { useState } from 'react';
import { Delete, Lock, X } from 'lucide-react';
import { MoodTheme } from '../types/lovesff';
import { playErrorBoop, playUnlockChime } from '../utils/chimes';
import { getOwnerPin } from '../utils/lovesffStorage';

interface OwnerPinModalProps {
  open: boolean;
  theme: MoodTheme;
  soundEnabled: boolean;
  onSuccess: () => void;
  onClose: () => void;
}

export function OwnerPinModal({
  open,
  theme,
  soundEnabled,
  onSuccess,
  onClose,
}: OwnerPinModalProps) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);

  if (!open) return null;

  const expectedPin = getOwnerPin();
  const targetLen = expectedPin.length;

  const check = (value: string) => {
    if (value.length < targetLen) return;
    if (value === expectedPin) {
      playUnlockChime(soundEnabled);
      setPin('');
      setError(false);
      onSuccess();
    } else {
      playErrorBoop(soundEnabled);
      setError(true);
      window.setTimeout(() => {
        setPin('');
        setError(false);
      }, 480);
    }
  };

  const handleDigit = (d: string) => {
    if (pin.length >= targetLen) return;
    const next = pin + d;
    setPin(next);
    check(next);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="เข้าสู่ระบบเจ้าของร้าน"
      className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-[#3B1E2B]/40 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className={`animate-pop-in relative w-full max-w-xs rounded-[30px] bg-[#FFFDFE] p-6 shadow-2xl flex flex-col items-center gap-4 ${
          error ? 'animate-lock-shake' : ''
        }`}
        style={{ border: `2px solid ${theme.border}` }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="ปิด"
          className="absolute top-3.5 right-3.5 w-8 h-8 rounded-full inline-flex items-center justify-center text-[#9F6A82] hover:bg-black/5 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div
          className="w-12 h-12 rounded-2xl flex items-center justify-center shadow-xs"
          style={{ backgroundColor: theme.blush, color: theme.primary }}
        >
          <Lock className="w-5 h-5" />
        </div>

        <div className="text-center">
          <h2 className="text-lg font-semibold text-[#3B1E2B]">โหมดเจ้าของร้านเท่านั้น</h2>
          <p className="text-xs text-[#7C5266] mt-0.5">
            กรอกรหัสผ่าน {targetLen} หลักเพื่อเปิดหน้าสร้างการ์ด
          </p>
        </div>

        <div className="flex items-center gap-2.5 my-1">
          {Array.from({ length: targetLen }).map((_, idx) => {
            const filled = idx < pin.length;
            return (
              <span
                key={idx}
                className="w-4 h-4 rounded-full transition-all duration-150"
                style={{
                  backgroundColor: error
                    ? '#E11D48'
                    : filled
                      ? theme.primary
                      : theme.blush,
                  border: `1.5px solid ${error ? '#E11D48' : theme.border}`,
                  transform: filled ? 'scale(1.15)' : 'scale(1)',
                }}
              />
            );
          })}
        </div>

        {error && (
          <p className="text-xs font-medium text-rose-600">รหัสผ่านไม่ถูกต้อง ลองใหม่อีกครั้ง</p>
        )}

        <div className="grid grid-cols-3 gap-2 w-full">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
            <button
              key={digit}
              type="button"
              onClick={() => handleDigit(digit)}
              className="h-11 rounded-2xl bg-white font-mono text-lg font-semibold shadow-xs hover-jelly active:scale-95 transition-all cursor-pointer"
              style={{ border: `1.5px solid ${theme.border}`, color: theme.primary }}
            >
              {digit}
            </button>
          ))}
          <div aria-hidden="true" />
          <button
            type="button"
            onClick={() => handleDigit('0')}
            className="h-11 rounded-2xl bg-white font-mono text-lg font-semibold shadow-xs hover-jelly active:scale-95 transition-all cursor-pointer"
            style={{ border: `1.5px solid ${theme.border}`, color: theme.primary }}
          >
            0
          </button>
          <button
            type="button"
            onClick={() => setPin((p) => p.slice(0, -1))}
            aria-label="ลบตัวเลข"
            className="h-11 rounded-2xl inline-flex items-center justify-center active:scale-95 cursor-pointer"
            style={{ backgroundColor: theme.blush, color: theme.deep }}
          >
            <Delete className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
