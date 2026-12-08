import { useMemo, useState } from 'react'
import {
  CHAMPIONS,
  CHAMPION_BY_KEY,
  DEFAULT_CHAMPION_KEY,
} from '../../data/champions'
import type { ChampionProfile } from '../../types/champion'
import { recommendItems } from '../../utils/itemRecommender'
import { ChampionCombobox } from '../../components/ChampionCombobox'
import { SparkIcon, XIcon } from '../../components/Icons'
import { RecommendationCard } from './RecommendationCard'
import {
  BUILD_GIMMICK_META,
  BUILD_ROLE_META,
  DAMAGE_FOCUS_META,
  DAMAGE_SEGMENT_META,
} from './meta'

const MAX_ENEMIES = 5
const SLOT_INDICES = Array.from({ length: MAX_ENEMIES }, (_, index) => index)

export function BuildRecommenderTab() {
  const [selfKey, setSelfKey] = useState(DEFAULT_CHAMPION_KEY)
  const [enemyKeys, setEnemyKeys] = useState<string[]>([])
  const [openPicker, setOpenPicker] = useState<'self' | 'enemy' | null>(null)

  const self = CHAMPION_BY_KEY.get(selfKey) ?? CHAMPIONS[0]

  const enemies = useMemo(
    () =>
      enemyKeys
        .map((key) => CHAMPION_BY_KEY.get(key))
        .filter((champion): champion is ChampionProfile => Boolean(champion)),
    [enemyKeys],
  )

  const recommendation = useMemo(
    () => recommendItems(self, enemies),
    [self, enemies],
  )

  const { profile, summary } = recommendation
  const activeRole = BUILD_ROLE_META[profile.primaryRole]
  const damageFocus = DAMAGE_FOCUS_META[profile.damageFocus]

  const handleSelfChange = (key: string) => {
    setSelfKey(key)
    setEnemyKeys((previous) => previous.filter((enemyKey) => enemyKey !== key))
  }

  const addEnemy = (key: string) => {
    if (enemyKeys.includes(key) || enemyKeys.length >= MAX_ENEMIES) return
    const next = [...enemyKeys, key]
    setEnemyKeys(next)
    if (next.length >= MAX_ENEMIES) setOpenPicker(null)
  }

  const removeEnemy = (key: string) => {
    setEnemyKeys((previous) => previous.filter((enemyKey) => enemyKey !== key))
  }

  const handleOpenChange =
    (source: 'self' | 'enemy') => (open: boolean) => {
      setOpenPicker((current) =>
        open ? source : current === source ? null : current,
      )
    }

  const damage = summary.damage
  const damageSegments = [
    {
      id: 'physical' as const,
      value: damage.physical,
      pct: damage.physicalPct,
    },
    { id: 'magic' as const, value: damage.magic, pct: damage.magicPct },
    { id: 'true' as const, value: damage.true, pct: damage.truePct },
  ]

  return (
    <div className="space-y-5">
      <section
        className={`rounded-xl border border-[#785A28]/30 bg-[#091428]/75 p-4 shadow-[0_20px_60px_rgba(0,0,0,0.25)] backdrop-blur sm:p-5 ${
          openPicker ? 'relative z-40' : ''
        }`}
      >
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <SparkIcon className="h-3.5 w-3.5 text-[#C89B3C]" />
              <h2 className="font-display text-sm font-bold tracking-wide text-[#F0E6D2]">
                チャンピオン・敵チーム構成
              </h2>
            </div>
            <p className="mt-1 text-[10px] leading-relaxed text-[#A09B8C]">
              自分のチャンピオンと敵チーム（最大5体）を選ぶと、ロール適性と敵構成の脅威からビルドを推薦します。
            </p>
          </div>
          <span className="rounded-full border border-[#785A28]/40 bg-[#0A1428]/60 px-2.5 py-1 text-[9px] tabular-nums text-[#A09B8C]">
            敵 {enemies.length} / {MAX_ENEMIES}
          </span>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.25fr)]">
          <div className="rounded-xl border border-[#C89B3C]/35 bg-[#0A1428]/65 p-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[9px] font-semibold uppercase tracking-[0.2em] text-[#A09B8C]">
                自分のチャンピオン
              </span>
              <span className="text-[9px] text-[#A09B8C]/70">1体選択</span>
            </div>

            <div className="mt-2">
              <ChampionCombobox
                value={selfKey}
                onChange={handleSelfChange}
                placeholder="自分のチャンピオンを選択"
                ariaLabel="自分のチャンピオンを選択"
                accent="gold"
                onOpenChange={handleOpenChange('self')}
              />
            </div>

            <div className="mt-3 flex items-center gap-2.5">
              <img
                src={self.championIconUrl}
                alt={self.championName}
                className="h-11 w-11 shrink-0 rounded-full border-2 border-[#C89B3C]/55 bg-[#0A1428] object-cover shadow-[0_0_0_2px_rgba(1,10,19,0.9)]"
                onError={(event) => {
                  event.currentTarget.src = '/hex.svg'
                }}
              />
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-[#F5D793]">
                  {self.championName}
                </p>
                <p className="truncate text-[9px] uppercase tracking-wider text-[#A09B8C]">
                  {self.roles.join(' / ')}・{self.lanes.join(' / ')}
                </p>
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-1.5">
              <span
                className={`inline-flex items-center gap-1 rounded border px-1.5 py-0.5 text-[9px] font-semibold leading-none ${activeRole.badge}`}
              >
                <span className={`h-1 w-1 rounded-full ${activeRole.dot}`} />
                {activeRole.label}
              </span>
              <span
                title={damageFocus.description}
                className={`inline-flex items-center rounded border px-1.5 py-0.5 text-[9px] font-semibold leading-none ${damageFocus.badge}`}
              >
                {damageFocus.label}
              </span>
              <span className="text-[9px] tabular-nums text-[#A09B8C]">
                物理 {profile.damageCounts.physical} / 魔法{' '}
                {profile.damageCounts.magic}
                {profile.damageCounts.true > 0
                  ? ` / 確定 ${profile.damageCounts.true}`
                  : ''}
              </span>
            </div>
          </div>

          <div className="rounded-xl border border-[#E0645A]/30 bg-[#0A1428]/65 p-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[9px] font-semibold uppercase tracking-[0.2em] text-[#A09B8C]">
                敵チーム構成
              </span>
              <button
                type="button"
                onClick={() => setEnemyKeys([])}
                disabled={enemies.length === 0}
                className="inline-flex items-center gap-1 rounded border border-[#785A28]/40 bg-[#010A13]/55 px-2 py-1 text-[9px] font-semibold text-[#A09B8C] transition hover:border-[#E0645A]/50 hover:text-[#FFB9AE] disabled:cursor-not-allowed disabled:opacity-35"
              >
                <XIcon className="h-2.5 w-2.5" />
                全解除
              </button>
            </div>

            <div className="mt-2 grid grid-cols-3 gap-1.5 sm:grid-cols-5">
              {SLOT_INDICES.map((index) => {
                const key = enemyKeys[index]
                const champion = key ? CHAMPION_BY_KEY.get(key) : undefined

                if (!champion) {
                  return (
                    <div
                      key={`empty-${index}`}
                      className="flex min-h-[74px] flex-col items-center justify-center rounded-lg border border-dashed border-[#785A28]/35 bg-[#010A13]/35 px-1 py-2 text-center"
                    >
                      <span className="grid h-7 w-7 place-items-center rounded-full border border-[#785A28]/40 text-[14px] font-light text-[#785A28]">
                        +
                      </span>
                      <span className="mt-1 text-[8px] leading-tight text-[#A09B8C]/65">
                        空き {index + 1}
                      </span>
                    </div>
                  )
                }

                return (
                  <div
                    key={champion.championKey}
                    className="relative flex min-h-[74px] flex-col items-center gap-1 rounded-lg border border-[#E0645A]/45 bg-[#2A1316]/45 px-1 py-2"
                  >
                    <img
                      src={champion.championIconUrl}
                      alt={champion.championName}
                      loading="lazy"
                      onError={(event) => {
                        event.currentTarget.src = '/hex.svg'
                      }}
                      className="h-8 w-8 rounded-full border border-[#E0645A]/55 bg-[#0A1428] object-cover"
                    />
                    <span className="w-full truncate text-center text-[8px] font-semibold leading-tight text-[#FFD5CF]">
                      {champion.championName}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeEnemy(champion.championKey)}
                      aria-label={`${champion.championName}を敵チームから外す`}
                      className="absolute -right-1 -top-1 grid h-4 w-4 place-items-center rounded-full border border-[#E0645A]/60 bg-[#1A0F12] text-[#FFB9AE] transition hover:bg-[#E0645A]/25"
                    >
                      <XIcon className="h-2.5 w-2.5" />
                    </button>
                  </div>
                )
              })}
            </div>

            {enemies.length < MAX_ENEMIES ? (
              <div className="mt-2 flex items-center gap-2">
                <div className="min-w-0 flex-1">
                  <ChampionCombobox
                    value=""
                    onChange={addEnemy}
                    disabledKeys={[selfKey, ...enemyKeys]}
                    placeholder="敵チャンピオンを追加"
                    ariaLabel="敵チャンピオンを追加"
                    accent="cyan"
                    onOpenChange={handleOpenChange('enemy')}
                  />
                </div>
                <span className="shrink-0 text-[9px] tabular-nums text-[#A09B8C]">
                  あと {MAX_ENEMIES - enemies.length} 体
                </span>
              </div>
            ) : (
              <p className="mt-2 rounded-lg border border-[#E0645A]/35 bg-[#E0645A]/[0.06] px-2 py-1.5 text-center text-[9px] text-[#FFB9AE]">
                敵チームは最大5体です
              </p>
            )}
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-[#785A28]/30 bg-[#091428]/75 p-4 shadow-[0_20px_60px_rgba(0,0,0,0.25)] backdrop-blur sm:p-5">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <SparkIcon className="h-3.5 w-3.5 text-[#C89B3C]" />
              <h2 className="font-display text-sm font-bold tracking-wide text-[#F0E6D2]">
                敵チーム傾向サマリー
              </h2>
            </div>
            <p className="mt-1 text-[10px] leading-relaxed text-[#A09B8C]">
              敵スキルのダメージ属性比率と、警戒すべきギミックの数をリアルタイム集計します。
            </p>
          </div>
          {enemies.length > 0 && (
            <span className="rounded-full border border-[#785A28]/40 bg-[#0A1428]/60 px-2.5 py-1 text-[9px] tabular-nums text-[#A09B8C]">
              ダメージスキル {damage.total} 件
            </span>
          )}
        </div>

        {enemies.length === 0 ? (
          <div className="mt-4 flex min-h-[120px] flex-col items-center justify-center rounded-lg border border-dashed border-[#785A28]/40 bg-[#010A13]/40 px-4 text-center">
            <p className="text-[11px] font-semibold text-[#F0E6D2]">
              敵チャンピオンを追加すると傾向が表示されます
            </p>
            <p className="mt-1 text-[10px] text-[#A09B8C]">
              1体目を選んだ時点からダメージ比率とギミック警戒度を集計します。
            </p>
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
            <div className="rounded-lg border border-[#785A28]/30 bg-[#010A13]/45 p-3">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[10px] font-semibold text-[#F0E6D2]">
                  敵ダメージ比率
                </p>
                <span className="text-[9px] text-[#A09B8C]">
                  スキル属性数ベース
                </span>
              </div>

              {damage.total > 0 ? (
                <>
                  <div className="mt-2 flex h-4 w-full overflow-hidden rounded-full border border-[#785A28]/35 bg-[#0A1428]">
                    {damageSegments
                      .filter((segment) => segment.value > 0)
                      .map((segment) => (
                        <div
                          key={segment.id}
                          title={`${DAMAGE_SEGMENT_META[segment.id].label} ${segment.pct}%`}
                          className={`h-full ${DAMAGE_SEGMENT_META[segment.id].bar}`}
                          style={{ width: `${segment.pct}%` }}
                        />
                      ))}
                  </div>

                  <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
                    {damageSegments.map((segment) => {
                      const meta = DAMAGE_SEGMENT_META[segment.id]

                      return (
                        <span
                          key={segment.id}
                          className="inline-flex items-center gap-1 text-[9px] text-[#A09B8C]"
                        >
                          <span
                            className={`h-2 w-2 rounded-sm ${meta.bar}`}
                          />
                          <span className={meta.text}>{meta.label}</span>
                          <span className="font-bold tabular-nums text-[#F0E6D2]">
                            {segment.pct}%
                          </span>
                          <span className="tabular-nums text-[#A09B8C]/60">
                            ({segment.value})
                          </span>
                        </span>
                      )
                    })}
                  </div>

                  <p className="mt-2 text-[9px] leading-relaxed text-[#A09B8C]/80">
                    {damage.magicPct >= 50
                      ? '魔法ダメージが過半数のため、MRアイテムの優先度が上がります。'
                      : damage.physicalPct >= 50
                        ? '物理ダメージが過半数のため、ARアイテムの優先度が上がります。'
                        : '物理・魔法が混在しているため、両方の防御ステータスを検討してください。'}
                  </p>
                </>
              ) : (
                <p className="mt-3 rounded border border-dashed border-[#785A28]/35 px-2 py-3 text-center text-[10px] text-[#A09B8C]">
                  ダメージ属性を持つスキルが見つかりません
                </p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2">
              {BUILD_GIMMICK_META.map((meta) => {
                const count = summary.gimmicks[meta.id]
                const warn = count > 0
                const detail =
                  meta.id === 'hardCc'
                    ? `ハードCCスキル ${summary.gimmicks.hardCcSkills} 件`
                    : meta.id === 'tank'
                      ? 'Tankロールの敵'
                      : meta.id === 'heal'
                        ? '回復効果持ちの敵'
                        : 'シールド効果持ちの敵'

                return (
                  <div
                    key={meta.id}
                    className={`rounded-lg border p-2.5 ${
                      warn
                        ? meta.badge
                        : 'border-[#785A28]/25 bg-[#010A13]/35 text-[#A09B8C]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-1">
                      <span className="text-[9px] font-semibold leading-tight">
                        {meta.label}
                      </span>
                      {warn && (
                        <span className="shrink-0 rounded border border-[#E0645A]/50 bg-[#E0645A]/15 px-1 py-0.5 text-[8px] font-bold leading-none text-[#FFB9AE]">
                          警戒
                        </span>
                      )}
                    </div>
                    <p className="mt-1.5 flex items-baseline gap-1">
                      <span
                        className={`text-xl font-bold tabular-nums ${
                          warn ? 'text-[#F0E6D2]' : 'text-[#A09B8C]/60'
                        }`}
                      >
                        {count}
                      </span>
                      <span className="text-[9px] opacity-70">体</span>
                    </p>
                    <p className="mt-0.5 text-[8px] leading-tight opacity-80">
                      {detail}
                    </p>
                  </div>
                )
              })}
            </div>
          </div>
        )}
      </section>

      <section>
        <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="flex flex-wrap items-baseline gap-2">
              <h2 className="font-display text-base font-bold tracking-wide text-[#F0E6D2] sm:text-lg">
                推奨ブーツ
              </h2>
              <span className="text-[10px] text-[#A09B8C]">
                敵のダメージ比率・CC量に応じて最適化
              </span>
            </div>
            <p className="mt-1 text-[10px] leading-relaxed text-[#A09B8C]">
              {enemies.length > 0
                ? '敵構成の脅威と自分のロール適性を合算して上位2候補を表示します。'
                : '敵未選択のため、ロール適性のみで候補を表示しています。'}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {recommendation.boots.map((entry, index) => (
            <RecommendationCard
              key={entry.item.id}
              entry={entry}
              variant="boots"
              rank={index + 1}
            />
          ))}
        </div>
      </section>

      <section>
        <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="flex flex-wrap items-baseline gap-2">
              <h2 className="font-display text-base font-bold tracking-wide text-[#F0E6D2] sm:text-lg">
                基本相性コア候補
              </h2>
              <span className="text-[10px] text-[#A09B8C]">
                {activeRole.label}・{damageFocus.label}の定番
              </span>
            </div>
            <p className="mt-1 text-[10px] leading-relaxed text-[#A09B8C]">
              自分のロール主要ステータスとダメージ属性に最も噛み合うアイテムです。
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {recommendation.core.map((entry, index) => (
            <RecommendationCard
              key={entry.item.id}
              entry={entry}
              variant="core"
              rank={index + 1}
            />
          ))}
        </div>
      </section>

      <section>
        <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="flex flex-wrap items-baseline gap-2">
              <h2 className="font-display text-base font-bold tracking-wide text-[#F0E6D2] sm:text-lg">
                状況別カウンター・対策アイテム
              </h2>
              <span className="text-[10px] text-[#A09B8C]">
                敵構成の脅威に刺さる候補
              </span>
            </div>
            <p className="mt-1 text-[10px] leading-relaxed text-[#A09B8C]">
              回復・シールド・ハードCC・タンクなど、敵のギミックに対する対策スコアが高い順です。
            </p>
          </div>
        </div>

        {enemies.length === 0 ? (
          <div className="flex min-h-[180px] flex-col items-center justify-center rounded-xl border border-dashed border-[#785A28]/40 bg-[#091428]/40 px-6 text-center">
            <div className="grid h-12 w-12 place-items-center rounded-full border border-[#785A28]/50 bg-[#0A1428] text-[#C89B3C]">
              <SparkIcon className="h-5 w-5" />
            </div>
            <h3 className="mt-3 text-sm font-bold text-[#F0E6D2]">
              敵チームを追加すると対策アイテムが表示されます
            </h3>
            <p className="mt-1 max-w-md text-[10px] leading-relaxed text-[#A09B8C]">
              敵の回復・シールド・ハードCC・タンク数、物理/魔法比率から状況別カウンターを算出します。
            </p>
          </div>
        ) : recommendation.counters.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {recommendation.counters.map((entry, index) => (
              <RecommendationCard
                key={entry.item.id}
                entry={entry}
                variant="counter"
                rank={index + 1}
              />
            ))}
          </div>
        ) : (
          <div className="flex min-h-[160px] flex-col items-center justify-center rounded-xl border border-dashed border-[#785A28]/40 bg-[#091428]/40 px-6 text-center">
            <h3 className="text-sm font-bold text-[#F0E6D2]">
              突出した対策アイテムがありません
            </h3>
            <p className="mt-1 max-w-md text-[10px] leading-relaxed text-[#A09B8C]">
              敵構成に回復・シールド・ハードCC・タンクなどが含まれると、ここに対策候補が表示されます。
            </p>
          </div>
        )}
      </section>
    </div>
  )
}
