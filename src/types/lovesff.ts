export type Stage =
  | 'envelope'
  | 'lock'
  | 'memories'
  | 'letter'
  | 'finale'
  | 'studio';

export type ThemeId =
  | 'love'
  | 'anniversary'
  | 'birthday'
  | 'apology'
  | 'family'
  | 'friendship'
  | 'missing';

export type SealStyle = 'heart' | 'wax_gold' | 'bow';
export type BgEffectStyle = 'hearts' | 'petals' | 'stars';
export type FrameStyle = 'polaroid' | 'lace' | 'glass' | 'minimal';
export type CordCharmStyle = 'heart' | 'bow' | 'key';

export type TimelineBlockType =
  | 'photo'
  | 'note'
  | 'secret'
  | 'quiz'
  | 'polaroid_stack'
  | 'youtube'
  | 'voice'
  | 'milestone'
  | 'coupon';

export interface MoodTheme {
  id: ThemeId;
  nameTh: string;
  subtitleTh: string;
  emoji: string;
  swatches: [string, string, string];
  primary: string;
  deep: string;
  soft: string;
  border: string;
  blush: string;
  envTop: string;
  envLeft: string;
  envRight: string;
  envBottom: string;
  bgGradient: string;
  btnGradient: string;
  portalGradient: string;
  particleColors: string[];
}

export interface PolaroidPhoto {
  id: string;
  src: string;
  caption: string;
}

export interface TimelineBlock {
  id: string;
  type: TimelineBlockType;
  title: string;
  dateLabel?: string;
  // photo / note / secret
  src?: string;
  caption?: string;
  // secret
  secretHint?: string;
  // quiz
  question?: string;
  options?: [string, string, string, string];
  correctIndex?: number;
  quizSuccess?: string;
  // polaroid_stack
  stackPhotos?: PolaroidPhoto[];
  // youtube
  youtubeUrl?: string;
  // voice
  audioSrc?: string;
  audioDurationSec?: number;
  // milestone
  milestoneLabel?: string;
  milestoneSub?: string;
  // coupon
  couponTitle?: string;
  couponDesc?: string;
  couponCode?: string;
}

export type DecorIntensity = 'cozy' | 'overflowing';
export type BgmTrackId = 'musicbox' | 'piano' | 'dreamy' | 'off';

export interface LoveCardProject {
  id: string;
  slug: string;
  partnerOne: string;
  partnerTwo: string;
  anniversaryDay: string; // '01'..'31'
  anniversaryMonth: string; // '01'..'12'
  anniversaryYear: string; // '2024'
  // Visual customization options
  themeId: ThemeId;
  sealStyle: SealStyle;
  bgEffect: BgEffectStyle;
  frameStyle: FrameStyle;
  cordCharm: CordCharmStyle;
  soundEnabled: boolean;
  bgmTrack?: BgmTrackId;
  decorIntensity?: DecorIntensity;
  showHeartWaves?: boolean;
  cuteCursor?: boolean;
  // Content
  blocks: TimelineBlock[];
  letterTitle: string;
  letterBody: string;
  letterSignature: string;
  finaleKicker: string;
  finaleVow: string;
  createdAt: string;
  isPreset?: boolean;
}

export const THAI_MONTHS_FULL: { value: string; short: string; full: string }[] = [
  { value: '01', short: 'ม.ค.', full: 'มกราคม' },
  { value: '02', short: 'ก.พ.', full: 'กุมภาพันธ์' },
  { value: '03', short: 'มี.ค.', full: 'มีนาคม' },
  { value: '04', short: 'เม.ย.', full: 'เมษายน' },
  { value: '05', short: 'พ.ค.', full: 'พฤษภาคม' },
  { value: '06', short: 'มิ.ย.', full: 'มิถุนายน' },
  { value: '07', short: 'ก.ค.', full: 'กรกฎาคม' },
  { value: '08', short: 'ส.ค.', full: 'สิงหาคม' },
  { value: '09', short: 'ก.ย.', full: 'กันยายน' },
  { value: '10', short: 'ต.ค.', full: 'ตุลาคม' },
  { value: '11', short: 'พ.ย.', full: 'พฤศจิกายน' },
  { value: '12', short: 'ธ.ค.', full: 'ธันวาคม' },
];

export const DAYS_LIST = Array.from({ length: 31 }, (_, i) =>
  String(i + 1).padStart(2, '0'),
);

export const YEARS_LIST = ['2018', '2019', '2020', '2021', '2022', '2023', '2024', '2025', '2026'];

export function getPinCodeFromCard(card: LoveCardProject): string {
  return `${card.anniversaryDay}${card.anniversaryMonth}${card.anniversaryYear.slice(-2)}`;
}

export function getThaiFullDate(card: LoveCardProject): string {
  const m =
    THAI_MONTHS_FULL.find((item) => item.value === card.anniversaryMonth)?.full ??
    card.anniversaryMonth;
  return `${Number(card.anniversaryDay)} ${m} ${card.anniversaryYear}`;
}

export function getThaiShortDate(card: LoveCardProject): string {
  const m =
    THAI_MONTHS_FULL.find((item) => item.value === card.anniversaryMonth)?.short ??
    card.anniversaryMonth;
  return `${card.anniversaryDay} ${m} ${card.anniversaryYear}`;
}

export function getDaysTogether(card: LoveCardProject): number {
  const start = new Date(
    Number(card.anniversaryYear),
    Number(card.anniversaryMonth) - 1,
    Number(card.anniversaryDay),
  );
  const today = new Date();
  start.setHours(0, 0, 0, 0);
  today.setHours(0, 0, 0, 0);
  const diff = Math.floor((today.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
  return Math.max(1, diff);
}
