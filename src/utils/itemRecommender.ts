import { ITEMS } from '../data/items'
import type { ChampionProfile } from '../types/champion'
import type { ItemData } from '../types/item'
import type { DamageType, EffectDetail, SkillItem } from '../types/skill'

/* ------------------------------------------------------------------ */
/* 型定義                                                              */
/* ------------------------------------------------------------------ */

/** Data Dragon のチャンピオンクラス（推薦ロジックで使用する6種） */
export type ChampionRole =
  | 'Tank'
  | 'Fighter'
  | 'Mage'
  | 'Marksman'
  | 'Assassin'
  | 'Support'

/** スキル構成から判定した主要ダメージ属性 */
export type DamageFocus = 'AD' | 'AP'

export interface ChampionBuildProfile {
  champion: ChampionProfile
  /** 推薦の基準にするメインロール */
  primaryRole: ChampionRole
  /** Data Dragon 由来の全ロール（サブロールは基礎適性に薄く加算） */
  roles: ChampionRole[]
  /** AD主体 / AP主体 */
  damageFocus: DamageFocus
  damageCounts: Record<DamageType, number>
}

export interface EnemyDamageBreakdown {
  physical: number
  magic: number
  true: number
  /** 属性付きダメージスキルの総数 */
  total: number
  physicalPct: number
  magicPct: number
  truePct: number
}

export interface EnemyGimmickCounts {
  /** 回復・自己回復効果を持つ敵チャンピオン数 */
  heal: number
  /** シールド効果を持つ敵チャンピオン数 */
  shield: number
  /** ハードCCを持つ敵チャンピオン数 */
  hardCc: number
  /** ハードCCスキルの総数（集中度の判定用） */
  hardCcSkills: number
  /** タンクロールを持つ敵チャンピオン数 */
  tank: number
}

export interface EnemyTeamSummary {
  championCount: number
  damage: EnemyDamageBreakdown
  gimmicks: EnemyGimmickCounts
}

export interface ItemRecommendationEntry {
  item: ItemData
  /** ロール・ステータス基礎適性 + 敵対策スコア */
  totalScore: number
  /** ロール・ステータス基礎適性スコア */
  baseScore: number
  /** 敵構成に対する対策スコア */
  counterScore: number
  /** カードに表示する推薦理由（対策理由を優先） */
  reasons: string[]
  baseReasons: string[]
  counterReasons: string[]
}

export interface BuildRecommendation {
  profile: ChampionBuildProfile
  summary: EnemyTeamSummary
  boots: ItemRecommendationEntry[]
  core: ItemRecommendationEntry[]
  counters: ItemRecommendationEntry[]
}

/* ------------------------------------------------------------------ */
/* ロール・ダメージ属性の判定                                          */
/* ------------------------------------------------------------------ */

const CHAMPION_ROLES: ChampionRole[] = [
  'Tank',
  'Fighter',
  'Mage',
  'Marksman',
  'Assassin',
  'Support',
]

function isChampionRole(value: string): value is ChampionRole {
  return (CHAMPION_ROLES as string[]).includes(value)
}

/**
 * 複数ロールを持つチャンピオンの「推薦基準ロール」を決める。
 * Data Dragon の roles はメインクラスが先頭に並ぶため、原則として先頭を採用する。
 * Support が先頭でも、アサシン/マークスマンとしてビルドするチャンピオン
 * （パイク・センナ等）はダメージロールを優先する。
 */
function pickPrimaryRole(roles: ChampionRole[]): ChampionRole {
  const first = roles[0]
  if (!first) return 'Fighter'

  if (first === 'Support') {
    if (roles.includes('Assassin')) return 'Assassin'
    if (roles.includes('Marksman')) return 'Marksman'
  }

  return first
}

function countSkillDamage(
  skills: SkillItem[],
): Record<DamageType, number> {
  const counts: Record<DamageType, number> = {
    physical: 0,
    magic: 0,
    true: 0,
  }

  for (const skill of skills) {
    const uniqueTypes = new Set(skill.damageTypes)
    for (const type of uniqueTypes) counts[type] += 1
  }

  return counts
}

/**
 * スキルのダメージ属性比率から AD主体 / AP主体 を判定する。
 * 物理と魔法が拮抗した場合はロールの一般的なビルド傾向に寄せる。
 */
function resolveDamageFocus(
  counts: Record<DamageType, number>,
  primaryRole: ChampionRole,
): DamageFocus {
  const physical = counts.physical
  const magic = counts.magic
  const typedTotal = physical + magic

  if (typedTotal === 0) {
    return primaryRole === 'Mage' || primaryRole === 'Support' ? 'AP' : 'AD'
  }

  const physicalRatio = physical / typedTotal

  if (physicalRatio >= 0.55) return 'AD'
  if (physicalRatio <= 0.45) return 'AP'

  // 拮抗時はロール別の定番ビルドへフォールバックする。
  // Tank / Fighter は AD ブルーザー、Mage / Support は AP を優先。
  return primaryRole === 'Mage' || primaryRole === 'Support' ? 'AP' : 'AD'
}

export function buildChampionProfile(
  champion: ChampionProfile,
): ChampionBuildProfile {
  const roles = champion.roles.filter(isChampionRole)
  const primaryRole = pickPrimaryRole(roles)
  const damageCounts = countSkillDamage(champion.skills)

  return {
    champion,
    primaryRole,
    roles: roles.length > 0 ? roles : [primaryRole],
    damageFocus: resolveDamageFocus(damageCounts, primaryRole),
    damageCounts,
  }
}

/* ------------------------------------------------------------------ */
/* 敵チーム分析                                                        */
/* ------------------------------------------------------------------ */

const HEAL_EFFECT_IDS = new Set(['heal', 'lifesteal'])
const SHIELD_EFFECT_IDS = new Set(['shield'])

function hasAnyEffect(skill: SkillItem, ids: Set<string>): boolean {
  return skill.effects.some((effect) => ids.has(effect.id))
}

function championHasEffect(
  champion: ChampionProfile,
  ids: Set<string>,
): boolean {
  return champion.skills.some((skill) => hasAnyEffect(skill, ids))
}

function countHardCcSkills(champion: ChampionProfile): number {
  return champion.skills.filter((skill) =>
    skill.effects.some(
      (effect: EffectDetail) => effect.category === 'hard_cc',
    ),
  ).length
}

function toPercent(value: number, total: number): number {
  return total > 0 ? Math.round((value / total) * 100) : 0
}

/**
 * 敵チームのスキルデータから、ダメージ比率とギミック警戒度を集計する。
 * ダメージ比率はダメージ属性を持つスキル数を母数にした簡易指標。
 */
export function analyzeEnemyTeam(
  enemies: ChampionProfile[],
): EnemyTeamSummary {
  let physical = 0
  let magic = 0
  let trueDamage = 0
  let heal = 0
  let shield = 0
  let hardCc = 0
  let hardCcSkills = 0
  let tank = 0

  for (const champion of enemies) {
    const counts = countSkillDamage(champion.skills)
    physical += counts.physical
    magic += counts.magic
    trueDamage += counts.true

    if (championHasEffect(champion, HEAL_EFFECT_IDS)) heal += 1
    if (championHasEffect(champion, SHIELD_EFFECT_IDS)) shield += 1

    const ccSkills = countHardCcSkills(champion)
    if (ccSkills > 0) {
      hardCc += 1
      hardCcSkills += ccSkills
    }

    if (champion.roles.includes('Tank')) tank += 1
  }

  const total = physical + magic + trueDamage

  return {
    championCount: enemies.length,
    damage: {
      physical,
      magic,
      true: trueDamage,
      total,
      physicalPct: toPercent(physical, total),
      magicPct: toPercent(magic, total),
      truePct: toPercent(trueDamage, total),
    },
    gimmicks: {
      heal,
      shield,
      hardCc,
      hardCcSkills,
      tank,
    },
  }
}

/* ------------------------------------------------------------------ */
/* ロール・ステータス基礎適性（アプローチA + C）                       */
/* ------------------------------------------------------------------ */

type StatWeights = Record<string, number>

const ROLE_STAT_WEIGHTS: Record<ChampionRole, StatWeights> = {
  Tank: {
    hp: 0.9,
    armor: 1,
    mr: 1,
    tenacity: 0.6,
    abilityHaste: 0.35,
    hpRegenPercent: 0.25,
    moveSpeedPercent: 0.15,
  },
  Fighter: {
    hp: 0.65,
    ad: 0.8,
    armor: 0.5,
    mr: 0.5,
    attackSpeed: 0.5,
    abilityHaste: 0.35,
    lifesteal: 0.5,
    omnivamp: 0.45,
    tenacity: 0.3,
    moveSpeedPercent: 0.2,
  },
  Mage: {
    ap: 1,
    abilityHaste: 0.6,
    mana: 0.35,
    magicPen: 0.55,
    magicPenPercent: 0.55,
    hp: 0.15,
    moveSpeedPercent: 0.15,
    healShieldPower: 0.15,
  },
  Marksman: {
    ad: 0.8,
    attackSpeed: 0.9,
    crit: 1,
    critDamage: 0.5,
    armorPen: 0.5,
    armorPenPercent: 0.5,
    lifesteal: 0.4,
    moveSpeedPercent: 0.3,
    abilityHaste: 0.2,
    hp: 0.1,
  },
  Assassin: {
    ad: 1,
    lethality: 0.9,
    armorPen: 0.6,
    armorPenPercent: 0.4,
    abilityHaste: 0.3,
    moveSpeedPercent: 0.3,
    omnivamp: 0.3,
    crit: 0.25,
  },
  Support: {
    healShieldPower: 1,
    abilityHaste: 0.7,
    manaRegenPercent: 0.5,
    hp: 0.35,
    armor: 0.35,
    mr: 0.35,
    moveSpeedPercent: 0.35,
    ap: 0.25,
  },
}

const DAMAGE_FOCUS_WEIGHTS: Record<DamageFocus, StatWeights> = {
  AD: {
    ad: 0.6,
    attackSpeed: 0.35,
    crit: 0.45,
    critDamage: 0.25,
    armorPen: 0.4,
    armorPenPercent: 0.3,
    lethality: 0.4,
    lifesteal: 0.25,
    omnivamp: 0.2,
  },
  AP: {
    ap: 0.7,
    magicPen: 0.5,
    magicPenPercent: 0.4,
    mana: 0.2,
    abilityHaste: 0.15,
  },
}

const STAT_DIVISORS: Record<string, number> = {
  hp: 100,
  hpRegen: 100,
  hpRegenPercent: 50,
  mana: 100,
  manaRegenPercent: 50,
  ad: 10,
  ap: 10,
  armor: 10,
  mr: 10,
  attackSpeed: 10,
  crit: 10,
  critDamage: 15,
  moveSpeed: 10,
  moveSpeedPercent: 4,
  abilityHaste: 5,
  armorPen: 5,
  armorPenPercent: 10,
  lethality: 5,
  magicPen: 5,
  magicPenPercent: 10,
  lifesteal: 5,
  omnivamp: 3,
  healShieldPower: 5,
  tenacity: 10,
}

const STAT_LABELS: Record<string, string> = {
  hp: 'HP',
  hpRegen: 'HP回復',
  hpRegenPercent: 'HP回復',
  mana: 'マナ',
  manaRegenPercent: 'マナ回復',
  ad: 'AD',
  ap: 'AP',
  armor: 'AR',
  mr: 'MR',
  attackSpeed: '攻撃速度',
  crit: 'クリティカル',
  critDamage: 'クリティカルダメージ',
  moveSpeed: '移動速度',
  moveSpeedPercent: '移動速度',
  abilityHaste: 'スキルヘイスト',
  armorPen: '物理防御貫通',
  armorPenPercent: '物理防御貫通',
  lethality: '脅威',
  magicPen: '魔法防御貫通',
  magicPenPercent: '魔法防御貫通',
  lifesteal: 'ライフスティール',
  omnivamp: 'オムニヴァンプ',
  healShieldPower: 'シールド/回復強化',
  tenacity: '行動妨害耐性',
}

function buildEffectiveWeights(profile: ChampionBuildProfile): StatWeights {
  const weights: StatWeights = {}

  const add = (source: StatWeights, multiplier: number) => {
    for (const [key, value] of Object.entries(source)) {
      weights[key] = (weights[key] ?? 0) + value * multiplier
    }
  }

  add(ROLE_STAT_WEIGHTS[profile.primaryRole], 1)
  for (const role of profile.roles) {
    if (role === profile.primaryRole) continue
    add(ROLE_STAT_WEIGHTS[role], 0.35)
  }
  add(DAMAGE_FOCUS_WEIGHTS[profile.damageFocus], 1)

  return weights
}

interface ItemOffenseTraits {
  hasAp: boolean
  hasAd: boolean
  hasCrit: boolean
  hasAttackSpeed: boolean
  hasLethality: boolean
  hasMagicPen: boolean
  hasArmorPen: boolean
  hasSupport: boolean
  hasDefense: boolean
}

function analyzeItemOffense(item: ItemData): ItemOffenseTraits {
  const stats = item.stats
  const hasAp = (stats.ap ?? 0) > 0
  const hasAd = (stats.ad ?? 0) > 0
  const hasCrit = (stats.crit ?? 0) > 0
  const hasAttackSpeed = (stats.attackSpeed ?? 0) > 0
  const hasLethality = (stats.lethality ?? 0) > 0
  const hasMagicPen =
    (stats.magicPen ?? 0) > 0 || (stats.magicPenPercent ?? 0) > 0
  const hasArmorPen =
    (stats.armorPen ?? 0) > 0 ||
    (stats.armorPenPercent ?? 0) > 0 ||
    hasLethality
  const hasSupport =
    (stats.healShieldPower ?? 0) > 0 ||
    (stats.manaRegenPercent ?? 0) > 0
  const hasDefense =
    (stats.hp ?? 0) > 0 ||
    (stats.armor ?? 0) > 0 ||
    (stats.mr ?? 0) > 0 ||
    (stats.tenacity ?? 0) > 0

  return {
    hasAp,
    hasAd,
    hasCrit,
    hasAttackSpeed,
    hasLethality,
    hasMagicPen,
    hasArmorPen,
    hasSupport,
    hasDefense,
  }
}

/**
 * ロール・ダメージ属性と噛み合わないアイテムを除外する。
 * 明確なミスマッチ（ADタンクへの純AP、APメイジへのクリティカル等）だけを対象にし、
 * ハイブリッド系アイテムは許容する。
 */
export function isItemExcludedForProfile(
  item: ItemData,
  profile: ChampionBuildProfile,
): boolean {
  if (item.category === 'boots') return false

  const offense = analyzeItemOffense(item)
  const role = profile.primaryRole
  const critAllowed =
    role === 'Marksman' || role === 'Assassin' || role === 'Fighter'

  const hasOffense =
    offense.hasAd ||
    offense.hasAp ||
    offense.hasCrit ||
    offense.hasAttackSpeed ||
    offense.hasLethality ||
    offense.hasMagicPen ||
    offense.hasArmorPen
  const isPureTank = offense.hasDefense && !hasOffense && !offense.hasSupport

  // メイジ・アサシン・マークスマンが純タンクアイテムを積むのは基本ビルドから外れる。
  if (
    isPureTank &&
    (role === 'Mage' || role === 'Assassin' || role === 'Marksman')
  ) {
    return true
  }

  // ADタンクが防御ステータスを持たない純アタックアイテムを積むのも不自然。
  // （APタンクのマルファイト等はAPアイテムを許容する）
  if (
    role === 'Tank' &&
    profile.damageFocus === 'AD' &&
    hasOffense &&
    !offense.hasDefense
  ) {
    return true
  }

  const apOnly =
    offense.hasAp &&
    !offense.hasAd &&
    !offense.hasCrit &&
    !offense.hasAttackSpeed &&
    !offense.hasLethality &&
    !offense.hasArmorPen

  if (profile.damageFocus === 'AD') {
    if (apOnly) return true
    if (offense.hasCrit && !critAllowed) return true
    if (
      (role === 'Mage' || role === 'Support') &&
      (offense.hasLethality || (offense.hasAd && !offense.hasAp))
    ) {
      return true
    }
  }

  if (profile.damageFocus === 'AP') {
    if (offense.hasCrit || offense.hasLethality) return true
    const adOnly =
      (offense.hasAd || offense.hasArmorPen) &&
      !offense.hasAp &&
      !offense.hasSupport &&
      !offense.hasDefense
    if (adOnly) return true
    if (role === 'Mage' || role === 'Support') {
      if (
        offense.hasAd &&
        !offense.hasAp &&
        !offense.hasMagicPen &&
        !offense.hasSupport
      ) {
        return true
      }
    }
  }

  return false
}

interface BaseScoreResult {
  score: number
  reasons: string[]
}

function computeBaseScore(
  item: ItemData,
  profile: ChampionBuildProfile,
  weights: StatWeights,
): BaseScoreResult {
  let score = 0
  const contributions: Array<{ key: string; value: number }> = []

  for (const [key, weight] of Object.entries(weights)) {
    const raw = item.stats[key] ?? 0
    if (raw <= 0 || weight <= 0) continue

    const divisor = STAT_DIVISORS[key] ?? 10
    const normalized = Math.min(raw / divisor, 10)
    const contribution = normalized * weight
    score += contribution
    contributions.push({ key, value: contribution })
  }

  const effectTags = new Set(item.effectTags)

  // ロール固有の定番効果には薄くボーナスを付ける。
  if (profile.primaryRole === 'Support') {
    if ((item.stats.healShieldPower ?? 0) > 0) score += 1
    if (effectTags.has('シールド付与')) score += 1.5
    if (effectTags.has('行動妨害解除(QSS/ミカエル)')) score += 1
  }
  if (
    (profile.primaryRole === 'Marksman' ||
      profile.primaryRole === 'Assassin') &&
    effectTags.has('物理防御貫通')
  ) {
    score += 1.5
  }
  if (profile.primaryRole === 'Mage' && effectTags.has('魔法防御貫通')) {
    score += 1.5
  }
  if (
    profile.primaryRole === 'Fighter' &&
    effectTags.has('最大体力比例ダメージ')
  ) {
    score += 1
  }

  const reasons: string[] = []
  contributions.sort((a, b) => b.value - a.value)

  const topLabels = Array.from(
    new Set(
      contributions
        .slice(0, 3)
        .map((entry) => STAT_LABELS[entry.key])
        .filter((label): label is string => Boolean(label)),
    ),
  )

  if (topLabels.length > 0) {
    reasons.push(
      `${profile.primaryRole}の主要ステータス（${topLabels.join(' / ')}）が噛み合う`,
    )
  }

  const focusStats =
    profile.damageFocus === 'AD'
      ? ['ad', 'attackSpeed', 'crit', 'armorPen', 'armorPenPercent', 'lethality']
      : ['ap', 'magicPen', 'magicPenPercent']

  if (focusStats.some((key) => (item.stats[key] ?? 0) > 0)) {
    reasons.push(
      `${profile.damageFocus}主体の火力を伸ばせる`,
    )
  }

  if (reasons.length === 0) reasons.push('基礎ステータスの汎用適性')

  return { score, reasons }
}

/* ------------------------------------------------------------------ */
/* 敵構成に対する対策スコア（アプローチB）                             */
/* ------------------------------------------------------------------ */

interface CounterScoreResult {
  score: number
  reasons: string[]
}

function computeCounterScore(
  item: ItemData,
  summary: EnemyTeamSummary,
  profile: ChampionBuildProfile,
): CounterScoreResult {
  if (summary.championCount === 0) return { score: 0, reasons: [] }

  let score = 0
  const reasons: string[] = []
  const stats = item.stats
  const effectTags = new Set(item.effectTags)
  const damage = summary.damage
  const physicalRatio = damage.total > 0 ? damage.physical / damage.total : 0
  const magicRatio = damage.total > 0 ? damage.magic / damage.total : 0

  /* 1. 敵のダメージ比率に応じた AR / MR 加点 */
  const armor = stats.armor ?? 0
  const mr = stats.mr ?? 0

  if (armor > 0 && physicalRatio > 0.2) {
    score += (armor / 10) * physicalRatio * 12
    if (physicalRatio >= 0.45) {
      reasons.push(
        `敵の物理ダメージ比率が高いため（${Math.round(physicalRatio * 100)}%）`,
      )
    }
  }

  if (mr > 0 && magicRatio > 0.2) {
    score += (mr / 10) * magicRatio * 12
    if (magicRatio >= 0.45) {
      reasons.push(
        `敵の魔法ダメージ比率が高いため（${Math.round(magicRatio * 100)}%）`,
      )
    }
  }

  /* 2. 回復・自己回復対策 */
  if (effectTags.has('重傷') && summary.gimmicks.heal > 0) {
    score += 12 + summary.gimmicks.heal * 18
    reasons.push(`敵${summary.gimmicks.heal}体の回復・自己回復を阻害`)
  }

  /* 3. シールド対策 */
  if (effectTags.has('シールド破壊') && summary.gimmicks.shield > 0) {
    score += 12 + summary.gimmicks.shield * 18
    reasons.push(`敵${summary.gimmicks.shield}体のシールドを破壊`)
  }

  /* 4. ハードCC対策 */
  if (summary.gimmicks.hardCc > 0) {
    const champions = summary.gimmicks.hardCc
    const skills = summary.gimmicks.hardCcSkills

    if (effectTags.has('行動妨害耐性')) {
      score += 8 + champions * 4 + skills * 1.5
      reasons.push(`敵のハードCC ${skills}件に耐性で対抗`)
    }
    if (effectTags.has('行動妨害解除(QSS/ミカエル)')) {
      score += 10 + champions * 5 + skills * 1.5
      reasons.push('敵のハードCCを解除できる')
    }
    if (effectTags.has('スペルシールド')) {
      score += 6 + champions * 4
      reasons.push('敵の主要CCをスペルシールドで無効化')
    }
  }

  /* 5. タンク対策 */
  if (summary.gimmicks.tank > 0) {
    const tanks = summary.gimmicks.tank

    if (effectTags.has('最大体力比例ダメージ')) {
      score += 10 + tanks * 8
      reasons.push(`敵タンク${tanks}体への最大体力比例ダメージ`)
    }
    if (effectTags.has('物理防御貫通') && profile.damageFocus === 'AD') {
      score += 8 + tanks * 7
      reasons.push(`敵タンク${tanks}体への物理防御貫通`)
    }
    if (effectTags.has('魔法防御貫通') && profile.damageFocus === 'AP') {
      score += 8 + tanks * 7
      reasons.push(`敵タンク${tanks}体への魔法防御貫通`)
    }
  }

  return { score, reasons }
}

/* ------------------------------------------------------------------ */
/* 推薦の組み立て                                                      */
/* ------------------------------------------------------------------ */

const CORE_CANDIDATE_COUNT = 3
const COUNTER_CANDIDATE_COUNT = 4
const BOOTS_CANDIDATE_COUNT = 2

function roundScore(value: number): number {
  return Math.round(value * 10) / 10
}

function buildEntry(
  item: ItemData,
  profile: ChampionBuildProfile,
  summary: EnemyTeamSummary,
  weights: StatWeights,
): ItemRecommendationEntry | null {
  if (isItemExcludedForProfile(item, profile)) return null

  const base = computeBaseScore(item, profile, weights)
  const counter = computeCounterScore(item, summary, profile)

  return {
    item,
    totalScore: roundScore(base.score + counter.score),
    baseScore: roundScore(base.score),
    counterScore: roundScore(counter.score),
    baseReasons: base.reasons,
    counterReasons: counter.reasons,
    reasons:
      counter.reasons.length > 0
        ? [...counter.reasons, ...base.reasons]
        : base.reasons,
  }
}

/**
 * 自分のチャンピオンと敵チームから、ブーツ・コア・対策アイテムを推薦する。
 * 敵が0体でもロール適性によるコアとブーツは返す（対策枠は空になる）。
 */
export function recommendItems(
  champion: ChampionProfile,
  enemies: ChampionProfile[],
  items: ItemData[] = ITEMS,
): BuildRecommendation {
  const profile = buildChampionProfile(champion)
  const summary = analyzeEnemyTeam(enemies)
  const weights = buildEffectiveWeights(profile)

  const boots: ItemRecommendationEntry[] = []
  const completed: ItemRecommendationEntry[] = []

  for (const item of items) {
    const entry = buildEntry(item, profile, summary, weights)
    if (!entry) continue
    if (item.category === 'boots') boots.push(entry)
    else completed.push(entry)
  }

  boots.sort(
    (a, b) =>
      b.totalScore - a.totalScore ||
      b.baseScore - a.baseScore ||
      a.item.name.localeCompare(b.item.name, 'ja'),
  )

  /*
   * 敵のダメージ比率と無関係な防御ブーツを除外する。
   * 例: 敵がAP偏重なのにARだけを伸ばすプレート スチールキャップを推薦しない。
   * マーキュリー ブーツはMRが活きない相手でも、ハードCC対策としての価値は残す。
   */
  let recommendedBoots = boots
  if (summary.championCount > 0 && summary.damage.total > 0) {
    const physicalRatio =
      summary.damage.physical / summary.damage.total
    const magicRatio = summary.damage.magic / summary.damage.total

    recommendedBoots = boots.filter((entry) => {
      const bootStats = entry.item.stats
      const armor = bootStats.armor ?? 0
      const mr = bootStats.mr ?? 0
      const hasMagicPen = (bootStats.magicPen ?? 0) > 0
      const hasAttackSpeed = (bootStats.attackSpeed ?? 0) > 0

      // ダメージ属性と逆の攻撃ブーツは推薦しない。
      if (profile.damageFocus === 'AD' && hasMagicPen) return false
      if (profile.damageFocus === 'AP' && hasAttackSpeed) return false
      if (
        profile.primaryRole === 'Tank' &&
        profile.damageFocus === 'AD' &&
        hasAttackSpeed
      ) {
        return false
      }

      if (armor > 0 && mr === 0 && physicalRatio < 0.2) return false
      if (
        mr > 0 &&
        armor === 0 &&
        magicRatio < 0.2 &&
        summary.gimmicks.hardCc === 0
      ) {
        return false
      }

      return true
    })

    if (recommendedBoots.length === 0) recommendedBoots = boots
  }

  const core = [...completed]
    .sort(
      (a, b) =>
        b.baseScore - a.baseScore ||
        b.totalScore - a.totalScore ||
        a.item.name.localeCompare(b.item.name, 'ja'),
    )
    .slice(0, CORE_CANDIDATE_COUNT)

  const coreIds = new Set(core.map((entry) => entry.item.id))

  const counters = completed
    .filter((entry) => !coreIds.has(entry.item.id) && entry.counterScore > 0)
    .sort(
      (a, b) =>
        b.totalScore - a.totalScore ||
        b.counterScore - a.counterScore ||
        a.item.name.localeCompare(b.item.name, 'ja'),
    )
    .slice(0, COUNTER_CANDIDATE_COUNT)

  return {
    profile,
    summary,
    boots: recommendedBoots.slice(0, BOOTS_CANDIDATE_COUNT),
    core,
    counters,
  }
}
