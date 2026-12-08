import type {
  ChampionRole as RecommenderRole,
  DamageFocus,
} from '../../utils/itemRecommender'

export const BUILD_ROLE_META: Record<
  RecommenderRole,
  { label: string; badge: string; dot: string }
> = {
  Tank: {
    label: 'タンク',
    badge: 'border-[#3FB68B]/45 bg-[#3FB68B]/10 text-[#9BE8C8]',
    dot: 'bg-[#3FB68B]',
  },
  Fighter: {
    label: 'ファイター',
    badge: 'border-[#E8B84B]/45 bg-[#E8B84B]/10 text-[#F5D793]',
    dot: 'bg-[#E8B84B]',
  },
  Mage: {
    label: 'メイジ',
    badge: 'border-[#A78BFA]/45 bg-[#A78BFA]/10 text-[#D5C8FF]',
    dot: 'bg-[#A78BFA]',
  },
  Marksman: {
    label: 'マークスマン',
    badge: 'border-[#E0645A]/45 bg-[#E0645A]/10 text-[#FFB9AE]',
    dot: 'bg-[#E0645A]',
  },
  Assassin: {
    label: 'アサシン',
    badge: 'border-[#6FB7D9]/45 bg-[#6FB7D9]/10 text-[#B5E4F7]',
    dot: 'bg-[#6FB7D9]',
  },
  Support: {
    label: 'サポート',
    badge: 'border-[#5AB0E0]/45 bg-[#5AB0E0]/10 text-[#A9DCF2]',
    dot: 'bg-[#5AB0E0]',
  },
}

export const DAMAGE_FOCUS_META: Record<
  DamageFocus,
  { label: string; description: string; badge: string }
> = {
  AD: {
    label: 'AD主体',
    description: 'スキル構成が物理ダメージ中心',
    badge: 'border-[#E8B84B]/45 bg-[#E8B84B]/10 text-[#F5D793]',
  },
  AP: {
    label: 'AP主体',
    description: 'スキル構成が魔法ダメージ中心',
    badge: 'border-[#A78BFA]/45 bg-[#A78BFA]/10 text-[#D5C8FF]',
  },
}

export type GimmickId = 'heal' | 'shield' | 'hardCc' | 'tank'

export interface GimmickMeta {
  id: GimmickId
  label: string
  shortLabel: string
  description: string
  badge: string
  dot: string
  bar: string
}

export const BUILD_GIMMICK_META: GimmickMeta[] = [
  {
    id: 'heal',
    label: '回復・自己回復',
    shortLabel: '回復',
    description: '回復・ライフスティール系の効果を持つ敵',
    badge: 'border-[#E0645A]/45 bg-[#E0645A]/10 text-[#FFB9AE]',
    dot: 'bg-[#E0645A]',
    bar: 'from-[#E0645A] to-[#8E3830]',
  },
  {
    id: 'shield',
    label: 'シールド',
    shortLabel: 'シールド',
    description: 'シールド付与を持つ敵',
    badge: 'border-[#5AB0E0]/45 bg-[#5AB0E0]/10 text-[#A9DCF2]',
    dot: 'bg-[#5AB0E0]',
    bar: 'from-[#5AB0E0] to-[#2E6B8A]',
  },
  {
    id: 'hardCc',
    label: 'ハードCC',
    shortLabel: 'ハードCC',
    description: 'スタン・スネア・ノックアップ等の拘束スキル',
    badge: 'border-[#E8B84B]/45 bg-[#E8B84B]/10 text-[#F5D793]',
    dot: 'bg-[#E8B84B]',
    bar: 'from-[#E8B84B] to-[#8A6A20]',
  },
  {
    id: 'tank',
    label: 'タンク（高耐久）',
    shortLabel: 'タンク',
    description: 'Tank ロールを持つ高耐久チャンピオン',
    badge: 'border-[#3FB68B]/45 bg-[#3FB68B]/10 text-[#9BE8C8]',
    dot: 'bg-[#3FB68B]',
    bar: 'from-[#3FB68B] to-[#1E6A50]',
  },
]

export const DAMAGE_SEGMENT_META = {
  physical: {
    label: '物理 (AD)',
    bar: 'bg-gradient-to-r from-[#E8B84B] to-[#B9822A]',
    text: 'text-[#F5D793]',
  },
  magic: {
    label: '魔法 (AP)',
    bar: 'bg-gradient-to-r from-[#A78BFA] to-[#6D5AC4]',
    text: 'text-[#D5C8FF]',
  },
  true: {
    label: '確定ダメージ',
    bar: 'bg-gradient-to-r from-[#F0E6D2] to-[#A09B8C]',
    text: 'text-[#F0E6D2]',
  },
} as const
