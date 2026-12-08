import type { ItemEffectTag } from '../../types/item'
import type { ItemRecommendationEntry } from '../../utils/itemRecommender'
import {
  ITEM_CATEGORY_META,
  ITEM_EFFECT_TAG_META,
  ITEM_STAT_DISPLAY,
  ITEM_STAT_TONE_STYLES,
  formatItemGold,
  formatStatNumber,
} from '../itemSearch/meta'

export type RecommendationVariant = 'boots' | 'core' | 'counter'

interface RecommendationCardProps {
  entry: ItemRecommendationEntry
  variant: RecommendationVariant
  rank: number
}

const VARIANT_META: Record<
  RecommendationVariant,
  { label: string; accent: string; reasonLabel: string }
> = {
  boots: {
    label: '推奨ブーツ',
    accent: 'border-[#6FB7D9]/45 bg-[#6FB7D9]/10 text-[#B5E4F7]',
    reasonLabel: '選定理由',
  },
  core: {
    label: 'コア候補',
    accent: 'border-[#C89B3C]/45 bg-[#C89B3C]/10 text-[#F5D793]',
    reasonLabel: '基礎適性の理由',
  },
  counter: {
    label: 'カウンター',
    accent: 'border-[#E0645A]/45 bg-[#E0645A]/10 text-[#FFB9AE]',
    reasonLabel: 'なぜおすすめか',
  },
}

export function RecommendationCard({
  entry,
  variant,
  rank,
}: RecommendationCardProps) {
  const { item } = entry
  const meta = VARIANT_META[variant]
  const category = ITEM_CATEGORY_META[item.category]
  const displayStats = ITEM_STAT_DISPLAY.filter(
    (stat) => (item.stats[stat.key] ?? 0) > 0,
  ).slice(0, 4)
  const reasons = entry.reasons.slice(0, 4)
  const effectTags = item.effectTags.slice(0, 3)

  return (
    <article className="card-enter group relative flex h-full flex-col overflow-hidden rounded-xl border border-[#785A28]/35 bg-[#0F1923]/85 shadow-[0_10px_30px_rgba(0,0,0,0.25)] backdrop-blur-sm transition duration-200 hover:-translate-y-0.5 hover:border-[#C89B3C]/60 hover:shadow-[0_14px_40px_rgba(200,155,60,0.12)]">
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#C89B3C]/60 to-transparent opacity-60 transition group-hover:opacity-100" />

      <header className="flex items-start gap-3 px-4 pt-4">
        <div className="relative shrink-0">
          <img
            src={item.iconUrl}
            alt={item.name}
            loading="lazy"
            onError={(event) => {
              event.currentTarget.src = '/hex.svg'
            }}
            className="h-14 w-14 rounded-xl border border-[#785A28]/60 bg-[#0A1428] object-cover shadow-[0_0_0_2px_rgba(1,10,19,0.9)]"
          />
          <span
            className={`absolute -bottom-1 -left-1 grid h-5 min-w-5 place-items-center rounded-full border px-1 text-[9px] font-bold tabular-nums ${meta.accent}`}
          >
            {rank}
          </span>
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <h3 className="truncate text-sm font-bold tracking-wide text-[#F0E6D2]">
                {item.name}
              </h3>
              {item.plaintext && (
                <p className="mt-0.5 line-clamp-2 text-[10px] leading-snug text-[#A09B8C]">
                  {item.plaintext}
                </p>
              )}
            </div>
            <span className="shrink-0 rounded-lg border border-[#C89B3C]/50 bg-[#C89B3C]/10 px-2 py-1 text-[10px] font-bold tabular-nums text-[#F5D793]">
              {formatItemGold(item.gold.total)}
            </span>
          </div>

          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            <span
              className={`inline-flex items-center gap-1 rounded border px-1.5 py-0.5 text-[9px] font-semibold leading-none ${meta.accent}`}
            >
              {meta.label}
            </span>
            <span
              title={category.description}
              className={`inline-flex items-center gap-1 rounded border px-1.5 py-0.5 text-[9px] font-semibold leading-none ${category.badge}`}
            >
              <span
                className={`h-1 w-1 shrink-0 rounded-full ${category.dot}`}
              />
              {category.label}
            </span>
          </div>
        </div>
      </header>

      <div className="px-4 pt-3">
        <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-[#A09B8C]">
          {meta.reasonLabel}
        </p>
        <div className="mt-1.5 flex flex-wrap gap-1">
          {reasons.map((reason) => (
            <span
              key={reason}
              className={`inline-flex items-center gap-1 rounded border px-1.5 py-1 text-[9px] font-medium leading-tight ${
                variant === 'counter'
                  ? 'border-[#E0645A]/40 bg-[#E0645A]/10 text-[#FFC7BE]'
                  : 'border-[#3FB68B]/35 bg-[#3FB68B]/10 text-[#9BE8C8]'
              }`}
            >
              <span
                className={`h-1 w-1 shrink-0 rounded-full ${
                  variant === 'counter' ? 'bg-[#E0645A]' : 'bg-[#3FB68B]'
                }`}
              />
              {reason}
            </span>
          ))}
        </div>
      </div>

      {displayStats.length > 0 && (
        <div className="px-4 pt-3">
          <div className="flex flex-wrap gap-1">
            {displayStats.map((stat) => {
              const tone = ITEM_STAT_TONE_STYLES[stat.tone]
              const value = item.stats[stat.key] ?? 0

              return (
                <span
                  key={stat.key}
                  className={`inline-flex items-center gap-1 rounded border px-1.5 py-0.5 text-[9px] font-semibold leading-none ${tone.badge}`}
                >
                  <span className={`h-1 w-1 shrink-0 rounded-full ${tone.dot}`} />
                  {stat.label}
                  <span className="font-bold tabular-nums">
                    +{formatStatNumber(value)}
                    {stat.percent ? '%' : ''}
                  </span>
                </span>
              )
            })}
          </div>
        </div>
      )}

      <footer className="mt-auto flex flex-wrap items-center gap-1.5 border-t border-[#785A28]/20 px-4 pb-3 pt-3">
        {effectTags.length > 0 ? (
          effectTags.map((tag) => {
            const tagMeta = ITEM_EFFECT_TAG_META[tag as ItemEffectTag]

            return (
              <span
                key={tag}
                title={tagMeta?.description}
                className={`inline-flex items-center gap-1 rounded border px-1.5 py-0.5 text-[9px] font-medium leading-tight ${
                  tagMeta?.badge ??
                  'border-[#785A28]/45 bg-[#785A28]/10 text-[#E4C784]'
                }`}
              >
                <span
                  className={`h-1 w-1 shrink-0 rounded-full ${
                    tagMeta?.dot ?? 'bg-[#C89B3C]'
                  }`}
                />
                {tag}
              </span>
            )
          })
        ) : (
          <span className="text-[9px] text-[#A09B8C]/60">効果タグなし</span>
        )}

        <span className="ml-auto inline-flex items-center gap-1 text-[9px] tabular-nums text-[#A09B8C]">
          <span className="text-[#C89B3C]">適性 {entry.baseScore}</span>
          <span className="text-[#785A28]">/</span>
          <span className="text-[#E0645A]">対策 {entry.counterScore}</span>
        </span>
      </footer>
    </article>
  )
}
