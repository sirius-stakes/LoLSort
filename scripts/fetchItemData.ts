/**
 * サモナーズリフト用アイテムデータを Data Dragon (ja_JP) から取得し、
 * アプリの型定義 (src/types/item.ts) に合わせて src/data/items.json を生成する。
 *
 * 実行:
 *   npm run fetch:items
 *   node scripts/fetchItemData.ts
 *
 * Node.js 23.6+ では TypeScript の型注釈をネイティブに除去して実行できる。
 *
 * データソース:
 *   Riot Data Dragon (ja_JP) — アイテム名・説明・価格・ステータス・画像
 */
import fs from 'node:fs/promises'
import path from 'node:path'
import {
  ITEM_EFFECT_TAGS,
  type ItemCategory,
  type ItemData,
  type ItemDataFile,
} from '../src/types/item.ts'

/* ------------------------------------------------------------------ */
/* 設定                                                                */
/* ------------------------------------------------------------------ */

const ROOT = path.resolve(import.meta.dirname, '..')
const CACHE_DIR = path.join(ROOT, 'scripts', '.cache')
const OUT_FILE = path.join(ROOT, 'src', 'data', 'items.json')

const DDRAGON = 'https://ddragon.leagueoflegends.com'
const LOCALE = 'ja_JP'
const USER_AGENT = 'rift-items-data-builder/1.0'
const WEEK_MS = 1000 * 60 * 60 * 24 * 7
const SR_MAP_ID = '11'

const COMPLETED_MIN_PRICE = 2000
const BOOTS_MIN_PRICE = 900

/** サモナーズリフトの通常アイテムは4桁ID。6桁IDはオーン/別モード用。 */
const STANDARD_ITEM_ID = /^\d{4}$/

/* ------------------------------------------------------------------ */
/* fetch ヘルパー                                                       */
/* ------------------------------------------------------------------ */

async function sleep(ms: number): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, ms))
}

async function fetchJson(
  url: string,
  cacheName: string,
  maxAgeMs = WEEK_MS,
): Promise<any> {
  await fs.mkdir(CACHE_DIR, { recursive: true })
  const cachePath = path.join(CACHE_DIR, cacheName)

  try {
    const stat = await fs.stat(cachePath)
    if (Date.now() - stat.mtimeMs < maxAgeMs) {
      return JSON.parse(await fs.readFile(cachePath, 'utf8'))
    }
  } catch {
    /* cache miss */
  }

  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const res = await fetch(url, {
        headers: { 'user-agent': USER_AGENT },
      })
      if (!res.ok) throw new Error(`${res.status} ${res.statusText}`)
      const json = await res.json()
      await fs.writeFile(cachePath, JSON.stringify(json))
      return json
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      if (attempt === 3) throw new Error(`Fetch failed: ${url} (${message})`)
      await sleep(500 * attempt)
    }
  }

  throw new Error(`Fetch failed: ${url}`)
}

/* ------------------------------------------------------------------ */
/* テキストヘルパー                                                     */
/* ------------------------------------------------------------------ */

function decodeEntities(input: string): string {
  return input
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
}

/**
 * Data Dragon の説明文に含まれる `<scaleXxx>...</scaleXxx>` タグを処理する。
 *
 * - ゼロやゼロ比率のプレースホルダー（`<scaleAD>0の攻撃力</scaleAD>` など）は
 *   内容ごと除去する。
 * - 効果の発動条件や倍率を説明する語句（「増加マナの1%」など）は残す。
 */
function cleanScaleTags(input: string): string {
  return input.replace(
    /<scale[a-z]*\b[^>]*>([\s\S]*?)<\/scale[a-z]*\b[^>]*>/gi,
    (_, content: string) => {
      const text = content.trim()
      // ゼロプレースホルダー（0、0の、0%、0マナ など）を先頭から除去。
      // ただし「360」のような通常の数値はそのまま残す。
      return text.replace(/^[0０]+(?:の|%|％)?(?![0-9０])\s*/, '')
    },
  )
}

/**
 * ダメージ・回復・移動速度タグに含まれるゼロプレースホルダーを除去する。
 * 例: `<magicDamage>0の魔法ダメージ</magicDamage>` → `魔法ダメージ`
 */
function cleanEffectValueTags(input: string): string {
  return input
    .replace(
      /<(\/?)(?:magicDamage|physicalDamage|trueDamage|healing|shield|speed|attackSpeed|abilityPower|lifeSteal|OnHit|status|keyword)\b[^>]*>/gi,
      '<$1effectValue>',
    )
    .replace(
      /<effectValue>([^<]*?)(?<!\d)[0０]+(?:の|%|％)?(?!\d)([^<]*)<\/effectValue>/gi,
      '<effectValue>$1$2</effectValue>',
    )
    .replace(/<effectValue>([^<]+)<\/effectValue>/gi, '$1')
}

function stripScaleTags(input: string): string {
  return cleanScaleTags(cleanEffectValueTags(input))
}

function stripHtml(input = ''): string {
  return decodeEntities(input)
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function cleanInline(input = ''): string {
  return decodeEntities(input)
    .replace(/<[^>]*>/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

function formatSectionTitle(name: string, note: string): string {
  const trimmedNote = note.trim()
  if (!trimmedNote || trimmedNote === '（）' || trimmedNote === '()') return name

  if (/^[（(].*[）)]$/.test(trimmedNote)) {
    const inner = trimmedNote.slice(1, -1).trim()
    return inner ? `${name}（${inner}）` : name
  }

  return `${name} ${trimmedNote}`
}

/**
 * ゼロのプレースホルダー（スケーリングや未確定の数値）を取り除く。
 * ただし「360」や「10%」のような通常の数値は残す。
 */
function cleanZeroPlaceholders(input: string): string {
  return input
    .replace(/(?<!\d)0[の％%](?!\d)/g, '')
    .replace(
      /(が|を|に|で|して|へ|から|ごとに|につき|だけ|ほど)\s*0[％%]?(?!\d)(?=\s*(?:増加|回復|獲得|低下|与え|軽減|上昇|加速|減少|変化|付与|奪う|与える|する))/g,
      '$1',
    )
    .replace(/(?<!\d)0秒(?:間)?(?!\d)/g, '')
}

function cleanHtml(input = ''): string {
  return stripHtml(stripScaleTags(decodeEntities(input)))
}

/**
 * 説明文から固有パッシブ・アクティブを抽出し、箇条書きに整形する。
 *
 * - `<stats>` ブロックはカード上のステータスバッジと重複するため除外する。
 * - `<passive>` / `<active>` の見出しを「• 【効果名】説明文」の形式に変換する。
 * - 文中で参照されている `「スコール」` などのパッシブ名は見出し扱いしない。
 */
function buildDescription(rawDescription: string): string {
  const normalized = stripScaleTags(decodeEntities(rawDescription))
    .replace(/<stats>[\s\S]*?<\/stats>/gi, '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<li\b[^>]*>/gi, ' / ')

  interface DescriptionSection {
    name: string
    note: string
    body: string[]
  }

  const sections: DescriptionSection[] = []
  const looseLines: string[] = []
  let current: DescriptionSection | null = null

  const flush = () => {
    if (current) sections.push(current)
    current = null
  }

  for (const rawLine of normalized.split('\n')) {
    const line = rawLine.trim()
    if (!line) continue

    const heading = line.match(/^<(passive|active)>(.*?)<\/\1>(.*)$/i)
    if (heading) {
      const name = cleanZeroPlaceholders(cleanInline(heading[2]))
      const note = cleanZeroPlaceholders(cleanInline(heading[3]))
      // 文中参照（「スコール」など）は見出しではなく本文として扱う。
      const isInlineReference = /^「.+」$/.test(name) && note.length > 0

      if (!isInlineReference) {
        flush()
        current = { name, note, body: [] }
        continue
      }
    }

    const text = cleanZeroPlaceholders(cleanInline(line))
    if (!text) continue

    if (current) current.body.push(text)
    else looseLines.push(text)
  }

  flush()

  const bullets = sections
    .map((section) => {
      const body = section.body.join(' ').trim()
      if (!body) return null

      const title = formatSectionTitle(section.name, section.note)

      return `• 【${title}】${body}`
    })
    .filter((line): line is string => Boolean(line))

  if (bullets.length === 0) return looseLines.join(' ').trim()

  const preface = looseLines.join(' ').trim()
  if (preface) bullets.unshift(`• ${preface}`)

  return bullets.join('\n')
}

/* ------------------------------------------------------------------ */
/* ステータスの正規化                                                   */
/* ------------------------------------------------------------------ */

/** Data Dragon の生ステータスキー → 正規化キー */
const RAW_STAT_KEYS: Record<string, { key: string; percent?: boolean }> = {
  FlatHPPoolMod: { key: 'hp' },
  FlatHPRegenMod: { key: 'hpRegen' },
  FlatMPPoolMod: { key: 'mana' },
  FlatMPRegenMod: { key: 'manaRegen' },
  FlatPhysicalDamageMod: { key: 'ad' },
  FlatMagicDamageMod: { key: 'ap' },
  FlatArmorMod: { key: 'armor' },
  FlatSpellBlockMod: { key: 'mr' },
  FlatAttackSpeedMod: { key: 'attackSpeed', percent: true },
  PercentAttackSpeedMod: { key: 'attackSpeed', percent: true },
  FlatCritChanceMod: { key: 'crit', percent: true },
  PercentCritChanceMod: { key: 'crit', percent: true },
  FlatCritDamageMod: { key: 'critDamage', percent: true },
  PercentCritDamageMod: { key: 'critDamage', percent: true },
  FlatMovementSpeedMod: { key: 'moveSpeed' },
  PercentMovementSpeedMod: { key: 'moveSpeedPercent', percent: true },
  PercentLifeStealMod: { key: 'lifesteal', percent: true },
  PercentOmnivampMod: { key: 'omnivamp', percent: true },
  FlatArmorPenetrationMod: { key: 'armorPen' },
  PercentArmorPenetrationMod: { key: 'armorPenPercent', percent: true },
  FlatMagicPenetrationMod: { key: 'magicPen' },
  PercentMagicPenetrationMod: { key: 'magicPenPercent', percent: true },
  FlatTenacityMod: { key: 'tenacity', percent: true },
  PercentTenacityMod: { key: 'tenacity', percent: true },
}

function round(value: number, digits = 2): number {
  const factor = 10 ** digits
  return Math.round(value * factor) / factor
}

function applyStatLabel(
  result: Record<string, number>,
  label: string,
  value: number,
  isPercent: boolean,
): void {
  switch (label) {
    case '体力':
      result.hp = value
      return
    case '基本体力自動回復':
      result.hpRegenPercent = value
      return
    case '攻撃力':
      result.ad = value
      return
    case '魔力':
      result.ap = value
      return
    case '物理防御':
      result.armor = value
      return
    case '魔法防御':
      result.mr = value
      return
    case 'マナ':
      result.mana = value
      return
    case '基本マナ自動回復':
      result.manaRegenPercent = value
      return
    case '攻撃速度':
      result.attackSpeed = value
      return
    case 'クリティカル率':
      result.crit = value
      return
    case 'クリティカルダメージ':
      result.critDamage = value
      return
    case '移動速度':
      if (isPercent) result.moveSpeedPercent = value
      else result.moveSpeed = value
      return
    case 'スキルヘイスト':
      result.abilityHaste = value
      return
    case '物理防御貫通':
      if (isPercent) result.armorPenPercent = value
      else result.armorPen = value
      return
    case '魔法防御貫通':
      if (isPercent) result.magicPenPercent = value
      else result.magicPen = value
      return
    case 'ライフスティール':
      result.lifesteal = value
      return
    case 'オムニヴァンプ':
      result.omnivamp = value
      return
    case '体力回復量とシールド量':
      result.healShieldPower = value
      return
    case '行動妨害耐性':
      result.tenacity = value
      return
    case '脅威':
      result.lethality = value
      return
    default:
      return
  }
}

/**
 * <stats> ブロックから主要ステータスを抽出する。
 * Data Dragon の item.stats にはスキルヘイスト・魔法防御貫通などが
 * 含まれないため、説明文のステータス表記も併用する。
 */
function parseDescriptionStats(rawDescription: string): Record<string, number> {
  const result: Record<string, number> = {}

  for (const block of rawDescription.matchAll(/<stats>([\s\S]*?)<\/stats>/gi)) {
    for (const segment of block[1].split(/<br\s*\/?>/i)) {
      const text = cleanHtml(segment).replaceAll('％', '%')
      // 値の先頭に + が付くケース（例: 「攻撃力 +10」）にも対応する。
      const match = text.match(/^(.+?)\s*([+-]?\d+(?:\.\d+)?)\s*(%)?$/)
      if (!match) continue

      const label = match[1].replace(/\s+/g, '')
      const value = Number(match[2])
      if (!Number.isFinite(value) || value === 0) continue

      applyStatLabel(result, label, value, Boolean(match[3]))
    }
  }

  return result
}

function buildStats(rawItem: any): Record<string, number> {
  const stats: Record<string, number> = {}

  for (const [rawKey, rawValue] of Object.entries(rawItem.stats ?? {})) {
    const numeric = Number(rawValue)
    if (!Number.isFinite(numeric)) continue

    const definition = RAW_STAT_KEYS[rawKey]
    if (!definition) continue

    const value = definition.percent ? numeric * 100 : numeric
    if (value !== 0) stats[definition.key] = round(value)
  }

  const fromDescription = parseDescriptionStats(String(rawItem.description ?? ''))
  for (const [key, value] of Object.entries(fromDescription)) {
    if (value !== 0) stats[key] = round(value)
  }

  return stats
}

/* ------------------------------------------------------------------ */
/* 効果タグの抽出                                                       */
/* ------------------------------------------------------------------ */

function asStringArray(value: unknown): string[] {
  if (Array.isArray(value)) return value.map(String)
  if (typeof value === 'string') return [value]
  return []
}

function extractEffectTags(
  description: string,
  stats: Record<string, number>,
): string[] {
  const text = description
  const tags = new Set<string>()

  const add = (label: (typeof ITEM_EFFECT_TAGS)[number]) => tags.add(label)

  // 重傷（日本語説明では「負傷」と表記される）
  if (/重傷|負傷/.test(text)) add('重傷')

  // シールド破壊（毒蛇の牙など）
  if (
    /盾崩し|(?:シールド|盾)[^。]{0,40}(?:破壊|耐久値[^。]{0,12}(?:低下|減少))/.test(
      text,
    )
  ) {
    add('シールド破壊')
  }

  // 行動妨害耐性
  if (/行動妨害耐性|行動阻害耐性/.test(text)) add('行動妨害耐性')

  // 行動妨害解除（マーキュリアル / ミカエル）
  if (/行動妨害[^。]{0,40}(?:除去|解除|無効化)/.test(text)) {
    add('行動妨害解除(QSS/ミカエル)')
  }

  // スロー付与。「スロウ効果が25%低下」など耐性表現は除外する。
  const slowText = text
    .replace(/スロウ効果[^。]{0,20}(?:軽減|低下)/g, ' ')
    .replace(/スロウ効果[^。]{0,20}付与すると/g, ' ')
  if (/スロウ|スロー/.test(slowText)) add('スロー')

  // 移動速度増加
  if (
    (stats.moveSpeed ?? 0) > 0 ||
    (stats.moveSpeedPercent ?? 0) > 0 ||
    /移動速度[^。]{0,20}(?:増加|上昇)/.test(text)
  ) {
    add('移動速度増加')
  }

  // 物理防御貫通（脅威 = フラット物理防御貫通も含む）
  if (
    (stats.armorPen ?? 0) > 0 ||
    (stats.armorPenPercent ?? 0) > 0 ||
    (stats.lethality ?? 0) > 0 ||
    /物理防御貫通/.test(text)
  ) {
    add('物理防御貫通')
  }

  // 魔法防御貫通
  if (
    (stats.magicPen ?? 0) > 0 ||
    (stats.magicPenPercent ?? 0) > 0 ||
    /魔法防御貫通/.test(text)
  ) {
    add('魔法防御貫通')
  }

  // 最大体力比例ダメージ。
  // 「最大体力の25%にあたるダメージを与えると」のような発動条件は除外する。
  const maxHpDamageText = text.replace(
    /最大体力[^。]{0,40}ダメージを与えると/g,
    ' ',
  )
  if (
    /最大体力[^。]{0,40}ダメージ|現在体力[^。]{0,40}ダメージ|体力の[^。]{0,20}割合[^。]{0,20}ダメージ/.test(
      maxHpDamageText,
    )
  ) {
    add('最大体力比例ダメージ')
  }

  // シールド付与。
  // 「味方にシールドを付与すると発動」のようなトリガー条件は除外する。
  const shieldText = text.replace(/シールド[^。]{0,20}付与すると/g, ' ')
  if (
    /シールド[^。]{0,20}(?:獲得|付与|得る|得て|変換)/.test(shieldText)
  ) {
    add('シールド付与')
  }

  // ライフスティール / オムニヴァンプ
  if (
    (stats.lifesteal ?? 0) > 0 ||
    (stats.omnivamp ?? 0) > 0 ||
    /ライフ\s*スティール|ライフスティール|オムニヴァンプ|体力吸収/.test(text)
  ) {
    add('ライフスティール/オムニヴァンプ')
  }

  // 無敵 / 固有防御（ゾーニャの砂時計、ガーディアン エンジェル等）
  if (/固有時停止|時間停止|無敵|復活|起死回生|ターゲット不可/.test(text)) {
    add('無敵/固有防御(ゾーニャ/GA等)')
  }

  // スペルシールド
  if (/スペルシールド|スキル[^。]{0,20}ブロック/.test(text)) {
    add('スペルシールド')
  }

  return ITEM_EFFECT_TAGS.filter((label) => tags.has(label))
}

/* ------------------------------------------------------------------ */
/* フィルタリング                                                       */
/* ------------------------------------------------------------------ */

function isSummonersRiftItem(rawItem: any): boolean {
  return (
    rawItem?.maps?.[SR_MAP_ID] === true &&
    rawItem?.gold?.purchasable === true &&
    rawItem?.inStore !== false &&
    !rawItem?.requiredChampion &&
    !rawItem?.requiredAlly
  )
}

/**
 * ティア2ブーツを素材に作られるオーンのアップグレード品か。
 * 3172 (ガンメタル ブーツ) のように Boots タグを失うものも含めて判定する。
 */
function isMasterworkBoot(
  rawItem: any,
  allItems: Record<string, any>,
): boolean {
  const parents = asStringArray(rawItem?.from)
    .map((id) => allItems[id])
    .filter(Boolean)

  return parents.some(
    (parent: any) =>
      Array.isArray(parent.tags) &&
      parent.tags.includes('Boots') &&
      Number(parent.gold?.total ?? 0) >= BOOTS_MIN_PRICE,
  )
}

/**
 * 実質的な進化先を持つか。
 * オーンのアップグレード品や別モード用IDしか進化先にない場合は
 * 「進化先なし」として扱う。
 */
function hasEffectiveUpgrade(
  rawItem: any,
  allItems: Record<string, any>,
): boolean {
  return asStringArray(rawItem?.into).some((targetId) => {
    if (!STANDARD_ITEM_ID.test(targetId)) return false

    const target = allItems[targetId]
    if (!target) return false
    if (isMasterworkBoot(target, allItems)) return false

    return true
  })
}

/**
 * 同名アイテムが複数ある場合に、より標準的なIDを選ぶ。
 * 4桁IDのみを候補にした後なので、数値が小さい通常IDを優先する。
 */
function isMoreStandard(candidateId: string, currentId: string): boolean {
  return Number(candidateId) < Number(currentId)
}

/* ------------------------------------------------------------------ */
/* アイテム生成                                                        */
/* ------------------------------------------------------------------ */

function buildItems(
  version: string,
  allItems: Record<string, any>,
): ItemData[] {
  /** 同名アイテムの重複排除 */
  const byName = new Map<string, [string, any]>()

  for (const [id, rawItem] of Object.entries(allItems)) {
    if (!STANDARD_ITEM_ID.test(id)) continue
    if (!isSummonersRiftItem(rawItem)) continue
    if (isMasterworkBoot(rawItem, allItems)) continue

    const name = String(rawItem?.name ?? '').trim()
    if (!name) continue

    const existing = byName.get(name)
    if (!existing || isMoreStandard(id, existing[0])) {
      byName.set(name, [id, rawItem])
    }
  }

  const items: ItemData[] = []

  for (const [id, rawItem] of byName.values()) {
    const tags = asStringArray(rawItem.tags)
    const total = Number(rawItem.gold?.total ?? 0)
    const hasUpgrade = hasEffectiveUpgrade(rawItem, allItems)

    let category: ItemCategory | null = null

    if (tags.includes('Boots')) {
      if (total >= BOOTS_MIN_PRICE && !hasUpgrade) category = 'boots'
    } else if (total >= COMPLETED_MIN_PRICE && !hasUpgrade) {
      category = 'completed'
    }

    if (!category) continue

    const rawDescription = String(rawItem.description ?? '')
    const description = buildDescription(rawDescription)
    const plaintext = cleanHtml(String(rawItem.plaintext ?? ''))
    const stats = buildStats(rawItem)
    // 効果タグはスケーリングラベル変換前のテキストから抽出する。
    // `<scaleArmor>物理防御貫通</scaleArmor>` のような内側の語を失わないため。
    const effectDescription = stripHtml(rawDescription)

    items.push({
      id,
      name: String(rawItem.name),
      iconUrl: `${DDRAGON}/cdn/${version}/img/item/${String(rawItem.image?.full ?? '')}`,
      plaintext,
      description,
      gold: {
        base: Number(rawItem.gold?.base ?? 0),
        total,
        sell: Number(rawItem.gold?.sell ?? 0),
        purchasable: Boolean(rawItem.gold?.purchasable),
      },
      stats,
      tags,
      category,
      effectTags: extractEffectTags(effectDescription, stats),
    })
  }

  items.sort((a, b) => a.name.localeCompare(b.name, 'ja'))

  return items
}

/* ------------------------------------------------------------------ */
/* main                                                                */
/* ------------------------------------------------------------------ */

async function main(): Promise<void> {
  console.log('Fetching Data Dragon versions...')
  const versions = await fetchJson(
    `${DDRAGON}/api/versions.json`,
    'ddragon-versions.json',
    WEEK_MS,
  )
  const version = String(versions[0])

  console.log(`Data Dragon ${version} / ${LOCALE}`)
  const index = await fetchJson(
    `${DDRAGON}/cdn/${version}/data/${LOCALE}/item.json`,
    `ddragon-${version}-${LOCALE}-item.json`,
    WEEK_MS,
  )

  const rawItems = (index.data ?? {}) as Record<string, any>
  console.log(`Items in Data Dragon: ${Object.keys(rawItems).length}`)

  const items = buildItems(version, rawItems)
  const completedCount = items.filter(
    (item) => item.category === 'completed',
  ).length
  const bootsCount = items.filter((item) => item.category === 'boots').length

  if (items.length < 90 || completedCount < 80 || bootsCount < 5) {
    throw new Error(
      `Item count is unexpectedly low: total=${items.length}, completed=${completedCount}, boots=${bootsCount}. Data Dragon response may be incomplete.`,
    )
  }

  const duplicateNames = items
    .map((item) => item.name)
    .filter((name, index, names) => names.indexOf(name) !== index)

  if (duplicateNames.length > 0) {
    throw new Error(
      `Duplicate item names remain: ${[...new Set(duplicateNames)].join(', ')}`,
    )
  }

  const output: ItemDataFile = {
    meta: {
      version,
      locale: LOCALE,
      generatedAt: new Date().toISOString(),
      itemCount: items.length,
      completedCount,
      bootsCount,
      sources: [
        'Data Dragon (Riot Games) — item names, descriptions, stats, prices and icons',
        'Japanese keyword parser — item effect tags',
      ],
    },
    items,
  }

  const json = JSON.stringify(output, null, 2)

  await fs.mkdir(path.dirname(OUT_FILE), { recursive: true })
  await fs.writeFile(OUT_FILE, `${json}\n`, 'utf8')

  const sizeKb = (Buffer.byteLength(json) / 1024).toFixed(1)
  console.log(`✓ ${OUT_FILE}`)
  console.log(
    `  ${items.length} items (${completedCount} completed / ${bootsCount} boots) / patch ${version} / ${sizeKb} KB`,
  )

  const tagCounts = new Map<string, number>(
    ITEM_EFFECT_TAGS.map((tag) => [tag, 0]),
  )
  for (const item of items) {
    for (const tag of item.effectTags) {
      tagCounts.set(tag, (tagCounts.get(tag) ?? 0) + 1)
    }
  }

  console.log('Effect tags:')
  for (const [tag, count] of tagCounts) {
    console.log(`  ${tag}: ${count}`)
  }
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
