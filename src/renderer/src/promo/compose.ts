// La posa fatta da Stella per un'immagine di presentazione, dalle scelte: i componenti in posa o
// stesi, o i pezzi di un tavolo di gioco. La usano la finestra e il comando `stella promo`.
import type { ComponentKind } from '../../../shared/model/template'
import { kindOf } from '../../../shared/model/template'
import type { LoadedProject } from '../../../shared/project'
import {
  componentsItems,
  frameScene,
  PROMO_FORMATS,
  spreadItems,
  tableItems,
  type PromoItem,
  type PromoOptions
} from '../../../shared/promo'
import { SEAT_COLORS, type TableState } from '../../../shared/table'
import { layoutTable, startTable, tableSources } from '../table/start'

/** I tavoli di gioco del progetto */
export const promoTables = (project: LoadedProject): ReturnType<typeof tableSources> =>
  tableSources(project.documents ?? [], project.tables ?? []).filter((s) => s.kind === 'table')

/** Il tipo di componente di un set, dal suo template */
export const setKind = (project: LoadedProject, name: string): ComponentKind =>
  kindOf(
    project.templates.find((x) => x.name === project.sets.find((s) => s.name === name)?.template)
  )

/**
 * I pezzi e le misure del piano per queste scelte. `position` è il tavolo aperto (per il modo
 * `position`); `seat` dà il nome di un posto
 */
export function composePromo(
  project: LoadedProject,
  o: PromoOptions,
  seat: (n: number) => string,
  position?: TableState
): { size: { width: number; height: number }; items: PromoItem[] } {
  const { sets, templates } = project
  const ratio = PROMO_FORMATS[o.format]
  const kind = (name: string): ComponentKind => setKind(project, name)
  let items: PromoItem[] = []
  if (o.mode === 'position' && position) items = tableItems(position, o.seed, kind)
  else if (o.mode === 'table') {
    const tables = promoTables(project)
    const source = tables.find((s) => s.doc === o.table) ?? tables[0]
    if (source?.kind === 'table') {
      const layout = layoutTable(
        source.schema,
        o.players,
        sets,
        templates,
        seat,
        (n) => SEAT_COLORS[n % SEAT_COLORS.length],
        project.file.variables
      )
      items = tableItems(startTable(layout, sets, o.seed), o.seed, kind)
    }
  } else if (o.mode === 'spread') items = spreadItems(sets, templates, { names: o.sets, ratio })
  else
    items = componentsItems(sets, templates, {
      perSet: o.perSet,
      seed: o.seed,
      ratio,
      hide: o.sets.length ? sets.map((s) => s.name).filter((n) => !o.sets.includes(n)) : []
    })
  // i set che si mostrano come pedine, cubetti…
  const shapes = o.shapes ?? {}
  items = items.map((it) => (shapes[it.card.set] ? { ...it, as: shapes[it.card.set] } : it))
  const f = frameScene(items, ratio)
  return { size: { width: f.width, height: f.height }, items: f.items }
}
