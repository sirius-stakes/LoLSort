import { useEffect, useMemo, useState } from 'react'
import {
  FilterIcon,
  ResetIcon,
  SearchIcon,
  SparkIcon,
  XIcon,
} from '../../components/Icons'
import { ITEM_DATA_META, ITEM_COUNT } from '../../data/items'
import { FilterPanel } from './FilterPanel'
import { ItemCard } from './ItemCard'
import {
  ITEM_CATEGORY_META,
  ITEM_EFFECT_TAG_META,
  ITEM_SORT_OPTIONS,
  ITEM_STAT_FILTERS,
} from './meta'
import { useItemFilters } from './useItemFilters'

function EmptyState({ onReset }: { onReset: () => void }) {
  return (
    <div className="flex min-h-[380px] flex-col items-center justify-center rounded-xl border border-dashed border-[#785A28]/40 bg-[#091428]/40 px-6 text-center">
      <div className="grid h-16 w-16 place-items-center rounded-full border border-[#785A28]/50 bg-[#0A1428] text-[#C89B3C]">
        <SearchIcon className="h-7 w-7" />
      </div>
      <h3 className="mt-4 text-base font-bold text-[#F0E6D2]">
        条件に一致するアイテムが見つかりませんでした
      </h3>
      <p className="mt-1 max-w-sm text-xs leading-relaxed text-[#A09B8C]">
        効果タグやステータスを減らすか、検索語を変更してみてください。
      </p>
      <button
        type="button"
        onClick={onReset}
        className="mt-5 rounded-lg border border-[#C89B3C]/60 bg-[#C89B3C]/15 px-4 py-2 text-xs font-semibold text-[#F5D793] transition hover:border-[#C89B3C] hover:bg-[#C89B3C]/25"
      >
        フィルターをリセット
      </button>
    </div>
  )
}

export function ItemSearchTab({ isActive }: { isActive: boolean }) {
  const {
    filters,
    filtered,
    categoryCounts,
    effectTagCounts,
    statCounts,
    hasConditions,
    activeFilterCount,
    setSearch,
    setCategory,
    toggleEffectTag,
    setEffectTagMatchMode,
    clearEffectTags,
    toggleStatFilter,
    clearStatFilters,
    setSortKey,
    setSortDirection,
    resetFilters,
  } = useItemFilters()

  const [drawerOpen, setDrawerOpen] = useState(false)

  useEffect(() => {
    if (!isActive) setDrawerOpen(false)
  }, [isActive])

  useEffect(() => {
    if (!drawerOpen) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setDrawerOpen(false)
    }

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKeyDown)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = previousOverflow
    }
  }, [drawerOpen])

  const filterPanelProps = {
    filters,
    categoryCounts,
    effectTagCounts,
    statCounts,
    resultCount: filtered.length,
    hasConditions,
    onSearchChange: setSearch,
    onCategoryChange: setCategory,
    onToggleEffectTag: toggleEffectTag,
    onEffectTagMatchModeChange: setEffectTagMatchMode,
    onClearEffectTags: clearEffectTags,
    onToggleStatFilter: toggleStatFilter,
    onClearStatFilters: clearStatFilters,
    onSortKeyChange: setSortKey,
    onSortDirectionChange: setSortDirection,
    onReset: resetFilters,
  }

  const sortOption =
    ITEM_SORT_OPTIONS.find((option) => option.id === filters.sortKey) ??
    ITEM_SORT_OPTIONS[0]

  const summaryParts = useMemo(
    () =>
      [
        filters.category !== 'ALL'
          ? `カテゴリ: ${ITEM_CATEGORY_META[filters.category].label}`
          : null,
        filters.effectTags.length > 0
          ? `効果: ${filters.effectTags
              .map((tag) => ITEM_EFFECT_TAG_META[tag as keyof typeof ITEM_EFFECT_TAG_META]?.label ?? tag)
              .join(' / ')}${
              filters.effectTags.length > 1
                ? filters.effectTagMatchMode === 'AND'
                  ? '（AND）'
                  : '（OR）'
                : ''
            }`
          : null,
        filters.statFilters.length > 0
          ? `ステータス: ${filters.statFilters
              .map(
                (id) =>
                  ITEM_STAT_FILTERS.find((filter) => filter.id === id)
                    ?.shortLabel ?? id,
              )
              .join(' / ')}`
          : null,
        filters.search.trim() ? `「${filters.search.trim()}」` : null,
      ].filter((part): part is string => part !== null),
    [
      filters.category,
      filters.effectTags,
      filters.effectTagMatchMode,
      filters.statFilters,
      filters.search,
    ],
  )

  return (
    <>
      <div className="lg:flex lg:items-start lg:gap-6">
        <aside className="hidden w-[320px] shrink-0 lg:block xl:w-[340px]">
          <div className="rift-scroll sticky top-5 max-h-[calc(100vh-2.5rem)] overflow-y-auto rounded-xl border border-[#785A28]/30 bg-[#091428]/85 p-4 shadow-[0_20px_60px_rgba(0,0,0,0.35)] backdrop-blur">
            <div className="mb-4 flex items-center gap-2 border-b border-[#785A28]/25 pb-3">
              <SparkIcon className="h-3.5 w-3.5 text-[#C89B3C]" />
              <h2 className="font-display text-xs font-bold tracking-[0.18em] text-[#F0E6D2]">
                ITEM FILTERS
              </h2>
              <span className="ml-auto text-[9px] uppercase tracking-wider text-[#A09B8C]/60">
                条件を選択
              </span>
            </div>
            <FilterPanel {...filterPanelProps} />
          </div>
        </aside>

        <section className="min-w-0 flex-1">
          <div className="sticky top-0 z-30 -mx-4 mb-4 border-b border-[#785A28]/25 bg-[#010A13]/90 px-4 py-3 backdrop-blur-md sm:-mx-6 sm:px-6 lg:hidden">
            <div className="flex items-center gap-2">
              <div className="relative min-w-0 flex-1">
                <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#C89B3C]/80" />
                <input
                  type="text"
                  value={filters.search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="アイテムを検索..."
                  aria-label="アイテム検索"
                  className="w-full min-w-0 rounded-lg border border-[#785A28]/50 bg-[#091428] py-2.5 pl-9 pr-9 text-xs text-[#F0E6D2] placeholder:text-[#A09B8C]/50 focus:border-[#C89B3C]/80 focus:outline-none focus:ring-1 focus:ring-[#C89B3C]/30"
                />
                {filters.search && (
                  <button
                    type="button"
                    onClick={() => setSearch('')}
                    aria-label="検索語をクリア"
                    className="absolute right-2 top-1/2 grid h-6 w-6 -translate-y-1/2 place-items-center rounded text-[#A09B8C] transition hover:bg-[#C89B3C]/10 hover:text-[#F0E6D2]"
                  >
                    <XIcon className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                className="relative inline-flex h-10 shrink-0 items-center gap-1.5 rounded-lg border border-[#785A28]/50 bg-[#091428] px-3 text-xs font-semibold text-[#F0E6D2] transition hover:border-[#C89B3C]/60"
              >
                <FilterIcon className="h-4 w-4 text-[#C89B3C]" />
                <span className="hidden sm:inline">フィルター</span>
                {activeFilterCount > 0 && (
                  <span className="absolute -right-1.5 -top-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-[#C89B3C] px-1 text-[10px] font-bold tabular-nums text-[#010A13]">
                    {activeFilterCount}
                  </span>
                )}
              </button>
            </div>
          </div>

          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="flex flex-wrap items-baseline gap-2">
                <h2 className="font-display text-base font-bold tracking-wide text-[#F0E6D2] sm:text-lg">
                  ヒット:
                </h2>
                <span className="text-3xl font-bold tabular-nums text-[#C89B3C]">
                  {filtered.length}
                </span>
                <span className="text-xs text-[#A09B8C]">件</span>
                <span className="text-[10px] text-[#A09B8C]/60">
                  / 全 {ITEM_COUNT} アイテム
                </span>
              </div>
              <p className="mt-1 text-[10px] leading-relaxed text-[#A09B8C] sm:text-[11px]">
                {summaryParts.length > 0
                  ? summaryParts.join(' / ')
                  : `Data Dragon 由来の全アイテム（${ITEM_DATA_META.version}）を表示中`}
                <span className="text-[#A09B8C]/60">
                  {' '}
                  / 並び: {sortOption.label}{' '}
                  {filters.sortDirection === 'asc' ? '昇順' : '降順'}
                </span>
              </p>
            </div>

            {hasConditions && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-lg border border-[#C89B3C]/40 bg-[#C89B3C]/10 px-3 py-2 text-[11px] font-semibold text-[#E4C784] transition hover:border-[#C89B3C]/70 hover:bg-[#C89B3C]/15 hover:text-[#F5D793] sm:self-auto"
              >
                <ResetIcon className="h-3 w-3" />
                条件をクリア
              </button>
            )}
          </div>

          {filtered.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {filtered.map((item, index) => (
                <ItemCard key={item.id} item={item} index={index} />
              ))}
            </div>
          ) : (
            <EmptyState onReset={resetFilters} />
          )}
        </section>
      </div>

      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="アイテムフィルター"
        >
          <div
            className="absolute inset-0 bg-[#010A13]/80 backdrop-blur-sm"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="absolute inset-y-0 left-0 flex w-[90%] max-w-[360px] flex-col border-r border-[#C89B3C]/30 bg-[#091428] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#785A28]/30 px-4 py-3">
              <div className="flex items-center gap-2">
                <FilterIcon className="h-4 w-4 text-[#C89B3C]" />
                <h2 className="font-display text-sm font-bold tracking-wide text-[#F0E6D2]">
                  アイテムフィルター
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="フィルターを閉じる"
                className="grid h-9 w-9 place-items-center rounded-lg border border-[#785A28]/40 text-[#A09B8C] transition hover:border-[#C89B3C]/50 hover:text-[#F0E6D2]"
              >
                <XIcon className="h-4 w-4" />
              </button>
            </div>
            <div className="rift-scroll flex-1 overflow-y-auto p-4">
              <FilterPanel {...filterPanelProps} />
            </div>
          </div>
        </div>
      )}
    </>
  )
}
