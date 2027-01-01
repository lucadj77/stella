// Che cosa è cambiato nel progetto da una sua versione (un backup) a adesso, detto a parole: le
// righe dei set, i template con i loro livelli, le variabili, gli stili, i documenti e i tavoli.
// Serve a rispondere a «che cosa ho cambiato dall'ultima prova?» e a dirlo a chi prova il gioco.
import {
  changeLines,
  diffData,
  type DataChange,
  type DataChanges,
  type PlaytestData,
  type PlaytestSetData
} from '../playtestData'
import { playtestCatalog } from '../playtestCatalog'
import { projectData } from '../playtestPhysical'
import type { LoadedProject, ProjectNote, ProjectVersion } from '../project'
import type { Layer, Template } from './template'

/** Nomi comparsi, spariti e cambiati */
export interface NameChanges {
  added: string[]
  removed: string[]
  changed: string[]
}

export interface TemplateChange {
  name: string
  /** Misure, abbondanza, angoli o un'altra proprietà del template (non dei livelli) */
  settings: boolean
  /** I livelli per nome, fronte e retro insieme */
  layers: NameChanges
}

export interface VersionChanges {
  data: DataChanges
  templates: { added: string[]; removed: string[]; changed: TemplateChange[] }
  variables: NameChanges
  styles: NameChanges
  documents: NameChanges
  tables: NameChanges
}

/** Campi che non dicono nulla di come è fatto un template o un livello */
const SKIP = new Set(['id', 'file', 'origin', 'locked', 'wedges'])

function clean(v: unknown): unknown {
  if (Array.isArray(v)) return v.map(clean)
  if (!v || typeof v !== 'object') return v
  const out: Record<string, unknown> = {}
  for (const k of Object.keys(v).sort())
    if (!SKIP.has(k)) out[k] = clean((v as Record<string, unknown>)[k])
  return out
}

const print = (v: unknown): string => JSON.stringify(clean(v))

/** Confronta due elenchi con nome: che cosa c'è di nuovo, che cosa manca, che cosa è diverso */
function names<T>(before: Record<string, T>, now: Record<string, T>): NameChanges {
  return {
    added: Object.keys(now).filter((k) => !(k in before)),
    removed: Object.keys(before).filter((k) => !(k in now)),
    changed: Object.keys(now).filter((k) => k in before && print(before[k]) !== print(now[k]))
  }
}

/** I livelli di un template per nome, anche quelli dentro i gruppi (il gruppo senza i figli) */
function layers(t: Template): Record<string, unknown> {
  const out: Record<string, unknown> = {}
  const walk = (list: Layer[], side: string): void => {
    for (const l of list) {
      const key = side + l.name
      if (l.type === 'group') {
        out[key] = { ...l, children: l.children.map((c) => c.name) }
        walk(l.children, side)
      } else out[key] = l
    }
  }
  walk(t.front ?? [], '')
  // un livello del retro con lo stesso nome di uno del fronte resta distinto
  walk(t.back ?? [], '↩ ')
  return out
}

const byName = <T extends { name: string }>(list: T[] | undefined): Record<string, T> =>
  Object.fromEntries((list ?? []).map((x) => [x.name, x]))

const texts = (list: ProjectNote[] | undefined): Record<string, string> =>
  Object.fromEntries((list ?? []).map((x) => [x.name, x.text.replace(/\r\n/g, '\n').trimEnd()]))

const noNames = (c: NameChanges): boolean =>
  !c.added.length && !c.removed.length && !c.changed.length

/**
 * Una carta a cui si è cambiato il nome risulta tolta e aggiunta, perché le righe si ritrovano
 * per nome: se una riga tolta e una aggiunta dello stesso set hanno uguali almeno metà delle
 * colonne, sono la stessa carta cambiata (nome compreso)
 */
function pairRenamed(d: DataChanges, before: PlaytestData, now: PlaytestData): DataChanges {
  const used = new Set<DataChange>()
  const changes: DataChange[] = []
  for (const c of d.changes) {
    if (c.kind !== 'added') continue
    const a = before[c.set]
    const b = now[c.set]
    const rb = b?.rows[c.row - 1]
    if (!a || !rb) continue
    const columns = [...new Set([...a.headers, ...b.headers].map((h) => h.trim()).filter((h) => h))]
    const value = (set: PlaytestSetData, row: string[], column: string): string => {
      const k = set.headers.findIndex((h) => h.trim() === column)
      return k < 0 ? '' : (row[k] ?? '').trim()
    }
    let best: { removed: DataChange; same: number } | null = null
    for (const r of d.changes) {
      if (r.kind !== 'removed' || r.set !== c.set || used.has(r)) continue
      const ra = a.rows[r.row - 1]
      if (!ra) continue
      const same = columns.filter((col) => value(a, ra, col) === value(b, rb, col)).length
      if (!best || same > best.same) best = { removed: r, same }
    }
    if (!best || best.same * 2 < columns.length) continue
    const ra = a.rows[best.removed.row - 1]
    used.add(best.removed)
    used.add(c)
    changes.push({
      set: c.set,
      kind: 'changed',
      name: c.name,
      row: c.row,
      fromRow: best.removed.row,
      fields: columns
        .map((column) => ({ column, from: value(a, ra, column), to: value(b, rb, column) }))
        .filter((f) => f.from !== f.to)
    })
  }
  if (!changes.length) return d
  const order = { changed: 0, added: 1, removed: 2 }
  const sets = Object.keys(now)
  return {
    ...d,
    changes: [...d.changes.filter((c) => !used.has(c)), ...changes].sort(
      (x, y) =>
        sets.indexOf(x.set) - sets.indexOf(y.set) || order[x.kind] - order[y.kind] || x.row - y.row
    )
  }
}

/** Che cosa è cambiato da `before` a `now`; `since` è il nome della versione di prima */
export function versionChanges(
  before: ProjectVersion,
  now: ProjectVersion,
  since: string
): VersionChanges {
  const data = (p: ProjectVersion): ReturnType<typeof projectData> =>
    projectData(p as LoadedProject, playtestCatalog(p as LoadedProject))
  const tb = byName(before.templates)
  const tn = byName(now.templates)
  const changed: TemplateChange[] = []
  for (const name of Object.keys(tn)) {
    if (!(name in tb)) continue
    const l = names(layers(tb[name]), layers(tn[name]))
    const settings =
      print({ ...tb[name], front: 0, back: 0 }) !== print({ ...tn[name], front: 0, back: 0 })
    if (settings || !noNames(l)) changed.push({ name, settings, layers: l })
  }
  return {
    data: pairRenamed(diffData(data(before), data(now), since), data(before), data(now)),
    templates: {
      added: Object.keys(tn).filter((k) => !(k in tb)),
      removed: Object.keys(tb).filter((k) => !(k in tn)),
      changed
    },
    variables: names(before.file.variables ?? {}, now.file.variables ?? {}),
    styles: names(before.file.styles ?? {}, now.file.styles ?? {}),
    documents: names(texts(before.documents), texts(now.documents)),
    tables: names(texts(before.tables), texts(now.tables))
  }
}

/** Quanti cambi in tutto */
export function versionChangeCount(c: VersionChanges): number {
  const n = (x: NameChanges): number => x.added.length + x.removed.length + x.changed.length
  return (
    c.data.changes.length +
    (c.data.sets?.added.length ?? 0) +
    (c.data.sets?.removed.length ?? 0) +
    c.templates.added.length +
    c.templates.removed.length +
    c.templates.changed.length +
    n(c.variables) +
    n(c.styles) +
    n(c.documents) +
    n(c.tables)
  )
}

const TEXT = {
  it: {
    components: 'Componenti',
    templates: 'Template',
    variables: 'Variabili',
    styles: 'Stili',
    documents: 'Documenti',
    tables: 'Tavoli di gioco',
    added: 'nuovo',
    removed: 'tolto',
    changed: 'cambiato',
    settings: 'misure o impostazioni',
    layersAdded: 'livelli nuovi',
    layersRemoved: 'livelli tolti',
    layersChanged: 'livelli cambiati',
    none: 'Nessun cambio.'
  },
  en: {
    components: 'Components',
    templates: 'Templates',
    variables: 'Variables',
    styles: 'Styles',
    documents: 'Documents',
    tables: 'Game tables',
    added: 'new',
    removed: 'removed',
    changed: 'changed',
    settings: 'size or settings',
    layersAdded: 'new layers',
    layersRemoved: 'removed layers',
    layersChanged: 'changed layers',
    none: 'No changes.'
  }
}

/** Una sezione dell'elenco dei cambi: il titolo e una riga per cambio */
export interface ChangeSection {
  title: string
  lines: string[]
}

/** I cambi a parole, una sezione per argomento (solo quelle con qualcosa dentro) */
export function versionChangeSections(c: VersionChanges, lang: 'it' | 'en'): ChangeSection[] {
  const T = TEXT[lang]
  const list = (x: NameChanges): string[] => [
    ...x.changed.map((n) => `${n}: ${T.changed}`),
    ...x.added.map((n) => `${n}: ${T.added}`),
    ...x.removed.map((n) => `${n}: ${T.removed}`)
  ]
  const template = (t: TemplateChange): string => {
    const parts = [
      ...(t.settings ? [T.settings] : []),
      ...(t.layers.changed.length ? [`${T.layersChanged} ${t.layers.changed.join(', ')}`] : []),
      ...(t.layers.added.length ? [`${T.layersAdded} ${t.layers.added.join(', ')}`] : []),
      ...(t.layers.removed.length ? [`${T.layersRemoved} ${t.layers.removed.join(', ')}`] : [])
    ]
    return `${t.name}: ${parts.join('; ')}`
  }
  const sections: ChangeSection[] = [
    { title: T.components, lines: changeLines(c.data, lang) },
    {
      title: T.templates,
      lines: [
        ...c.templates.changed.map(template),
        ...c.templates.added.map((n) => `${n}: ${T.added}`),
        ...c.templates.removed.map((n) => `${n}: ${T.removed}`)
      ]
    },
    { title: T.variables, lines: list(c.variables) },
    { title: T.styles, lines: list(c.styles) },
    { title: T.documents, lines: list(c.documents) },
    { title: T.tables, lines: list(c.tables) }
  ]
  return sections.filter((s) => s.lines.length)
}

/** Lo stesso elenco come testo da incollare altrove (Markdown semplice) */
export function versionChangeText(c: VersionChanges, lang: 'it' | 'en', heading: string): string {
  const sections = versionChangeSections(c, lang)
  const L = [heading, '']
  if (!sections.length) L.push(TEXT[lang].none)
  for (const s of sections) L.push(`${s.title}`, ...s.lines.map((l) => `- ${l}`), '')
  return L.join('\n').trimEnd() + '\n'
}

/** Un componente da mostrare com'era e com'è: una carta cambiata, nuova, tolta, o l'esempio di un template */
export interface CardPair {
  set: string
  name: string
  kind: 'changed' | 'added' | 'removed' | 'template'
  /** La riga (da 1) nella versione di prima e in quella di adesso, se c'è */
  before?: number
  after?: number
  /** I campi cambiati, per le carte cambiate */
  fields?: { column: string; from: string; to: string }[]
  /** I livelli da segnare sulla carta: quelli dei campi o del template cambiati */
  layers: string[]
  /** Per `template`: il template cambiato */
  template?: string
}

/**
 * I componenti da guardare prima e dopo: le carte con i dati cambiati, e per ogni template
 * cambiato la prima carta di ogni set che lo usa (se non è già fra le carte cambiate)
 */
export function cardPairs(
  c: VersionChanges,
  before: ProjectVersion,
  now: ProjectVersion
): CardPair[] {
  const out: CardPair[] = []
  const layerOf = (column: string): string => column.split('.')[0].split('@')[0]
  for (const d of c.data.changes) {
    if (d.kind === 'changed')
      out.push({
        set: d.set,
        name: d.name,
        kind: 'changed',
        before: d.fromRow ?? d.row,
        after: d.row,
        fields: d.fields,
        layers: [...new Set((d.fields ?? []).map((f) => layerOf(f.column)))]
      })
    else if (d.kind === 'added')
      out.push({ set: d.set, name: d.name, kind: 'added', after: d.row, layers: [] })
    else out.push({ set: d.set, name: d.name, kind: 'removed', before: d.row, layers: [] })
  }
  const base = (p: ProjectVersion, name: string): string | undefined =>
    p.templates.find((t) => t.name === name)?.name
  for (const t of c.templates.changed) {
    for (const set of now.sets) {
      if (set.template !== t.name || !set.data?.rows.length) continue
      const old = before.sets.find((s) => s.name === set.name)
      if (!old?.data?.rows.length || !base(before, old.template)) continue
      if (out.some((p) => p.set === set.name && p.after === 1 && p.kind === 'changed')) continue
      out.push({
        set: set.name,
        name: t.name,
        kind: 'template',
        before: 1,
        after: 1,
        layers: [...t.layers.changed, ...t.layers.added],
        template: t.name
      })
    }
  }
  return out
}
