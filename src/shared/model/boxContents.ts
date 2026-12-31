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
  /**
   * Mostra un componente di ogni set accanto alla sua voce: l'altezza della figura in mm
   * (`pictures: yes` vale 28, `pictures: 40` la sceglie); 0 = solo l'elenco
   */
  pictures: number
  /** La riga (da 1) del componente da mostrare per un set (`picture: Nome = 3`); se no la prima */
  picture: Record<string, number>
}

/** Altezza delle figure con `pictures: yes`, in mm */
export const PICTURE_HEIGHT = 28

/** Le opzioni scritte nel blocco; le righe non capite in bad */
export function parseContents(body: string[]): { options: ContentsOptions; bad: string[] } {
  const options: ContentsOptions = { hide: [], labels: {}, sizes: false, pictures: 0, picture: {} }
  const bad: string[] = []
  for (const raw of body) {
    const line = raw.trim()
    if (!line) continue
    const sizes = /^sizes\s*:\s*(yes|no|true|false|sì|si)\s*$/i.exec(line)
    const hide = /^hide\s*:\s*(.+)$/i.exec(line)
    const pictures =
      /^pictures\s*:\s*(yes|no|true|false|sì|si|\d+(?:[.,]\d+)?)\s*(?:mm)?\s*$/i.exec(line)
    const picture = /^picture\s*:\s*(.+?)\s*=\s*(\d+)\s*$/i.exec(line)
    const label = /^([^=]+?)\s*=\s*(.+)$/.exec(line)
    if (sizes) options.sizes = !/^(no|false)$/i.test(sizes[1])
    else if (pictures) {
      const n = Number(pictures[1].replace(',', '.'))
      options.pictures = /^(no|false)$/i.test(pictures[1])
        ? 0
        : Number.isFinite(n)
          ? Math.min(120, Math.max(8, n))
          : PICTURE_HEIGHT
    } else if (picture && Number(picture[2]) > 0)
      options.picture[picture[1].trim()] = Number(picture[2])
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
  if (o?.pictures) lines.push(`pictures: ${o.pictures === PICTURE_HEIGHT ? 'yes' : o.pictures}`)
  for (const [set, row] of Object.entries(o?.picture ?? {})) lines.push(`picture: ${set} = ${row}`)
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
  /** Il componente da mostrare con la voce: la riga (da 1) e la larghezza della figura in mm */
  picture?: { row: number; width: number }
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
      ...(o.sizes && !die ? { size: `${mm(tpl.width)} × ${mm(tpl.height)} mm` } : {}),
      ...(o.pictures && tpl.height > 0
        ? {
            picture: {
              // una riga che non c'è più non lascia la voce senza figura: vale l'ultima che c'è
              row: Math.min(Math.max(1, o.picture[s.name] ?? 1), s.data.rows.length),
              width: Math.round(((o.pictures * tpl.width) / tpl.height) * 10) / 10
            }
          }
        : {})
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
  return [...new Set([...o.hide, ...Object.keys(o.labels), ...Object.keys(o.picture)])].filter(
    (n) => !names.has(n)
  )
}
