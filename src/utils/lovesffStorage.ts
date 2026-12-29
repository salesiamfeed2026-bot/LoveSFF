import { LoveCardProject, TimelineBlock } from '../types/lovesff';

const STORAGE_KEY = 'lovesff_cards_v2';

export const PRESET_CARDS: LoveCardProject[] = [
  {
    id: 'preset-mind-ton',
    slug: 'mind-ton-140224',
    partnerOne: 'น้องมายด์',
    partnerTwo: 'พี่ต้น',
    anniversaryDay: '14',
    anniversaryMonth: '02',
    anniversaryYear: '2024',
    themeId: 'love',
    sealStyle: 'heart',
    bgEffect: 'hearts',
    frameStyle: 'lace',
    cordCharm: 'heart',
    soundEnabled: true,
    bgmTrack: 'musicbox',
    decorIntensity: 'overflowing',
    showHeartWaves: true,
    cuteCursor: true,
    letterTitle: 'ถึง น้องมายด์ คนเก่งของพี่ต้น',
    letterBody:
      'สุขสันต์วันครบรอบนะคะ ขอบคุณที่เข้ามาเป็นความสบายใจและรอยยิ้มในทุกๆ วันของพี่ ไม่ว่าวันไหนจะเหนื่อยแค่ไหน แค่ได้คุยกับหนูก็หายเหนื่อยเลย\n\nสัญญาว่าจะจับมือกันแบบนี้ไปเรื่อยๆ ดูแลกันในทุกฤดู และสร้างความทรงจำน่ารักๆ ด้วยกันอีกเยอะๆ นะ รักมากๆ เลยค่ะ',
    letterSignature: 'รักเสมอ — พี่ต้น',
    finaleKicker: 'With All My Love, Forever',
    finaleVow: 'ขอบคุณที่เป็นความรักที่งดงามที่สุดในชีวิตของกันและกัน',
    createdAt: '2024-02-14T08:00:00.000Z',
    isPreset: true,
    blocks: [
      {
        id: 'b-milestone',
        type: 'milestone',
        title: 'นับวันแห่งความสุขของเรา',
        milestoneLabel: 'อยู่ข้างๆ กันมาแล้ว',
        milestoneSub: 'และจะรักเพิ่มขึ้นทุกๆ วันเลยนะ 💕',
      },
      {
        id: 'b-cafe',
        type: 'photo',
        title: 'เดทแรกที่คาเฟ่แถวอารีย์',
        dateLabel: '14 ก.พ. 2024',
        caption:
          'วันแรกที่เราตกลงเป็นแฟนกัน แสงแดดบ่ายวันนั้นอุ่นมาก และกาแฟแก้วนั้นก็หวานกว่าทุกวันเลยค่ะ',
        src: '/src/assets/images/memory_cafe_1798533977912.jpg',
      },
      {
        id: 'b-secret',
        type: 'secret',
        title: 'ความลับหลังก้อนเมฆ',
        dateLabel: '14 พ.ย. 2024',
        src: '/src/assets/images/memory_anniversary_cake_1798533979288.jpg',
        secretHint: 'ลองใช้นิ้วหรือเมาส์ขูดก้อนเมฆออกดูสิ มีเซอร์ไพรส์ซ่อนอยู่!',
        caption: 'เค้กสีชมพูก้อนเล็กๆ แต่อธิษฐานขอให้มีกันทุกปีเลยนะ',
      },
      {
        id: 'b-quiz',
        type: 'quiz',
        title: 'ทายใจกันหน่อย ✨',
        question: 'ทริปแรกที่เราไปเดินจับมือกันริมทะเลคือช่วงเวลาไหน?',
        options: ['เช้าตรู่', 'เที่ยงวัน', 'พระอาทิตย์ตก', 'ดึกมากแล้ว'],
        correctIndex: 2,
        quizSuccess: 'จำแม่นมากเลย! รางวัลคือพาไปเที่ยวอีกรอบนะ 💗',
      },
      {
        id: 'b-stack',
        type: 'polaroid_stack',
        title: 'กองโพลารอยด์ความสุขของเรา',
        stackPhotos: [
          {
            id: 'sp-1',
            src: '/src/assets/images/memory_beach_1798533978663.jpg',
            caption: 'เดินเล่นริมทะเลตอนพระอาทิตย์ตก',
          },
          {
            id: 'sp-2',
            src: '/src/assets/images/memory_picnic_1798533978705.jpg',
            caption: 'ปิกนิกวันเกิดในสวนด้วยกัน',
          },
          {
            id: 'sp-3',
            src: '/src/assets/images/memory_movie_1798533979485.jpg',
            caption: 'คืนฝนตก ดูหนังและป๊อปคอร์น',
          },
        ],
      },
      {
        id: 'b-coupon',
        type: 'coupon',
        title: 'คูปองพิเศษสำหรับหนู',
        couponTitle: 'คูปองตามใจ 1 วันเต็ม!',
        couponDesc: 'พาไปกินของอร่อยร้านที่อยากไป ดูหนัง ซื้อขนม และไม่บ่นสักคำเลย',
        couponCode: 'LOVE-1402',
      },
    ],
  },
];

function normalizeCard(raw: Partial<LoveCardProject> & { memories?: Array<{ id: string; title: string; dateLabel: string; caption: string; src: string }> }): LoveCardProject {
  const base = PRESET_CARDS[0];
  let blocks: TimelineBlock[] = Array.isArray(raw.blocks) ? raw.blocks : [];
  if (blocks.length === 0 && Array.isArray(raw.memories)) {
    blocks = raw.memories.map((m) => ({
      id: m.id,
      type: 'photo',
      title: m.title,
      dateLabel: m.dateLabel,
      caption: m.caption,
      src: m.src,
    }));
  }
  return {
    id: raw.id ?? `card-${Date.now()}`,
    slug: raw.slug ?? base.slug,
    partnerOne: raw.partnerOne ?? base.partnerOne,
    partnerTwo: raw.partnerTwo ?? base.partnerTwo,
    anniversaryDay: raw.anniversaryDay ?? base.anniversaryDay,
    anniversaryMonth: raw.anniversaryMonth ?? base.anniversaryMonth,
    anniversaryYear: raw.anniversaryYear ?? base.anniversaryYear,
    themeId: raw.themeId ?? 'love',
    sealStyle: raw.sealStyle ?? 'heart',
    bgEffect: raw.bgEffect ?? 'hearts',
    frameStyle: raw.frameStyle ?? 'lace',
    cordCharm: raw.cordCharm ?? 'heart',
    soundEnabled: raw.soundEnabled ?? true,
    bgmTrack: raw.bgmTrack ?? 'musicbox',
    decorIntensity: raw.decorIntensity ?? 'overflowing',
    showHeartWaves: raw.showHeartWaves ?? true,
    cuteCursor: raw.cuteCursor ?? true,
    blocks: blocks.length ? blocks : base.blocks,
    letterTitle: raw.letterTitle ?? base.letterTitle,
    letterBody: raw.letterBody ?? base.letterBody,
    letterSignature: raw.letterSignature ?? base.letterSignature,
    finaleKicker: raw.finaleKicker ?? base.finaleKicker,
    finaleVow: raw.finaleVow ?? base.finaleVow,
    createdAt: raw.createdAt ?? new Date().toISOString(),
    isPreset: raw.isPreset,
  };
}

export function loadLoveCards(): LoveCardProject[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY) ?? localStorage.getItem('lovesff_cards_v1');
    if (!raw) return PRESET_CARDS;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return PRESET_CARDS;
    return parsed.map(normalizeCard);
  } catch {
    return PRESET_CARDS;
  }
}

export function saveLoveCards(cards: LoveCardProject[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cards));
  } catch {
    // Ignore storage quota errors
  }
}

const OWNER_PIN_KEY = 'lovesff_owner_pin_v1';
export const DEFAULT_OWNER_PIN = '2026';

export function getOwnerPin(): string {
  try {
    const saved = localStorage.getItem(OWNER_PIN_KEY);
    if (saved && /^\d{4,6}$/.test(saved)) return saved;
  } catch {
    // ignore
  }
  return DEFAULT_OWNER_PIN;
}

export function saveOwnerPin(pin: string): void {
  try {
    localStorage.setItem(OWNER_PIN_KEY, pin);
  } catch {
    // ignore
  }
}

export function normalizeCustomSlug(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9_-]+/g, '')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
}

export function buildCardSlug(
  p1: string,
  p2: string,
  day: string,
  month: string,
  year: string,
): string {
  const base = normalizeCustomSlug(`${p1}-${p2}`);
  if (base.length >= 3) {
    return `${base}-${day}${month}${year.slice(-2)}`;
  }
  const rand = Math.random().toString(36).slice(2, 6);
  return `love-${day}${month}${year.slice(-2)}-${rand}`;
}

export function buildShareCardUrl(slug: string): string {
  return `${window.location.origin}${window.location.pathname}?c=${encodeURIComponent(slug)}&mode=guest`;
}

export function extractYouTubeEmbedUrl(rawUrl: string): string | null {
  if (!rawUrl) return null;
  const trimmed = rawUrl.trim();
  const match = trimmed.match(
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/)([A-Za-z0-9_-]{11})/,
  );
  return match?.[1] ? `https://www.youtube.com/embed/${match[1]}?rel=0` : null;
}

export function compressPhotoToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 720;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width >= height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(reader.result as string);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        let url = canvas.toDataURL('image/jpeg', 0.72);
        if (url.length > 260000) {
          url = canvas.toDataURL('image/jpeg', 0.55);
        }
        if (url.length > 330000) {
          url = canvas.toDataURL('image/jpeg', 0.42);
        }
        resolve(url);
      };
      img.onerror = () => reject(new Error('Invalid image'));
      img.src = reader.result as string;
    };
    reader.onerror = () => reject(new Error('Read error'));
    reader.readAsDataURL(file);
  });
}

export function readAudioToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (file.size > 460 * 1024) {
      reject(new Error('ไฟล์เสียงต้องมีขนาดไม่เกิน 450 KB เพื่อให้บันทึกออนไลน์ได้'));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error('ไม่สามารถอ่านไฟล์เสียงได้'));
    reader.readAsDataURL(file);
  });
}
