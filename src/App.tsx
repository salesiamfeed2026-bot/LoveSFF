import { useEffect, useMemo, useRef, useState } from 'react';
import { User, onAuthStateChanged, signOut } from 'firebase/auth';
import { Heart, Music, PencilLine, Play, Volume2, VolumeX } from 'lucide-react';
import { CuteCursorLayer } from './components/CuteCursorLayer';
import { EnvelopeStage } from './components/EnvelopeStage';
import { ErrorBoundary } from './components/ErrorBoundary';
import { FloatingHearts } from './components/FloatingHearts';
import { HeartLockStage } from './components/HeartLockStage';
import { LoveLetterStage } from './components/LoveLetterStage';
import { LoveStudio } from './components/LoveStudio';
import { MemoriesTimelineStage } from './components/MemoriesTimelineStage';
import { OwnerPinModal } from './components/OwnerPinModal';
import { WeddingFinaleStage } from './components/WeddingFinaleStage';
import { getMoodTheme } from './data/loveThemes';
import { auth, testConnection } from './lib/firebase';
import {
  deleteCardFromFirestore,
  fetchAllOwnerCards,
  fetchCardBySlug,
  isOwnerAccount,
  saveCardToFirestore,
} from './services/cardsService';
import { LoveCardProject, Stage, ThemeId } from './types/lovesff';
import { setBgmTrack, stopBackgroundMusic } from './utils/bgm';
import { PRESET_CARDS } from './utils/lovesffStorage';

const JOURNEY_STAGES: { id: Stage; label: string }[] = [
  { id: 'envelope', label: 'ซองจดหมาย' },
  { id: 'lock', label: 'แม่กุญแจ' },
  { id: 'memories', label: 'ความทรงจำ' },
  { id: 'letter', label: 'ข้อความ' },
  { id: 'finale', label: 'การ์ดตอนจบ' },
];

function LovesffApp() {
  const urlParams = useMemo(() => new URLSearchParams(window.location.search), []);
  const slugParam = urlParams.get('c');
  const isStrictGuestMode = urlParams.get('mode') === 'guest';
  const requestedAdmin =
    !isStrictGuestMode &&
    (urlParams.get('admin') === '1' || urlParams.get('view') === 'studio');

  const [cards, setCards] = useState<LoveCardProject[]>(PRESET_CARDS);
  const [activeCardId, setActiveCardId] = useState<string>(PRESET_CARDS[0].id);
  const [loadingSharedCard, setLoadingSharedCard] = useState<boolean>(Boolean(slugParam));
  const [sharedCardNotFound, setSharedCardNotFound] = useState(false);

  const [ownerUser, setOwnerUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [ownerModalOpen, setOwnerModalOpen] = useState(false);

  const [stage, setStage] = useState<Stage>('envelope');
  const [maxUnlockedStageIdx, setMaxUnlockedStageIdx] = useState(0);

  const [studioPreviewThemeId, setStudioPreviewThemeId] = useState<ThemeId | null>(null);
  const [mutedOverride, setMutedOverride] = useState(false);
  const [bgmUnlocked, setBgmUnlocked] = useState(false);

  // Discreet triple-tap tracker on LOvESFF logo (for owner only)
  const logoTapRef = useRef<{ count: number; timer: number | null }>({
    count: 0,
    timer: null,
  });

  const isOwnerUnlocked = Boolean(ownerUser && isOwnerAccount(ownerUser));

  // Startup Firestore connectivity check
  useEffect(() => {
    void testConnection();
  }, []);

  // Firebase Auth Readiness Gate
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      if (user && isOwnerAccount(user)) {
        setOwnerUser(user);
      } else {
        setOwnerUser(null);
      }
      setAuthReady(true);
    });
    return unsub;
  }, []);

  // Open owner login modal if ?admin=1 was requested and owner isn't signed in yet
  useEffect(() => {
    if (!authReady) return;
    if (requestedAdmin) {
      if (isOwnerUnlocked) {
        setStage('studio');
      } else {
        setOwnerModalOpen(true);
      }
    }
  }, [authReady, requestedAdmin, isOwnerUnlocked]);

  // Fetch exact shared card by slug from Firestore for customer share links
  useEffect(() => {
    if (!slugParam) {
      setLoadingSharedCard(false);
      return;
    }
    let cancelled = false;
    setLoadingSharedCard(true);
    setSharedCardNotFound(false);

    fetchCardBySlug(slugParam)
      .then((found) => {
        if (cancelled) return;
        if (found) {
          setCards((prev) => {
            const without = prev.filter((c) => c.slug !== found.slug);
            return [found, ...without];
          });
          setActiveCardId(found.id);
        } else {
          const presetMatch = PRESET_CARDS.find((c) => c.slug === slugParam);
          if (presetMatch) {
            setActiveCardId(presetMatch.id);
          } else {
            setSharedCardNotFound(true);
          }
        }
      })
      .catch(() => {
        if (!cancelled) setSharedCardNotFound(true);
      })
      .finally(() => {
        if (!cancelled) setLoadingSharedCard(false);
      });

    return () => {
      cancelled = true;
    };
  }, [slugParam]);

  // Load all owner-created cards from Firestore when authenticated owner enters app
  useEffect(() => {
    if (!authReady || !ownerUser) return;
    let cancelled = false;
    fetchAllOwnerCards(ownerUser.uid)
      .then((cloudCards) => {
        if (cancelled) return;
        setCards([...cloudCards, ...PRESET_CARDS]);
        if (!slugParam && cloudCards[0]) {
          setActiveCardId(cloudCards[0].id);
        }
      })
      .catch((err) => {
        console.error('Failed to load owner cards:', err);
      });
    return () => {
      cancelled = true;
    };
  }, [authReady, ownerUser, slugParam]);

  const activeCard = useMemo(
    () => cards.find((c) => c.id === activeCardId) ?? cards[0],
    [cards, activeCardId],
  );

  const currentTheme = useMemo(
    () =>
      getMoodTheme(
        stage === 'studio' && studioPreviewThemeId
          ? studioPreviewThemeId
          : activeCard.themeId,
      ),
    [stage, studioPreviewThemeId, activeCard.themeId],
  );

  const effectiveCard = useMemo(
    () => ({
      ...activeCard,
      soundEnabled: activeCard.soundEnabled && !mutedOverride,
    }),
    [activeCard, mutedOverride],
  );

  const activeBgmTrack = activeCard.bgmTrack ?? 'musicbox';
  const isBgmActive =
    bgmUnlocked && !mutedOverride && stage !== 'studio' && activeBgmTrack !== 'off';

  // Keep background music in sync with active card track, stage, and mute toggle
  useEffect(() => {
    setBgmTrack(activeBgmTrack, isBgmActive);
  }, [activeBgmTrack, isBgmActive]);

  // Stop background music cleanly on unmount
  useEffect(() => {
    return () => {
      stopBackgroundMusic();
    };
  }, []);

  const goToStage = (next: Stage) => {
    setStage(next);
    if (next !== 'studio') {
      setStudioPreviewThemeId(null);
      const nextIdx = JOURNEY_STAGES.findIndex((s) => s.id === next);
      if (nextIdx >= 0) {
        setMaxUnlockedStageIdx((prev) => Math.max(prev, nextIdx));
      }
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLogoTap = () => {
    goToStage('envelope');
    if (isStrictGuestMode) return;

    const tracker = logoTapRef.current;
    tracker.count += 1;
    if (tracker.timer) window.clearTimeout(tracker.timer);
    if (tracker.count >= 3) {
      tracker.count = 0;
      if (isOwnerUnlocked) {
        goToStage('studio');
      } else {
        setOwnerModalOpen(true);
      }
      return;
    }
    tracker.timer = window.setTimeout(() => {
      tracker.count = 0;
    }, 1100);
  };

  const syncBrowserUrl = (slug: string, guest = false) => {
    try {
      const next = new URL(window.location.href);
      next.searchParams.set('c', slug);
      next.searchParams.delete('admin');
      next.searchParams.delete('view');
      if (guest) {
        next.searchParams.set('mode', 'guest');
      } else {
        next.searchParams.delete('mode');
      }
      window.history.replaceState({}, '', `${next.pathname}${next.search}`);
    } catch {
      // Ignore history restrictions
    }
  };

  const handleSaveCard = async (draft: LoveCardProject): Promise<LoveCardProject> => {
    if (!ownerUser) {
      throw new Error('กรุณาเข้าสู่ระบบเจ้าของร้านก่อนบันทึก');
    }
    const saved = await saveCardToFirestore(draft, ownerUser.uid);
    setCards((prev) => {
      const rest = prev.filter((c) => c.slug !== saved.slug);
      return [saved, ...rest];
    });
    setActiveCardId(saved.id);
    syncBrowserUrl(saved.slug, false);
    return saved;
  };

  const handleDeleteCard = async (cardId: string): Promise<void> => {
    const target = cards.find((c) => c.id === cardId);
    if (!target || target.isPreset) return;
    await deleteCardFromFirestore(target.slug);
    setCards((prev) => {
      const next = prev.filter((c) => c.id !== cardId);
      if (activeCardId === cardId && next[0]) {
        setActiveCardId(next[0].id);
      }
      return next;
    });
  };

  const handlePreviewCard = (card: LoveCardProject) => {
    setCards((prev) => {
      if (prev.some((c) => c.id === card.id)) {
        return prev.map((c) => (c.id === card.id ? card : c));
      }
      return [card, ...prev];
    });
    setActiveCardId(card.id);
    if (!card.isPreset) {
      syncBrowserUrl(card.slug, false);
    }
    setMaxUnlockedStageIdx(JOURNEY_STAGES.length - 1);
    goToStage('envelope');
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setOwnerUser(null);
    setCards(PRESET_CARDS);
    setActiveCardId(PRESET_CARDS[0].id);
    goToStage('envelope');
  };

  const activeJourneyIdx = JOURNEY_STAGES.findIndex((s) => s.id === stage);

  if (loadingSharedCard) {
    return (
      <main
        className="min-h-screen w-full flex flex-col items-center justify-center gap-3 p-6"
        style={{ background: currentTheme.bgGradient }}
      >
        <Heart
          className="w-12 h-12 animate-seal-pulse"
          style={{ color: currentTheme.primary }}
          fill="currentColor"
        />
        <p className="text-sm font-medium text-[#7C5266]">
          กำลังเปิดซองจดหมายความรักของคุณ...
        </p>
      </main>
    );
  }

  if (sharedCardNotFound) {
    return (
      <main
        className="min-h-screen w-full flex items-center justify-center p-6"
        style={{ background: currentTheme.bgGradient }}
      >
        <div
          className="max-w-sm w-full rounded-[32px] bg-white/95 p-8 text-center shadow-xl flex flex-col items-center gap-3"
          style={{ border: `2px solid ${currentTheme.border}` }}
        >
          <Heart className="w-10 h-10 text-pink-300" />
          <h1 className="text-lg font-semibold text-[#3B1E2B]">ไม่พบการ์ดใบนี้</h1>
          <p className="text-xs text-[#7C5266] leading-relaxed">
            ลิงก์อาจไม่ถูกต้องหรือถูกย้ายไปแล้ว ลองขอลิงก์ใหม่อีกครั้งนะคะ
          </p>
        </div>
      </main>
    );
  }

  return (
    <div
      className="relative min-h-screen overflow-x-hidden transition-colors duration-500"
      style={{ background: currentTheme.bgGradient }}
    >
      {/* Upgraded Cute Custom Heart Cursor & Sparkle Trail */}
      <CuteCursorLayer
        enabled={activeCard.cuteCursor !== false}
        theme={currentTheme}
      />

      {/* Overflowing Ambient Particles + Pastel Clouds + Garlands + Heart Waves */}
      <FloatingHearts
        effect={activeCard.bgEffect}
        colors={currentTheme.particleColors}
        count={stage === 'finale' || stage === 'envelope' ? 38 : 30}
        showClouds
        overflowing={activeCard.decorIntensity !== 'cozy'}
        showHeartWaves={activeCard.showHeartWaves !== false}
        theme={currentTheme}
      />

      {/* Minimal Floating Top Bar */}
      <header className="fixed top-0 inset-x-0 z-40 px-4 sm:px-6 h-16 flex items-center justify-between pointer-events-none">
        <button
          type="button"
          onClick={handleLogoTap}
          className="hover-jelly pointer-events-auto inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/95 backdrop-blur-md shadow-sm cursor-pointer hover:bg-white transition-colors"
          style={{ border: `1.5px solid ${currentTheme.border}` }}
        >
          <Heart
            className="w-4 h-4 animate-seal-pulse"
            style={{ color: currentTheme.primary }}
            fill="currentColor"
            aria-hidden="true"
          />
          <span
            className="font-serif-display text-lg font-bold tracking-tight"
            style={{ color: currentTheme.primary }}
          >
            LOvESFF
          </span>
        </button>

        <div className="pointer-events-auto flex items-center gap-2">
          {/* Quick Background Music & Sound Toggle */}
          <button
            type="button"
            onClick={() => {
              if (!bgmUnlocked && activeBgmTrack !== 'off') {
                setMutedOverride(false);
                setBgmUnlocked(true);
              } else {
                setMutedOverride((m) => !m);
              }
            }}
            title={
              mutedOverride
                ? 'เปิดเพลง & เสียงกระดิ่ง'
                : isBgmActive
                  ? 'ปิดเพลง & เสียงกระดิ่ง'
                  : 'เปิดเพลงบรรยายพื้นหลัง'
            }
            aria-label={
              mutedOverride
                ? 'เปิดเพลงและเสียงกระดิ่ง'
                : isBgmActive
                  ? 'ปิดเพลงและเสียงกระดิ่ง'
                  : 'เปิดเพลงบรรยายพื้นหลัง'
            }
            className="hover-jelly w-9 h-9 rounded-full bg-white/95 backdrop-blur-md shadow-sm inline-flex items-center justify-center cursor-pointer hover:bg-white transition-colors"
            style={{ border: `1.5px solid ${currentTheme.border}`, color: currentTheme.primary }}
          >
            {mutedOverride ? (
              <VolumeX className="w-4 h-4" />
            ) : isBgmActive ? (
              <Music className="w-4 h-4 animate-seal-pulse" />
            ) : (
              <Volume2 className="w-4 h-4" />
            )}
          </button>

          {/* Owner-only Studio Toggle (hidden completely from customers!) */}
          {isOwnerUnlocked && !isStrictGuestMode && (
            <button
              type="button"
              onClick={() => {
                if (stage === 'studio') {
                  if (!activeCard.isPreset) syncBrowserUrl(activeCard.slug, false);
                  goToStage('envelope');
                } else {
                  goToStage('studio');
                }
              }}
              className="hover-jelly h-9 inline-flex items-center gap-1.5 px-4 rounded-full bg-white/95 backdrop-blur-md shadow-sm text-xs font-semibold cursor-pointer hover:bg-white transition-colors"
              style={{ border: `1.5px solid ${currentTheme.border}`, color: currentTheme.primary }}
            >
              {stage === 'studio' ? (
                <>
                  <Play className="w-3.5 h-3.5" fill="currentColor" />
                  <span>ดูโหมดลูกค้า</span>
                </>
              ) : (
                <>
                  <PencilLine className="w-3.5 h-3.5" />
                  <span>หลังบ้าน (เจ้าของร้าน)</span>
                </>
              )}
            </button>
          )}
        </div>
      </header>

      {/* Active Stage */}
      {stage === 'envelope' && (
        <EnvelopeStage
          card={effectiveCard}
          theme={currentTheme}
          onOpened={() => {
            if (!mutedOverride) setBgmUnlocked(true);
            goToStage('lock');
          }}
        />
      )}

      {stage === 'lock' && (
        <HeartLockStage
          card={effectiveCard}
          theme={currentTheme}
          onUnlocked={() => goToStage('memories')}
        />
      )}

      {stage === 'memories' && (
        <MemoriesTimelineStage
          card={effectiveCard}
          theme={currentTheme}
          onPullComplete={() => goToStage('letter')}
        />
      )}

      {stage === 'letter' && (
        <LoveLetterStage
          card={effectiveCard}
          theme={currentTheme}
          onContinueToFinale={() => goToStage('finale')}
        />
      )}

      {stage === 'finale' && (
        <WeddingFinaleStage
          card={effectiveCard}
          theme={currentTheme}
          onReplay={() => goToStage('envelope')}
        />
      )}

      {stage === 'studio' && isOwnerUnlocked && !isStrictGuestMode && (
        <LoveStudio
          cards={cards}
          activeCard={activeCard}
          ownerEmail={ownerUser?.email ?? null}
          onThemePreviewChange={setStudioPreviewThemeId}
          onSaveCard={handleSaveCard}
          onDeleteCard={handleDeleteCard}
          onPreviewCard={handlePreviewCard}
          onSignOut={handleSignOut}
        />
      )}

      {/* Owner-Only Google Sign-In Modal */}
      <OwnerPinModal
        open={ownerModalOpen}
        theme={currentTheme}
        soundEnabled={effectiveCard.soundEnabled}
        onSuccess={() => {
          setOwnerModalOpen(false);
          goToStage('studio');
        }}
        onClose={() => setOwnerModalOpen(false)}
      />

      {/* Cute Floating Heart Progress Indicator (customers can only return to unlocked steps) */}
      {stage !== 'studio' && (
        <nav
          aria-label="ขั้นตอนการ์ดความรัก"
          className="fixed bottom-4 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2.5 px-4 py-2 rounded-full bg-white/90 backdrop-blur-md shadow-md"
          style={{ border: `1.5px solid ${currentTheme.border}` }}
        >
          {JOURNEY_STAGES.map((item, idx) => {
            const active = idx === activeJourneyIdx;
            const passed = idx < activeJourneyIdx;
            const reachable = isOwnerUnlocked || idx <= maxUnlockedStageIdx;
            return (
              <button
                key={item.id}
                type="button"
                disabled={!reachable}
                title={item.label}
                aria-label={item.label}
                onClick={() => reachable && goToStage(item.id)}
                className={`transition-transform focus-visible:outline-none ${
                  reachable ? 'cursor-pointer hover:scale-125' : 'cursor-default opacity-60'
                }`}
              >
                <Heart
                  className={`transition-all duration-300 ${
                    active ? 'w-4 h-4 scale-125 animate-seal-pulse' : 'w-3 h-3'
                  }`}
                  style={{
                    color:
                      active || passed ? currentTheme.primary : currentTheme.border,
                  }}
                  fill={active || passed ? 'currentColor' : 'none'}
                />
              </button>
            );
          })}
        </nav>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <LovesffApp />
    </ErrorBoundary>
  );
}
