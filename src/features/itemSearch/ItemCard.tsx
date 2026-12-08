import { useState } from 'react'
import type { ItemData, ItemEffectTag } from '../../types/item'
import {
  ITEM_CATEGORY_META,
  ITEM_EFFECT_TAG_META,
  ITEM_STAT_DISPLAY,
  ITEM_STAT_TONE_STYLES,
  formatItemGold,
  formatStatNumber,
} from './meta'

interface ItemCardProps {
  item: ItemData
  index: number
}

export function ItemCard({ item, index }: ItemCardProps) {
  const [expanded, setExpanded] = useState(false)

  const category = ITEM_CATEGORY_META[item.category]
  const isLongDescription = item.description.length > 140
  const displayStats = ITEM_STAT_DISPLAY.filter(
    (stat) => (item.stats[stat.key] ?? 0) > 0,
  )

  return (
    <article
      className="card-enter group relative flex flex-col overflow-hidden rounded-xl border border-[#785A28]/35 bg-[#0F1923]/85 shadow-[0_10px_30px_rgba(0,0,0,0.25)] backdrop-blur-sm transition duration-200 hover:-translate-y-0.5 hover:border-[#C89B3C]/60 hover:shadow-[0_14px_40px_rgba(200,155,60,0.12)]"
      style={{ animationDelay: `${Math.min(index, 12) * 24}ms` }}
    >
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
            className="h-16 w-16 rounded-xl border border-[#785A28]/60 bg-[#0A1428] object-cover shadow-[0_0_0_2px_rgba(1,10,19,0.9)]"
          />
          <span
            className={`absolute -bottom-1 -right-1 grid h-5 min-w-5 place-items-center rounded border px-1 text-[9px] font-bold ${category.badge}`}
          >
            {item.category === 'boots' ? 'B' : 'C'}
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

            <span className="shrink-0 rounded-lg border border-[#C89B3C]/50 bg-[#C89B3C]/10 px-2 py-1 text-[11px] font-bold tabular-nums text-[#F5D793]">
              {formatItemGold(item.gold.total)}
            </span>
          </div>

          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            <span
              title={category.description}
              className={`inline-flex items-center gap-1 rounded border px-1.5 py-0.5 text-[9px] font-semibold leading-none ${category.badge}`}
            >
              <span className={`h-1 w-1 shrink-0 rounded-full ${category.dot}`} />
              {category.label}
            </span>
            <span className="text-[9px] text-[#A09B8C]/60">
              売却 {formatItemGold(item.gold.sell)}
            </span>
          </div>
        </div>
      </header>

      <div className="px-4 pt-3">
        {displayStats.length > 0 ? (
          <div className="flex flex-wrap gap-1">
            {displayStats.map((stat) => {
              const tone = ITEM_STAT_TONE_STYLES[stat.tone]
              const value = item.stats[stat.key] ?? 0

              return (
                <span
                  key={stat.key}
                  className={`inline-flex items-center gap-1 rounded border px-1.5 py-0.5 text-[10px] font-semibold leading-none ${tone.badge}`}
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
        ) : (
          <span className="text-[10px] text-[#A09B8C]/60">
            主要ステータスなし
          </span>
        )}
      </div>

      <div className="px-4 pt-3">
        <p
          title={item.description}
          className={`text-[11px] leading-relaxed text-[#C7C1B4] ${
            !expanded && isLongDescription ? 'line-clamp-3' : ''
          }`}
        >
          {item.description || '説明文なし'}
        </p>
        {isLongDescription && (
          <button
            type="button"
            aria-expanded={expanded}
            onClick={() => setExpanded((current) => !current)}
            className="mt-1.5 text-[10px] font-semibold text-[#C89B3C] underline decoration-[#C89B3C]/35 underline-offset-4 transition hover:text-[#F5D793]"
          >
            {expanded ? '説明を閉じる' : '説明をすべて見る'}
          </button>
        )}
      </div>

      <footer className="mt-auto flex flex-wrap items-center gap-1.5 border-t border-[#785A28]/20 px-4 pb-3 pt-3">
        {item.effectTags.length > 0 ? (
          item.effectTags.map((tag) => {
            const meta = ITEM_EFFECT_TAG_META[tag as ItemEffectTag]

            return (
              <span
                key={tag}
                title={meta?.description}
                className={`inline-flex items-center gap-1 rounded border px-1.5 py-0.5 text-[9px] font-medium leading-tight ${
                  meta?.badge ??
                  'border-[#785A28]/45 bg-[#785A28]/10 text-[#E4C784]'
                }`}
              >
                <span
                  className={`h-1 w-1 shrink-0 rounded-full ${
                    meta?.dot ?? 'bg-[#C89B3C]'
                  }`}
                />
                {tag}
              </span>
            )
          })
        ) : (
          <span className="text-[10px] text-[#A09B8C]/60">効果タグなし</span>
        )}
      </footer>
    </article>
  )
}
