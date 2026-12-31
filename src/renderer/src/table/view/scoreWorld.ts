import { type AutoWorld } from '../../../../shared/tableAuto'
import { type CardScoreWorld } from '../../../../shared/tableCardScore'
import type { LoadedSet } from '../../../../shared/project'
import type { Variables } from '../../../../shared/model/variables'
import { type Template } from '../../../../shared/model/template'
import { walkLayers } from '../../../../shared/model/normalize'
import { bindRow, cardFields, computedValues, rowToCard } from '../../../../shared/model/bind'
import { cardTemplate } from '../../../../shared/model/inherit'
import { type GameLayout } from '../start'

// Il mondo che le formule dei punteggi e i bot leggono dal tavolo.

export function makeScoreWorld(
  layout: GameLayout | null,
  placesWorld: AutoWorld | null,
  sets: LoadedSet[],
  templates: Template[],
  variables: Variables | undefined,
  tagTable: Map<string, string[]>
): CardScoreWorld | null {
  // serve ai punteggi e ai filtri delle automazioni (lock @griglia set=…)
  if (!layout || !placesWorld) return null
  const columns = new Map<string, Map<string, number>>()
  /** I campi calcolati di ogni carta, la prima volta che servono */
  const computed = new Map<string, Record<string, string>>()
  for (const set of sets)
    if (set.data)
      columns.set(
        set.name,
        new Map(set.data.headers.map((h, k) => [h.trim().toLowerCase(), k] as [string, number]))
      )
  return {
    place: (ref, seat) => placesWorld.place(ref, seat),
    areas: (seat) =>
      layout.frames
        .filter((f) => f.seat === seat)
        .map((f) => ({ ...f, cx: f.x + f.w / 2, cy: f.y + f.h / 2, rotate: 0 })),
    field: (card, column) => {
      const want = column.trim().toLowerCase()
      const set = sets.find((x) => x.name === card.set)
      const row = set?.data?.rows[card.row - 1]
      if (!set?.data || !row) return undefined
      const k = columns.get(card.set)?.get(want)
      if (k !== undefined) return row[k]
      // un campo calcolato: un livello del template con quel nome (Valore, formula); il template
      // è quello della riga, anche derivato (colonna template)
      const base = templates.find((x) => x.name === set.template)
      const tpl = base
        ? cardTemplate(set.data.headers, row, base, templates, {
            variables,
            system: { set: set.name, number: card.row }
          }).template
        : undefined
      const layer = tpl
        ? walkLayers([...tpl.front, ...tpl.back]).find((l) => l.name.trim().toLowerCase() === want)
        : undefined
      if (!tpl || !layer) return undefined
      const key = `${card.set}/${card.row}`
      let fields = computed.get(key)
      if (!fields) {
        const data = rowToCard(set.data.headers, row)
        // i livelli valore e quelli con una formula (anche di testo)
        fields = {
          ...cardFields(tpl, data, variables),
          ...computedValues(tpl, data, variables)
        }
        computed.set(key, fields)
      }
      return fields[layer.name]
    },
    tags: (card) => tagTable.get(`${card.set}/${card.row}`) ?? [],
    cells: () =>
      layout.targets.flatMap((tg) =>
        tg.cell && tg.grid && tg.r && tg.c && tg.rows && tg.cols
          ? [
              {
                grid: tg.grid,
                seat: tg.seat ?? null,
                r: tg.r,
                c: tg.c,
                rows: tg.rows,
                cols: tg.cols,
                box: {
                  x: tg.x,
                  y: tg.y,
                  w: tg.w,
                  h: tg.h,
                  cx: tg.cx,
                  cy: tg.cy,
                  rotate: tg.rotate
                }
              }
            ]
          : []
      ),
    template: (card) => {
      const set = sets.find((x) => x.name === card.set)
      const row = set?.data?.rows[card.row - 1]
      const tpl = templates.find((x) => x.name === set?.template)
      if (!set?.data || !row || !tpl) return set?.template
      return bindRow(set.data.headers, row, tpl, templates).template.name
    }
  }
}
