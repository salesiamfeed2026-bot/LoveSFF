import { useEffect, useMemo, useRef, useState } from 'react';
import { Heart, PencilLine, Play, Volume2, VolumeX } from 'lucide-react';
import { CuteCursorLayer } from './components/CuteCursorLayer';
import { EnvelopeStage } from './components/EnvelopeStage';
import { FloatingHearts } from './components/FloatingHearts';
import { HeartLockStage } from './components/HeartLockStage';
import { LoveLetterStage } from './components/LoveLetterStage';
import { LoveStudio } from './components/LoveStudio';
import { MemoriesTimelineStage } from './components/MemoriesTimelineStage';
import { OwnerPinModal } from './components/OwnerPinModal';
import { WeddingFinaleStage } from './components/WeddingFinaleStage';
import { getMoodTheme } from './data/loveThemes';
import { LoveCardProject, Stage, ThemeId } from './types/lovesff';
import { loadLoveCards, saveLoveCards } from './utils/lovesffStorage';

const JOURNEY_STAGES: { id: Stage; label: string }[] = [
  { id: 'envelope', label: 'ซองจดหมาย' },
  { id: 'lock', label: 'แม่กุญแจ' },
  { id: 'memories', label: 'ความทรงจำ' },
  { id: 'letter', label: 'ข้อความ' },
  { id: 'finale', label: 'การ์ดตอนจบ' },
];

export default function App() {
  const [cards, setCards] = useState<LoveCardProject[]>(() => loadLoveCards());

  const urlParams = useMemo(
    () => new URLSearchParams(window.location.search),
    [],
  );
  const isStrictGuestMode = urlParams.get('mode') === 'guest';
  const requestedAdmin =
    !isStrictGuestMode &&
    (urlParams.get('admin') === '1' || urlParams.get('view') === 'studio');

  const [activeCardId, setActiveCardId] = useState<string>(() => {
    const slug = urlParams.get('c');
    const loaded = loadLoveCards();
    if (slug) {
      const found = loaded.find((c) => c.slug === slug);
      if (found) return found.id;
    }
    return loaded[0].id;
  });

  const [isOwnerUnlocked, setIsOwnerUnlocked] = useState(false);
  const [ownerModalOpen, setOwnerModalOpen] = useState(requestedAdmin);

  const [stage, setStage] = useState<Stage>('envelope');
  const [maxUnlockedStageIdx, setMaxUnlockedStageIdx] = useState(0);

  const [studioPreviewThemeId, setStudioPreviewThemeId] = useState<ThemeId | null>(null);
  const [mutedOverride, setMutedOverride] = useState(false);

  // Discreet triple-tap tracker on LOvESFF logo (for owner only)
  const logoTapRef = useRef<{ count: number; timer: number | null }>({
    count: 0,
    timer: null,
  });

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

  useEffect(() => {
    saveLoveCards(cards);
  }, [cards]);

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

  const handleSaveCard = (newCard: LoveCardProject) => {
    setCards((prev) => [newCard, ...prev]);
    setActiveCardId(newCard.id);
  };

  const handleDeleteCard = (cardId: string) => {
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
    setMaxUnlockedStageIdx(JOURNEY_STAGES.length - 1);
    goToStage('envelope');
  };

  const activeJourneyIdx = JOURNEY_STAGES.findIndex((s) => s.id === stage);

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
          {/* Quick Sound Toggle */}
          <button
            type="button"
            onClick={() => setMutedOverride((m) => !m)}
            aria-label={mutedOverride ? 'เปิดเสียงกระดิ่ง' : 'ปิดเสียงกระดิ่ง'}
            className="hover-jelly w-9 h-9 rounded-full bg-white/95 backdrop-blur-md shadow-sm inline-flex items-center justify-center cursor-pointer hover:bg-white transition-colors"
            style={{ border: `1.5px solid ${currentTheme.border}`, color: currentTheme.primary }}
          >
            {mutedOverride ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>

          {/* Owner-only Studio Toggle (hidden completely from customers!) */}
          {isOwnerUnlocked && !isStrictGuestMode && (
            <button
              type="button"
              onClick={() => goToStage(stage === 'studio' ? 'envelope' : 'studio')}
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
          onOpened={() => goToStage('lock')}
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
          onThemePreviewChange={setStudioPreviewThemeId}
          onSaveCard={handleSaveCard}
          onDeleteCard={handleDeleteCard}
          onPreviewCard={handlePreviewCard}
        />
      )}

      {/* Owner-Only PIN Modal */}
      <OwnerPinModal
        open={ownerModalOpen}
        theme={currentTheme}
        soundEnabled={effectiveCard.soundEnabled}
        onSuccess={() => {
          setOwnerModalOpen(false);
          setIsOwnerUnlocked(true);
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
