// Il blocco ```components dei documenti: l'elenco «Contenuto della scatola», contato dai set del
// progetto. Si aggiorna da solo quando cambiano le righe o le copie, così il regolamento non resta
// indietro rispetto al prototipo.
import type { LoadedSet } from '../project'
import { rowToCard } from './bind'
import { copiesColumn } from './copies'
import { DIE_ROWS, dieOf } from './dice'
import { isPageSet, type Template } from './template'

export const CONTENTS_FENCE = 'components'

/** Opzioni del blocco ```components */
export interface ContentsOptions {
  /** I set che non vanno nell'elenco (`hide: Nome`) */
  hide: string[]
  /** Il testo dopo il numero, al posto del nome del set (`Nome = testo`) */
  labels: Record<string, string>
  /** Aggiunge le misure in millimetri (`sizes: yes`) */
  sizes: boolean
}

/** Le opzioni scritte nel blocco; le righe non capite in bad */
export function parseContents(body: string[]): { options: ContentsOptions; bad: string[] } {
  const options: ContentsOptions = { hide: [], labels: {}, sizes: false }
  const bad: string[] = []
  for (const raw of body) {
    const line = raw.trim()
    if (!line) continue
    const sizes = /^sizes\s*:\s*(yes|no|true|false|sì|si)\s*$/i.exec(line)
    const hide = /^hide\s*:\s*(.+)$/i.exec(line)
    const label = /^([^=]+?)\s*=\s*(.+)$/.exec(line)
    if (sizes) options.sizes = !/^(no|false)$/i.test(sizes[1])
    else if (hide) options.hide.push(hide[1].trim())
    else if (label) options.labels[label[1].trim()] = label[2].trim()
    else bad.push(line)
  }
  return { options, bad }
}

/** Il blocco con le opzioni date; quelle di base non si scrivono */
export function contentsBlock(o?: Partial<ContentsOptions>): string {
  const lines = ['```' + CONTENTS_FENCE]
  if (o?.sizes) lines.push('sizes: yes')
  for (const h of o?.hide ?? []) lines.push(`hide: ${h}`)
  for (const [set, text] of Object.entries(o?.labels ?? {})) lines.push(`${set} = ${text}`)
  lines.push('```')
  return lines.join('\n')
}

/** Una voce dell'elenco: quanti pezzi e di che cosa */
export interface ContentsEntry {
  set: string
  count: number
  /** Il testo dopo il numero */
  label: string
  /** Larghezza × altezza in mm, se chieste */
  size?: string
}

const mm = (n: number): string => String(Math.round(n * 10) / 10)

/**
 * Le voci del contenuto della scatola: un set per riga, con la somma delle sue copie. Un set di
 * facce di dado conta i dadi (sei righe di un d6 fanno un dado). I documenti a pagine, i set senza
 * dati o senza template e quelli con zero copie restano fuori.
 */
export function boxContents(
  sets: LoadedSet[],
  templates: Template[],
  o: ContentsOptions
): ContentsEntry[] {
  const out: ContentsEntry[] = []
  for (const s of sets) {
    const tpl = templates.find((t) => t.name === s.template)
    if (!s.data || !tpl || isPageSet(s, templates) || o.hide.includes(s.name)) continue
    const copies = copiesColumn(s)
    let count = s.data.rows.reduce(
      (n, row) => n + Math.max(0, rowToCard(s.data!.headers, row, copies).amount),
      0
    )
    const die = dieOf(tpl)
    if (die) count = Math.ceil(count / DIE_ROWS[die])
    if (count <= 0) continue
    out.push({
      set: s.name,
      count,
      label: o.labels[s.name] ?? s.name,
      ...(o.sizes && !die ? { size: `${mm(tpl.width)} × ${mm(tpl.height)} mm` } : {})
    })
  }
  return out
}

/** Il testo di una voce: «10 Esemplari» o «10 Esemplari (63 × 88 mm)» */
export const contentsText = (e: ContentsEntry): string =>
  `${e.count} ${e.label}${e.size ? ` (${e.size})` : ''}`

/** I nomi scritti nel blocco che non sono set del progetto */
export function contentsUnknown(sets: LoadedSet[], o: ContentsOptions): string[] {
  const names = new Set(sets.map((s) => s.name))
  return [...o.hide, ...Object.keys(o.labels)].filter((n) => !names.has(n))
}
