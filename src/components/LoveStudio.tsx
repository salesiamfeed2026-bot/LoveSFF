import { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Copy,
  ExternalLink,
  Eye,
  Heart,
  Link2,
  Music,
  Palette,
  Pencil,
  Plus,
  Share2,
  Sparkles,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  BG_EFFECT_STYLES,
  CORD_CHARM_STYLES,
  FRAME_STYLES,
  MOOD_THEMES,
  SEAL_STYLES,
  getBlockMeta,
  getMoodTheme,
} from '../data/loveThemes';
import {
  BgEffectStyle,
  BgmTrackId,
  CordCharmStyle,
  DAYS_LIST,
  DecorIntensity,
  FrameStyle,
  LoveCardProject,
  SealStyle,
  THAI_MONTHS_FULL,
  ThemeId,
  TimelineBlock,
  YEARS_LIST,
  getPinCodeFromCard,
  getThaiFullDate,
  getThaiShortDate,
} from '../types/lovesff';
import { setBgmTrack } from '../utils/bgm';
import {
  buildCardSlug,
  buildShareCardUrl,
  normalizeCustomSlug,
} from '../utils/lovesffStorage';
import { TimelineBlockModal } from './TimelineBlockModal';

type StudioTab = 'couple' | 'style' | 'timeline' | 'letter';

interface LoveStudioProps {
  cards: LoveCardProject[];
  activeCard: LoveCardProject;
  ownerEmail: string | null;
  onThemePreviewChange: (themeId: ThemeId) => void;
  onSaveCard: (card: LoveCardProject) => Promise<LoveCardProject>;
  onDeleteCard: (cardId: string) => Promise<void>;
  onPreviewCard: (card: LoveCardProject) => void;
  onSignOut: () => Promise<void>;
}

export function LoveStudio({
  cards,
  activeCard,
  ownerEmail,
  onThemePreviewChange,
  onSaveCard,
  onDeleteCard,
  onPreviewCard,
  onSignOut,
}: LoveStudioProps) {
  const [tab, setTab] = useState<StudioTab>('couple');

  // Couple & Passcode
  const [partnerOne, setPartnerOne] = useState(activeCard.partnerOne);
  const [partnerTwo, setPartnerTwo] = useState(activeCard.partnerTwo);
  const [day, setDay] = useState(activeCard.anniversaryDay);
  const [month, setMonth] = useState(activeCard.anniversaryMonth);
  const [year, setYear] = useState(activeCard.anniversaryYear);

  // Visual Options
  const [themeId, setThemeId] = useState<ThemeId>(activeCard.themeId);
  const [sealStyle, setSealStyle] = useState<SealStyle>(activeCard.sealStyle);
  const [bgEffect, setBgEffect] = useState<BgEffectStyle>(activeCard.bgEffect);
  const [frameStyle, setFrameStyle] = useState<FrameStyle>(activeCard.frameStyle);
  const [cordCharm, setCordCharm] = useState<CordCharmStyle>(activeCard.cordCharm);
  const [soundEnabled, setSoundEnabled] = useState(activeCard.soundEnabled);
  const [bgmTrack, setBgmTrackState] = useState<BgmTrackId>(
    activeCard.bgmTrack ?? 'musicbox',
  );
  const [customSlugInput, setCustomSlugInput] = useState<string>(() =>
    activeCard.isPreset ? '' : activeCard.slug,
  );
  const [successModalOpen, setSuccessModalOpen] = useState(false);
  const [decorIntensity, setDecorIntensity] = useState<DecorIntensity>(
    activeCard.decorIntensity ?? 'overflowing',
  );
  const [showHeartWaves, setShowHeartWaves] = useState<boolean>(
    activeCard.showHeartWaves ?? true,
  );
  const [cuteCursor, setCuteCursor] = useState<boolean>(
    activeCard.cuteCursor ?? true,
  );
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  // Timeline Blocks
  const [blocks, setBlocks] = useState<TimelineBlock[]>(
    activeCard.blocks.map((b) => ({ ...b })),
  );
  const [blockModalOpen, setBlockModalOpen] = useState(false);
  const [editingBlock, setEditingBlock] = useState<TimelineBlock | null>(null);

  // Letter & Finale
  const [letterTitle, setLetterTitle] = useState(activeCard.letterTitle);
  const [letterBody, setLetterBody] = useState(activeCard.letterBody);
  const [letterSignature, setLetterSignature] = useState(activeCard.letterSignature);
  const [finaleKicker, setFinaleKicker] = useState(activeCard.finaleKicker);
  const [finaleVow, setFinaleVow] = useState(activeCard.finaleVow);

  // Share & Feedback (NEVER pre-fill the demo preset URL as a customer share link!)
  const [lastSavedCard, setLastSavedCard] = useState<LoveCardProject | null>(() =>
    activeCard.isPreset ? null : activeCard,
  );
  const [shareUrl, setShareUrl] = useState(() =>
    activeCard.isPreset ? '' : buildShareCardUrl(activeCard.slug),
  );
  const [copied, setCopied] = useState(false);
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);

  // Sync shareUrl when owner's real card loads from Firestore
  useEffect(() => {
    if (!activeCard.isPreset) {
      setLastSavedCard(activeCard);
      setShareUrl(buildShareCardUrl(activeCard.slug));
    }
  }, [activeCard.id, activeCard.slug, activeCard.isPreset]);

  const theme = getMoodTheme(themeId);

  const buildDraft = (existingId?: string, existingSlug?: string): LoveCardProject => {
    const p1 = partnerOne.trim() || 'น้องมายด์';
    const p2 = partnerTwo.trim() || 'พี่ต้น';
    const cleanedCustom = normalizeCustomSlug(customSlugInput);
    const chosenSlug =
      existingSlug ??
      (cleanedCustom.length >= 3
        ? cleanedCustom
        : buildCardSlug(p1, p2, day, month, year));
    return {
      id: existingId ?? `card-${chosenSlug}`,
      slug: chosenSlug,
      partnerOne: p1,
      partnerTwo: p2,
      anniversaryDay: day,
      anniversaryMonth: month,
      anniversaryYear: year,
      themeId,
      sealStyle,
      bgEffect,
      frameStyle,
      cordCharm,
      soundEnabled,
      bgmTrack,
      decorIntensity,
      showHeartWaves,
      cuteCursor,
      blocks,
      letterTitle: letterTitle.trim() || `ถึง ${p1} คนเก่งของ${p2}`,
      letterBody: letterBody.trim(),
      letterSignature: letterSignature.trim() || `รักเสมอ — ${p2}`,
      finaleKicker: finaleKicker.trim() || 'With All My Love, Forever',
      finaleVow: finaleVow.trim() || 'ขอบคุณที่เป็นความรักที่งดงามที่สุดในชีวิต',
      createdAt: new Date().toISOString(),
    };
  };

  const previewCard = buildDraft(activeCard.id, activeCard.slug);

  const handleSave = async () => {
    if (saving) return;
    setSaving(true);
    setSaveError(null);
    try {
      const draft = buildDraft();
      const saved = await onSaveCard(draft);
      setLastSavedCard(saved);
      setShareUrl(buildShareCardUrl(saved.slug));
      setCustomSlugInput(saved.slug);
      setSavedNotice(true);
      setSuccessModalOpen(true);
      setCopied(false);
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      setSaveError(
        msg.includes('Quota')
          ? 'โควต้าฐานข้อมูลวันนี้เต็มแล้ว กรุณาลองใหม่พรุ่งนี้'
          : msg.includes('permission') || msg.includes('PERMISSION')
            ? 'ไม่มีสิทธิ์บันทึก กรุณาล็อกอินบัญชีเจ้าของร้านใหม่อีกครั้ง'
            : 'บันทึกออนไลน์ไม่สำเร็จ กรุณาตรวจสอบขนาดรูป/เสียงแล้วลองใหม่',
      );
    } finally {
      setSaving(false);
    }
  };

  const copyTextSafely = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
      } catch {
        // Ignore
      }
      document.body.removeChild(ta);
    }
  };

  const handleCopy = async (customUrl?: string, slug?: string) => {
    const target = customUrl ?? shareUrl;
    if (!target) return;
    await copyTextSafely(target);
    if (slug) {
      setCopiedSlug(slug);
      window.setTimeout(() => setCopiedSlug((prev) => (prev === slug ? null : prev)), 2000);
    } else {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleNativeShare = async (cardToShare: LoveCardProject) => {
    const url = buildShareCardUrl(cardToShare.slug);
    const title = `LOvESFF — ${cardToShare.partnerOne} & ${cardToShare.partnerTwo}`;
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title,
          text: `การ์ดความทรงจำพิเศษสำหรับ ${cardToShare.partnerOne} & ${cardToShare.partnerTwo} 💕`,
          url,
        });
        return;
      } catch (err) {
        if ((err as Error)?.name === 'AbortError') return;
      }
    }
    await handleCopy(url, cardToShare.slug);
  };

  const handleMoveBlock = (id: string, dir: 'up' | 'down') => {
    setBlocks((prev) => {
      const idx = prev.findIndex((b) => b.id === id);
      const target = dir === 'up' ? idx - 1 : idx + 1;
      if (idx === -1 || target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      const [item] = copy.splice(idx, 1);
      copy.splice(target, 0, item);
      return copy;
    });
  };

  const TABS: { id: StudioTab; label: string; emoji: string }[] = [
    { id: 'couple', label: '1. คู่รัก & ธีม', emoji: '🎨' },
    { id: 'style', label: '2. ตกแต่งน่ารัก', emoji: '🎀' },
    { id: 'timeline', label: `3. การ์ด (${blocks.length})`, emoji: '💖' },
    { id: 'letter', label: '4. จดหมาย & ตอนจบ', emoji: '💌' },
  ];

  return (
    <main className="relative z-10 min-h-screen w-full px-4 sm:px-6 pt-22 pb-20">
      <div className="max-w-6xl mx-auto flex flex-col gap-6">
        {/* Header */}
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/90 text-xs font-semibold border mb-2"
              style={{ borderColor: theme.border, color: theme.primary }}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>LOvESFF Studio · ปรับแต่งได้จัดเต็ม</span>
            </div>
            <h1 className="text-3xl font-semibold text-[#3B1E2B]">
              สร้างการ์ดความรักในแบบของคุณ
            </h1>
          </div>

          <button
            type="button"
            onClick={() => onPreviewCard(previewCard)}
            className="h-11 px-6 rounded-full text-white text-sm font-semibold shadow-md inline-flex items-center gap-2 hover:scale-[1.03] active:scale-95 transition-all cursor-pointer"
            style={{ background: theme.btnGradient }}
          >
            <Eye className="w-4 h-4" />
            <span>เปิดดูหน้าลูกค้าจริง (ครบ 5 ขั้นตอน)</span>
          </button>
        </header>

        {/* Cute Segmented Tabs */}
        <nav className="flex flex-wrap items-center gap-2 p-1.5 rounded-2xl bg-white/85 backdrop-blur-sm border border-white shadow-xs">
          {TABS.map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className="flex-1 min-w-[130px] h-11 px-4 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer whitespace-nowrap"
                style={{
                  background: active ? theme.btnGradient : 'transparent',
                  color: active ? '#FFFFFF' : '#6E4759',
                }}
              >
                <span aria-hidden="true">{item.emoji}</span>
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Main Editor */}
          <div className="lg:col-span-8 flex flex-col gap-5">
            {/* TAB 1: COUPLE & 7 THEMES */}
            {tab === 'couple' && (
              <div className="animate-pop-in flex flex-col gap-5">
                <section
                  className="rounded-3xl bg-white/95 p-6 shadow-xs flex flex-col gap-4"
                  style={{ border: `1.5px solid ${theme.border}` }}
                >
                  <h2 className="text-lg font-semibold text-[#3B1E2B]">
                    ชื่อคู่รัก &amp; รหัสวันครบรอบ
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <label className="flex flex-col gap-1">
                      <span className="text-xs font-medium text-[#7C5266]">ชื่อคนที่ 1 (ผู้รับ)</span>
                      <input
                        type="text"
                        value={partnerOne}
                        onChange={(e) => setPartnerOne(e.target.value)}
                        className="h-12 px-4 rounded-2xl bg-[#FFF9FB] text-[15px] text-[#3B1E2B] focus:outline-none"
                        style={{ border: `1.5px solid ${theme.border}` }}
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="text-xs font-medium text-[#7C5266]">ชื่อคนที่ 2 (ผู้ส่ง)</span>
                      <input
                        type="text"
                        value={partnerTwo}
                        onChange={(e) => setPartnerTwo(e.target.value)}
                        className="h-12 px-4 rounded-2xl bg-[#FFF9FB] text-[15px] text-[#3B1E2B] focus:outline-none"
                        style={{ border: `1.5px solid ${theme.border}` }}
                      />
                    </label>
                  </div>

                  <div className="grid grid-cols-3 gap-2.5">
                    <select
                      value={day}
                      onChange={(e) => setDay(e.target.value)}
                      className="h-12 px-3 rounded-2xl bg-[#FFF9FB] font-mono text-sm"
                      style={{ border: `1.5px solid ${theme.border}` }}
                    >
                      {DAYS_LIST.map((d) => (
                        <option key={d} value={d}>{d}</option>
                      ))}
                    </select>
                    <select
                      value={month}
                      onChange={(e) => setMonth(e.target.value)}
                      className="h-12 px-3 rounded-2xl bg-[#FFF9FB] text-sm"
                      style={{ border: `1.5px solid ${theme.border}` }}
                    >
                      {THAI_MONTHS_FULL.map((m) => (
                        <option key={m.value} value={m.value}>{m.full}</option>
                      ))}
                    </select>
                    <select
                      value={year}
                      onChange={(e) => setYear(e.target.value)}
                      className="h-12 px-3 rounded-2xl bg-[#FFF9FB] font-mono text-sm"
                      style={{ border: `1.5px solid ${theme.border}` }}
                    >
                      {YEARS_LIST.map((y) => (
                        <option key={y} value={y}>{y}</option>
                      ))}
                    </select>
                  </div>

                  <p
                    className="text-xs font-mono px-4 py-2 rounded-xl tabular-nums"
                    style={{ backgroundColor: theme.soft, color: theme.primary }}
                  >
                    รหัสปลดล็อคแม่กุญแจหัวใจ: <strong>{getPinCodeFromCard(previewCard)}</strong>
                  </p>

                  {/* Custom Customer Link Name */}
                  <div className="pt-2 border-t flex flex-col gap-1.5" style={{ borderColor: theme.blush }}>
                    <label className="text-xs font-semibold text-[#3B1E2B]">
                      ชื่อลิงก์ของลูกค้า (เช่น fah-beer, mind-ton)
                    </label>
                    <input
                      type="text"
                      value={customSlugInput}
                      onChange={(e) => setCustomSlugInput(e.target.value)}
                      placeholder="พิมพ์ชื่อลูกค้าภาษาอังกฤษ เช่น fah-beer"
                      className="h-11 px-4 rounded-2xl bg-[#FFF9FB] font-mono text-sm text-[#3B1E2B] focus:outline-none"
                      style={{ border: `1.5px solid ${theme.border}` }}
                    />
                    <p className="text-[11px] text-[#7C5266] break-all">
                      ตัวอย่างลิงก์:{' '}
                      <span className="font-mono font-medium" style={{ color: theme.primary }}>
                        {buildShareCardUrl(
                          normalizeCustomSlug(customSlugInput).length >= 3
                            ? normalizeCustomSlug(customSlugInput)
                            : buildCardSlug(
                                partnerOne.trim() || 'love',
                                partnerTwo.trim() || 'card',
                                day,
                                month,
                                year,
                              ),
                        )}
                      </span>
                    </p>
                    <p className="text-[10.5px] text-[#9F6A82]">
                      ใช้ภาษาอังกฤษ ตัวเลข และขีด (-) เพื่อไม่ให้ลิงก์ยาวเป็นตัวแปลกๆ เวลาส่งในแชท LINE
                    </p>
                  </div>
                </section>

                {/* 7 Mood Themes Grid */}
                <section
                  className="rounded-3xl bg-white/95 p-6 shadow-xs flex flex-col gap-4"
                  style={{ border: `1.5px solid ${theme.border}` }}
                >
                  <div className="flex items-center gap-2">
                    <Palette className="w-5 h-5" style={{ color: theme.primary }} />
                    <h2 className="text-lg font-semibold text-[#3B1E2B]">
                      เลือกธีมสี (เปลี่ยนสีครบทั้ง 5 หน้า!)
                    </h2>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {MOOD_THEMES.map((item) => {
                      const active = item.id === themeId;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            setThemeId(item.id);
                            onThemePreviewChange(item.id);
                          }}
                          className="relative rounded-2xl bg-white px-3 py-4 flex flex-col items-center text-center gap-2 transition-all cursor-pointer"
                          style={{
                            border: active ? `2px solid ${item.primary}` : '1px solid rgba(0,0,0,0.08)',
                            boxShadow: active ? `0 8px 20px ${item.swatches[0]}33` : 'none',
                          }}
                        >
                          {active && (
                            <span
                              className="absolute -top-2 -right-2 w-6 h-6 rounded-full text-white inline-flex items-center justify-center shadow-sm"
                              style={{ backgroundColor: item.primary }}
                            >
                              <Check className="w-3.5 h-3.5" strokeWidth={3} />
                            </span>
                          )}
                          <div className="flex items-center gap-1" aria-hidden="true">
                            {item.swatches.map((hex, i) => (
                              <span
                                key={i}
                                className="w-5 h-5 rounded-full"
                                style={{ backgroundColor: hex }}
                              />
                            ))}
                          </div>
                          <span className="text-xl leading-none">{item.emoji}</span>
                          <div>
                            <p
                              className="text-sm font-semibold leading-tight"
                              style={{ color: active ? item.primary : '#3B1E2B' }}
                            >
                              {item.nameTh}
                            </p>
                            <p className="text-[11px] text-[#7C5266] mt-0.5">{item.subtitleTh}</p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </section>
              </div>
            )}

            {/* TAB 2: CUTE CUSTOMIZATION STYLES */}
            {tab === 'style' && (
              <div className="animate-pop-in flex flex-col gap-5">
                {/* Envelope Seal */}
                <section className="rounded-3xl bg-white/95 p-6 shadow-xs flex flex-col gap-3" style={{ border: `1.5px solid ${theme.border}` }}>
                  <h2 className="text-base font-semibold text-[#3B1E2B]">สติ๊กเกอร์ปิดซองจดหมาย (หน้า 1)</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {SEAL_STYLES.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setSealStyle(opt.id)}
                        className="rounded-2xl p-4 flex items-center gap-3 text-left transition-all cursor-pointer"
                        style={{
                          backgroundColor: sealStyle === opt.id ? theme.soft : '#FFFFFF',
                          border: sealStyle === opt.id ? `2px solid ${theme.primary}` : `1px solid ${theme.border}`,
                        }}
                      >
                        <span className="text-2xl">{opt.emoji}</span>
                        <div>
                          <p className="text-sm font-semibold text-[#3B1E2B]">{opt.labelTh}</p>
                          <p className="text-xs text-[#7C5266]">{opt.descTh}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                </section>

                {/* Particle Effect */}
                <section className="rounded-3xl bg-white/95 p-6 shadow-xs flex flex-col gap-3" style={{ border: `1.5px solid ${theme.border}` }}>
                  <h2 className="text-base font-semibold text-[#3B1E2B]">เอฟเฟคพื้นหลังเคลื่อนไหว</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {BG_EFFECT_STYLES.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setBgEffect(opt.id)}
                        className="rounded-2xl p-4 flex items-center gap-3 text-left transition-all cursor-pointer"
                        style={{
                          backgroundColor: bgEffect === opt.id ? theme.soft : '#FFFFFF',
                          border: bgEffect === opt.id ? `2px solid ${theme.primary}` : `1px solid ${theme.border}`,
                        }}
                      >
                        <span className="text-2xl">{opt.emoji}</span>
                        <div>
                          <p className="text-sm font-semibold text-[#3B1E2B]">{opt.labelTh}</p>
                          <p className="text-xs text-[#7C5266]">{opt.descTh}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                </section>

                {/* Card Frame Style */}
                <section className="rounded-3xl bg-white/95 p-6 shadow-xs flex flex-col gap-3" style={{ border: `1.5px solid ${theme.border}` }}>
                  <h2 className="text-base font-semibold text-[#3B1E2B]">สไตล์กรอบการ์ดความทรงจำ (หน้า 3)</h2>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {FRAME_STYLES.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setFrameStyle(opt.id)}
                        className="rounded-2xl p-3.5 flex flex-col items-center text-center gap-1.5 transition-all cursor-pointer"
                        style={{
                          backgroundColor: frameStyle === opt.id ? theme.soft : '#FFFFFF',
                          border: frameStyle === opt.id ? `2px solid ${theme.primary}` : `1px solid ${theme.border}`,
                        }}
                      >
                        <span className="text-2xl">{opt.emoji}</span>
                        <p className="text-xs font-semibold text-[#3B1E2B]">{opt.labelTh}</p>
                        <p className="text-[11px] text-[#7C5266]">{opt.descTh}</p>
                      </button>
                    ))}
                  </div>
                </section>

                {/* Pull Cord Charm + Sound */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <section className="rounded-3xl bg-white/95 p-6 shadow-xs flex flex-col gap-3" style={{ border: `1.5px solid ${theme.border}` }}>
                    <h2 className="text-base font-semibold text-[#3B1E2B]">จี้เชือกดึงเปิดจดหมาย</h2>
                    <div className="flex flex-col gap-2">
                      {CORD_CHARM_STYLES.map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setCordCharm(opt.id)}
                          className="rounded-xl px-4 py-2.5 flex items-center gap-2.5 text-left cursor-pointer"
                          style={{
                            backgroundColor: cordCharm === opt.id ? theme.soft : '#FFFFFF',
                            border: cordCharm === opt.id ? `2px solid ${theme.primary}` : `1px solid ${theme.border}`,
                          }}
                        >
                          <span className="text-xl">{opt.emoji}</span>
                          <span className="text-sm font-semibold text-[#3B1E2B]">{opt.labelTh}</span>
                        </button>
                      ))}
                    </div>
                  </section>

                  <section className="rounded-3xl bg-white/95 p-6 shadow-xs flex flex-col justify-between gap-3" style={{ border: `1.5px solid ${theme.border}` }}>
                    <div>
                      <h2 className="text-base font-semibold text-[#3B1E2B]">เสียงกล่องดนตรี (Chimes)</h2>
                      <p className="font-body text-xs text-[#7C5266] mt-1">
                        เปิดเสียงกระดิ่งใสๆ ตอนเปิดซองจดหมาย ปลดล็อคแม่กุญแจ ดึงเชือก และโปรยหัวใจ
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSoundEnabled((s) => !s)}
                      className="h-12 px-5 rounded-full inline-flex items-center justify-center gap-2 text-sm font-semibold cursor-pointer transition-all"
                      style={{
                        background: soundEnabled ? theme.btnGradient : '#F3F4F6',
                        color: soundEnabled ? '#FFFFFF' : '#4B5563',
                      }}
                    >
                      {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                      <span>{soundEnabled ? 'เปิดเสียงกระดิ่งน่ารักอยู่' : 'ปิดเสียงอยู่'}</span>
                    </button>
                  </section>
                </div>

                {/* Background Ambient Music Selector */}
                <section
                  className="rounded-3xl bg-white/95 p-6 shadow-xs flex flex-col gap-3"
                  style={{ border: `1.5px solid ${theme.border}` }}
                >
                  <div className="flex items-center gap-2">
                    <Music className="w-4 h-4" style={{ color: theme.primary }} />
                    <h2 className="text-base font-semibold text-[#3B1E2B]">
                      เพลงบรรยายพื้นหลัง (เล่นวนเบาๆ สุดโรแมนติก)
                    </h2>
                  </div>
                  <p className="font-body text-xs text-[#7C5266]">
                    แตะเลือกเพื่อลองฟังเสียงจริงได้ทันที เพลงจะเริ่มเล่นอัตโนมัติเมื่อลูกค้ากดเปิดซองจดหมาย
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {(
                      [
                        { id: 'musicbox', emoji: '🎵', label: 'กล่องดนตรีหวานละมุน', desc: 'ใสๆ น่ารัก เหมือนของขวัญวันครบรอบ' },
                        { id: 'piano', emoji: '🎹', label: 'เปียโนยามเย็นโรแมนติก', desc: 'อบอุ่น ละมุน ซึ้งใจ' },
                        { id: 'dreamy', emoji: '✨', label: 'ดาวตกฝันดี', desc: 'ฟุ้งๆ พาสเทล ชวนฝัน' },
                        { id: 'off', emoji: '🔇', label: 'ไม่เปิดเพลงพื้นหลัง', desc: 'ใช้เฉพาะเสียงกระดิ่งกดปุ่ม' },
                      ] as { id: BgmTrackId; emoji: string; label: string; desc: string }[]
                    ).map((item) => {
                      const active = bgmTrack === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            setBgmTrackState(item.id);
                            setBgmTrack(item.id, item.id !== 'off');
                          }}
                          className="rounded-2xl p-3.5 flex items-center gap-3 text-left transition-all cursor-pointer"
                          style={{
                            backgroundColor: active ? theme.soft : '#FFFFFF',
                            border: active ? `2px solid ${theme.primary}` : `1px solid ${theme.border}`,
                          }}
                        >
                          <span className="text-2xl">{item.emoji}</span>
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-[#3B1E2B]">{item.label}</p>
                            <p className="text-[11px] text-[#7C5266]">{item.desc}</p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </section>

                {/* Extra Overflowing Cute Controls */}
                <section
                  className="rounded-3xl bg-white/95 p-6 shadow-xs flex flex-col gap-4"
                  style={{ border: `1.5px solid ${theme.border}` }}
                >
                  <h2 className="text-base font-semibold text-[#3B1E2B]">
                    ความน่ารัก &amp; อนิเมชั่นจัดเต็ม ✨
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setDecorIntensity('overflowing')}
                      className="rounded-2xl p-4 text-left cursor-pointer transition-all"
                      style={{
                        backgroundColor:
                          decorIntensity === 'overflowing' ? theme.soft : '#FFFFFF',
                        border:
                          decorIntensity === 'overflowing'
                            ? `2px solid ${theme.primary}`
                            : `1px solid ${theme.border}`,
                      }}
                    >
                      <p className="text-sm font-semibold text-[#3B1E2B]">💖 จัดเต็มล้นจอ (แนะนำ!)</p>
                      <p className="text-xs text-[#7C5266] mt-0.5">
                        พวงหัวใจ ลูกโป่ง ปีกน่ารัก วงแหวนคลื่นหัวใจ ประกายหมุนรอบ และคอนเฟตติ
                      </p>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDecorIntensity('cozy')}
                      className="rounded-2xl p-4 text-left cursor-pointer transition-all"
                      style={{
                        backgroundColor: decorIntensity === 'cozy' ? theme.soft : '#FFFFFF',
                        border:
                          decorIntensity === 'cozy'
                            ? `2px solid ${theme.primary}`
                            : `1px solid ${theme.border}`,
                      }}
                    >
                      <p className="text-sm font-semibold text-[#3B1E2B]">🌸 น่ารักกำลังดี</p>
                      <p className="text-xs text-[#7C5266] mt-0.5">
                        เน้นเอฟเฟคเบาๆ สบายตา เหมาะกับธีมมินิมอลหวานละมุน
                      </p>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setShowHeartWaves((v) => !v)}
                      className="h-12 px-4 rounded-2xl inline-flex items-center justify-between text-sm font-semibold cursor-pointer"
                      style={{
                        backgroundColor: showHeartWaves ? theme.blush : '#F3F4F6',
                        color: showHeartWaves ? theme.primary : '#4B5563',
                        border: `1.5px solid ${showHeartWaves ? theme.primary : '#E5E7EB'}`,
                      }}
                    >
                      <span>🌊 คลื่นหัวใจพื้นหลัง</span>
                      <span>{showHeartWaves ? 'เปิด' : 'ปิด'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setCuteCursor((v) => !v)}
                      className="h-12 px-4 rounded-2xl inline-flex items-center justify-between text-sm font-semibold cursor-pointer"
                      style={{
                        backgroundColor: cuteCursor ? theme.blush : '#F3F4F6',
                        color: cuteCursor ? theme.primary : '#4B5563',
                        border: `1.5px solid ${cuteCursor ? theme.primary : '#E5E7EB'}`,
                      }}
                    >
                      <span>💗 เมาส์หัวใจตามประกาย</span>
                      <span>{cuteCursor ? 'เปิด' : 'ปิด'}</span>
                    </button>
                  </div>
                </section>
              </div>
            )}

            {/* TAB 3: TIMELINE BLOCKS (9 TYPES) */}
            {tab === 'timeline' && (
              <div className="animate-pop-in flex flex-col gap-4">
                <section
                  className="rounded-3xl bg-white/95 p-6 shadow-xs flex flex-col gap-4"
                  style={{ border: `1.5px solid ${theme.border}` }}
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="text-lg font-semibold text-[#3B1E2B]">
                        การ์ดในหน้าความทรงจำ ({blocks.length} การ์ด)
                      </h2>
                      <p className="font-body text-xs text-[#7C5266]">
                        เลือกใส่ได้ถึง 9 แบบ ทั้งรูปภาพ, ความลับขูดเมฆ, คำถามทายใจ, กองโพลารอยด์, YouTube, เสียงพูด และคูปองความรัก!
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingBlock(null);
                        setBlockModalOpen(true);
                      }}
                      className="h-10 px-5 rounded-full text-white text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer shadow-sm"
                      style={{ background: theme.btnGradient }}
                    >
                      <Plus className="w-4 h-4" />
                      <span>เพิ่มการ์ดใหม่</span>
                    </button>
                  </div>

                  <div className="flex flex-col gap-2.5">
                    {blocks.map((blk, idx) => {
                      const meta = getBlockMeta(blk.type);
                      const thumb = blk.src ?? blk.stackPhotos?.[0]?.src;
                      return (
                        <div
                          key={blk.id}
                          className="rounded-2xl p-3 flex items-center gap-3 bg-[#FFF9FC] border"
                          style={{ borderColor: theme.border }}
                        >
                          <div
                            className="w-10 h-10 rounded-xl shrink-0 flex items-center justify-center text-lg"
                            style={{ backgroundColor: theme.blush }}
                          >
                            {meta.emoji}
                          </div>
                          {thumb && (
                            <img
                              src={thumb}
                              alt={blk.title}
                              className="hidden sm:block w-11 h-11 rounded-lg object-cover shrink-0"
                            />
                          )}
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold text-[#3B1E2B] truncate">
                              {idx + 1}. {blk.title}
                            </p>
                            <p className="text-xs text-[#7C5266] truncate">
                              {meta.labelTh}
                              {blk.dateLabel ? ` · ${blk.dateLabel}` : ''}
                            </p>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() => handleMoveBlock(blk.id, 'up')}
                              className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-gray-500 hover:bg-white disabled:opacity-30 cursor-pointer"
                            >
                              <ArrowUp className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              disabled={idx === blocks.length - 1}
                              onClick={() => handleMoveBlock(blk.id, 'down')}
                              className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-gray-500 hover:bg-white disabled:opacity-30 cursor-pointer"
                            >
                              <ArrowDown className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setEditingBlock(blk);
                                setBlockModalOpen(true);
                              }}
                              className="w-8 h-8 rounded-lg inline-flex items-center justify-center hover:bg-white cursor-pointer"
                              style={{ color: theme.primary }}
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setBlocks((prev) => prev.filter((b) => b.id !== blk.id))}
                              className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-gray-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              </div>
            )}

            {/* TAB 4: LOVE LETTER & WEDDING FINALE */}
            {tab === 'letter' && (
              <div className="animate-pop-in flex flex-col gap-5">
                <section
                  className="rounded-3xl bg-white/95 p-6 shadow-xs flex flex-col gap-3.5"
                  style={{ border: `1.5px solid ${theme.border}` }}
                >
                  <h2 className="text-lg font-semibold text-[#3B1E2B]">
                    หน้าข้อความบอกรัก (หน้า 4)
                  </h2>
                  <input
                    type="text"
                    value={letterTitle}
                    onChange={(e) => setLetterTitle(e.target.value)}
                    placeholder="หัวข้อจดหมาย"
                    className="h-12 px-4 rounded-2xl bg-[#FFF9FB] text-[15px] focus:outline-none"
                    style={{ border: `1.5px solid ${theme.border}` }}
                  />
                  <textarea
                    rows={5}
                    value={letterBody}
                    onChange={(e) => setLetterBody(e.target.value)}
                    placeholder="ข้อความบอกรักจากใจ..."
                    className="p-4 rounded-2xl bg-[#FFF9FB] font-body text-[15px] leading-relaxed focus:outline-none"
                    style={{ border: `1.5px solid ${theme.border}` }}
                  />
                  <input
                    type="text"
                    value={letterSignature}
                    onChange={(e) => setLetterSignature(e.target.value)}
                    placeholder="ลงชื่อท้ายจดหมาย"
                    className="h-12 px-4 rounded-2xl bg-[#FFF9FB] text-sm focus:outline-none"
                    style={{ border: `1.5px solid ${theme.border}` }}
                  />
                </section>

                <section
                  className="rounded-3xl bg-white/95 p-6 shadow-xs flex flex-col gap-3.5"
                  style={{ border: `1.5px solid ${theme.border}` }}
                >
                  <h2 className="text-lg font-semibold text-[#3B1E2B]">
                    การ์ดตอนจบสไตล์งานแต่ง (หน้า 5)
                  </h2>
                  <input
                    type="text"
                    value={finaleKicker}
                    onChange={(e) => setFinaleKicker(e.target.value)}
                    placeholder="With All My Love, Forever"
                    className="h-12 px-4 rounded-2xl bg-[#FFF9FB] text-sm focus:outline-none"
                    style={{ border: `1.5px solid ${theme.border}` }}
                  />
                  <input
                    type="text"
                    value={finaleVow}
                    onChange={(e) => setFinaleVow(e.target.value)}
                    placeholder="คำสัญญาบนการ์ดแต่งงาน"
                    className="h-12 px-4 rounded-2xl bg-[#FFF9FB] text-sm focus:outline-none"
                    style={{ border: `1.5px solid ${theme.border}` }}
                  />
                </section>
              </div>
            )}

            {/* Inline Save Error (right above button so owner never misses it) */}
            {saveError && (
              <p className="text-sm font-medium text-rose-700 bg-rose-50 px-4 py-3 rounded-2xl border border-rose-200">
                {saveError}
              </p>
            )}

            {/* Save Button */}
            <button
              type="button"
              disabled={saving}
              onClick={handleSave}
              className="w-full h-13 rounded-full text-white text-[15px] font-semibold shadow-lg inline-flex items-center justify-center gap-2 hover:brightness-105 active:scale-[0.99] transition-all cursor-pointer disabled:opacity-65"
              style={{ background: theme.btnGradient }}
            >
              <Link2 className="w-4 h-4" />
              <span>
                {saving
                  ? 'กำลังบันทึกขึ้นออนไลน์...'
                  : 'บันทึก & สร้างลิงก์ส่งให้ลูกค้า'}
              </span>
            </button>

            {/* Clear Saved Customer Link Banner */}
            {savedNotice && lastSavedCard && shareUrl && (
              <div className="animate-pop-in rounded-3xl bg-emerald-50 border-2 border-emerald-200 p-5 flex flex-col gap-3 shadow-sm">
                <div className="flex items-center gap-2 text-emerald-800">
                  <Check className="w-5 h-5 shrink-0" />
                  <p className="text-sm font-semibold">
                    บันทึกการ์ดของ {lastSavedCard.partnerOne} &amp; {lastSavedCard.partnerTwo} สำเร็จแล้ว!
                  </p>
                </div>
                <p className="font-mono text-xs text-emerald-900 bg-white rounded-xl px-3 py-2 border border-emerald-200 break-all">
                  {shareUrl}
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleCopy(shareUrl)}
                    className="h-9 px-4 rounded-full bg-emerald-600 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer hover:bg-emerald-700"
                  >
                    {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copied ? 'คัดลอกแล้ว!' : 'คัดลอกลิงก์ลูกค้า'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleNativeShare(lastSavedCard)}
                    className="h-9 px-4 rounded-full bg-white text-emerald-700 border border-emerald-300 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer hover:bg-emerald-100"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    <span>แชร์เลย</span>
                  </button>
                  <a
                    href={shareUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="h-9 px-4 rounded-full bg-white text-emerald-700 border border-emerald-300 text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-emerald-100"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>เปิดดูลิงก์ลูกค้า</span>
                  </a>
                </div>
              </div>
            )}
          </div>

          {/* Right Live Preview & Saved List */}
          <aside className="lg:col-span-4 flex flex-col gap-5 lg:sticky lg:top-22">
            {/* Mini Wedding Card Preview */}
            <div
              className="rounded-3xl bg-white p-3 shadow-sm"
              style={{ border: `1.5px solid ${theme.border}` }}
            >
              <div
                className="rounded-2xl px-5 py-8 text-center flex flex-col items-center gap-2"
                style={{
                  border: `1px solid ${theme.swatches[0]}88`,
                  background: `radial-gradient(circle at top, ${theme.blush} 0%, #FFFFFF 70%)`,
                }}
              >
                <Heart className="w-6 h-6 animate-seal-pulse" style={{ color: theme.primary }} fill="currentColor" />
                <span className="font-serif-display italic text-xs" style={{ color: theme.primary }}>
                  {finaleKicker || 'With All My Love, Forever'}
                </span>
                <p className="font-serif-display text-2xl font-semibold text-[#3B1E2B]">
                  {previewCard.partnerOne}
                </p>
                <span className="font-serif-display italic text-2xl leading-none" style={{ color: theme.swatches[0] }}>
                  &amp;
                </span>
                <p className="font-serif-display text-2xl font-semibold text-[#3B1E2B]">
                  {previewCard.partnerTwo}
                </p>
                <p className="font-mono text-xs tabular-nums pt-1" style={{ color: theme.primary }}>
                  {getThaiFullDate(previewCard)}
                </p>
                <p className="text-[11px] text-[#7C5266] pt-1">
                  {theme.emoji} {theme.nameTh} · {blocks.length} การ์ด
                </p>
              </div>
            </div>

            {/* Share URL */}
            <div
              className="rounded-3xl bg-white/95 p-5 flex flex-col gap-2.5"
              style={{ border: `1px solid ${theme.border}` }}
            >
              <h3 className="text-sm font-semibold text-[#3B1E2B]">
                ลิงก์ส่งให้ลูกค้า (ล็อกโหมดรับชมเท่านั้น)
              </h3>
              {lastSavedCard && shareUrl ? (
                <>
                  <p className="text-[11px] font-medium" style={{ color: theme.primary }}>
                    การ์ดล่าสุดของ: {lastSavedCard.partnerOne} &amp; {lastSavedCard.partnerTwo}
                  </p>
                  <div
                    className="flex items-center gap-2 rounded-xl px-3 py-2 bg-[#FFF9FB]"
                    style={{ border: `1px solid ${theme.border}` }}
                  >
                    <span className="font-mono text-xs text-[#7C5266] truncate flex-1">{shareUrl}</span>
                    <button
                      type="button"
                      onClick={() => handleCopy(shareUrl)}
                      className="shrink-0 h-8 px-3 rounded-full text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                      style={{ background: theme.btnGradient }}
                    >
                      {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copied ? 'คัดลอกแล้ว' : 'คัดลอก'}</span>
                    </button>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleNativeShare(lastSavedCard)}
                      className="flex-1 h-8 rounded-full text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                      style={{ backgroundColor: theme.blush, color: theme.primary }}
                    >
                      <Share2 className="w-3.5 h-3.5" />
                      <span>แชร์การ์ดนี้</span>
                    </button>
                    <a
                      href={shareUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="h-8 px-3 rounded-full text-xs font-semibold inline-flex items-center gap-1 bg-white"
                      style={{ border: `1px solid ${theme.border}`, color: theme.deep }}
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>เปิดดู</span>
                    </a>
                  </div>
                </>
              ) : (
                <p className="text-xs text-[#7C5266] bg-[#FFF9FB] border border-dashed rounded-xl px-3 py-3 leading-relaxed" style={{ borderColor: theme.border }}>
                  ยังไม่ได้บันทึกการ์ดลูกค้าค่ะ กรอกข้อมูลให้ครบแล้วกดปุ่ม <strong>“บันทึก &amp; สร้างลิงก์ส่งให้ลูกค้า”</strong> ด้านล่างก่อน แล้วลิงก์ของลูกค้าจะขึ้นตรงนี้อัตโนมัติ (ไม่ปนกับการ์ดตัวอย่าง)
                </p>
              )}
            </div>

            {/* Owner Account Badge */}
            <div
              className="rounded-3xl bg-white/95 p-5 flex flex-col gap-2.5"
              style={{ border: `1px solid ${theme.border}` }}
            >
              <h3 className="text-sm font-semibold text-[#3B1E2B]">บัญชีเจ้าของร้านที่เชื่อมต่อ</h3>
              <p className="font-mono text-xs text-[#7C5266] truncate">
                {ownerEmail || 'เข้าสู่ระบบแล้ว'}
              </p>
              <p className="text-[11px] text-[#7C5266]">
                เปิดหน้านี้ได้ด้วยการกดโลโก้ LOvESFF 3 ครั้ง หรือเปิด URL ต่อท้าย <span className="font-mono">?admin=1</span>
              </p>
              <button
                type="button"
                onClick={onSignOut}
                className="h-9 px-4 rounded-full bg-rose-50 text-rose-600 text-xs font-semibold cursor-pointer hover:bg-rose-100 transition-colors self-start"
              >
                ออกจากระบบเจ้าของร้าน
              </button>
            </div>

            {/* Saved List */}
            <div
              className="rounded-3xl bg-white/95 p-5 flex flex-col gap-2.5"
              style={{ border: `1px solid ${theme.border}` }}
            >
              <h3 className="text-sm font-semibold text-[#3B1E2B]">
                การ์ดที่บันทึกไว้ ({cards.length})
              </h3>
              {cards.map((item) => {
                const it = getMoodTheme(item.themeId);
                const itemUrl = buildShareCardUrl(item.slug);
                const isItemCopied = copiedSlug === item.slug;
                return (
                  <div
                    key={item.id}
                    className="rounded-xl px-3 py-2.5 flex flex-col gap-2"
                    style={{ backgroundColor: it.soft, border: `1px solid ${it.border}` }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#3B1E2B] truncate flex items-center gap-1.5">
                          <span>
                            {it.emoji} {item.partnerOne} &amp; {item.partnerTwo}
                          </span>
                          {item.isPreset && (
                            <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-white text-[#9F6A82] shrink-0">
                              ตัวอย่าง
                            </span>
                          )}
                        </p>
                        <p className="font-mono text-[11px] tabular-nums" style={{ color: it.primary }}>
                          PIN: {getPinCodeFromCard(item)}
                        </p>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        {!item.isPreset && (
                          <button
                            type="button"
                            onClick={() => onDeleteCard(item.id)}
                            aria-label="ลบการ์ด"
                            className="w-7 h-7 rounded-lg inline-flex items-center justify-center text-gray-400 hover:text-rose-600 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onPreviewCard(item)}
                          className="h-7 px-2.5 rounded-full text-[11px] font-semibold cursor-pointer bg-white"
                          style={{ color: it.primary }}
                        >
                          เปิดดู
                        </button>
                      </div>
                    </div>

                    {/* Per-card Copy & Share buttons for real customer cards */}
                    {!item.isPreset && (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleCopy(itemUrl, item.slug)}
                          className="flex-1 h-7 rounded-full text-white text-[11px] font-semibold inline-flex items-center justify-center gap-1 cursor-pointer"
                          style={{ background: it.btnGradient }}
                        >
                          {isItemCopied ? (
                            <Check className="w-3 h-3" />
                          ) : (
                            <Copy className="w-3 h-3" />
                          )}
                          <span>{isItemCopied ? 'คัดลอกแล้ว!' : 'คัดลอกลิงก์ลูกค้า'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleNativeShare(item)}
                          aria-label="แชร์การ์ดลูกค้า"
                          className="h-7 px-2.5 rounded-full bg-white text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                          style={{ color: it.primary, border: `1px solid ${it.border}` }}
                        >
                          <Share2 className="w-3 h-3" />
                          <span>แชร์</span>
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </aside>
        </div>
      </div>

      <TimelineBlockModal
        open={blockModalOpen}
        theme={theme}
        editingBlock={editingBlock}
        defaultDateLabel={getThaiShortDate(previewCard)}
        onClose={() => {
          setBlockModalOpen(false);
          setEditingBlock(null);
        }}
        onSave={(saved) => {
          setBlocks((prev) => {
            const exists = prev.some((b) => b.id === saved.id);
            return exists ? prev.map((b) => (b.id === saved.id ? saved : b)) : [...prev, saved];
          });
          setBlockModalOpen(false);
          setEditingBlock(null);
        }}
      />

      {/* Big Cute Save Success Modal with Copy Link Button */}
      {successModalOpen && lastSavedCard && shareUrl && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="สร้างการ์ดลูกค้าสำเร็จ"
          className="fixed inset-0 z-[85] flex items-center justify-center p-4 bg-[#3B1E2B]/45 backdrop-blur-sm"
          onClick={() => setSuccessModalOpen(false)}
        >
          <div
            className="animate-pop-in relative w-full max-w-md rounded-[32px] bg-[#FFFDFE] p-6 sm:p-7 shadow-2xl flex flex-col items-center text-center gap-4"
            style={{ border: `2px solid ${theme.border}` }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSuccessModalOpen(false)}
              aria-label="ปิด"
              className="absolute top-4 right-4 w-8 h-8 rounded-full inline-flex items-center justify-center text-[#9F6A82] hover:bg-black/5 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div
              className="w-14 h-14 rounded-full flex items-center justify-center shadow-sm"
              style={{ backgroundColor: theme.blush, color: theme.primary }}
            >
              <Heart className="w-7 h-7 animate-seal-pulse" fill="currentColor" />
            </div>

            <div>
              <h2 className="text-xl font-semibold text-[#3B1E2B]">
                สร้างการ์ดสำเร็จแล้ว! 💖
              </h2>
              <p className="text-sm text-[#7C5266] mt-1">
                การ์ดของ <strong>{lastSavedCard.partnerOne} &amp; {lastSavedCard.partnerTwo}</strong>{' '}
                (รหัส: <span className="font-mono font-semibold" style={{ color: theme.primary }}>{getPinCodeFromCard(lastSavedCard)}</span>)
              </p>
            </div>

            <div
              className="w-full rounded-2xl bg-[#FFF9FB] px-3.5 py-3 font-mono text-xs text-[#5E3A4B] break-all select-all"
              style={{ border: `1.5px dashed ${theme.border}` }}
            >
              {shareUrl}
            </div>

            <button
              type="button"
              onClick={() => handleCopy(shareUrl)}
              className="w-full h-12 rounded-full text-white text-sm font-semibold shadow-md inline-flex items-center justify-center gap-2 cursor-pointer hover:brightness-105 active:scale-[0.99]"
              style={{ background: theme.btnGradient }}
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? 'คัดลอกลิงก์เรียบร้อยแล้ว!' : 'คัดลอกลิงก์ส่งให้ลูกค้า'}</span>
            </button>

            <div className="w-full grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => handleNativeShare(lastSavedCard)}
                className="h-10 rounded-full text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                style={{ backgroundColor: theme.blush, color: theme.primary }}
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>แชร์เลย</span>
              </button>
              <a
                href={shareUrl}
                target="_blank"
                rel="noreferrer"
                className="h-10 rounded-full text-xs font-semibold inline-flex items-center justify-center gap-1.5 bg-white"
                style={{ border: `1.5px solid ${theme.border}`, color: theme.deep }}
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>เปิดดูการ์ด</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
