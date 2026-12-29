import { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  where,
  writeBatch,
} from 'firebase/firestore';
import { OperationType, db, handleFirestoreError } from '../lib/firebase';
import {
  BgEffectStyle,
  BgmTrackId,
  CordCharmStyle,
  DecorIntensity,
  FrameStyle,
  LoveCardProject,
  PolaroidPhoto,
  SealStyle,
  ThemeId,
  TimelineBlock,
  TimelineBlockType,
} from '../types/lovesff';

export const OWNER_EMAIL = 'salesiamfeed2026@gmail.com';

const VALID_ID_REGEX = /^[a-zA-Z0-9_-]+$/;
const ALLOWED_THEMES: ThemeId[] = [
  'love',
  'anniversary',
  'birthday',
  'apology',
  'family',
  'friendship',
  'missing',
];
const ALLOWED_SEALS: SealStyle[] = ['heart', 'wax_gold', 'bow'];
const ALLOWED_EFFECTS: BgEffectStyle[] = ['hearts', 'petals', 'stars'];
const ALLOWED_BGM: BgmTrackId[] = ['musicbox', 'piano', 'dreamy', 'off'];
const ALLOWED_FRAMES: FrameStyle[] = ['polaroid', 'lace', 'glass', 'minimal'];
const ALLOWED_CHARMS: CordCharmStyle[] = ['heart', 'bow', 'key'];
const ALLOWED_INTENSITY: DecorIntensity[] = ['cozy', 'overflowing'];
const ALLOWED_BLOCK_TYPES: TimelineBlockType[] = [
  'photo',
  'note',
  'secret',
  'quiz',
  'polaroid_stack',
  'youtube',
  'voice',
  'milestone',
  'coupon',
];

export function isOwnerAccount(user: User | null): boolean {
  return Boolean(
    user &&
      user.emailVerified &&
      user.email?.toLowerCase() === OWNER_EMAIL.toLowerCase(),
  );
}

function sanitizeId(raw: string, fallback: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '');
  if (cleaned.length >= 1 && cleaned.length <= 120 && VALID_ID_REGEX.test(cleaned)) {
    return cleaned;
  }
  return fallback;
}

function clampStr(val: string | undefined, maxLen: number): string {
  if (!val) return '';
  return String(val).slice(0, maxLen);
}

function mapBlockFromDoc(raw: Record<string, unknown>, id: string): TimelineBlock {
  const blockType = ALLOWED_BLOCK_TYPES.includes(raw.type as TimelineBlockType)
    ? (raw.type as TimelineBlockType)
    : 'note';

  const block: TimelineBlock = {
    id,
    type: blockType,
    title: typeof raw.title === 'string' ? raw.title : 'ความทรงจำ',
  };

  if (typeof raw.dateLabel === 'string') block.dateLabel = raw.dateLabel;
  if (typeof raw.src === 'string') block.src = raw.src;
  if (typeof raw.caption === 'string') block.caption = raw.caption;
  if (typeof raw.secretHint === 'string') block.secretHint = raw.secretHint;
  if (typeof raw.question === 'string') block.question = raw.question;
  if (Array.isArray(raw.options) && raw.options.length === 4) {
    block.options = [
      String(raw.options[0] ?? ''),
      String(raw.options[1] ?? ''),
      String(raw.options[2] ?? ''),
      String(raw.options[3] ?? ''),
    ];
  }
  if (typeof raw.correctIndex === 'number') block.correctIndex = raw.correctIndex;
  if (typeof raw.quizSuccess === 'string') block.quizSuccess = raw.quizSuccess;
  if (Array.isArray(raw.stackPhotos)) {
    block.stackPhotos = raw.stackPhotos.slice(0, 5).map((p, idx) => {
      const item = p as Partial<PolaroidPhoto>;
      return {
        id: typeof item.id === 'string' ? item.id : `sp-${idx}`,
        src: typeof item.src === 'string' ? item.src : '',
        caption: typeof item.caption === 'string' ? item.caption : '',
      };
    });
  }
  if (typeof raw.youtubeUrl === 'string') block.youtubeUrl = raw.youtubeUrl;
  if (typeof raw.audioSrc === 'string') block.audioSrc = raw.audioSrc;
  if (typeof raw.audioDurationSec === 'number') block.audioDurationSec = raw.audioDurationSec;
  if (typeof raw.milestoneLabel === 'string') block.milestoneLabel = raw.milestoneLabel;
  if (typeof raw.milestoneSub === 'string') block.milestoneSub = raw.milestoneSub;
  if (typeof raw.couponTitle === 'string') block.couponTitle = raw.couponTitle;
  if (typeof raw.couponDesc === 'string') block.couponDesc = raw.couponDesc;
  if (typeof raw.couponCode === 'string') block.couponCode = raw.couponCode;

  return block;
}

function mapCardFromDoc(
  raw: Record<string, unknown>,
  slug: string,
  blocks: TimelineBlock[],
): LoveCardProject {
  const createdVal = raw.createdAt as { toDate?: () => Date } | string | undefined;
  const createdAt =
    typeof createdVal === 'object' && createdVal?.toDate
      ? createdVal.toDate().toISOString()
      : typeof createdVal === 'string'
        ? createdVal
        : new Date().toISOString();

  return {
    id: slug,
    slug,
    partnerOne: typeof raw.partnerOne === 'string' ? raw.partnerOne : 'น้องมายด์',
    partnerTwo: typeof raw.partnerTwo === 'string' ? raw.partnerTwo : 'พี่ต้น',
    anniversaryDay: typeof raw.anniversaryDay === 'string' ? raw.anniversaryDay : '14',
    anniversaryMonth: typeof raw.anniversaryMonth === 'string' ? raw.anniversaryMonth : '02',
    anniversaryYear: typeof raw.anniversaryYear === 'string' ? raw.anniversaryYear : '2024',
    themeId: ALLOWED_THEMES.includes(raw.themeId as ThemeId)
      ? (raw.themeId as ThemeId)
      : 'love',
    sealStyle: ALLOWED_SEALS.includes(raw.sealStyle as SealStyle)
      ? (raw.sealStyle as SealStyle)
      : 'heart',
    bgEffect: ALLOWED_EFFECTS.includes(raw.bgEffect as BgEffectStyle)
      ? (raw.bgEffect as BgEffectStyle)
      : 'hearts',
    frameStyle: ALLOWED_FRAMES.includes(raw.frameStyle as FrameStyle)
      ? (raw.frameStyle as FrameStyle)
      : 'lace',
    cordCharm: ALLOWED_CHARMS.includes(raw.cordCharm as CordCharmStyle)
      ? (raw.cordCharm as CordCharmStyle)
      : 'heart',
    soundEnabled: typeof raw.soundEnabled === 'boolean' ? raw.soundEnabled : true,
    bgmTrack: ALLOWED_BGM.includes(raw.bgmTrack as BgmTrackId)
      ? (raw.bgmTrack as BgmTrackId)
      : 'musicbox',
    decorIntensity: ALLOWED_INTENSITY.includes(raw.decorIntensity as DecorIntensity)
      ? (raw.decorIntensity as DecorIntensity)
      : 'overflowing',
    showHeartWaves: typeof raw.showHeartWaves === 'boolean' ? raw.showHeartWaves : true,
    cuteCursor: typeof raw.cuteCursor === 'boolean' ? raw.cuteCursor : true,
    blocks,
    letterTitle: typeof raw.letterTitle === 'string' ? raw.letterTitle : '',
    letterBody: typeof raw.letterBody === 'string' ? raw.letterBody : '',
    letterSignature: typeof raw.letterSignature === 'string' ? raw.letterSignature : '',
    finaleKicker: typeof raw.finaleKicker === 'string' ? raw.finaleKicker : '',
    finaleVow: typeof raw.finaleVow === 'string' ? raw.finaleVow : '',
    createdAt,
    isPreset: false,
  };
}

/** Public exact-slug fetch for customer share links (?c=<slug>&mode=guest). */
export async function fetchCardBySlug(rawSlug: string): Promise<LoveCardProject | null> {
  if (!VALID_ID_REGEX.test(rawSlug) || rawSlug.length < 3 || rawSlug.length > 120) {
    return null;
  }
  const cardPath = `cards/${rawSlug}`;
  try {
    const snap = await getDoc(doc(db, 'cards', rawSlug));
    if (!snap.exists()) return null;

    const blocksPath = `cards/${rawSlug}/blocks`;
    const blocksQ = query(
      collection(db, 'cards', rawSlug, 'blocks'),
      where('cardSlug', '==', rawSlug),
      limit(40),
    );
    const blockSnaps = await getDocs(blocksQ);
    const blocks = blockSnaps.docs
      .map((d) => ({
        order: typeof d.data().order === 'number' ? d.data().order : 0,
        block: mapBlockFromDoc(d.data() as Record<string, unknown>, d.id),
      }))
      .sort((a, b) => a.order - b.order)
      .map((x) => x.block);

    return mapCardFromDoc(snap.data() as Record<string, unknown>, snap.id, blocks);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, cardPath);
  }
}

/** Owner-only list of all cards created by the authenticated shop owner. */
export async function fetchAllOwnerCards(ownerUid: string): Promise<LoveCardProject[]> {
  const path = 'cards';
  try {
    const q = query(
      collection(db, 'cards'),
      where('ownerId', '==', ownerUid),
      limit(50),
    );
    const snaps = await getDocs(q);
    const results: LoveCardProject[] = [];

    for (const cardDoc of snaps.docs) {
      const blocksQ = query(
        collection(db, 'cards', cardDoc.id, 'blocks'),
        where('cardSlug', '==', cardDoc.id),
        limit(40),
      );
      const blockSnaps = await getDocs(blocksQ);
      const blocks = blockSnaps.docs
        .map((d) => ({
          order: typeof d.data().order === 'number' ? d.data().order : 0,
          block: mapBlockFromDoc(d.data() as Record<string, unknown>, d.id),
        }))
        .sort((a, b) => a.order - b.order)
        .map((x) => x.block);
      results.push(mapCardFromDoc(cardDoc.data() as Record<string, unknown>, cardDoc.id, blocks));
    }

    results.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    return results;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

/** Owner-only create/update of a LoveCard and its TimelineBlocks subcollection. */
export async function saveCardToFirestore(
  card: LoveCardProject,
  ownerUid: string,
): Promise<LoveCardProject> {
  const slug = sanitizeId(card.slug, `love-${Date.now()}`);
  const finalSlug = slug.length >= 3 ? slug : `love-${slug}-${Date.now().toString(36).slice(-4)}`;
  const cardRef = doc(db, 'cards', finalSlug);

  try {
    const existingSnap = await getDoc(cardRef);
    const isUpdate = existingSnap.exists();
    const existingData = isUpdate ? existingSnap.data() : null;

    const cardPayload: Record<string, unknown> = {
      slug: finalSlug,
      ownerId: isUpdate && existingData?.ownerId ? String(existingData.ownerId) : ownerUid,
      partnerOne: clampStr(card.partnerOne.trim() || 'น้องมายด์', 80),
      partnerTwo: clampStr(card.partnerTwo.trim() || 'พี่ต้น', 80),
      anniversaryDay: /^(0[1-9]|[12][0-9]|3[01])$/.test(card.anniversaryDay)
        ? card.anniversaryDay
        : '14',
      anniversaryMonth: /^(0[1-9]|1[0-2])$/.test(card.anniversaryMonth)
        ? card.anniversaryMonth
        : '02',
      anniversaryYear: /^[0-9]{4}$/.test(card.anniversaryYear)
        ? card.anniversaryYear
        : '2024',
      themeId: ALLOWED_THEMES.includes(card.themeId) ? card.themeId : 'love',
      sealStyle: ALLOWED_SEALS.includes(card.sealStyle) ? card.sealStyle : 'heart',
      bgEffect: ALLOWED_EFFECTS.includes(card.bgEffect) ? card.bgEffect : 'hearts',
      frameStyle: ALLOWED_FRAMES.includes(card.frameStyle) ? card.frameStyle : 'lace',
      cordCharm: ALLOWED_CHARMS.includes(card.cordCharm) ? card.cordCharm : 'heart',
      soundEnabled: Boolean(card.soundEnabled),
      bgmTrack: ALLOWED_BGM.includes(card.bgmTrack ?? 'musicbox')
        ? card.bgmTrack ?? 'musicbox'
        : 'musicbox',
      decorIntensity: ALLOWED_INTENSITY.includes(card.decorIntensity ?? 'overflowing')
        ? card.decorIntensity ?? 'overflowing'
        : 'overflowing',
      showHeartWaves: card.showHeartWaves !== false,
      cuteCursor: card.cuteCursor !== false,
      letterTitle: clampStr(card.letterTitle, 160),
      letterBody: clampStr(card.letterBody, 5000),
      letterSignature: clampStr(card.letterSignature, 120),
      finaleKicker: clampStr(card.finaleKicker, 120),
      finaleVow: clampStr(card.finaleVow, 400),
      blockCount: Math.min(card.blocks.length, 40),
      createdAt: isUpdate && existingData?.createdAt ? existingData.createdAt : serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    const batch = writeBatch(db);
    batch.set(cardRef, cardPayload);

    // Fetch existing block docs so removed ones are cleaned up
    const existingBlocksMap = new Map<string, Record<string, unknown>>();
    if (isUpdate) {
      const oldSnaps = await getDocs(
        query(collection(db, 'cards', finalSlug, 'blocks'), where('cardSlug', '==', finalSlug), limit(40)),
      );
      oldSnaps.docs.forEach((d) => {
        existingBlocksMap.set(d.id, d.data() as Record<string, unknown>);
      });
    }

    const keptIds = new Set<string>();
    const normalizedBlocks: TimelineBlock[] = [];

    card.blocks.slice(0, 40).forEach((blk, idx) => {
      const blockId = sanitizeId(blk.id, `blk-${idx}-${Date.now().toString(36)}`);
      keptIds.add(blockId);
      const oldBlk = existingBlocksMap.get(blockId);
      const blkRef = doc(db, 'cards', finalSlug, 'blocks', blockId);

      const payload: Record<string, unknown> = {
        id: blockId,
        cardSlug: finalSlug,
        ownerId: oldBlk?.ownerId ? String(oldBlk.ownerId) : ownerUid,
        order: idx,
        type: ALLOWED_BLOCK_TYPES.includes(blk.type) ? blk.type : 'note',
        title: clampStr(blk.title.trim() || 'ความทรงจำของเรา', 120),
        createdAt: oldBlk?.createdAt ? oldBlk.createdAt : serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      if (blk.dateLabel) payload.dateLabel = clampStr(blk.dateLabel, 80);
      if (blk.src) payload.src = clampStr(blk.src, 350000);
      if (blk.caption) payload.caption = clampStr(blk.caption, 1500);
      if (blk.secretHint) payload.secretHint = clampStr(blk.secretHint, 200);
      if (blk.question) payload.question = clampStr(blk.question, 240);
      if (blk.options && blk.options.length === 4) {
        payload.options = blk.options.map((o) => clampStr(o, 120));
      }
      if (typeof blk.correctIndex === 'number') {
        payload.correctIndex = Math.max(0, Math.min(3, Math.floor(blk.correctIndex)));
      }
      if (blk.quizSuccess) payload.quizSuccess = clampStr(blk.quizSuccess, 240);
      if (Array.isArray(blk.stackPhotos) && blk.stackPhotos.length > 0) {
        payload.stackPhotos = blk.stackPhotos.slice(0, 5).map((p, pIdx) => ({
          id: sanitizeId(p.id || `sp-${pIdx}`, `sp-${pIdx}`),
          src: clampStr(p.src, 350000),
          caption: clampStr(p.caption, 160),
        }));
      }
      if (blk.youtubeUrl) payload.youtubeUrl = clampStr(blk.youtubeUrl, 300);
      if (blk.audioSrc) payload.audioSrc = clampStr(blk.audioSrc, 650000);
      if (typeof blk.audioDurationSec === 'number') {
        payload.audioDurationSec = Math.max(0, Math.min(300, Math.floor(blk.audioDurationSec)));
      }
      if (blk.milestoneLabel) payload.milestoneLabel = clampStr(blk.milestoneLabel, 120);
      if (blk.milestoneSub) payload.milestoneSub = clampStr(blk.milestoneSub, 200);
      if (blk.couponTitle) payload.couponTitle = clampStr(blk.couponTitle, 120);
      if (blk.couponDesc) payload.couponDesc = clampStr(blk.couponDesc, 400);
      if (blk.couponCode) payload.couponCode = clampStr(blk.couponCode, 40);

      batch.set(blkRef, payload);
      normalizedBlocks.push({ ...blk, id: blockId });
    });

    // Delete blocks removed by the owner
    existingBlocksMap.forEach((_val, oldId) => {
      if (!keptIds.has(oldId)) {
        batch.delete(doc(db, 'cards', finalSlug, 'blocks', oldId));
      }
    });

    await batch.commit();

    return {
      ...card,
      id: finalSlug,
      slug: finalSlug,
      blocks: normalizedBlocks,
      isPreset: false,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `cards/${finalSlug}`);
  }
}

/** Owner-only deletion of a card and its blocks subcollection. */
export async function deleteCardFromFirestore(slug: string): Promise<void> {
  const path = `cards/${slug}`;
  try {
    const blocksQ = query(
      collection(db, 'cards', slug, 'blocks'),
      where('cardSlug', '==', slug),
      limit(40),
    );
    const blockSnaps = await getDocs(blocksQ);
    const batch = writeBatch(db);
    blockSnaps.docs.forEach((d) => batch.delete(d.ref));
    batch.delete(doc(db, 'cards', slug));
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
