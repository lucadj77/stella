import type { MenuEntry, MenuItem } from '../components/Menu'

export type Item = Exclude<MenuItem, 'sep'>

/** Divide le voci di un menu nei suoi gruppi: ogni titolo apre un gruppo nuovo */
export function menuGroups(entries: readonly MenuEntry[]): { heading: string; items: Item[] }[] {
  const groups: { heading: string; items: Item[] }[] = []
  for (const e of entries) {
    if (e === 'sep') continue
    if ('heading' in e) groups.push({ heading: e.heading, items: [] })
    else groups[groups.length - 1]?.items.push(e)
  }
  return groups.filter((g) => g.items.length)
}
