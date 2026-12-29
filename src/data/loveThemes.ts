import {
  BgEffectStyle,
  CordCharmStyle,
  FrameStyle,
  MoodTheme,
  SealStyle,
  ThemeId,
  TimelineBlockType,
} from '../types/lovesff';

export const MOOD_THEMES: MoodTheme[] = [
  {
    id: 'love',
    nameTh: 'ชมพูความรัก',
    subtitleTh: 'หวานใส น่ารัก โรแมนติก',
    emoji: '💕',
    swatches: ['#FF78AC', '#E11D64', '#FFC7DC'],
    primary: '#E11D64',
    deep: '#9D174D',
    soft: '#FFF0F6',
    border: '#FFC2D8',
    blush: '#FFE3EE',
    envTop: '#FFF0F6',
    envLeft: '#FFE0EC',
    envRight: '#FFD4E5',
    envBottom: '#FFC4DC',
    bgGradient:
      'linear-gradient(165deg, #FFF5F9 0%, #FFE6F1 45%, #FFF1F6 75%, #FFF8EE 100%)',
    btnGradient: 'linear-gradient(135deg, #FF70A6 0%, #E11D64 100%)',
    portalGradient:
      'radial-gradient(circle, #FFFFFF 0%, #FFF7DC 25%, #FFD1E3 56%, rgba(255,92,151,0.92) 100%)',
    particleColors: ['#FF85B3', '#FFB3CF', '#FF5C97', '#FCD5E5', '#F472B6', '#FB7185'],
  },
  {
    id: 'anniversary',
    nameTh: 'แชมเปญวันครบรอบ',
    subtitleTh: 'อบอุ่น หรูหรา ทรงคุณค่า',
    emoji: '💍',
    swatches: ['#D4AF6A', '#9A7434', '#F5E7C6'],
    primary: '#A17B36',
    deep: '#6E501C',
    soft: '#FCF7EC',
    border: '#E9D6AE',
    blush: '#F6EBD2',
    envTop: '#FFFDF7',
    envLeft: '#F7ECD3',
    envRight: '#F2E3BF',
    envBottom: '#EAD4A4',
    bgGradient:
      'linear-gradient(165deg, #FFFDF7 0%, #F8EFE0 48%, #FDF9F0 78%, #FFF5EA 100%)',
    btnGradient: 'linear-gradient(135deg, #D8B468 0%, #9E7329 100%)',
    portalGradient:
      'radial-gradient(circle, #FFFFFF 0%, #FFF5D4 28%, #F2DCAA 58%, rgba(196,154,75,0.92) 100%)',
    particleColors: ['#E6C67E', '#F3DFB1', '#D4A854', '#FCECC9', '#C99846'],
  },
  {
    id: 'birthday',
    nameTh: 'พีชวันเกิด',
    subtitleTh: 'สดใส สนุกสนาน เฉลิมฉลอง',
    emoji: '🎂',
    swatches: ['#FF9B6A', '#E85A2A', '#FFDCC7'],
    primary: '#EA5D2C',
    deep: '#9A3412',
    soft: '#FFF4ED',
    border: '#FDCDB2',
    blush: '#FFE7D9',
    envTop: '#FFF7F2',
    envLeft: '#FFE8D9',
    envRight: '#FFDAC4',
    envBottom: '#FFCBB0',
    bgGradient:
      'linear-gradient(165deg, #FFF9F4 0%, #FFECDF 48%, #FFF4EC 78%, #FFF9E6 100%)',
    btnGradient: 'linear-gradient(135deg, #FF945E 0%, #E04B1B 100%)',
    portalGradient:
      'radial-gradient(circle, #FFFFFF 0%, #FFF2D1 28%, #FFD2B8 58%, rgba(249,115,22,0.9) 100%)',
    particleColors: ['#FF9B6A', '#FFC3A1', '#FB923C', '#FDE08D', '#F97316'],
  },
  {
    id: 'apology',
    nameTh: 'ลาเวนเดอร์ขอโทษ/ง้อ',
    subtitleTh: 'จริงใจ อ่อนโยน ละมุน',
    emoji: '🌷',
    swatches: ['#A78BFA', '#6D4AC7', '#E5DCFD'],
    primary: '#7451CC',
    deep: '#4C3294',
    soft: '#F6F3FE',
    border: '#D9CCFA',
    blush: '#ECE6FD',
    envTop: '#F9F7FF',
    envLeft: '#ECE6FD',
    envRight: '#E2D8FB',
    envBottom: '#D5C7F8',
    bgGradient:
      'linear-gradient(165deg, #FAF8FF 0%, #EFE9FE 48%, #F8F5FF 78%, #FFF2FA 100%)',
    btnGradient: 'linear-gradient(135deg, #A78BFA 0%, #6B46C1 100%)',
    portalGradient:
      'radial-gradient(circle, #FFFFFF 0%, #F3E8FF 28%, #D8C7FC 58%, rgba(139,92,246,0.9) 100%)',
    particleColors: ['#C4B5FD', '#A78BFA', '#E9D5FF', '#F5B5E8', '#8B5CF6'],
  },
  {
    id: 'family',
    nameTh: 'ฟ้าครอบครัว',
    subtitleTh: 'อบอุ่น สบายใจ ซาบซึ้ง',
    emoji: '💙',
    swatches: ['#60A5FA', '#2563EB', '#CBE2FF'],
    primary: '#2E6FE0',
    deep: '#1E40AF',
    soft: '#F0F6FF',
    border: '#BDD8FC',
    blush: '#DFECFF',
    envTop: '#F4F8FF',
    envLeft: '#E1EEFF',
    envRight: '#D1E4FE',
    envBottom: '#C0D9FD',
    bgGradient:
      'linear-gradient(165deg, #F5F9FF 0%, #E4F0FF 48%, #F2F7FF 78%, #FFF6F9 100%)',
    btnGradient: 'linear-gradient(135deg, #60A5FA 0%, #2563EB 100%)',
    portalGradient:
      'radial-gradient(circle, #FFFFFF 0%, #E0F2FE 28%, #BAE6FD 58%, rgba(59,130,246,0.9) 100%)',
    particleColors: ['#93C5FD', '#60A5FA', '#BFDBFE', '#7DD3FC', '#3B82F6'],
  },
  {
    id: 'friendship',
    nameTh: 'มินต์มิตรภาพ',
    subtitleTh: 'สดใส น่ารัก ยิ้มกว้าง',
    emoji: '🌿',
    swatches: ['#4ADE80', '#16A34A', '#C3F5D4'],
    primary: '#1E9E52',
    deep: '#166534',
    soft: '#EEFCF3',
    border: '#B5EAC8',
    blush: '#D9F6E4',
    envTop: '#F2FDF6',
    envLeft: '#DCF8E7',
    envRight: '#CAF2DA',
    envBottom: '#B5EAC9',
    bgGradient:
      'linear-gradient(165deg, #F4FDF8 0%, #E2F8EB 48%, #F1FBF5 78%, #FFFBE8 100%)',
    btnGradient: 'linear-gradient(135deg, #4ADE80 0%, #15803D 100%)',
    portalGradient:
      'radial-gradient(circle, #FFFFFF 0%, #DCFCE7 28%, #BBF7D0 58%, rgba(34,197,94,0.88) 100%)',
    particleColors: ['#86EFAC', '#4ADE80', '#BBF7D0', '#6EE7B7', '#FDE68A'],
  },
  {
    id: 'missing',
    nameTh: 'สกายคิดถึง/ไกลกัน',
    subtitleTh: 'อ่อนหวาน คิดถึงทุกคืน',
    emoji: '✈️',
    swatches: ['#6BA3C4', '#2F6E94', '#C5E0EE'],
    primary: '#3578A0',
    deep: '#1F4E6B',
    soft: '#F0F7FA',
    border: '#BDD8E7',
    blush: '#DEEEF6',
    envTop: '#F4F9FC',
    envLeft: '#E0EFF7',
    envRight: '#CEE5F2',
    envBottom: '#BBD9EB',
    bgGradient:
      'linear-gradient(165deg, #F4F9FC 0%, #E2EFF7 48%, #F2F7FB 78%, #F9F2F8 100%)',
    btnGradient: 'linear-gradient(135deg, #74B1D4 0%, #2C6E94 100%)',
    portalGradient:
      'radial-gradient(circle, #FFFFFF 0%, #E0F2FE 28%, #C3E1F2 58%, rgba(56,125,168,0.9) 100%)',
    particleColors: ['#A5D2EB', '#74B1D4', '#CAE5F4', '#E0B8DC', '#5293B8'],
  },
];

export function getMoodTheme(id: ThemeId): MoodTheme {
  return MOOD_THEMES.find((t) => t.id === id) ?? MOOD_THEMES[0];
}

export const SEAL_STYLES: { id: SealStyle; labelTh: string; emoji: string; descTh: string }[] = [
  { id: 'heart', labelTh: 'สติ๊กเกอร์หัวใจ', emoji: '💖', descTh: 'น่ารักสดใส' },
  { id: 'wax_gold', labelTh: 'ครั่งทองโบราณ', emoji: '🏵️', descTh: 'หรูหราอบอุ่น' },
  { id: 'bow', labelTh: 'โบว์ซาติน', emoji: '🎀', descTh: 'หวานคาวาอี้' },
];

export const BG_EFFECT_STYLES: { id: BgEffectStyle; labelTh: string; emoji: string; descTh: string }[] = [
  { id: 'hearts', labelTh: 'หัวใจลอยฟุ้ง', emoji: '💗', descTh: 'โรแมนติกจัดเต็ม' },
  { id: 'petals', labelTh: 'กลีบซากุระร่วง', emoji: '🌸', descTh: 'ละมุนชวนฝัน' },
  { id: 'stars', labelTh: 'ดาวระยิบระยับ', emoji: '✨', descTh: 'ฟุ้งๆ น่าหลงใหล' },
];

export const FRAME_STYLES: { id: FrameStyle; labelTh: string; emoji: string; descTh: string }[] = [
  { id: 'polaroid', labelTh: 'โพลารอยด์เทปหัวใจ', emoji: '📸', descTh: 'เอียงนิดๆ น่ารัก' },
  { id: 'lace', labelTh: 'ขอบลูกไม้หวาน', emoji: '🤍', descTh: 'เส้นประโรแมนติก' },
  { id: 'glass', labelTh: 'การ์ดกระจกใส', emoji: '🫧', descTh: 'นุ่มฟูโมเดิร์น' },
  { id: 'minimal', labelTh: 'มินิมอลคลีน', emoji: '🪞', descTh: 'เรียบหรูสบายตา' },
];

export const CORD_CHARM_STYLES: { id: CordCharmStyle; labelTh: string; emoji: string; descTh: string }[] = [
  { id: 'heart', labelTh: 'จี้หัวใจชมพู', emoji: '💗', descTh: 'น่ารักคลาสสิก' },
  { id: 'bow', labelTh: 'จี้โบว์หวาน', emoji: '🎀', descTh: 'สไตล์เจ้าหญิง' },
  { id: 'key', labelTh: 'จี้กุญแจทอง', emoji: '🗝️', descTh: 'ไขสู่ใจเธอ' },
];

export const TIMELINE_BLOCK_METAS: {
  type: TimelineBlockType;
  labelTh: string;
  descTh: string;
  emoji: string;
}[] = [
  { type: 'photo', labelTh: 'รูปภาพ + ข้อความ', descTh: 'การ์ดความทรงจำพร้อมรูปและคำบรรยาย', emoji: '📸' },
  { type: 'note', labelTh: 'ข้อความจากใจ', descTh: 'การ์ดโน้ตน่ารักเขียนความรู้สึก', emoji: '💌' },
  { type: 'secret', labelTh: 'ความลับในก้อนเมฆ', descTh: 'ซ่อนรูปไว้ให้คนพิเศษขูดเปิดดู', emoji: '☁️' },
  { type: 'quiz', labelTh: 'คำถามทายใจ', descTh: 'สร้างคำถามน่ารักๆ พร้อม 4 ตัวเลือก', emoji: '🎯' },
  { type: 'polaroid_stack', labelTh: 'กองโพลารอยด์', descTh: 'รวมรูป 2–5 รูป แตะดึงสลับดูได้', emoji: '🗂️' },
  { type: 'youtube', labelTh: 'เพลง / YouTube', descTh: 'แนบเพลงความหมายดีๆ ให้เปิดฟัง', emoji: '🎵' },
  { type: 'voice', labelTh: 'ข้อความเสียง', descTh: 'อัดเสียงสดหรืออัปโหลดไฟล์เสียง', emoji: '🎙️' },
  { type: 'milestone', labelTh: 'การ์ดนับวันรัก', descTh: 'แสดงจำนวนวันที่อยู่ด้วยกันสุดซึ้ง', emoji: '📅' },
  { type: 'coupon', labelTh: 'คูปองความรัก', descTh: 'การ์ดคูปองให้กดรับสิทธิ์ได้จริง!', emoji: '🎟️' },
];

export function getBlockMeta(type: TimelineBlockType) {
  return TIMELINE_BLOCK_METAS.find((m) => m.type === type) ?? TIMELINE_BLOCK_METAS[0];
}
