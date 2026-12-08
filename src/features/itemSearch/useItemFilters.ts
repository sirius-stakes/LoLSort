import { useCallback, useMemo, useState } from 'react'
import { ITEMS } from '../../data/items'
import type { ItemData } from '../../types/item'
import {
  ITEM_EFFECT_TAG_ORDER,
  ITEM_STAT_FILTERS,
  type ItemCategoryFilter,
  type ItemSortDirection,
  type ItemSortKey,
  type ItemStatFilterId,
} from './meta'

export type ItemEffectTagMatchMode = 'OR' | 'AND'

export interface ItemFilters {
  search: string
  category: ItemCategoryFilter
  effectTags: string[]
  /** 効果タグの一致条件。OR: いずれか / AND: すべて */
  effectTagMatchMode: ItemEffectTagMatchMode
  /** 選択したいずれかのステータスを保有するアイテムに絞り込む */
  statFilters: ItemStatFilterId[]
  sortKey: ItemSortKey
  sortDirection: ItemSortDirection
}

const INITIAL_FILTERS: ItemFilters = {
  search: '',
  category: 'ALL',
  effectTags: [],
  effectTagMatchMode: 'OR',
  statFilters: [],
  sortKey: 'price',
  sortDirection: 'desc',
}

function buildSearchHaystack(item: ItemData): string {
  return [
    item.name,
    item.plaintext,
    item.description,
    item.category,
    ...item.tags,
    ...item.effectTags,
  ]
    .join(' ')
    .toLowerCase()
}

/** 全アイテム分の検索文字列を起動時に一度だけ生成する。 */
const SEARCH_HAYSTACK = new Map<string, string>(
  ITEMS.map((item) => [item.id, buildSearchHaystack(item)]),
)

function getSearchHaystack(item: ItemData): string {
  return SEARCH_HAYSTACK.get(item.id) ?? buildSearchHaystack(item)
}

const STAT_FILTER_BY_ID = new Map(
  ITEM_STAT_FILTERS.map((filter) => [filter.id, filter]),
)

function hasStatFilter(item: ItemData, filterId: ItemStatFilterId): boolean {
  const filter = STAT_FILTER_BY_ID.get(filterId)
  if (!filter) return false

  return filter.keys.some((key) => (item.stats[key] ?? 0) > 0)
}

const SORT_VALUE_GETTERS: Record<ItemSortKey, (item: ItemData) => number> = {
  price: (item) => item.gold.total,
  ad: (item) => item.stats.ad ?? 0,
  ap: (item) => item.stats.ap ?? 0,
  hp: (item) => item.stats.hp ?? 0,
  armor: (item) => item.stats.armor ?? 0,
  mr: (item) => item.stats.mr ?? 0,
  abilityHaste: (item) => item.stats.abilityHaste ?? 0,
  effectTagCount: (item) => item.effectTags.length,
}

export function useItemFilters(items: ItemData[] = ITEMS) {
  const [filters, setFilters] = useState<ItemFilters>(INITIAL_FILTERS)

  const setSearch = useCallback((search: string) => {
    setFilters((current) => ({ ...current, search }))
  }, [])

  const setCategory = useCallback((category: ItemCategoryFilter) => {
    setFilters((current) => ({ ...current, category }))
  }, [])

  const toggleEffectTag = useCallback((tag: string) => {
    setFilters((current) => ({
      ...current,
      effectTags: current.effectTags.includes(tag)
        ? current.effectTags.filter((item) => item !== tag)
        : [...current.effectTags, tag],
    }))
  }, [])

  const setEffectTagMatchMode = useCallback(
    (effectTagMatchMode: ItemEffectTagMatchMode) => {
      setFilters((current) => ({ ...current, effectTagMatchMode }))
    },
    [],
  )

  const clearEffectTags = useCallback(() => {
    setFilters((current) => ({ ...current, effectTags: [] }))
  }, [])

  const toggleStatFilter = useCallback((statFilter: ItemStatFilterId) => {
    setFilters((current) => ({
      ...current,
      statFilters: current.statFilters.includes(statFilter)
        ? current.statFilters.filter((item) => item !== statFilter)
        : [...current.statFilters, statFilter],
    }))
  }, [])

  const clearStatFilters = useCallback(() => {
    setFilters((current) => ({ ...current, statFilters: [] }))
  }, [])

  const setSortKey = useCallback((sortKey: ItemSortKey) => {
    setFilters((current) => ({ ...current, sortKey }))
  }, [])

  const setSortDirection = useCallback((sortDirection: ItemSortDirection) => {
    setFilters((current) => ({ ...current, sortDirection }))
  }, [])

  const resetFilters = useCallback(() => {
    setFilters(INITIAL_FILTERS)
  }, [])

  const categoryCounts = useMemo<Record<ItemCategoryFilter, number>>(() => {
    const counts: Record<ItemCategoryFilter, number> = {
      ALL: items.length,
      completed: 0,
      boots: 0,
    }

    for (const item of items) counts[item.category] += 1

    return counts
  }, [items])

  const effectTagCounts = useMemo<Record<string, number>>(() => {
    const counts: Record<string, number> = Object.fromEntries(
      ITEM_EFFECT_TAG_ORDER.map((tag) => [tag, 0]),
    )

    for (const item of items) {
      for (const tag of item.effectTags) {
        counts[tag] = (counts[tag] ?? 0) + 1
      }
    }

    return counts
  }, [items])

  const statCounts = useMemo<Record<ItemStatFilterId, number>>(() => {
    const counts = Object.fromEntries(
      ITEM_STAT_FILTERS.map((filter) => [filter.id, 0]),
    ) as Record<ItemStatFilterId, number>

    for (const item of items) {
      for (const filter of ITEM_STAT_FILTERS) {
        if (hasStatFilter(item, filter.id)) counts[filter.id] += 1
      }
    }

    return counts
  }, [items])

  const filtered = useMemo(() => {
    const query = filters.search.trim().toLowerCase()

    const matched = items.filter((item) => {
      if (filters.category !== 'ALL' && item.category !== filters.category) {
        return false
      }

      if (filters.effectTags.length > 0) {
        const matchesTags =
          filters.effectTagMatchMode === 'AND'
            ? filters.effectTags.every((tag) => item.effectTags.includes(tag))
            : filters.effectTags.some((tag) => item.effectTags.includes(tag))

        if (!matchesTags) return false
      }

      if (
        filters.statFilters.length > 0 &&
        !filters.statFilters.some((filter) => hasStatFilter(item, filter))
      ) {
        return false
      }

      if (query && !getSearchHaystack(item).includes(query)) return false

      return true
    })

    const getSortValue = SORT_VALUE_GETTERS[filters.sortKey]
    const direction = filters.sortDirection === 'asc' ? 1 : -1

    return matched.sort((a, b) => {
      const diff = getSortValue(a) - getSortValue(b)
      if (diff !== 0) return diff * direction
      return a.name.localeCompare(b.name, 'ja')
    })
  }, [
    items,
    filters.search,
    filters.category,
    filters.effectTags,
    filters.effectTagMatchMode,
    filters.statFilters,
    filters.sortKey,
    filters.sortDirection,
  ])

  const hasConditions =
    filters.search.trim().length > 0 ||
    filters.category !== 'ALL' ||
    filters.effectTags.length > 0 ||
    filters.statFilters.length > 0

  const activeFilterCount =
    (filters.search.trim() ? 1 : 0) +
    (filters.category !== 'ALL' ? 1 : 0) +
    filters.effectTags.length +
    filters.statFilters.length

  return {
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
  }
}
