import {
  ITEM_EFFECT_TAGS,
  type ItemEffectTag,
} from '../../types/item'

/* ------------------------------------------------------------------ */
/* カテゴリ                                                            */
/* ------------------------------------------------------------------ */

export type ItemCategoryFilter = 'ALL' | 'completed' | 'boots'

export interface ItemCategoryMeta {
  label: string
  description: string
  active: string
  badge: string
  dot: string
}

export const ITEM_CATEGORY_META: Record<ItemCategoryFilter, ItemCategoryMeta> = {
  ALL: {
    label: 'すべて',
    description: '通常アイテムとティア2ブーツのすべて',
    active:
      'border-[#C89B3C]/70 bg-[#C89B3C]/20 text-[#F5D793] shadow-[0_0_12px_rgba(200,155,60,0.12)]',
    badge: 'border-[#785A28]/50 bg-[#785A28]/15 text-[#E4C784]',
    dot: 'bg-[#C89B3C]',
  },
  completed: {
    label: '通常アイテム',
    description: '合計2000G以上の通常アイテム',
    active:
      'border-[#C89B3C]/70 bg-[#C89B3C]/20 text-[#F5D793] shadow-[0_0_12px_rgba(200,155,60,0.12)]',
    badge: 'border-[#C89B3C]/45 bg-[#C89B3C]/10 text-[#EBD49B]',
    dot: 'bg-[#C89B3C]',
  },
  boots: {
    label: 'ブーツ',
    description: 'ティア2ブーツ',
    active:
      'border-[#6FB7D9]/70 bg-[#6FB7D9]/15 text-[#B5E4F7] shadow-[0_0_12px_rgba(111,183,217,0.12)]',
    badge: 'border-[#6FB7D9]/45 bg-[#6FB7D9]/10 text-[#B5E4F7]',
    dot: 'bg-[#6FB7D9]',
  },
}

export const ITEM_CATEGORY_ORDER: ItemCategoryFilter[] = [
  'ALL',
  'completed',
  'boots',
]

/**
 * アイコンに重ねる順位・種別バッジの共通スタイル。
 * 背景絵柄と混ざらないよう不透明な濃紺にゴールド枠と影を付ける。
 */
export const ITEM_ICON_BADGE_CLASS =
  'absolute -left-1.5 -top-1.5 z-10 grid h-5 min-w-5 place-items-center rounded-full border border-[#C89B3C] bg-[#091428] px-1 text-[10px] font-bold tabular-nums text-[#F0E6D2] shadow-md'

/* ------------------------------------------------------------------ */
/* 効果タグ                                                            */
/* ------------------------------------------------------------------ */

export interface ItemEffectTagMeta {
  label: ItemEffectTag
  description: string
  badge: string
  active: string
  dot: string
}

export const ITEM_EFFECT_TAG_META: Record<ItemEffectTag, ItemEffectTagMeta> = {
  重傷: {
    label: '重傷',
    description: '回復効果を低下させる',
    badge: 'border-[#E0645A]/45 bg-[#E0645A]/10 text-[#FFB9AE]',
    active:
      'border-[#E0645A]/70 bg-[#E0645A]/15 text-[#FFB9AE] shadow-[0_0_12px_rgba(224,100,90,0.12)]',
    dot: 'bg-[#E0645A]',
  },
  シールド破壊: {
    label: 'シールド破壊',
    description: '敵のシールド耐久値を低下させる',
    badge: 'border-orange-700/50 bg-orange-950/50 text-orange-300',
    active:
      'border-orange-600/70 bg-orange-950/70 text-orange-200 shadow-[0_0_12px_rgba(234,88,12,0.14)]',
    dot: 'bg-orange-500',
  },
  行動妨害耐性: {
    label: '行動妨害耐性',
    description: '行動妨害の効果時間を短縮する',
    badge: 'border-[#3FB68B]/40 bg-[#3FB68B]/10 text-[#9BE8C8]',
    active:
      'border-[#3FB68B]/70 bg-[#3FB68B]/15 text-[#9BE8C8] shadow-[0_0_12px_rgba(63,182,139,0.12)]',
    dot: 'bg-[#3FB68B]',
  },
  '行動妨害解除(QSS/ミカエル)': {
    label: '行動妨害解除(QSS/ミカエル)',
    description: '行動妨害系デバフを除去する',
    badge: 'border-[#6FB7D9]/40 bg-[#6FB7D9]/10 text-[#B5E4F7]',
    active:
      'border-[#6FB7D9]/70 bg-[#6FB7D9]/15 text-[#B5E4F7] shadow-[0_0_12px_rgba(111,183,217,0.12)]',
    dot: 'bg-[#6FB7D9]',
  },
  スロー: {
    label: 'スロー',
    description: '敵の移動速度を低下させる',
    badge: 'border-sky-700/45 bg-sky-950/50 text-sky-300',
    active:
      'border-sky-600/70 bg-sky-950/70 text-sky-200 shadow-[0_0_12px_rgba(14,165,233,0.12)]',
    dot: 'bg-sky-500',
  },
  移動速度増加: {
    label: '移動速度増加',
    description: '移動速度を増加させる',
    badge: 'border-teal-700/45 bg-teal-950/45 text-teal-300',
    active:
      'border-teal-600/70 bg-teal-950/65 text-teal-200 shadow-[0_0_12px_rgba(20,184,166,0.12)]',
    dot: 'bg-teal-500',
  },
  物理防御貫通: {
    label: '物理防御貫通',
    description: '物理防御貫通・脅威を持つ',
    badge: 'border-[#E8B84B]/40 bg-[#E8B84B]/10 text-[#F5D793]',
    active:
      'border-[#E8B84B]/70 bg-[#E8B84B]/15 text-[#F5D793] shadow-[0_0_12px_rgba(232,184,75,0.12)]',
    dot: 'bg-[#E8B84B]',
  },
  魔法防御貫通: {
    label: '魔法防御貫通',
    description: '魔法防御貫通を持つ',
    badge: 'border-[#A78BFA]/45 bg-[#A78BFA]/10 text-[#D5C8FF]',
    active:
      'border-[#A78BFA]/70 bg-[#A78BFA]/15 text-[#D5C8FF] shadow-[0_0_12px_rgba(167,139,250,0.12)]',
    dot: 'bg-[#A78BFA]',
  },
  最大体力比例ダメージ: {
    label: '最大体力比例ダメージ',
    description: '最大体力・現在体力に比例したダメージを与える',
    badge: 'border-rose-700/45 bg-rose-950/45 text-rose-300',
    active:
      'border-rose-600/70 bg-rose-950/65 text-rose-200 shadow-[0_0_12px_rgba(244,63,94,0.12)]',
    dot: 'bg-rose-500',
  },
  シールド付与: {
    label: 'シールド付与',
    description: '自身や味方にシールドを付与する',
    badge: 'border-[#5AB0E0]/40 bg-[#5AB0E0]/10 text-[#A9DCF2]',
    active:
      'border-[#5AB0E0]/70 bg-[#5AB0E0]/15 text-[#A9DCF2] shadow-[0_0_12px_rgba(90,176,224,0.12)]',
    dot: 'bg-[#5AB0E0]',
  },
  'ライフスティール/オムニヴァンプ': {
    label: 'ライフスティール/オムニヴァンプ',
    description: '与ダメージから体力を回復する',
    badge: 'border-red-800/50 bg-red-950/45 text-red-300',
    active:
      'border-red-700/70 bg-red-950/65 text-red-200 shadow-[0_0_12px_rgba(239,68,68,0.12)]',
    dot: 'bg-red-500',
  },
  '無敵/固有防御(ゾーニャ/GA等)': {
    label: '無敵/固有防御(ゾーニャ/GA等)',
    description: '時間停止・無敵・復活などの自己防御効果',
    badge: 'border-[#C89B3C]/45 bg-[#C89B3C]/10 text-[#EBD49B]',
    active:
      'border-[#C89B3C]/80 bg-[#C89B3C]/15 text-[#EBD49B] shadow-[0_0_12px_rgba(200,155,60,0.14)]',
    dot: 'bg-[#C89B3C]',
  },
  スペルシールド: {
    label: 'スペルシールド',
    description: '敵のスキルをブロックする',
    badge: 'border-indigo-700/45 bg-indigo-950/50 text-indigo-300',
    active:
      'border-indigo-600/70 bg-indigo-950/70 text-indigo-200 shadow-[0_0_12px_rgba(99,102,241,0.12)]',
    dot: 'bg-indigo-500',
  },
}

export const ITEM_EFFECT_TAG_ORDER: ItemEffectTag[] = [...ITEM_EFFECT_TAGS]

/* ------------------------------------------------------------------ */
/* ステータス絞り込み                                                  */
/* ------------------------------------------------------------------ */

export type ItemStatFilterId =
  | 'ad'
  | 'ap'
  | 'hp'
  | 'armor'
  | 'mr'
  | 'attackSpeed'
  | 'abilityHaste'
  | 'crit'
  | 'moveSpeed'
  | 'armorPen'
  | 'magicPen'

export interface ItemStatFilterMeta {
  id: ItemStatFilterId
  label: string
  shortLabel: string
  description: string
  /** item.stats 内でこのフィルターに該当するキー */
  keys: string[]
}

export const ITEM_STAT_FILTERS: ItemStatFilterMeta[] = [
  {
    id: 'ad',
    label: '攻撃力',
    shortLabel: 'AD',
    description: '攻撃力 (AD) を保有する',
    keys: ['ad'],
  },
  {
    id: 'ap',
    label: '魔力',
    shortLabel: 'AP',
    description: '魔力 (AP) を保有する',
    keys: ['ap'],
  },
  {
    id: 'hp',
    label: '体力',
    shortLabel: 'HP',
    description: '体力 (HP) を保有する',
    keys: ['hp'],
  },
  {
    id: 'armor',
    label: '物理防御',
    shortLabel: 'AR',
    description: '物理防御 (AR) を保有する',
    keys: ['armor'],
  },
  {
    id: 'mr',
    label: '魔法防御',
    shortLabel: 'MR',
    description: '魔法防御 (MR) を保有する',
    keys: ['mr'],
  },
  {
    id: 'attackSpeed',
    label: '攻撃速度',
    shortLabel: 'AS',
    description: '攻撃速度 (AS) を保有する',
    keys: ['attackSpeed'],
  },
  {
    id: 'abilityHaste',
    label: 'スキルヘイスト',
    shortLabel: 'AH',
    description: 'スキルヘイストを保有する',
    keys: ['abilityHaste'],
  },
  {
    id: 'crit',
    label: 'クリティカル',
    shortLabel: 'Crit',
    description: 'クリティカル率を保有する',
    keys: ['crit'],
  },
  {
    id: 'moveSpeed',
    label: '移動速度',
    shortLabel: 'MS',
    description: '移動速度 (MS) を保有する',
    keys: ['moveSpeed', 'moveSpeedPercent'],
  },
  {
    id: 'armorPen',
    label: '物理防御貫通',
    shortLabel: '物理貫通',
    description: '物理防御貫通・脅威を保有する',
    keys: ['armorPen', 'armorPenPercent', 'lethality'],
  },
  {
    id: 'magicPen',
    label: '魔法防御貫通',
    shortLabel: '魔法貫通',
    description: '魔法防御貫通を保有する',
    keys: ['magicPen', 'magicPenPercent'],
  },
]

/* ------------------------------------------------------------------ */
/* ソート                                                              */
/* ------------------------------------------------------------------ */

export type ItemSortKey =
  | 'price'
  | 'ad'
  | 'ap'
  | 'hp'
  | 'armor'
  | 'mr'
  | 'abilityHaste'
  | 'effectTagCount'

export type ItemSortDirection = 'asc' | 'desc'

export interface ItemSortOption {
  id: ItemSortKey
  label: string
  description: string
}

export const ITEM_SORT_OPTIONS: ItemSortOption[] = [
  { id: 'price', label: '価格', description: '合計ゴールド順' },
  { id: 'ad', label: '攻撃力', description: '攻撃力 (AD) 順' },
  { id: 'ap', label: '魔力', description: '魔力 (AP) 順' },
  { id: 'hp', label: '体力', description: '体力 (HP) 順' },
  { id: 'armor', label: '物理防御', description: '物理防御 (AR) 順' },
  { id: 'mr', label: '魔法防御', description: '魔法防御 (MR) 順' },
  {
    id: 'abilityHaste',
    label: 'スキルヘイスト',
    description: 'スキルヘイスト順',
  },
  {
    id: 'effectTagCount',
    label: '効果タグ数',
    description: '付与された効果タグの数順',
  },
]

/* ------------------------------------------------------------------ */
/* カード上のステータス表示                                            */
/* ------------------------------------------------------------------ */

export type ItemStatTone = 'offense' | 'defense' | 'utility'

export interface ItemStatDisplayMeta {
  key: string
  label: string
  tone: ItemStatTone
  /** 値がパーセントポイントかどうか */
  percent?: boolean
}

export const ITEM_STAT_DISPLAY: ItemStatDisplayMeta[] = [
  { key: 'ad', label: 'AD', tone: 'offense' },
  { key: 'ap', label: 'AP', tone: 'offense' },
  { key: 'hp', label: 'HP', tone: 'defense' },
  { key: 'armor', label: 'AR', tone: 'defense' },
  { key: 'mr', label: 'MR', tone: 'defense' },
  { key: 'attackSpeed', label: 'AS', tone: 'offense', percent: true },
  { key: 'abilityHaste', label: 'AH', tone: 'utility' },
  { key: 'crit', label: 'Crit', tone: 'offense', percent: true },
  { key: 'critDamage', label: 'Crit DMG', tone: 'offense', percent: true },
  { key: 'moveSpeed', label: 'MS', tone: 'utility' },
  { key: 'moveSpeedPercent', label: 'MS', tone: 'utility', percent: true },
  { key: 'armorPen', label: '物理貫通', tone: 'offense' },
  {
    key: 'armorPenPercent',
    label: '物理貫通',
    tone: 'offense',
    percent: true,
  },
  { key: 'lethality', label: '脅威', tone: 'offense' },
  { key: 'magicPen', label: '魔法貫通', tone: 'offense' },
  { key: 'magicPenPercent', label: '魔法貫通', tone: 'offense', percent: true },
  { key: 'mana', label: 'Mana', tone: 'utility' },
  { key: 'manaRegen', label: 'Mana Regen', tone: 'utility' },
  {
    key: 'manaRegenPercent',
    label: 'Mana Regen',
    tone: 'utility',
    percent: true,
  },
  { key: 'hpRegen', label: 'HP Regen', tone: 'defense' },
  {
    key: 'hpRegenPercent',
    label: 'HP Regen',
    tone: 'defense',
    percent: true,
  },
  { key: 'lifesteal', label: 'Lifesteal', tone: 'offense', percent: true },
  { key: 'omnivamp', label: 'Omnivamp', tone: 'offense', percent: true },
  {
    key: 'healShieldPower',
    label: 'Heal/Shield',
    tone: 'utility',
    percent: true,
  },
  { key: 'tenacity', label: 'Tenacity', tone: 'defense', percent: true },
]

export const ITEM_STAT_TONE_STYLES: Record<
  ItemStatTone,
  { badge: string; dot: string }
> = {
  offense: {
    badge: 'border-[#E8B84B]/35 bg-[#E8B84B]/10 text-[#F5D793]',
    dot: 'bg-[#E8B84B]',
  },
  defense: {
    badge: 'border-[#3FB68B]/35 bg-[#3FB68B]/10 text-[#9BE8C8]',
    dot: 'bg-[#3FB68B]',
  },
  utility: {
    badge: 'border-[#6FB7D9]/35 bg-[#6FB7D9]/10 text-[#B5E4F7]',
    dot: 'bg-[#6FB7D9]',
  },
}

/* ------------------------------------------------------------------ */
/* 表示フォーマット                                                    */
/* ------------------------------------------------------------------ */

export function formatStatNumber(value: number): string {
  return Number.isInteger(value) ? String(value) : String(Number(value.toFixed(2)))
}

export function formatItemGold(value: number): string {
  return `${value.toLocaleString('ja-JP')} G`
}
