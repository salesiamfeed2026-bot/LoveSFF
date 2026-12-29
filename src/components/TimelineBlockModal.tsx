import { ChangeEvent, useEffect, useRef, useState } from 'react';
import { Check, Mic, Plus, Square, Trash2, X } from 'lucide-react';
import { TIMELINE_BLOCK_METAS } from '../data/loveThemes';
import {
  MoodTheme,
  PolaroidPhoto,
  TimelineBlock,
  TimelineBlockType,
} from '../types/lovesff';
import {
  compressPhotoToDataUrl,
  extractYouTubeEmbedUrl,
  readAudioToDataUrl,
} from '../utils/lovesffStorage';

interface TimelineBlockModalProps {
  open: boolean;
  theme: MoodTheme;
  editingBlock: TimelineBlock | null;
  defaultDateLabel: string;
  onClose: () => void;
  onSave: (block: TimelineBlock) => void;
}

export function TimelineBlockModal({
  open,
  theme,
  editingBlock,
  defaultDateLabel,
  onClose,
  onSave,
}: TimelineBlockModalProps) {
  const [type, setType] = useState<TimelineBlockType>('photo');
  const [title, setTitle] = useState('');
  const [dateLabel, setDateLabel] = useState(defaultDateLabel);
  const [src, setSrc] = useState('');
  const [caption, setCaption] = useState('');
  const [secretHint, setSecretHint] = useState('');
  const [question, setQuestion] = useState('');
  const [options, setOptions] = useState<[string, string, string, string]>([
    '',
    '',
    '',
    '',
  ]);
  const [correctIndex, setCorrectIndex] = useState(0);
  const [quizSuccess, setQuizSuccess] = useState('');
  const [stackPhotos, setStackPhotos] = useState<PolaroidPhoto[]>([]);
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [audioSrc, setAudioSrc] = useState('');
  const [milestoneLabel, setMilestoneLabel] = useState('อยู่ข้างๆ กันมาแล้ว');
  const [milestoneSub, setMilestoneSub] = useState('และจะรักเพิ่มขึ้นทุกๆ วันเลยนะ 💕');
  const [couponTitle, setCouponTitle] = useState('คูปองตามใจ 1 วันเต็ม!');
  const [couponDesc, setCouponDesc] = useState('พาไปกินของอร่อยและทำทุกอย่างที่อยากทำ');
  const [couponCode, setCouponCode] = useState('LOVE-YOU');
  const [errorMsg, setErrorMsg] = useState('');
  const [busy, setBusy] = useState(false);

  // Voice recording
  const [recording, setRecording] = useState(false);
  const [recSec, setRecSec] = useState(0);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const timerRef = useRef<number | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const cleanupRec = () => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      recorderRef.current.stop();
    }
    setRecording(false);
  };

  useEffect(() => {
    if (!open) {
      cleanupRec();
      return;
    }
    if (editingBlock) {
      setType(editingBlock.type);
      setTitle(editingBlock.title);
      setDateLabel(editingBlock.dateLabel ?? defaultDateLabel);
      setSrc(editingBlock.src ?? '');
      setCaption(editingBlock.caption ?? '');
      setSecretHint(editingBlock.secretHint ?? '');
      setQuestion(editingBlock.question ?? '');
      setOptions(
        editingBlock.options
          ? ([...editingBlock.options] as [string, string, string, string])
          : ['', '', '', ''],
      );
      setCorrectIndex(editingBlock.correctIndex ?? 0);
      setQuizSuccess(editingBlock.quizSuccess ?? '');
      setStackPhotos(editingBlock.stackPhotos ? [...editingBlock.stackPhotos] : []);
      setYoutubeUrl(editingBlock.youtubeUrl ?? '');
      setAudioSrc(editingBlock.audioSrc ?? '');
      setMilestoneLabel(editingBlock.milestoneLabel ?? 'อยู่ข้างๆ กันมาแล้ว');
      setMilestoneSub(editingBlock.milestoneSub ?? 'และจะรักเพิ่มขึ้นทุกๆ วันเลยนะ 💕');
      setCouponTitle(editingBlock.couponTitle ?? 'คูปองตามใจ 1 วันเต็ม!');
      setCouponDesc(editingBlock.couponDesc ?? '');
      setCouponCode(editingBlock.couponCode ?? 'LOVE-YOU');
    } else {
      setType('photo');
      setTitle('');
      setDateLabel(defaultDateLabel);
      setSrc('');
      setCaption('');
      setSecretHint('');
      setQuestion('');
      setOptions(['', '', '', '']);
      setCorrectIndex(0);
      setQuizSuccess('');
      setStackPhotos([]);
      setYoutubeUrl('');
      setAudioSrc('');
      setMilestoneLabel('อยู่ข้างๆ กันมาแล้ว');
      setMilestoneSub('และจะรักเพิ่มขึ้นทุกๆ วันเลยนะ 💕');
      setCouponTitle('คูปองตามใจ 1 วันเต็ม!');
      setCouponDesc('พาไปกินของอร่อยร้านที่อยากไปและไม่บ่นสักคำเลย');
      setCouponCode('LOVE-YOU');
    }
    setErrorMsg('');
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onEsc);
    return () => {
      window.removeEventListener('keydown', onEsc);
      cleanupRec();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, editingBlock]);

  if (!open) return null;

  const handlePhotoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    try {
      const url = await compressPhotoToDataUrl(file);
      setSrc(url);
      setErrorMsg('');
    } catch {
      setErrorMsg('ไม่สามารถโหลดรูปภาพได้');
    } finally {
      setBusy(false);
      e.target.value = '';
    }
  };

  const handleStackUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []).slice(
      0,
      Math.max(0, 5 - stackPhotos.length),
    );
    if (!files.length) return;
    setBusy(true);
    try {
      const encoded = await Promise.all(files.map(compressPhotoToDataUrl));
      setStackPhotos((prev) => [
        ...prev,
        ...encoded.map((img, i) => ({
          id: `sp-${Date.now()}-${i}`,
          src: img,
          caption: '',
        })),
      ]);
      setErrorMsg('');
    } finally {
      setBusy(false);
      e.target.value = '';
    }
  };

  const handleAudioUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const url = await readAudioToDataUrl(file);
      setAudioSrc(url);
      setErrorMsg('');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'อัปโหลดเสียงไม่สำเร็จ');
    } finally {
      e.target.value = '';
    }
  };

  const startRec = async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      setErrorMsg('เบราว์เซอร์นี้ไม่รองรับการอัดเสียง กรุณาอัปโหลดไฟล์แทน');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const rec = new MediaRecorder(stream);
      chunksRef.current = [];
      rec.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };
      rec.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        stream.getTracks().forEach((t) => t.stop());
        const reader = new FileReader();
        reader.onload = () => setAudioSrc(reader.result as string);
        reader.readAsDataURL(blob);
      };
      recorderRef.current = rec;
      rec.start();
      setRecording(true);
      setRecSec(0);
      timerRef.current = window.setInterval(() => {
        setRecSec((s) => {
          if (s + 1 >= 60) {
            cleanupRec();
            return 60;
          }
          return s + 1;
        });
      }, 1000);
    } catch {
      setErrorMsg('กรุณาอนุญาตการใช้ไมโครโฟนหรืออัปโหลดไฟล์เสียง');
    }
  };

  const handleSave = () => {
    setErrorMsg('');
    const id = editingBlock?.id ?? `blk-${Date.now()}`;
    const defaultMeta = TIMELINE_BLOCK_METAS.find((m) => m.type === type)!;
    const cleanTitle = title.trim() || defaultMeta.labelTh;

    if (type === 'photo' && !src) {
      setErrorMsg('กรุณาเลือกรูปภาพความทรงจำ');
      return;
    }
    if (type === 'note' && !caption.trim()) {
      setErrorMsg('กรุณาเขียนข้อความจากใจ');
      return;
    }
    if (type === 'secret' && !src) {
      setErrorMsg('กรุณาเลือกรูปภาพที่จะซ่อนใต้ก้อนเมฆ');
      return;
    }
    if (type === 'quiz' && (!question.trim() || options.some((o) => !o.trim()))) {
      setErrorMsg('กรุณากรอกคำถามและตัวเลือกให้ครบ 4 ข้อ');
      return;
    }
    if (type === 'polaroid_stack' && stackPhotos.length < 2) {
      setErrorMsg('กรุณาเพิ่มรูปอย่างน้อย 2 รูป (สูงสุด 5 รูป)');
      return;
    }
    if (type === 'youtube' && !extractYouTubeEmbedUrl(youtubeUrl)) {
      setErrorMsg('กรุณาวางลิงก์ YouTube ที่ถูกต้อง');
      return;
    }
    if (type === 'voice' && !audioSrc) {
      setErrorMsg('กรุณาบันทึกเสียงหรืออัปโหลดไฟล์เสียง');
      return;
    }

    onSave({
      id,
      type,
      title: cleanTitle,
      dateLabel: dateLabel.trim(),
      src: src || undefined,
      caption: caption.trim() || undefined,
      secretHint: secretHint.trim() || undefined,
      question: question.trim() || undefined,
      options:
        type === 'quiz'
          ? (options.map((o) => o.trim()) as [string, string, string, string])
          : undefined,
      correctIndex: type === 'quiz' ? correctIndex : undefined,
      quizSuccess: quizSuccess.trim() || undefined,
      stackPhotos: type === 'polaroid_stack' ? stackPhotos : undefined,
      youtubeUrl: youtubeUrl.trim() || undefined,
      audioSrc: audioSrc || undefined,
      milestoneLabel: milestoneLabel.trim() || undefined,
      milestoneSub: milestoneSub.trim() || undefined,
      couponTitle: couponTitle.trim() || undefined,
      couponDesc: couponDesc.trim() || undefined,
      couponCode: couponCode.trim() || undefined,
    });
  };

  const ytPreview = extractYouTubeEmbedUrl(youtubeUrl);

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 overflow-y-auto"
      style={{ background: theme.bgGradient }}
    >
      <div className="sticky top-0 z-10 px-4 sm:px-6 h-16 flex items-center justify-between bg-white/80 backdrop-blur-md border-b border-black/[0.05]">
        <h2 className="text-lg font-semibold" style={{ color: theme.primary }}>
          {editingBlock ? 'แก้ไขการ์ดความทรงจำ' : 'เพิ่มการ์ดความทรงจำใหม่'}
        </h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="ปิดหน้าต่าง"
          className="w-10 h-10 rounded-full bg-black/[0.05] hover:bg-black/[0.1] inline-flex items-center justify-center cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-7 pb-20 flex flex-col gap-6">
        {/* 3x3 Cute Block Type Grid */}
        <section className="flex flex-col gap-2.5">
          <span className="text-sm font-semibold text-[#3B1E2B]">
            เลือกรูปแบบการ์ด (9 แบบ)
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {TIMELINE_BLOCK_METAS.map((meta) => {
              const active = meta.type === type;
              return (
                <button
                  key={meta.type}
                  type="button"
                  onClick={() => {
                    setType(meta.type);
                    setErrorMsg('');
                  }}
                  className="text-left rounded-2xl p-3.5 transition-all cursor-pointer"
                  style={{
                    backgroundColor: active ? theme.soft : 'rgba(255,255,255,0.75)',
                    border: active
                      ? `2px solid ${theme.primary}`
                      : `1px solid ${theme.border}`,
                  }}
                >
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="text-lg leading-none" aria-hidden="true">
                      {meta.emoji}
                    </span>
                    <span
                      className="text-sm font-semibold"
                      style={{ color: active ? theme.primary : '#3B1E2B' }}
                    >
                      {meta.labelTh}
                    </span>
                  </div>
                  <p className="font-body text-xs text-[#7C5266] leading-snug">
                    {meta.descTh}
                  </p>
                </button>
              );
            })}
          </div>
        </section>

        {/* Title & Date */}
        {type !== 'coupon' && type !== 'milestone' && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="sm:col-span-2 flex flex-col gap-1">
              <span className="text-xs font-semibold text-[#7C5266]">ชื่อการ์ด</span>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="เช่น เดทแรกที่คาเฟ่"
                className="h-12 px-4 rounded-2xl bg-white text-[15px] text-[#3B1E2B] focus:outline-none"
                style={{ border: `1.5px solid ${theme.border}` }}
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold text-[#7C5266]">วันที่</span>
              <input
                type="text"
                value={dateLabel}
                onChange={(e) => setDateLabel(e.target.value)}
                placeholder="14 ก.พ. 2024"
                className="h-12 px-3.5 rounded-2xl bg-white text-sm font-mono text-[#3B1E2B] focus:outline-none"
                style={{ border: `1.5px solid ${theme.border}` }}
              />
            </label>
          </div>
        )}

        {/* Editors per type */}
        {(type === 'photo' || type === 'secret') && (
          <div className="flex flex-col gap-3.5">
            <label
              className="px-4 py-3.5 rounded-2xl bg-white flex items-center gap-3 cursor-pointer"
              style={{ border: `1.5px solid ${theme.border}` }}
            >
              <span
                className="px-4 py-1.5 rounded-full text-xs font-semibold shrink-0"
                style={{ backgroundColor: theme.blush, color: theme.primary }}
              >
                {busy ? 'กำลังโหลด...' : 'Choose File'}
              </span>
              <span className="text-sm text-[#7C5266] truncate">
                {src ? 'เลือกรูปภาพแล้ว' : 'ยังไม่ได้เลือกรูปภาพ'}
              </span>
              <input type="file" accept="image/*" onChange={handlePhotoUpload} className="sr-only" />
            </label>
            {src && (
              <img
                src={src}
                alt="ตัวอย่าง"
                className="w-full max-h-56 object-cover rounded-2xl border border-black/[0.06]"
              />
            )}
            {type === 'secret' && (
              <input
                type="text"
                value={secretHint}
                onChange={(e) => setSecretHint(e.target.value)}
                placeholder="คำใบ้บนก้อนเมฆ เช่น ลองขูดดูสิ!"
                className="h-12 px-4 rounded-2xl bg-white text-[15px] focus:outline-none"
                style={{ border: `1.5px solid ${theme.border}` }}
              />
            )}
            <textarea
              rows={3}
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="ข้อความใต้รูปภาพ..."
              className="p-4 rounded-2xl bg-white font-body text-[15px] focus:outline-none"
              style={{ border: `1.5px solid ${theme.border}` }}
            />
          </div>
        )}

        {type === 'note' && (
          <textarea
            rows={5}
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="เขียนข้อความน่ารักๆ จากใจ..."
            className="p-4 rounded-2xl bg-white font-body text-[15px] leading-relaxed focus:outline-none"
            style={{ border: `1.5px solid ${theme.border}` }}
          />
        )}

        {type === 'quiz' && (
          <div className="flex flex-col gap-3">
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="คำถาม เช่น เดทแรกของเราไปที่ไหน?"
              className="h-12 px-4 rounded-2xl bg-white text-[15px] focus:outline-none"
              style={{ border: `1.5px solid ${theme.border}` }}
            />
            {options.map((opt, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setCorrectIndex(idx)}
                  className="w-9 h-9 rounded-full shrink-0 inline-flex items-center justify-center cursor-pointer"
                  style={{
                    backgroundColor: correctIndex === idx ? theme.primary : '#FFFFFF',
                    border: correctIndex === idx ? 'none' : `1.5px solid ${theme.border}`,
                    color: correctIndex === idx ? '#FFFFFF' : '#9CA3AF',
                  }}
                >
                  {correctIndex === idx ? <Check className="w-4 h-4" /> : idx + 1}
                </button>
                <input
                  type="text"
                  value={opt}
                  onChange={(e) => {
                    const next = [...options] as [string, string, string, string];
                    next[idx] = e.target.value;
                    setOptions(next);
                  }}
                  placeholder={`ตัวเลือกที่ ${idx + 1}`}
                  className="flex-1 h-11 px-3.5 rounded-xl bg-white text-sm focus:outline-none"
                  style={{ border: `1px solid ${theme.border}` }}
                />
              </div>
            ))}
            <input
              type="text"
              value={quizSuccess}
              onChange={(e) => setQuizSuccess(e.target.value)}
              placeholder="ข้อความเมื่อตอบถูก เช่น เก่งมากเลย!"
              className="h-11 px-4 rounded-xl bg-white text-sm focus:outline-none"
              style={{ border: `1px solid ${theme.border}` }}
            />
          </div>
        )}

        {type === 'polaroid_stack' && (
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-[#3B1E2B]">
                รูปในกอง ({stackPhotos.length}/5 รูป)
              </span>
              {stackPhotos.length < 5 && (
                <label
                  className="px-3.5 py-1.5 rounded-full text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                  style={{ backgroundColor: theme.blush, color: theme.primary }}
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>เพิ่มรูป</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleStackUpload}
                    className="sr-only"
                  />
                </label>
              )}
            </div>
            {stackPhotos.map((sp, i) => (
              <div key={sp.id} className="rounded-xl bg-white p-2.5 flex items-center gap-2.5 border border-black/[0.06]">
                <img src={sp.src} alt={`รูป ${i + 1}`} className="w-14 h-14 rounded-lg object-cover shrink-0" />
                <input
                  type="text"
                  value={sp.caption}
                  onChange={(e) =>
                    setStackPhotos((prev) =>
                      prev.map((p) => (p.id === sp.id ? { ...p, caption: e.target.value } : p)),
                    )
                  }
                  placeholder={`คำบรรยายรูปที่ ${i + 1}`}
                  className="flex-1 h-10 px-3 rounded-lg bg-[#FFF8FB] text-sm"
                />
                <button
                  type="button"
                  onClick={() => setStackPhotos((prev) => prev.filter((p) => p.id !== sp.id))}
                  className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-gray-400 hover:text-rose-600 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}

        {type === 'youtube' && (
          <div className="flex flex-col gap-3">
            <input
              type="url"
              value={youtubeUrl}
              onChange={(e) => setYoutubeUrl(e.target.value)}
              placeholder="https://youtu.be/... หรือ https://www.youtube.com/watch?v=..."
              className="h-12 px-4 rounded-2xl bg-white text-sm focus:outline-none"
              style={{ border: `1.5px solid ${theme.border}` }}
            />
            {ytPreview && (
              <div className="aspect-video rounded-2xl overflow-hidden bg-black">
                <iframe src={ytPreview} title="Preview" className="w-full h-full" allowFullScreen />
              </div>
            )}
            <input
              type="text"
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="คำบรรยายเพลง..."
              className="h-11 px-4 rounded-xl bg-white text-sm focus:outline-none"
              style={{ border: `1px solid ${theme.border}` }}
            />
          </div>
        )}

        {type === 'voice' && (
          <div className="rounded-2xl bg-white p-5 flex flex-col items-center gap-3 border border-black/[0.06]">
            <button
              type="button"
              onClick={recording ? cleanupRec : startRec}
              className="w-16 h-16 rounded-full text-white inline-flex items-center justify-center shadow-md cursor-pointer"
              style={{ background: recording ? '#DC2626' : theme.btnGradient }}
            >
              {recording ? <Square className="w-6 h-6" fill="currentColor" /> : <Mic className="w-7 h-7" />}
            </button>
            <span className="text-sm text-[#7C5266] tabular-nums">
              {recording ? `กำลังอัดเสียง ${recSec}s / 60s` : 'แตะเพื่ออัดเสียง หรืออัปโหลดไฟล์ด้านล่าง'}
            </span>
            <label
              className="px-4 py-1.5 rounded-full text-xs font-semibold cursor-pointer"
              style={{ backgroundColor: theme.blush, color: theme.primary }}
            >
              <span>เลือกไฟล์เสียง</span>
              <input type="file" accept="audio/*" onChange={handleAudioUpload} className="sr-only" />
            </label>
            {audioSrc && <audio controls src={audioSrc} className="w-full mt-1" />}
            <input
              type="text"
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="คำบรรยายสั้นๆ..."
              className="w-full h-11 px-3.5 rounded-xl bg-[#FFF8FB] text-sm"
            />
          </div>
        )}

        {type === 'milestone' && (
          <div className="flex flex-col gap-3">
            <input
              type="text"
              value={milestoneLabel}
              onChange={(e) => setMilestoneLabel(e.target.value)}
              placeholder="ข้อความเหนือตัวเลข เช่น อยู่ข้างๆ กันมาแล้ว"
              className="h-12 px-4 rounded-2xl bg-white text-sm focus:outline-none"
              style={{ border: `1.5px solid ${theme.border}` }}
            />
            <input
              type="text"
              value={milestoneSub}
              onChange={(e) => setMilestoneSub(e.target.value)}
              placeholder="ข้อความใต้ตัวเลข"
              className="h-12 px-4 rounded-2xl bg-white text-sm focus:outline-none"
              style={{ border: `1.5px solid ${theme.border}` }}
            />
          </div>
        )}

        {type === 'coupon' && (
          <div className="flex flex-col gap-3">
            <input
              type="text"
              value={couponTitle}
              onChange={(e) => setCouponTitle(e.target.value)}
              placeholder="ชื่อคูปอง เช่น คูปองกินชาบูฟรี 1 มื้อ"
              className="h-12 px-4 rounded-2xl bg-white text-sm focus:outline-none"
              style={{ border: `1.5px solid ${theme.border}` }}
            />
            <input
              type="text"
              value={couponDesc}
              onChange={(e) => setCouponDesc(e.target.value)}
              placeholder="รายละเอียดเงื่อนไขน่ารักๆ"
              className="h-12 px-4 rounded-2xl bg-white text-sm focus:outline-none"
              style={{ border: `1.5px solid ${theme.border}` }}
            />
            <input
              type="text"
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value)}
              placeholder="รหัสคูปอง เช่น LOVE-1402"
              className="h-12 px-4 rounded-2xl bg-white text-sm font-mono focus:outline-none"
              style={{ border: `1.5px solid ${theme.border}` }}
            />
          </div>
        )}

        {errorMsg && (
          <p className="rounded-xl bg-rose-100 text-rose-800 px-4 py-2.5 text-sm font-medium">
            {errorMsg}
          </p>
        )}

        <div className="grid grid-cols-2 gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="h-12 rounded-full bg-white text-sm font-semibold cursor-pointer"
            style={{ border: `1.5px solid ${theme.border}`, color: theme.primary }}
          >
            ยกเลิก
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="h-12 rounded-full text-white text-sm font-semibold shadow-md cursor-pointer"
            style={{ background: theme.btnGradient }}
          >
            {editingBlock ? 'บันทึกการแก้ไข' : 'เพิ่มลงไทม์ไลน์'}
          </button>
        </div>
      </div>
    </div>
  );
}
