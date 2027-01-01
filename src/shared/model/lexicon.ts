import type { LoadedSet, ProjectNote } from '../project'
import { splitLanguage } from './language'

// Il controllo del lessico: le parole del gioco scritte in modi diversi fra le carte e il
// regolamento. Tre controlli, dal più sicuro al più incerto: le parole che il progetto ha deciso
// di non usare (il lessico, in stella.json), la stessa parola con e senza maiuscola in mezzo a una
// frase, e due parole quasi uguali di cui una rara (un probabile errore di battitura).

/** Una voce del lessico del progetto: la parola da usare e quelle da non usare al suo posto */
export interface LexiconEntry {
  term: string
  avoid: string[]
  /** La parola va bene con e senza la maiuscola: senza, vale solo com'è scritta qui */
  anyCase?: boolean
}

/** Dove sta un testo: una cella di un componente o un documento */
export type TextPlace =
  { kind: 'card'; set: string; row: number; field: string } | { kind: 'document'; name: string }

export interface ProjectText {
  place: TextPlace
  text: string
}

/** Un punto in cui una parola compare, con le parole attorno */
export interface WordUse {
  place: TextPlace
  /** La parola com'è scritta lì */
  word: string
  snippet: string
  /** Le parole prima e dopo, per mostrare la parola in evidenza in mezzo alla sua frase */
  before: string
  after: string
}

export interface LexiconFinding {
  kind: 'avoid' | 'case' | 'near'
  /** La forma consigliata: la voce del lessico, o la più usata */
  term: string
  /** L'altra forma trovata */
  other: string
  /** Quante volte compare la forma consigliata */
  termCount: number
  uses: WordUse[]
  /** Qualche punto in cui compare la forma consigliata, da confrontare con l'altra */
  termUses: WordUse[]
}

/** Le colonne che non sono testo da leggere: quantità, template, colori, file */
const SKIP_COLUMN = /^(amount|copies|template|id|#|color|colour|image|img|icon|art|file|back)$/i
const FILE_VALUE = /\.(png|jpe?g|webp|svg|gif|avif|pdf|ttf|otf|woff2?)\s*$/i

/** Il testo senza il codice: variabili {…}, blocchi ``` , commenti, attributi e segni del markup */
export function plainText(text: string): string {
  return (
    text
      .replace(/```[\s\S]*?(```|$)/g, ' ')
      .replace(/<!--[\s\S]*?-->/g, ' ')
      .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
      .replace(/\]\([^)]*\)/g, ' ')
      .replace(/\]\{[^}]*\}/g, ' ')
      .replace(/\{[^{}\n]*\}/g, ' ')
      // una cella di tabella comincia un testo: la maiuscola lì non dice niente
      .replace(/\|/g, '\n')
      .replace(/[*_#>`[\]]/g, ' ')
  )
}

/** I testi del progetto in cui cercare: le celle di testo dei componenti e i documenti */
export function projectTexts(
  sets: Pick<LoadedSet, 'name' | 'data'>[],
  documents: ProjectNote[] = [],
  language?: string
): ProjectText[] {
  const out: ProjectText[] = []
  for (const set of sets) {
    if (!set.data) continue
    set.data.headers.forEach((header, col) => {
      const { base: field, language: of } = splitLanguage(header)
      if ((of ?? undefined) !== (language ?? undefined)) return
      if (SKIP_COLUMN.test(field.trim())) return
      set.data!.rows.forEach((cells, row) => {
        const value = cells[col] ?? ''
        if (!/\p{L}{3}/u.test(value) || FILE_VALUE.test(value) || /^\s*=/.test(value)) return
        out.push({
          place: { kind: 'card', set: set.name, row: row + 1, field: header },
          text: value
        })
      })
    })
  }
  if (!language)
    for (const d of documents)
      if (d.text.trim()) out.push({ place: { kind: 'document', name: d.name }, text: d.text })
  return out
}

interface Token {
  word: string
  at: number
  /** Prima parola di una frase, di una riga o di un titolo: la maiuscola lì non dice niente */
  first: boolean
}

function tokens(text: string): Token[] {
  const out: Token[] = []
  const re = /[\p{L}][\p{L}\p{M}'’-]*/gu
  for (let m = re.exec(text); m; m = re.exec(text)) {
    let i = m.index - 1
    while (i >= 0 && /[ \t"'«“(‘-]/.test(text[i])) i--
    const first = i < 0 || /[.!?:;\n•·–—]/.test(text[i])
    out.push({ word: m[0].replace(/['’-]+$/, ''), at: m.index, first })
  }
  return out
}

/** Quanti caratteri attorno alla parola si mostrano */
const AROUND = 48

/** Un punto in cui una parola compare, con la frase attorno tagliata sugli spazi */
function wordUse(place: TextPlace, text: string, at: number, word: string): WordUse {
  let from = Math.max(0, at - AROUND)
  let to = Math.min(text.length, at + word.length + AROUND)
  // non oltre la riga: un'altra cella o un altro paragrafo non c'entrano
  const nl = text.lastIndexOf('\n', at - 1)
  if (nl >= from) from = nl + 1
  const next = text.indexOf('\n', at + word.length)
  if (next >= 0 && next < to) to = next
  while (from > 0 && from < at && /\S/.test(text[from - 1]) && /\S/.test(text[from])) from++
  while (
    to < text.length &&
    to > at + word.length &&
    /\S/.test(text[to]) &&
    /\S/.test(text[to - 1])
  )
    to--
  const tidy = (x: string): string => x.replace(/\s+/g, ' ')
  const before =
    (from > 0 && text[from - 1] !== '\n' ? '…' : '') + tidy(text.slice(from, at)).trimStart()
  const after =
    tidy(text.slice(at + word.length, to)).trimEnd() +
    (to < text.length && text[to] !== '\n' ? '…' : '')
  return { place, word, snippet: before + word + after, before, after }
}

const fold = (w: string): string => w.toLocaleLowerCase()

/** Due parole a un errore di battitura di distanza: una lettera cambiata, in più, in meno o due scambiate */
export function oneTypoApart(a: string, b: string): boolean {
  if (a === b || Math.abs(a.length - b.length) > 1) return false
  let i = 0
  while (i < a.length && i < b.length && a[i] === b[i]) i++
  let ea = a.length
  let eb = b.length
  while (ea > i && eb > i && a[ea - 1] === b[eb - 1]) {
    ea--
    eb--
  }
  const ra = a.slice(i, ea)
  const rb = b.slice(i, eb)
  if (ra.length <= 1 && rb.length <= 1) return true
  return ra.length === 2 && rb.length === 2 && ra[0] === rb[1] && ra[1] === rb[0]
}

/** Le due parole differiscono solo in fondo: singolare e plurale, o un verbo coniugato */
function sameStem(a: string, b: string): boolean {
  let i = 0
  while (i < a.length && i < b.length && a[i] === b[i]) i++
  return i >= Math.min(a.length, b.length) - 2
}

const MAX_USES = 200
/** Quanti punti della forma consigliata si tengono per il confronto */
const SAMPLE = 3

/**
 * I criteri del terzo controllo, detti anche nella finestra: una parola di almeno NEAR_MIN lettere
 * che compare al massimo NEAR_RARE volte, a una lettera di distanza da un'altra che compare almeno
 * NEAR_COMMON volte e almeno NEAR_RATIO volte più spesso.
 */
export const NEAR_MIN = 5
export const NEAR_RARE = 2
export const NEAR_COMMON = 3
export const NEAR_RATIO = 3

/** Parole di servizio che si somigliano e sono tutte corrette, nelle cinque lingue dell'app */
const FUNCTION_WORDS = new Set(
  (
    'della dalla dello dallo delle dalle degli dagli nella nello nelle negli sulla sullo sulle sugli alla allo alle agli ' +
    'colla collo quella quello quelle quelli questa questo queste questi bella bello belle belli ' +
    'altra altro altre altri tutta tutto tutte tutti nostra nostro nostre nostri vostra vostro vostre vostri ' +
    'ogni dove dopo come cosa così quando quanto quanta quanti quante anche ancora sopra sotto senza entro dentro ' +
    'their there these those where which while whose other others every after under until about above below ' +
    'cette cet ces leur leurs notre votre nos vos dans sans sous vers chez entre avant après aussi autre autres ' +
    'toute toutes tous dieser diese dieses diesem diesen einer eine eines einem einen keine keiner jeder jede jedes ' +
    'seine seiner ihren ihrem unter über nach oder aber wenn dann ' +
    'esta este estas estos esa ese esas esos aquel aquella nuestra nuestro vuestra vuestro ' +
    'otra otro otras otros toda todo todas todos sobre entre desde hasta donde cuando como'
  ).split(' ')
)

/** Che cosa non torna nel lessico dei testi */
export function lexiconFindings(
  texts: ProjectText[],
  lexicon: LexiconEntry[] = []
): LexiconFinding[] {
  const out: LexiconFinding[] = []
  const plain = texts.map((x) => ({ place: x.place, text: plainText(x.text) }))
  const all = plain.map((x) => ({ ...x, tokens: tokens(x.text) }))

  // 1. le parole che il progetto ha deciso di non usare
  const escape = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  for (const entry of lexicon) {
    const term = entry.term.trim()
    if (!term) continue
    const termRe = new RegExp(`(?<![\\p{L}])${escape(term)}(?![\\p{L}])`, 'giu')
    const termCount = plain.reduce((n, x) => n + (x.text.match(termRe)?.length ?? 0), 0)
    const sample = (re: RegExp): WordUse[] => {
      const found: WordUse[] = []
      for (const x of plain) {
        re.lastIndex = 0
        for (let m = re.exec(x.text); m && found.length < SAMPLE; m = re.exec(x.text))
          found.push(wordUse(x.place, x.text, m.index, m[0]))
        if (found.length >= SAMPLE) break
      }
      re.lastIndex = 0
      return found
    }
    for (const raw of entry.avoid) {
      const avoid = raw.trim()
      if (!avoid || fold(avoid) === fold(term)) continue
      const re = new RegExp(`(?<![\\p{L}])${escape(avoid)}(?![\\p{L}])`, 'giu')
      const uses: WordUse[] = []
      for (const x of plain)
        for (let m = re.exec(x.text); m; m = re.exec(x.text))
          uses.push(wordUse(x.place, x.text, m.index, m[0]))
      if (uses.length)
        out.push({ kind: 'avoid', term, other: avoid, termCount, uses, termUses: sample(termRe) })
    }
  }
  // la parola del lessico scritta con un'altra maiuscola, in mezzo a una frase
  for (const entry of lexicon) {
    const term = entry.term.trim()
    if (!term || entry.anyCase || /\s/.test(term)) continue
    const byForm = new Map<string, WordUse[]>()
    const termUses: WordUse[] = []
    let termCount = 0
    for (const x of all)
      for (const tk of x.tokens) {
        if (fold(tk.word) !== fold(term)) continue
        if (tk.word === term) {
          termCount++
          if (termUses.length < SAMPLE) termUses.push(wordUse(x.place, x.text, tk.at, tk.word))
        } else if (!tk.first && tk.word !== tk.word.toLocaleUpperCase()) {
          const list = byForm.get(tk.word) ?? []
          byForm.set(tk.word, list)
          list.push(wordUse(x.place, x.text, tk.at, tk.word))
        }
      }
    for (const [other, uses] of byForm)
      out.push({ kind: 'avoid', term, other, termCount, uses: uses.slice(0, MAX_USES), termUses })
  }
  const settled = new Set(lexicon.flatMap((e) => [fold(e.term), ...e.avoid.map(fold)]))

  // 2. la stessa parola con e senza maiuscola, in mezzo a una frase
  const forms = new Map<string, Map<string, WordUse[]>>()
  const counts = new Map<string, number>()
  for (const x of all)
    for (const tk of x.tokens) {
      if (tk.word.length < 3) continue
      const key = fold(tk.word)
      counts.set(key, (counts.get(key) ?? 0) + 1)
      if (tk.first || tk.word === tk.word.toLocaleUpperCase()) continue
      const cap = tk.word[0] !== tk.word[0].toLocaleLowerCase()
      const form = cap ? 'upper' : 'lower'
      const byForm = forms.get(key) ?? new Map<string, WordUse[]>()
      forms.set(key, byForm)
      const list = byForm.get(form) ?? []
      byForm.set(form, list)
      list.push(wordUse(x.place, x.text, tk.at, tk.word))
    }
  for (const [key, byForm] of forms) {
    const upper = byForm.get('upper') ?? []
    const lower = byForm.get('lower') ?? []
    if (!upper.length || !lower.length || settled.has(key)) continue
    const [most, few] = upper.length >= lower.length ? [upper, lower] : [lower, upper]
    out.push({
      kind: 'case',
      term: most[0].word,
      other: few[0].word,
      termCount: most.length,
      uses: few.slice(0, MAX_USES),
      termUses: most.slice(0, SAMPLE)
    })
  }

  // 3. due parole quasi uguali, una usata spesso e una quasi mai
  // le parole di servizio (della e dalla, their e there) si somigliano e sono tutte giuste: fuori
  const words = [...counts.entries()].filter(
    ([w]) => w.length >= NEAR_MIN && !FUNCTION_WORDS.has(w)
  )
  const common = words.filter(([, n]) => n >= NEAR_COMMON)
  const rare = words.filter(([, n]) => n <= NEAR_RARE)
  for (const [r, rn] of rare) {
    if (settled.has(r)) continue
    const like = common.find(
      ([c, cn]) => cn >= rn * NEAR_RATIO && oneTypoApart(r, c) && !sameStem(r, c) && !settled.has(c)
    )
    if (!like) continue
    const uses: WordUse[] = []
    const termUses: WordUse[] = []
    for (const x of all)
      for (const tk of x.tokens) {
        const key = fold(tk.word)
        if (key === r && uses.length < MAX_USES) uses.push(wordUse(x.place, x.text, tk.at, tk.word))
        else if (key === like[0] && termUses.length < SAMPLE)
          termUses.push(wordUse(x.place, x.text, tk.at, tk.word))
      }
    out.push({
      kind: 'near',
      term: termUses[0]?.word ?? like[0],
      other: uses[0]?.word ?? r,
      termCount: like[1],
      uses,
      termUses
    })
  }
  return out
}

/** Il lessico come sta in stella.json: senza voci vuote né doppie */
export function cleanLexicon(entries: LexiconEntry[]): LexiconEntry[] {
  const seen = new Set<string>()
  const out: LexiconEntry[] = []
  for (const e of entries) {
    const term = e.term.trim()
    if (!term || seen.has(fold(term))) continue
    seen.add(fold(term))
    const avoid = [
      ...new Set(e.avoid.map((a) => a.trim()).filter((a) => a && fold(a) !== fold(term)))
    ]
    out.push({ term, avoid, ...(e.anyCase ? { anyCase: true } : {}) })
  }
  return out
}
