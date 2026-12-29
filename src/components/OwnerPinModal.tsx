import { useState } from 'react';
import { signInWithPopup, signOut } from 'firebase/auth';
import { Lock, LogIn, X } from 'lucide-react';
import { auth, googleProvider } from '../lib/firebase';
import { isOwnerAccount } from '../services/cardsService';
import { MoodTheme } from '../types/lovesff';
import { playErrorBoop, playUnlockChime } from '../utils/chimes';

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
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  const handleGoogleSignIn = async () => {
    setBusy(true);
    setError(null);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      if (isOwnerAccount(cred.user)) {
        playUnlockChime(soundEnabled);
        onSuccess();
      } else {
        await signOut(auth);
        playErrorBoop(soundEnabled);
        setError('บัญชีนี้ไม่ใช่บัญชีเจ้าของร้านที่ได้รับอนุญาต');
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (!msg.includes('popup-closed-by-user')) {
        setError('เข้าสู่ระบบไม่สำเร็จ กรุณาลองใหม่อีกครั้ง');
      }
    } finally {
      setBusy(false);
    }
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
        className="animate-pop-in relative w-full max-w-xs rounded-[30px] bg-[#FFFDFE] p-6 shadow-2xl flex flex-col items-center gap-4 text-center"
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

        <div>
          <h2 className="text-lg font-semibold text-[#3B1E2B]">โหมดเจ้าของร้านเท่านั้น</h2>
          <p className="text-xs text-[#7C5266] mt-1 leading-relaxed">
            เข้าสู่ระบบด้วยบัญชี Google ของเจ้าของร้านเพื่อสร้างและจัดการการ์ดลูกค้าออนไลน์
          </p>
        </div>

        {error && (
          <p className="text-xs font-medium text-rose-600 bg-rose-50 px-3 py-2 rounded-xl w-full">
            {error}
          </p>
        )}

        <button
          type="button"
          disabled={busy}
          onClick={handleGoogleSignIn}
          className="hover-jelly w-full h-12 px-5 rounded-full text-white text-sm font-semibold shadow-md inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
          style={{ background: theme.btnGradient }}
        >
          <LogIn className="w-4 h-4" />
          <span>{busy ? 'กำลังตรวจสอบบัญชี...' : 'เข้าสู่ระบบด้วย Google'}</span>
        </button>
      </div>
    </div>
  );
}
