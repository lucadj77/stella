// Scatole e immagini promozionali tenute nel progetto (stella.json, `boxes` e `promos`): ognuna
// con il suo nome e tutte le sue scelte, da riaprire, cambiare e produrre di nuovo.
import type { BoxSpec } from './model/boxSpec'
import type { PromoItem, PromoOptions } from './promo'

/** Un'immagine promozionale come si salva: le scelte, la misura della scena e i pezzi posati */
export interface PromoSaved extends PromoOptions {
  size: { width: number; height: number }
  items: PromoItem[]
  /** Una figura piccola (JPEG in data:) per la scheda in Materiali; si rifà a ogni chiusura */
  thumb?: string
}

export interface SavedBox {
  name: string
  spec: BoxSpec
}

export interface SavedPromo {
  name: string
  scene: PromoSaved
}

/** Il primo nome libero: «Scatola», poi «Scatola 2», «Scatola 3»… */
export function freeName(taken: readonly string[], base: string): string {
  const has = new Set(taken.map((n) => n.toLowerCase()))
  if (!has.has(base.toLowerCase())) return base
  for (let n = 2; ; n++) if (!has.has(`${base} ${n}`.toLowerCase())) return `${base} ${n}`
}

/**
 * Tiene una voce nell'elenco: al posto di quella che c'era (`was`), oppure in fondo.
 * Un nome già preso da un'altra voce riceve un numero.
 */
export function keepNamed<T extends { name: string }>(
  list: readonly T[] | undefined,
  was: string | null,
  item: T
): T[] {
  const all = list ?? []
  const at = was === null ? -1 : all.findIndex((x) => x.name === was)
  const others = all.filter((_, i) => i !== at).map((x) => x.name)
  const named = { ...item, name: freeName(others, item.name.trim() || was || '?') }
  return at < 0 ? [...all, named] : all.map((x, i) => (i === at ? named : x))
}
