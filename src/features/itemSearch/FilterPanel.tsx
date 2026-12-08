import type { ReactNode } from 'react'
import { ResetIcon, SearchIcon, XIcon } from '../../components/Icons'
import {
  ITEM_CATEGORY_META,
  ITEM_CATEGORY_ORDER,
  ITEM_EFFECT_TAG_META,
  ITEM_EFFECT_TAG_ORDER,
  ITEM_SORT_OPTIONS,
  ITEM_STAT_FILTERS,
  type ItemCategoryFilter,
  type ItemSortDirection,
  type ItemSortKey,
  type ItemStatFilterId,
} from './meta'
import type {
  ItemEffectTagMatchMode,
  ItemFilters,
} from './useItemFilters'

interface FilterPanelProps {
  filters: ItemFilters
  categoryCounts: Record<ItemCategoryFilter, number>
  effectTagCounts: Record<string, number>
  statCounts: Record<ItemStatFilterId, number>
  resultCount: number
  hasConditions: boolean
  onSearchChange: (value: string) => void
  onCategoryChange: (category: ItemCategoryFilter) => void
  onToggleEffectTag: (tag: string) => void
  onEffectTagMatchModeChange: (mode: ItemEffectTagMatchMode) => void
  onClearEffectTags: () => void
  onToggleStatFilter: (statFilter: ItemStatFilterId) => void
  onClearStatFilters: () => void
  onSortKeyChange: (sortKey: ItemSortKey) => void
  onSortDirectionChange: (direction: ItemSortDirection) => void
  onReset: () => void
}

function SectionTitle({
  children,
  hint,
  action,
}: {
  children: string
  hint?: string
  action?: ReactNode
}) {
  return (
    <div className="mb-2 flex items-center justify-between gap-2">
      <h3 className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#C89B3C]">
        {children}
      </h3>
      <div className="flex items-center gap-2">
        {hint && <span className="text-[9px] text-[#A09B8C]/60">{hint}</span>}
        {action}
      </div>
    </div>
  )
}

export function FilterPanel({
  filters,
  categoryCounts,
  effectTagCounts,
  statCounts,
  resultCount,
  hasConditions,
  onSearchChange,
  onCategoryChange,
  onToggleEffectTag,
  onEffectTagMatchModeChange,
  onClearEffectTags,
  onToggleStatFilter,
  onClearStatFilters,
  onSortKeyChange,
  onSortDirectionChange,
  onReset,
}: FilterPanelProps) {
  return (
    <div className="space-y-5">
      <div>
        <SectionTitle hint="リアルタイム">フリーワード検索</SectionTitle>
        <div className="relative min-w-0">
          <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#C89B3C]/80" />
          <input
            type="text"
            value={filters.search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="アイテム名、説明文で検索..."
            aria-label="アイテム名、説明文で検索"
            className="w-full min-w-0 rounded-lg border border-[#785A28]/50 bg-[#010A13]/80 py-2.5 pl-9 pr-9 text-xs text-[#F0E6D2] placeholder:text-[#A09B8C]/50 focus:border-[#C89B3C]/80 focus:outline-none focus:ring-1 focus:ring-[#C89B3C]/30"
          />
          {filters.search && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="検索語をクリア"
              className="absolute right-2 top-1/2 grid h-6 w-6 -translate-y-1/2 place-items-center rounded text-[#A09B8C] transition hover:bg-[#C89B3C]/10 hover:text-[#F0E6D2]"
            >
              <XIcon className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      <div>
        <SectionTitle>カテゴリ</SectionTitle>
        <div className="grid grid-cols-3 gap-1.5">
          {ITEM_CATEGORY_ORDER.map((category) => {
            const meta = ITEM_CATEGORY_META[category]
            const active = filters.category === category

            return (
              <button
                key={category}
                type="button"
                aria-pressed={active}
                title={meta.description}
                onClick={() => onCategoryChange(category)}
                className={`flex flex-col items-center gap-0.5 rounded-lg border px-1.5 py-2 text-[10px] font-semibold transition ${
                  active
                    ? meta.active
                    : 'border-[#3A3A3A]/80 bg-[#010A13]/60 text-[#A09B8C] hover:border-[#C89B3C]/50 hover:text-[#F0E6D2]'
                }`}
              >
                <span className="flex items-center gap-1">
                  <span
                    className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                      active ? meta.dot : 'bg-[#5A5A5A]'
                    }`}
                  />
                  {meta.label}
                </span>
                <span className="text-[9px] font-normal tabular-nums opacity-65">
                  {categoryCounts[category]}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      <div>
        <SectionTitle
          hint="複数選択可"
          action={
            filters.effectTags.length > 0 ? (
              <button
                type="button"
                onClick={onClearEffectTags}
                className="text-[9px] font-semibold text-[#C89B3C]/80 underline decoration-[#C89B3C]/30 underline-offset-2 transition hover:text-[#F5D793]"
              >
                クリア
              </button>
            ) : undefined
          }
        >
          効果タグ
        </SectionTitle>

        <div
          role="group"
          aria-label="効果タグの検索モード"
          className="mb-2 grid grid-cols-2 gap-1 rounded-lg border border-[#785A28]/40 bg-[#010A13]/70 p-1"
        >
          {(['OR', 'AND'] as const).map((mode) => {
            const active = filters.effectTagMatchMode === mode

            return (
              <button
                key={mode}
                type="button"
                aria-pressed={active}
                aria-label={
                  mode === 'AND'
                    ? 'AND検索（すべて含む）'
                    : 'OR検索（いずれかを含む）'
                }
                onClick={() => onEffectTagMatchModeChange(mode)}
                className={`rounded-md px-1.5 py-1.5 text-[10px] font-bold transition ${
                  active
                    ? 'bg-[#C89B3C] text-[#091428] shadow-[0_0_10px_rgba(200,155,60,0.35)]'
                    : 'text-[#A09B8C] hover:bg-[#C89B3C]/10 hover:text-[#F0E6D2]'
                }`}
              >
                {mode}検索
                <span
                  className={`ml-0.5 text-[8px] font-normal ${
                    active ? 'text-[#091428]/75' : 'opacity-70'
                  }`}
                >
                  （{mode === 'AND' ? 'すべて含む' : 'いずれかを含む'}）
                </span>
              </button>
            )
          })}
        </div>

        <div className="space-y-1">
          {ITEM_EFFECT_TAG_ORDER.map((tag) => {
            const meta = ITEM_EFFECT_TAG_META[tag]
            const active = filters.effectTags.includes(tag)

            return (
              <button
                key={tag}
                type="button"
                aria-pressed={active}
                title={`${meta.description} — ${effectTagCounts[tag] ?? 0} 件`}
                onClick={() => onToggleEffectTag(tag)}
                className={`flex w-full items-center gap-2 rounded-lg border px-2.5 py-1.5 text-left transition ${
                  active
                    ? meta.active
                    : 'border-[#3A3A3A]/80 bg-[#010A13]/60 text-[#A09B8C] hover:border-[#C89B3C]/50 hover:text-[#F0E6D2]'
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                    active ? meta.dot : 'bg-[#5A5A5A]'
                  }`}
                />
                <span className="min-w-0 flex-1 text-[10px] font-semibold leading-tight">
                  {meta.label}
                </span>
                <span className="shrink-0 text-[9px] font-normal tabular-nums opacity-60">
                  {effectTagCounts[tag] ?? 0}
                </span>
              </button>
            )
          })}
        </div>

        <p className="mt-1.5 text-[9px] leading-relaxed text-[#A09B8C]/65">
          {filters.effectTagMatchMode === 'AND'
            ? '選択した効果タグをすべて持つアイテムに絞り込みます。'
            : '選択した効果タグのいずれかを持つアイテムに絞り込みます。'}
        </p>
      </div>

      <div>
        <SectionTitle
          hint="いずれかを持つ"
          action={
            filters.statFilters.length > 0 ? (
              <button
                type="button"
                onClick={onClearStatFilters}
                className="text-[9px] font-semibold text-[#C89B3C]/80 underline decoration-[#C89B3C]/30 underline-offset-2 transition hover:text-[#F5D793]"
              >
                クリア
              </button>
            ) : undefined
          }
        >
          ステータス
        </SectionTitle>

        <div className="grid grid-cols-2 gap-1.5">
          {ITEM_STAT_FILTERS.map((filter) => {
            const active = filters.statFilters.includes(filter.id)

            return (
              <button
                key={filter.id}
                type="button"
                aria-pressed={active}
                title={`${filter.description} — ${statCounts[filter.id]} 件`}
                onClick={() => onToggleStatFilter(filter.id)}
                className={`flex items-center gap-1.5 rounded-lg border px-2 py-2 text-left text-[10px] font-semibold transition ${
                  active
                    ? 'border-[#C89B3C]/70 bg-[#C89B3C]/20 text-[#F5D793]'
                    : 'border-[#3A3A3A]/80 bg-[#010A13]/60 text-[#A09B8C] hover:border-[#C89B3C]/50 hover:text-[#F0E6D2]'
                }`}
              >
                <span className="truncate">{filter.shortLabel}</span>
                <span className="ml-auto text-[9px] font-normal tabular-nums opacity-60">
                  {statCounts[filter.id]}
                </span>
              </button>
            )
          })}
        </div>
        <p className="mt-1.5 text-[9px] leading-relaxed text-[#A09B8C]/65">
          選択したステータスのいずれかを保有するアイテムに絞り込みます。
        </p>
      </div>

      <div>
        <SectionTitle hint="昇順 / 降順">並び替え</SectionTitle>
        <div className="grid grid-cols-2 gap-1.5">
          {ITEM_SORT_OPTIONS.map((option) => {
            const active = filters.sortKey === option.id

            return (
              <button
                key={option.id}
                type="button"
                aria-pressed={active}
                title={option.description}
                onClick={() => onSortKeyChange(option.id)}
                className={`rounded-lg border px-2 py-2 text-[10px] font-semibold transition ${
                  active
                    ? 'border-[#C89B3C]/70 bg-[#C89B3C]/20 text-[#F5D793]'
                    : 'border-[#3A3A3A]/80 bg-[#010A13]/60 text-[#A09B8C] hover:border-[#C89B3C]/50 hover:text-[#F0E6D2]'
                }`}
              >
                {option.label}
              </button>
            )
          })}
        </div>

        <div className="mt-1.5 grid grid-cols-2 gap-1 rounded-lg border border-[#785A28]/40 bg-[#010A13]/70 p-1">
          {(['asc', 'desc'] as const).map((direction) => {
            const active = filters.sortDirection === direction

            return (
              <button
                key={direction}
                type="button"
                aria-pressed={active}
                onClick={() => onSortDirectionChange(direction)}
                className={`rounded-md px-1.5 py-1.5 text-[10px] font-bold transition ${
                  active
                    ? 'bg-[#C89B3C] text-[#091428] shadow-[0_0_10px_rgba(200,155,60,0.35)]'
                    : 'text-[#A09B8C] hover:bg-[#C89B3C]/10 hover:text-[#F0E6D2]'
                }`}
              >
                {direction === 'asc' ? '↑ 昇順' : '↓ 降順'}
              </button>
            )
          })}
        </div>
      </div>

      <div className="space-y-3 border-t border-[#785A28]/25 pt-4">
        <div className="flex items-center justify-between gap-2 rounded-lg border border-[#785A28]/40 bg-[#010A13]/60 px-3 py-2.5">
          <div className="flex items-center gap-2">
            <span className="grid h-6 min-w-6 place-items-center rounded-full bg-[#C89B3C]/20 px-1 text-[11px] font-bold tabular-nums text-[#F5D793]">
              {resultCount}
            </span>
            <span className="text-[10px] text-[#A09B8C]">ヒット中</span>
          </div>
          <button
            type="button"
            onClick={onReset}
            disabled={!hasConditions}
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#C89B3C] underline decoration-[#C89B3C]/40 underline-offset-4 transition hover:text-[#F0E6D2] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ResetIcon className="h-3 w-3" />
            条件をクリア
          </button>
        </div>
      </div>
    </div>
  )
}
