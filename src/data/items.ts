import rawData from './items.json'
import type { ItemData, ItemDataFile, ItemDataMeta } from '../types/item'

/**
 * `scripts/fetchItemData.ts` が Data Dragon (ja_JP) から生成した
 * サモナーズリフト用アイテムデータ。
 */
const DATA = rawData as unknown as ItemDataFile

/** 生成時のパッチバージョンや取得元などのメタ情報 */
export const ITEM_DATA_META: ItemDataMeta = DATA.meta

/** 検索・ソート対象の全アイテム */
export const ITEMS: ItemData[] = DATA.items

export const ITEM_COUNT = ITEMS.length
