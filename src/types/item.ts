/**
 * アイテム検索・推薦機能で使用する静的アイテムデータ。
 * scripts/fetchItemData.ts が Data Dragon (ja_JP) から
 * src/data/items.json を生成する。
 */

export type ItemCategory = 'completed' | 'boots'

export interface ItemGold {
  base: number
  total: number
  sell: number
  purchasable: boolean
}

/**
 * 説明文・ステータスから抽出する独自効果タグ。
 * scripts/fetchItemData.ts の抽出結果はこの並び順で出力される。
 */
export const ITEM_EFFECT_TAGS = [
  '重傷',
  'シールド破壊',
  '行動妨害耐性',
  '行動妨害解除(QSS/ミカエル)',
  'スロー',
  '移動速度増加',
  '物理防御貫通',
  '魔法防御貫通',
  '最大体力比例ダメージ',
  'シールド付与',
  'ライフスティール/オムニヴァンプ',
  '無敵/固有防御(ゾーニャ/GA等)',
  'スペルシールド',
] as const

export type ItemEffectTag = (typeof ITEM_EFFECT_TAGS)[number]

export interface ItemData {
  /** Data Dragon のアイテムID (例: '3031') */
  id: string
  /** 日本語アイテム名 */
  name: string
  /** Data Dragon のアイテムアイコンURL */
  iconUrl: string
  /** 簡易説明 */
  plaintext: string
  /** HTMLタグを除去・整形した詳細説明文 */
  description: string
  gold: ItemGold
  /**
   * 正規化した主要ステータス。
   * 割合系はパーセントポイントで保持する（例: 30 = 30%）。
   *
   * 主なキー:
   * hp, hpRegen, hpRegenPercent, mana, manaRegenPercent,
   * ad, ap, armor, mr, attackSpeed, crit, critDamage,
   * moveSpeed, moveSpeedPercent, abilityHaste,
   * armorPen, armorPenPercent, magicPen, magicPenPercent, lethality,
   * lifesteal, omnivamp, healShieldPower, tenacity
   */
  stats: Record<string, number>
  /** Data Dragon 標準タグ */
  tags: string[]
  /** 完成品アイテムかティア2ブーツか */
  category: ItemCategory
  /** 説明文・ステータスから抽出した独自効果タグ */
  effectTags: string[]
}

export interface ItemDataMeta {
  version: string
  locale: string
  generatedAt: string
  itemCount: number
  completedCount: number
  bootsCount: number
  sources: string[]
}

export interface ItemDataFile {
  meta: ItemDataMeta
  items: ItemData[]
}
