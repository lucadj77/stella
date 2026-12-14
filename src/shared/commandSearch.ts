// Ricerca delle funzioni (⌘K / Ctrl+K): un solo elenco con le funzioni dell'app, i capitoli della
// guida e i video. Si cerca a parole, senza badare a maiuscole, accenti, plurali e piccoli refusi.

/** Che cos'è una voce: decide l'icona e il gruppo in cui compare */
export type SearchKind = 'function' | 'path' | 'guide' | 'video'

export interface SearchEntry {
  id: string
  kind: SearchKind
  /** Il nome che si legge */
  title: string
  /** Dove sta: «Progetto › Dati», il capitolo della guida, il video */
  where?: string
  /** Altre parole con cui trovarla: la descrizione, i sinonimi */
  keywords?: string
  /** Non si può usare adesso: resta in elenco, in grigio */
  disabled?: boolean
}

/** Minuscole, senza accenti e senza punteggiatura */
export function normalize(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}

/**
 * La radice di una parola, quanto basta per far coincidere singolare e plurale: «carte» e
 * «carta», «images» e «image», «immagini» e «immagine». Le parole corte restano come sono.
 */
export function stem(word: string): string {
  if (word.length <= 3) return word
  if (word.endsWith('s') && !word.endsWith('ss')) word = word.slice(0, -1)
  return word.length > 3 ? word.replace(/[aeiou]+$/, '') || word : word
}

/** Distanza di modifica fra due parole, fermandosi appena supera `max` */
export function distance(a: string, b: string, max: number): number {
  if (Math.abs(a.length - b.length) > max) return max + 1
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    const row = [i]
    let best = i
    for (let j = 1; j <= b.length; j++) {
      const v = Math.min(
        prev[j] + 1,
        row[j - 1] + 1,
        prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1),
        // due lettere scambiate contano come un refuso solo
        i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1] ? prev[j - 1] : Infinity
      )
      row.push(v)
      if (v < best) best = v
    }
    if (best > max) return max + 1
    prev = row
  }
  return prev[b.length]
}

/**
 * Refusi ammessi per una parola cercata: nessuno se è corta (fra parole di quattro lettere un
 * refuso è spesso un'altra parola: «dadi» e «dati»), uno, due se è lunga
 */
const typos = (word: string): number => (word.length < 5 ? 0 : word.length < 8 ? 1 : 2)

/**
 * Quanto bene una parola cercata corrisponde a una parola del testo: 4 uguale, 3 inizio,
 * 2 stessa radice o contenuta, 1 con un refuso, 0 per niente.
 */
export function wordMatch(query: string, word: string): number {
  if (word === query) return 4
  if (word.startsWith(query)) return 3
  const q = stem(query)
  const w = stem(word)
  if (q.length >= 3 && (w === q || w.startsWith(q))) return 2
  if (query.length >= 3 && word.includes(query)) return 2
  const max = typos(query)
  if (!max) return 0
  // il refuso si cerca sulla parola intera e sul suo inizio («esprta» trova «esportare»)
  if (distance(query, word, max) <= max) return 1
  for (let n = query.length; n <= query.length + max && n < word.length; n++)
    if (distance(query, word.slice(0, n), max) <= max) return 1
  return 0
}

const best = (query: string, words: string[]): number =>
  words.reduce((m, w) => Math.max(m, wordMatch(query, w)), 0)

export interface SearchHit<T extends SearchEntry = SearchEntry> {
  entry: T
  score: number
}

/**
 * Le voci che contengono tutte le parole cercate, dalla più vicina. Una parola nel titolo vale
 * più della stessa fra le altre parole; a parità resta l'ordine dell'elenco.
 */
export function searchEntries<T extends SearchEntry>(
  entries: readonly T[],
  query: string,
  limit = 50
): SearchHit<T>[] {
  const words = normalize(query).split(' ').filter(Boolean)
  if (!words.length) return []
  const hits: (SearchHit<T> & { at: number })[] = []
  entries.forEach((entry, at) => {
    const title = normalize(entry.title).split(' ')
    const rest = normalize(`${entry.where ?? ''} ${entry.keywords ?? ''}`).split(' ')
    let score = 0
    for (const w of words) {
      const inTitle = best(w, title)
      const inRest = inTitle === 4 ? 0 : best(w, rest)
      if (!inTitle && !inRest) return
      score += Math.max(inTitle * 3, inRest)
    }
    // un titolo corto che contiene tutto vale più di uno lungo
    score += Math.max(0, 3 - Math.abs(title.length - words.length)) / 10
    hits.push({ entry, score, at })
  })
  return hits
    .sort((a, b) => b.score - a.score || a.at - b.at)
    .slice(0, limit)
    .map(({ entry, score }) => ({ entry, score }))
}
