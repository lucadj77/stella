import { parseDocument } from './document'
import { plainText } from './markup'
import { walkLayers } from './normalize'
import type { Template } from './template'

// Indice e rimandi di un documento avanzato (un set di pagine, kind page): le voci sono il titolo
// di ogni pagina (il campo che dà il nome ai componenti, di base `title`) e i titoli scritti nei
// testi con le funzioni avanzate (TextLayer.blocks). Un blocco ```index le elenca con il numero
// di pagina; {page:Titolo} in un testo diventa il numero della pagina di quella voce.

/** Il blocco dell'indice nel testo: ```index, con le opzioni sulle righe sotto */
export const INDEX_FENCE = 'index'

export interface PageEntry {
  /** 0 il titolo della pagina, da 1 a 6 i titoli del suo testo (#, ##, …) */
  level: number
  text: string
  /** Numero della pagina, da 1 */
  page: number
  /**
   * Titolo di un testo che continua nelle pagine dopo (TextLayer.flow): `colonna:riga` della pagina
   * che apre il filo. La pagina vera la sa solo il disegno, che sposta `page` (render/flowStore.ts)
   */
  chain?: string
}

/** Opzioni del blocco ```index */
export interface IndexOptions {
  /** Prima pagina elencata; di base quella dopo la pagina dell'indice */
  from?: number
  /** Ultima pagina elencata */
  to?: number
  /** Elenca i titoli delle pagine (il campo title) */
  pages: boolean
  /** Titoli del testo elencati: fino a # (1), ## (2)… 6; 0 nessuno */
  headings: number
}

export const DEFAULT_INDEX: IndexOptions = { pages: true, headings: 3 }

/**
 * Le opzioni scritte nel blocco ```index (from: 3, to: 12, pages: no, headings: 2); quelle non
 * capite in bad
 */
export function parseIndexOptions(body: string[]): { options: IndexOptions; bad: string[] } {
  const options: IndexOptions = { ...DEFAULT_INDEX }
  const bad: string[] = []
  for (const raw of body) {
    const line = raw.trim()
    if (!line) continue
    const yesNo = /^pages\s*:\s*(yes|no|true|false|sì|si)\s*$/i.exec(line)
    if (yesNo) {
      options.pages = !/^(no|false)$/i.test(yesNo[1])
      continue
    }
    const m = /^(from|to|headings|levels)\s*:\s*(\d+)\s*$/i.exec(line)
    const n = m ? Number(m[2]) : NaN
    const key = m?.[1].toLowerCase()
    if (!m || !Number.isInteger(n) || (n < 1 && key !== 'headings')) bad.push(line)
    else if (key === 'headings') options.headings = Math.min(6, n)
    // levels, delle prime prove: 1 le sole pagine, 2 anche #, 3 anche ##
    else if (key === 'levels') options.headings = Math.min(6, n - 1)
    else options[key as 'from' | 'to'] = n
  }
  return { options, bad }
}

/** Il blocco ```index con le opzioni date; quelle di base non si scrivono */
export function indexBlock(o: IndexOptions): string {
  const lines = ['```' + INDEX_FENCE]
  if (o.from) lines.push(`from: ${o.from}`)
  if (o.to) lines.push(`to: ${o.to}`)
  if (!o.pages) lines.push('pages: no')
  if (o.headings !== DEFAULT_INDEX.headings) lines.push(`headings: ${o.headings}`)
  lines.push('```')
  return lines.join('\n')
}

/** Il testo ha un blocco ```index o un rimando {page:…} */
export const usesPageIndex = (text: string): boolean =>
  /\{page:[^{}]+\}/.test(text) ||
  new RegExp(`^\\s*(\`\`\`|~~~)\\s*${INDEX_FENCE}\\b`, 'im').test(text)

const memo = new WeakMap<object, Map<string, PageEntry[]>>()

/** Le voci dell'indice delle pagine di un foglio fatto con `template`, nell'ordine delle righe */
export function pageEntries(
  sheet: { headers: string[]; rows: string[][] },
  template: Pick<Template, 'name' | 'front' | 'labelField'>,
  language?: string
): PageEntry[] {
  let byTemplate = memo.get(sheet)
  if (!byTemplate) memo.set(sheet, (byTemplate = new Map()))
  const key = language ? `${template.name}@${language}` : template.name
  const known = byTemplate.get(key)
  if (known) return known
  // in un'altra lingua titoli e testi vengono dalle colonne tradotte (titolo@en), e una cella
  // tradotta vuota usa quella della lingua principale, come sulle pagine
  const local = (at: number): number =>
    language && at >= 0 ? sheet.headers.indexOf(`${sheet.headers[at]}@${language}`) : -1
  const cell = (row: string[], at: number): string => {
    const tr = local(at)
    return (tr >= 0 ? row[tr]?.trim() : '') || (row[at] ?? '')
  }
  const titleAt = sheet.headers.indexOf(template.labelField ?? 'title')
  const docLayers = walkLayers(template.front).filter((l) => l.type === 'text' && l.blocks)
  const docColumns = docLayers.map((l) => sheet.headers.indexOf(l.name)).filter((i) => i >= 0)
  const flowColumns = new Set(
    docLayers
      .filter((l) => l.type === 'text' && l.flow)
      .map((l) => sheet.headers.indexOf(l.name))
      .filter((i) => i >= 0)
  )
  const out: PageEntry[] = []
  sheet.rows.forEach((row, i) => {
    const page = i + 1
    const title = titleAt >= 0 ? plainText(cell(row, titleAt)).trim() : ''
    if (title) out.push({ level: 0, text: title, page })
    for (const c of docColumns) {
      const chain = flowColumns.has(c) ? `${sheet.headers[c]}:${i}` : undefined
      for (const b of parseDocument(cell(row, c)))
        if (b.kind === 'heading') {
          const text = plainText(b.text).trim()
          if (text) out.push({ level: b.level, text, page, ...(chain ? { chain } : {}) })
        }
    }
  })
  byTemplate.set(key, out)
  return out
}

/** Una voce dell'indice com'è mostrata: depth 1 è la più esterna */
export interface ShownEntry extends PageEntry {
  depth: number
}

/**
 * Le voci da mostrare nell'indice della pagina `page`. Il rientro va per gradi tra i livelli che
 * compaiono: un documento con soli ## e #### ha due gradi, non quattro
 */
export function indexEntries(
  entries: PageEntry[],
  options: IndexOptions,
  page: number
): ShownEntry[] {
  const from = options.from ?? page + 1
  const to = options.to ?? Infinity
  const shown = entries.filter(
    (e) =>
      e.page >= from &&
      e.page <= to &&
      (e.level === 0 ? options.pages : e.level <= options.headings)
  )
  const levels = [...new Set(shown.map((e) => e.level))].sort((a, b) => a - b)
  return shown.map((e) => ({ ...e, depth: levels.indexOf(e.level) + 1 }))
}

const norm = (s: string): string => plainText(s).trim().replace(/\s+/g, ' ').toLowerCase()

/**
 * {page:Titolo} diventa il numero della pagina della prima voce con quel titolo (maiuscole e
 * spazi non contano); un titolo che non c'è diventa ? e si segnala con `missing`
 */
export function resolvePageRefs(
  text: string,
  entries: PageEntry[],
  missing?: (title: string) => void
): string {
  return text.replace(/(?<!\\)\{page:([^{}]+)\}/g, (_, title: string) => {
    const found = entries.find((e) => norm(e.text) === norm(title))
    if (found) return String(found.page)
    missing?.(title.trim())
    return '?'
  })
}
