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
  /** 1 il titolo della pagina, 2 e 3 i titoli # e ## del suo testo */
  level: number
  text: string
  /** Numero della pagina, da 1 */
  page: number
}

/** Opzioni del blocco ```index */
export interface IndexOptions {
  /** Prima pagina elencata; di base quella dopo la pagina dell'indice */
  from?: number
  /** Ultima pagina elencata */
  to?: number
  /** Livelli elencati: 1 solo i titoli delle pagine, 2 anche i titoli più alti nel testo, 3 anche i secondi */
  levels: number
}

export const DEFAULT_INDEX_LEVELS = 3

/** Le opzioni scritte nel blocco ```index (from: 3, to: 12, levels: 1); quelle non capite in bad */
export function parseIndexOptions(body: string[]): { options: IndexOptions; bad: string[] } {
  const options: IndexOptions = { levels: DEFAULT_INDEX_LEVELS }
  const bad: string[] = []
  for (const raw of body) {
    const line = raw.trim()
    if (!line) continue
    const m = /^(from|to|levels)\s*:\s*(\d+)\s*$/i.exec(line)
    const n = m ? Number(m[2]) : NaN
    if (!m || !Number.isInteger(n) || n < 1) bad.push(line)
    else if (m[1].toLowerCase() === 'levels') options.levels = Math.min(3, n)
    else options[m[1].toLowerCase() as 'from' | 'to'] = n
  }
  return { options, bad }
}

/** Il testo ha un blocco ```index o un rimando {page:…} */
export const usesPageIndex = (text: string): boolean =>
  /\{page:[^{}]+\}/.test(text) ||
  new RegExp(`^\\s*(\`\`\`|~~~)\\s*${INDEX_FENCE}\\b`, 'im').test(text)

const memo = new WeakMap<object, Map<string, PageEntry[]>>()

/** Le voci dell'indice delle pagine di un foglio fatto con `template`, nell'ordine delle righe */
export function pageEntries(
  sheet: { headers: string[]; rows: string[][] },
  template: Pick<Template, 'name' | 'front' | 'labelField'>
): PageEntry[] {
  let byTemplate = memo.get(sheet)
  if (!byTemplate) memo.set(sheet, (byTemplate = new Map()))
  const known = byTemplate.get(template.name)
  if (known) return known
  const titleAt = sheet.headers.indexOf(template.labelField ?? 'title')
  const docColumns = walkLayers(template.front)
    .filter((l) => l.type === 'text' && l.blocks)
    .map((l) => sheet.headers.indexOf(l.name))
    .filter((i) => i >= 0)
  // i titoli nel testo: il livello più alto usato nel documento diventa il secondo dell'indice,
  // quello dopo il terzo, e così via (con la barra il titolo è un ##, scritto a mano spesso un #)
  const headings = sheet.rows.map((row) =>
    docColumns.flatMap((c) =>
      parseDocument(row[c] ?? '').flatMap((b) =>
        b.kind === 'heading' ? [{ level: b.level, text: plainText(b.text).trim() }] : []
      )
    )
  )
  const ranks = [...new Set(headings.flat().map((h) => h.level))].sort((a, b) => a - b)
  const out: PageEntry[] = []
  sheet.rows.forEach((row, i) => {
    const page = i + 1
    const title = titleAt >= 0 ? plainText(row[titleAt] ?? '').trim() : ''
    if (title) out.push({ level: 1, text: title, page })
    for (const h of headings[i]) {
      const rank = ranks.indexOf(h.level)
      // tutti i titoli servono ai rimandi; l'indice mostra al massimo i primi due livelli
      if (h.text) out.push({ level: rank + 2, text: h.text, page })
    }
  })
  byTemplate.set(template.name, out)
  return out
}

/** Le voci da mostrare nell'indice della pagina `page` */
export function indexEntries(
  entries: PageEntry[],
  options: IndexOptions,
  page: number
): PageEntry[] {
  const from = options.from ?? page + 1
  const to = options.to ?? Infinity
  return entries.filter((e) => e.page >= from && e.page <= to && e.level <= options.levels)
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

/** Il blocco ```index con le opzioni date; quelle di base non si scrivono */
export function indexBlock(options: IndexOptions): string {
  const lines = ['```' + INDEX_FENCE]
  if (options.from) lines.push(`from: ${options.from}`)
  if (options.to) lines.push(`to: ${options.to}`)
  if (options.levels !== DEFAULT_INDEX_LEVELS) lines.push(`levels: ${options.levels}`)
  lines.push('```')
  return lines.join('\n')
}
