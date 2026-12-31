import { useMemo } from 'react'
import type { LoadedSet } from '../../../shared/project'
import { bindRow, type BindContext } from '../../../shared/model/bind'
import { findCard, isMessage, parseCardRef, type CardRef } from '../../../shared/model/document'
import { cardTemplate } from '../../../shared/model/inherit'
import { systemOfSet, type ProjectMeta } from '../../../shared/model/system'
import { walkLayers } from '../../../shared/model/normalize'
import type { Template } from '../../../shared/model/template'
import { useBindContext } from './assets'

const isCard = (v: string): boolean => /^\s*\{?\s*card:/i.test(v)

/** Il template mostra altri componenti: dipende da tutti i set e i template del progetto */
function nests(t: Template, row: string[]): boolean {
  for (const l of walkLayers([...t.front, ...t.back]))
    if ((l.type === 'image' && isCard(l.src)) || (l.type === 'text' && l.blocks)) return true
  return row.some(isCard)
}

interface Kept {
  template: Template
  setTemplate: Template
  /** I template della stessa misura: le varianti che un'altra riga del foglio può usare */
  family: Template[]
  ctx: BindContext
  project: string | ProjectMeta | undefined
  /** Dipende da tutto il progetto: vale solo finché set e template sono gli stessi */
  nested: boolean
  bound: Template
}

/**
 * Le carte già legate, per foglio e per riga. Una carta mostrata in una figura (lo schema del
 * tavolo di un regolamento) non cambia quando si ritocca un altro template: senza questo ricordo
 * ogni ritocco al template della pagina rilegava e ridisegnava tutte le carte di tutte le figure.
 */
const kept = new WeakMap<object, Map<number, Kept>>()

const sameList = (a: Template[], b: Template[]): boolean =>
  a.length === b.length && a.every((x, i) => x === b[i])

/** La carta di un riferimento `card:…` legata ai suoi dati, o null se non si trova */
export function useBoundCard(
  src: string,
  sets: LoadedSet[],
  templates: Template[],
  project?: string | ProjectMeta
): { ref: CardRef; template: Template } | null {
  const bindCtx = useBindContext()
  return useMemo(() => {
    const ref = parseCardRef(src)
    if (isMessage(ref)) return null
    const found = findCard(ref, sets)
    if (isMessage(found)) return null
    const { set, row } = found
    const setTemplate = templates.find((x) => x.name === set.template)
    if (!set.data || !setTemplate) return null
    const cells = set.data.rows[row]
    const system = { ...systemOfSet(project ?? '', set), number: row + 1 }
    const { template } = cardTemplate(set.data.headers, cells, setTemplate, templates, {
      variables: bindCtx.variables,
      system
    })
    const family = templates.filter(
      (x) => x.width === setTemplate.width && x.height === setTemplate.height
    )
    const rows = kept.get(set.data) ?? new Map<number, Kept>()
    kept.set(set.data, rows)
    const old = rows.get(row)
    if (
      old &&
      old.template === template &&
      old.setTemplate === setTemplate &&
      old.project === project &&
      old.ctx.assets === bindCtx.assets &&
      old.ctx.styles === bindCtx.styles &&
      old.ctx.variables === bindCtx.variables &&
      old.ctx.hasFont === bindCtx.hasFont &&
      old.ctx.localization === bindCtx.localization &&
      old.ctx.numbers === bindCtx.numbers &&
      (old.ctx.cards === bindCtx.cards || (!old.nested && sameList(old.family, family)))
    )
      return { ref, template: old.bound }
    const bound = bindRow(set.data.headers, cells, setTemplate, templates, { ...bindCtx, system })
    rows.set(row, {
      template,
      setTemplate,
      family,
      ctx: bindCtx,
      project,
      nested: nests(template, cells) || nests(bound.template, []),
      bound: bound.template
    })
    return { ref, template: bound.template }
  }, [src, sets, templates, bindCtx, project])
}
