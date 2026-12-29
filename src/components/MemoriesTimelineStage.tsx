import { PointerEvent as ReactPointerEvent, useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  Check,
  Gift,
  Heart,
  KeyRound,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';
import {
  CordCharmStyle,
  FrameStyle,
  LoveCardProject,
  MoodTheme,
  PolaroidPhoto,
  TimelineBlock,
  getDaysTogether,
  getThaiFullDate,
} from '../types/lovesff';
import {
  playCordPullChime,
  playHeartPopChime,
  playUnlockChime,
} from '../utils/chimes';
import { extractYouTubeEmbedUrl } from '../utils/lovesffStorage';
import { HeartBalloons, HeartBurst } from './FloatingHearts';

interface MemoriesTimelineStageProps {
  card: LoveCardProject;
  theme: MoodTheme;
  onPullComplete: () => void;
}

/* Scratch-off Cloud Secret Photo */
function SecretScratchBlock({
  block,
  theme,
  soundEnabled,
}: {
  block: TimelineBlock;
  theme: MoodTheme;
  soundEnabled: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    setRevealed(false);
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.globalCompositeOperation = 'source-over';
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#FFFFFF');
    grad.addColorStop(0.5, theme.blush);
    grad.addColorStop(1, '#FFFFFF');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    [
      [70, 90, 58],
      [150, 70, 68],
      [250, 88, 60],
      [340, 76, 66],
      [90, 190, 70],
      [195, 200, 76],
      [305, 190, 70],
      [190, 140, 84],
    ].forEach(([x, y, r]) => {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.fillStyle = theme.primary;
    ctx.font = '600 18px Kanit, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ขูดเมฆเปิดดูความลับ ✨', w / 2, h / 2 + 6);
  }, [block.src, theme]);

  const scratchAt = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas || revealed) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * canvas.width;
    const y = ((clientY - rect.top) / rect.height) * canvas.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(x, y, 28, 0, Math.PI * 2);
    ctx.fill();

    const sample = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let cleared = 0;
    let total = 0;
    for (let i = 3; i < sample.length; i += 4 * 32) {
      total++;
      if (sample[i] < 100) cleared++;
    }
    if (total > 0 && cleared / total > 0.4) {
      setRevealed(true);
      playUnlockChime(soundEnabled);
    }
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="relative aspect-[4/3] w-full rounded-2xl overflow-hidden bg-white select-none touch-none border border-black/[0.05]">
        {block.src && (
          <img
            src={block.src}
            alt={block.title}
            className="w-full h-full object-cover"
          />
        )}
        {!revealed && (
          <canvas
            ref={canvasRef}
            width={400}
            height={300}
            onPointerDown={(e) => {
              drawingRef.current = true;
              scratchAt(e.clientX, e.clientY);
            }}
            onPointerMove={(e) => {
              if (!drawingRef.current) return;
              scratchAt(e.clientX, e.clientY);
            }}
            onPointerUp={() => (drawingRef.current = false)}
            onPointerLeave={() => (drawingRef.current = false)}
            className="absolute inset-0 w-full h-full cursor-crosshair"
          />
        )}
      </div>
      {!revealed ? (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-body text-sm text-[#7C5266]">
            {block.secretHint || 'ลองขูดเมฆดูสิ มีความลับซ่อนอยู่!'}
          </p>
          <button
            type="button"
            onClick={() => {
              setRevealed(true);
              playUnlockChime(soundEnabled);
            }}
            className="px-3.5 py-1.5 rounded-full text-xs font-semibold cursor-pointer"
            style={{ backgroundColor: theme.blush, color: theme.primary }}
          >
            เปิดดูทันที
          </button>
        </div>
      ) : (
        block.caption && (
          <p
            className="font-body text-[15px] font-medium"
            style={{ color: theme.primary }}
          >
            {block.caption}
          </p>
        )
      )}
    </div>
  );
}

/* Tappable Polaroid Photo Stack */
function PolaroidStackBlock({
  photos,
  theme,
  soundEnabled,
}: {
  photos: PolaroidPhoto[];
  theme: MoodTheme;
  soundEnabled: boolean;
}) {
  const [frontIndex, setFrontIndex] = useState(0);
  if (!photos.length) return null;

  return (
    <div className="flex flex-col items-center gap-4 pt-2 pb-1">
      <button
        type="button"
        onClick={() => {
          playHeartPopChime(soundEnabled);
          setFrontIndex((prev) => (prev + 1) % photos.length);
        }}
        className="relative w-full max-w-[270px] aspect-[4/4.4] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 rounded-2xl"
        style={{ outlineColor: theme.primary }}
        aria-label="แตะเพื่อสลับรูปโพลารอยด์ใบถัดไป"
      >
        {photos.map((slide, idx) => {
          const offset = (idx - frontIndex + photos.length) % photos.length;
          const rot = offset === 0 ? -1 : offset === 1 ? 5 : offset === 2 ? -6 : 3;
          const translateY = offset * 6;
          const scale = Math.max(0.88, 1 - offset * 0.04);
          return (
            <div
              key={slide.id}
              className="absolute inset-0 bg-white rounded-2xl p-2.5 pb-9 shadow-lg border border-black/[0.06] flex flex-col transition-all duration-300"
              style={{
                zIndex: photos.length - offset,
                transform: `translateY(${translateY}px) rotate(${rot}deg) scale(${scale})`,
              }}
            >
              <div className="flex-1 w-full rounded-xl overflow-hidden bg-gray-100">
                <img
                  src={slide.src}
                  alt={slide.caption || `Polaroid ${idx + 1}`}
                  className="w-full h-full object-cover"
                />
              </div>
              <p className="mt-2.5 text-center text-xs sm:text-sm font-medium text-[#3B1E2B] truncate">
                {slide.caption || `${idx + 1} / ${photos.length}`}
              </p>
            </div>
          );
        })}
      </button>
      <span
        className="text-xs font-medium px-3 py-1 rounded-full"
        style={{ backgroundColor: theme.soft, color: theme.primary }}
      >
        แตะรูปเพื่อดึงใบถัดไป ({frontIndex + 1}/{photos.length})
      </span>
    </div>
  );
}

/* Interactive Redeemable Love Coupon */
function LoveCouponBlock({
  block,
  theme,
  soundEnabled,
}: {
  block: TimelineBlock;
  theme: MoodTheme;
  soundEnabled: boolean;
}) {
  const [redeemed, setRedeemed] = useState(false);

  return (
    <div
      className="relative rounded-2xl p-5 border-2 border-dashed flex flex-col items-center text-center gap-3 overflow-hidden"
      style={{
        backgroundColor: redeemed ? '#F0FDF4' : theme.soft,
        borderColor: redeemed ? '#4ADE80' : theme.border,
      }}
    >
      <div
        className="w-12 h-12 rounded-full flex items-center justify-center"
        style={{
          backgroundColor: redeemed ? '#DCFCE7' : theme.blush,
          color: redeemed ? '#16A34A' : theme.primary,
        }}
      >
        {redeemed ? <Check className="w-6 h-6" strokeWidth={2.8} /> : <Gift className="w-6 h-6" />}
      </div>
      <div>
        <h4 className="text-lg font-semibold text-[#3B1E2B]">
          {block.couponTitle || 'คูปองความรักพิเศษ'}
        </h4>
        <p className="font-body text-sm text-[#6E4759] mt-0.5">
          {block.couponDesc || 'ใช้สิทธิ์ได้ทุกเมื่อที่ต้องการเลยนะ'}
        </p>
      </div>
      {block.couponCode && (
        <span className="font-mono text-xs px-3 py-1 rounded-md bg-white border border-black/[0.06] text-[#7C5266]">
          CODE: {block.couponCode}
        </span>
      )}
      <button
        type="button"
        disabled={redeemed}
        onClick={() => {
          setRedeemed(true);
          playUnlockChime(soundEnabled);
        }}
        className="mt-1 px-5 py-2 rounded-full text-sm font-semibold text-white transition-all active:scale-95 cursor-pointer disabled:cursor-default"
        style={{
          background: redeemed
            ? 'linear-gradient(135deg, #4ADE80 0%, #16A34A 100%)'
            : theme.btnGradient,
        }}
      >
        {redeemed ? 'กดรับสิทธิ์เรียบร้อยแล้ว! 💖' : 'กดใช้คูปองนี้'}
      </button>
    </div>
  );
}

/* Frame Wrapper Styling */
function getFrameClasses(style: FrameStyle, index: number): string {
  switch (style) {
    case 'polaroid':
      return `${index % 2 === 0 ? '-rotate-1' : 'rotate-1'} hover:rotate-0 bg-white rounded-3xl p-4 sm:p-5 border shadow-[0_14px_38px_rgba(225,29,100,0.09)]`;
    case 'lace':
      return 'bg-white rounded-[28px] p-4 sm:p-5 border-2 border-dashed shadow-[0_10px_28px_rgba(0,0,0,0.05)]';
    case 'glass':
      return 'bg-white/75 backdrop-blur-md rounded-3xl p-4 sm:p-5 border border-white shadow-[0_14px_34px_rgba(0,0,0,0.06)]';
    case 'minimal':
      return 'bg-white rounded-2xl p-4 sm:p-5 border border-black/[0.06] shadow-xs';
  }
}

/* Pull-Cord Assembly */
function PullCordToLetter({
  theme,
  charm,
  soundEnabled,
  onTriggered,
}: {
  theme: MoodTheme;
  charm: CordCharmStyle;
  soundEnabled: boolean;
  onTriggered: () => void;
}) {
  const [pullY, setPullY] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [snapped, setSnapped] = useState(false);
  const startYRef = useRef(0);
  const MAX_PULL = 128;
  const TRIGGER_PULL = 86;

  const firePullSuccess = () => {
    if (snapped) return;
    playCordPullChime(soundEnabled);
    setSnapped(true);
    setPullY(MAX_PULL);
    window.setTimeout(() => onTriggered(), 920);
  };

  const progress = Math.min(1, pullY / TRIGGER_PULL);

  return (
    <section className="relative pt-14 pb-28 flex flex-col items-center text-center gap-4">
      <HeartBurst active={snapped} colors={[...theme.particleColors, '#F5B742']} />

      <div className="flex flex-col items-center gap-1.5 px-4">
        <p className="text-sm font-medium" style={{ color: theme.primary }}>
          เลื่อนถึงตอนท้ายแล้ว
        </p>
        <h3 className="text-2xl sm:text-3xl font-semibold text-[#3B1E2B]">
          ดึงเชือกเพื่อเปิดข้อความบอกรัก
        </h3>
        <p className="font-body text-sm text-[#7C5266]">
          ลากป้าย{charm === 'bow' ? 'โบว์' : charm === 'key' ? 'กุญแจ' : 'หัวใจ'}ลงมาด้านล่าง หรือแตะเบาๆ เพื่อเปิดจดหมายได้เลย
        </p>
      </div>

      <div className="relative flex flex-col items-center select-none touch-none mt-2">
        {/* Top satin bow */}
        <svg viewBox="0 0 110 48" className="w-24 h-11 z-10" aria-hidden="true">
          <path d="M55 24 C36 4, 8 8, 12 24 C16 40, 38 36, 55 24 Z" fill={theme.swatches[0]} />
          <path d="M55 24 C74 4, 102 8, 98 24 C94 40, 72 36, 55 24 Z" fill={theme.primary} />
          <circle cx="55" cy="24" r="9" fill="#FFFFFF" />
          <circle cx="55" cy="24" r="6" fill={theme.primary} />
        </svg>

        <div className={`flex flex-col items-center ${!dragging && !snapped ? 'animate-cord-sway' : ''}`}>
          <div
            className="w-1.5 rounded-full transition-all"
            style={{
              height: `${92 + pullY}px`,
              transitionDuration: dragging ? '0ms' : '320ms',
              background: `repeating-linear-gradient(180deg, #F5B742 0px, #F5B742 6px, ${theme.swatches[0]} 6px, ${theme.swatches[0]} 12px)`,
              boxShadow: progress > 0.2 ? `0 0 ${14 + progress * 18}px ${theme.swatches[0]}99` : 'none',
            }}
          />

          <button
            type="button"
            onPointerDown={(e: ReactPointerEvent<HTMLButtonElement>) => {
              if (snapped) return;
              setDragging(true);
              startYRef.current = e.clientY;
              e.currentTarget.setPointerCapture(e.pointerId);
            }}
            onPointerMove={(e: ReactPointerEvent<HTMLButtonElement>) => {
              if (!dragging || snapped) return;
              setPullY(Math.max(0, Math.min(MAX_PULL, e.clientY - startYRef.current)));
            }}
            onPointerUp={() => {
              if (!dragging || snapped) return;
              setDragging(false);
              if (pullY >= TRIGGER_PULL || pullY < 10) firePullSuccess();
              else setPullY(0);
            }}
            onPointerCancel={() => {
              setDragging(false);
              setPullY(0);
            }}
            aria-label="ดึงเชือกเพื่อเปิดข้อความบอกรัก"
            className="relative -mt-1 flex flex-col items-center cursor-grab active:cursor-grabbing focus-visible:outline-2 focus-visible:outline-offset-4 rounded-full"
            style={{ outlineColor: theme.primary }}
          >
            <div
              className="w-18 h-18 rounded-full flex items-center justify-center shadow-lg transition-transform"
              style={{
                background: charm === 'key' ? 'linear-gradient(135deg, #FDE68A 0%, #D97706 100%)' : theme.btnGradient,
                transform: `scale(${1 + progress * 0.16})`,
              }}
            >
              {charm === 'key' ? (
                <KeyRound className="w-8 h-8 text-white" aria-hidden="true" />
              ) : charm === 'bow' ? (
                <span className="text-3xl leading-none" aria-hidden="true">🎀</span>
              ) : (
                <Heart className="w-8 h-8 text-white" fill="currentColor" aria-hidden="true" />
              )}
            </div>

            <span
              className="mt-2 inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white text-xs font-medium shadow-xs"
              style={{ border: `1px solid ${theme.border}`, color: theme.primary }}
            >
              <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{snapped ? 'กำลังเปิดจดหมาย...' : 'ดึงลงตรงนี้'}</span>
            </span>
          </button>
        </div>
      </div>

      {snapped && (
        <div
          className="fixed inset-0 z-50 pointer-events-none animate-portal-light"
          style={{
            left: '50%',
            top: '55%',
            width: '120vmax',
            height: '120vmax',
            borderRadius: '9999px',
            background: theme.portalGradient,
          }}
        />
      )}
    </section>
  );
}

/* Individual scroll-reveal timeline item */
function TimelineBlockCard({
  block,
  index,
  card,
  theme,
  liked,
  onToggleLike,
  onOpenZoom,
}: {
  block: TimelineBlock;
  index: number;
  card: LoveCardProject;
  theme: MoodTheme;
  liked: boolean;
  onToggleLike: () => void;
  onOpenZoom: () => void;
}) {
  const ref = useRef<HTMLElement | null>(null);
  const [visible, setVisible] = useState(index === 0);
  const [quizChoice, setQuizChoice] = useState<number | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setVisible(true);
            obs.unobserve(el);
          }
        });
      },
      { threshold: 0.14 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const days = getDaysTogether(card);

  return (
    <article
      ref={ref}
      className={`relative pl-10 sm:pl-14 transition-all duration-700 ease-out ${
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
      }`}
    >
      {/* Timeline heart dot */}
      <div
        className="absolute left-0 top-7 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white border-2 flex items-center justify-center shadow-xs z-10"
        style={{ borderColor: theme.swatches[0], color: theme.primary }}
        aria-hidden="true"
      >
        <Heart className="w-3.5 h-3.5" fill="currentColor" />
      </div>

      <div
        className={`relative transition-transform duration-300 ${getFrameClasses(card.frameStyle, index)}`}
        style={{
          borderColor: card.frameStyle === 'glass' ? '#FFFFFF' : theme.border,
        }}
      >
        {/* Polaroid cute heart tape */}
        {card.frameStyle === 'polaroid' && (
          <div
            aria-hidden="true"
            className="absolute -top-3 left-1/2 -translate-x-1/2 w-16 h-6 rounded-sm border border-white/80 shadow-xs flex items-center justify-center -rotate-2"
            style={{ backgroundColor: `${theme.blush}ee` }}
          >
            <Heart className="w-3 h-3" style={{ color: theme.swatches[0] }} fill="currentColor" />
          </div>
        )}

        {/* Header for non-coupon / non-milestone cards */}
        {block.type !== 'coupon' && block.type !== 'milestone' && (
          <div className="flex items-start justify-between gap-2 mb-3">
            <div className="min-w-0">
              {block.dateLabel && (
                <p className="font-mono text-xs font-medium tabular-nums" style={{ color: theme.primary }}>
                  {block.dateLabel}
                </p>
              )}
              <h3 className="text-lg sm:text-xl font-semibold text-[#3B1E2B] leading-snug">
                {block.title}
              </h3>
            </div>
            <button
              type="button"
              onClick={onToggleLike}
              aria-label={liked ? 'ยกเลิกถูกใจ' : 'ถูกใจการ์ดนี้'}
              aria-pressed={liked}
              className="shrink-0 w-9 h-9 rounded-full inline-flex items-center justify-center transition-transform active:scale-90 cursor-pointer"
              style={{ backgroundColor: theme.soft, color: theme.primary }}
            >
              <Heart className="w-4 h-4" fill={liked ? 'currentColor' : 'none'} />
            </button>
          </div>
        )}

        {/* PHOTO */}
        {block.type === 'photo' && (
          <div className="flex flex-col gap-3">
            {block.src && (
              <button
                type="button"
                onClick={onOpenZoom}
                className="w-full aspect-[4/3] rounded-2xl overflow-hidden block cursor-pointer"
                style={{ backgroundColor: theme.soft }}
              >
                <img
                  src={block.src}
                  alt={block.title}
                  className="w-full h-full object-cover hover:scale-[1.03] transition-transform duration-500"
                />
              </button>
            )}
            {block.caption && (
              <p className="font-body text-[15px] leading-relaxed text-[#6E4759]">
                {block.caption}
              </p>
            )}
          </div>
        )}

        {/* NOTE */}
        {block.type === 'note' && (
          <p className="font-body text-[16px] leading-[28px] text-[#4E2C3B] whitespace-pre-line">
            {block.caption}
          </p>
        )}

        {/* SECRET SCRATCH CLOUD */}
        {block.type === 'secret' && (
          <SecretScratchBlock
            block={block}
            theme={theme}
            soundEnabled={card.soundEnabled}
          />
        )}

        {/* QUIZ */}
        {block.type === 'quiz' && block.options && (
          <div className="flex flex-col gap-3">
            <p className="text-[16px] font-medium text-[#3B1E2B]">
              {block.question}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {block.options.map((opt, idx) => {
                const answered = quizChoice !== null;
                const isCorrect = idx === block.correctIndex;
                const isPicked = idx === quizChoice;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setQuizChoice(idx);
                      if (isCorrect) playUnlockChime(card.soundEnabled);
                    }}
                    className="px-4 py-2.5 rounded-xl text-left text-sm font-medium flex items-center justify-between gap-2 transition-all cursor-pointer"
                    style={{
                      backgroundColor:
                        answered && isCorrect
                          ? '#ECFDF5'
                          : answered && isPicked
                            ? '#FFF1F2'
                            : theme.soft,
                      border:
                        answered && isCorrect
                          ? '1.5px solid #10B981'
                          : answered && isPicked
                            ? '1.5px solid #F43F5E'
                            : `1px solid ${theme.border}`,
                      color:
                        answered && isCorrect
                          ? '#065F46'
                          : answered && isPicked
                            ? '#9F1239'
                            : '#3B1E2B',
                    }}
                  >
                    <span>{opt}</span>
                    {answered && isCorrect && <Check className="w-4 h-4 text-emerald-600" />}
                  </button>
                );
              })}
            </div>
            {quizChoice !== null && (
              <p
                className="text-xs sm:text-sm font-medium rounded-xl px-3.5 py-2 flex items-center gap-1.5"
                style={{ backgroundColor: theme.blush, color: theme.primary }}
              >
                <Sparkles className="w-4 h-4 shrink-0" />
                <span>
                  {quizChoice === block.correctIndex
                    ? block.quizSuccess || 'ตอบถูกแล้ว เก่งมากเลย!'
                    : 'เกือบถูกแล้ว ลองเลือกใหม่อีกข้อนะ!'}
                </span>
              </p>
            )}
          </div>
        )}

        {/* POLAROID STACK */}
        {block.type === 'polaroid_stack' && block.stackPhotos && (
          <PolaroidStackBlock
            photos={block.stackPhotos}
            theme={theme}
            soundEnabled={card.soundEnabled}
          />
        )}

        {/* YOUTUBE */}
        {block.type === 'youtube' && block.youtubeUrl && (
          <div className="flex flex-col gap-2.5">
            <div className="aspect-video w-full rounded-2xl overflow-hidden bg-black">
              <iframe
                src={extractYouTubeEmbedUrl(block.youtubeUrl) ?? ''}
                title={block.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="w-full h-full"
              />
            </div>
            {block.caption && (
              <p className="font-body text-sm text-[#6E4759]">{block.caption}</p>
            )}
          </div>
        )}

        {/* VOICE */}
        {block.type === 'voice' && block.audioSrc && (
          <div className="flex flex-col gap-3 items-center py-2">
            <div
              className="w-12 h-12 rounded-full flex items-center justify-center"
              style={{ backgroundColor: theme.blush, color: theme.primary }}
            >
              <Volume2 className="w-6 h-6" />
            </div>
            <audio controls src={block.audioSrc} className="w-full" />
            {block.caption && (
              <p className="font-body text-sm text-[#6E4759]">{block.caption}</p>
            )}
          </div>
        )}

        {/* MILESTONE */}
        {block.type === 'milestone' && (
          <div className="flex flex-col items-center text-center py-3 gap-1.5">
            <span className="text-xs font-medium" style={{ color: theme.primary }}>
              {block.milestoneLabel || 'อยู่ข้างๆ กันมาแล้ว'}
            </span>
            <p
              className="font-serif-display text-5xl sm:text-6xl font-bold tabular-nums leading-none"
              style={{ color: theme.primary }}
            >
              {days.toLocaleString()}
            </p>
            <span className="text-lg font-semibold text-[#3B1E2B]">วัน</span>
            <p className="font-body text-sm text-[#7C5266]">
              {block.milestoneSub || `นับตั้งแต่ ${getThaiFullDate(card)}`}
            </p>
          </div>
        )}

        {/* COUPON */}
        {block.type === 'coupon' && (
          <LoveCouponBlock
            block={block}
            theme={theme}
            soundEnabled={card.soundEnabled}
          />
        )}
      </div>
    </article>
  );
}

export function MemoriesTimelineStage({
  card,
  theme,
  onPullComplete,
}: MemoriesTimelineStageProps) {
  const [likedIds, setLikedIds] = useState<Record<string, boolean>>(() => {
    const map: Record<string, boolean> = {};
    card.blocks.forEach((b) => {
      map[b.id] = true;
    });
    return map;
  });
  const [zoomed, setZoomed] = useState<TimelineBlock | null>(null);
  const days = getDaysTogether(card);

  return (
    <main className="relative z-10 min-h-screen w-full px-5 pt-20 pb-28 overflow-x-hidden">
      {card.decorIntensity !== 'cozy' && <HeartBalloons theme={theme} />}
      <div className="max-w-xl mx-auto">
        <header className="animate-soft-reveal relative text-center flex flex-col items-center gap-2.5 mb-14">
          <div
            className="hover-jelly inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white/95 border-2 text-xs font-semibold shadow-sm"
            style={{ borderColor: theme.border, color: theme.primary }}
          >
            <Heart className="w-3.5 h-3.5 animate-seal-pulse" fill="currentColor" aria-hidden="true" />
            <span className="tabular-nums">
              {getThaiFullDate(card)} · {days.toLocaleString()} วันแห่งความรัก
            </span>
          </div>
          <h1 className="font-serif-display text-3xl sm:text-4xl font-semibold text-[#3B1E2B] drop-shadow-[0_2px_10px_rgba(255,255,255,0.9)]">
            เรื่องราวความทรงจำของเรา ✨
          </h1>
          <p className="font-body text-[15px] text-[#7C5266] max-w-md bg-white/75 backdrop-blur-xs px-4 py-1 rounded-full">
            เลื่อนลงไปเรื่อยๆ เพื่อเปิดดูทุกการ์ดความทรงจำและของขวัญที่ซ่อนอยู่
          </p>
        </header>

        <div className="relative flex flex-col gap-12 sm:gap-14">
          <div
            aria-hidden="true"
            className="absolute left-[13px] sm:left-[15px] top-6 bottom-6 w-0.5 border-l-2 border-dashed"
            style={{ borderColor: theme.swatches[0] }}
          />

          {card.blocks.map((block, idx) => (
            <TimelineBlockCard
              key={block.id}
              block={block}
              index={idx}
              card={card}
              theme={theme}
              liked={Boolean(likedIds[block.id])}
              onToggleLike={() => {
                playHeartPopChime(card.soundEnabled);
                setLikedIds((prev) => ({ ...prev, [block.id]: !prev[block.id] }));
              }}
              onOpenZoom={() => setZoomed(block)}
            />
          ))}
        </div>

        <PullCordToLetter
          theme={theme}
          charm={card.cordCharm}
          soundEnabled={card.soundEnabled}
          onTriggered={onPullComplete}
        />
      </div>

      {/* Photo Lightbox */}
      {zoomed && zoomed.src && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-[#3B1E2B]/60 backdrop-blur-xs flex items-center justify-center p-5"
          onClick={(e) => {
            if (e.target === e.currentTarget) setZoomed(null);
          }}
        >
          <div
            className="animate-soft-reveal w-full max-w-lg rounded-3xl bg-white p-4 sm:p-5 border shadow-2xl flex flex-col gap-3"
            style={{ borderColor: theme.border }}
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-lg font-semibold text-[#3B1E2B] truncate">
                {zoomed.title}
              </h3>
              <button
                type="button"
                onClick={() => setZoomed(null)}
                aria-label="ปิดหน้าต่าง"
                className="w-9 h-9 rounded-full inline-flex items-center justify-center cursor-pointer"
                style={{ backgroundColor: theme.soft, color: theme.primary }}
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div
              className="aspect-[4/3] w-full rounded-2xl overflow-hidden"
              style={{ backgroundColor: theme.soft }}
            >
              <img
                src={zoomed.src}
                alt={zoomed.title}
                className="w-full h-full object-cover"
              />
            </div>
            {zoomed.dateLabel && (
              <p className="font-mono text-xs" style={{ color: theme.primary }}>
                {zoomed.dateLabel}
              </p>
            )}
            {zoomed.caption && (
              <p className="font-body text-[15px] text-[#5E3A4B] leading-relaxed">
                {zoomed.caption}
              </p>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
