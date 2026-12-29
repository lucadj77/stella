// Lo schema del tavolo di gioco: un blocco ```table in un documento del progetto. Riprende le
// righe dello schema della preparazione (```setup: card, deck, row, hand, zone, shape, text,
// image, arrow) e ne aggiunge altre per giocare: le aree (comune e del giocatore, ripetuta per
// ogni posto), le griglie di caselle con le regole di ciò che accettano, gli snap point, le carte
// messe nelle caselle all'inizio (fill), le riserve di pezzi uguali (supply) e le mani nascoste.
// Qui c'è solo la lettura del testo; chi prepara la partita è renderer/src/table/start.ts.

import type { TableVariant } from './tableVariants'
import { parseSetup, setupLine, type Setup, type SetupItem } from './model/setup'
import type { FlowPhase, TableFlow } from './tableTurns'
import { newAutomation, parseAutoLine, type Automation } from './tableAuto'
import { hexHeight, newSnapGrid, type SnapGrid } from './tableGrid'
import {
  calcLine,
  parseCalcLine,
  parseScoreLine,
  scoreLine,
  type TableCalc,
  type TableScore
} from './tableScore'
import { cardScoreLine, parseCardScoreLine, type TableCardScore } from './tableCardScore'

export const TABLE_FENCE = 'table'

export type CellFace = 'up' | 'down' | 'any'

/** Cosa accetta una casella o uno snap point, e come */
export interface CellRule {
  /** Nomi dei set accettati; 'any' tutto, 'none' niente (la casella non c'è) */
  accepts: string[] | 'any' | 'none'
  face: CellFace
  /** Bloccata: il pezzo prende la rotazione della casella e non si gira */
  locked: boolean
  tags: string[]
  /** Ci si scrive un testo breve (doppio clic), per prendere appunti */
  write?: boolean
}

export interface TableGrid {
  name: string
  x: number
  y: number
  rows: number
  cols: number
  /** Misura di una casella: quella di un set (della sua prima carta) o in mm */
  cell: { set: string } | { w: number; h: number }
  gap: number
  snap: boolean
  label: string
  /** Una regola per casella, [riga][colonna] da 0 */
  rules: CellRule[][]
  /**
   * `on=@nome`: la griglia sta sopra quel componente (un tabellone, una plancia): x e y si contano
   * dal suo angolo in alto a sinistra, e il componente resta bloccato sul tavolo
   */
  on?: string
}

/** All'inizio della partita: carte pescate da un mazzo con nome, una per casella */
export interface TableFill {
  grid: string
  /** Caselle, da 0 */
  cells: { row: number; col: number }[]
  /** Nome del mazzo (name= nella riga deck) */
  from: string
  face: CellFace
}

/** Una riserva di pezzi uguali: si prende uno alla volta */
export interface TableSupply {
  /** Riferimento alla carta, come in `card` */
  card: string
  x: number
  y: number
  /** Una riserva su ogni casella della griglia invece che in x,y */
  on: string | null
  /** Quanti pezzi; null = senza fine */
  count: number | null
  label: string
  /** I pezzi lasciati sopra ci tornano da soli (stack=yes) */
  stack?: boolean
  /** `name=`: come le automazioni e i bot la richiamano (`@riserva`) */
  name?: string
}

/**
 * Un sacchetto, come in Tabletop Simulator: pezzi di tipi diversi, ognuno quante volte, da cui se ne
 * pesca uno a caso (o in ordine, l'ultimo messo, con shuffle=no)
 */
export interface TableBag {
  x: number
  y: number
  /** Riferimenti come in `supply` (pezzo generico con @ o carta del progetto), con quanti */
  items: { card: string; count: number }[]
  color: string
  ordered: boolean
  label: string
}

/** Un pezzo che non è una carta: generico (pedina, cubetto…), dado o segnalino */
export interface TableToken {
  /** note: un segnalino di testo, con il testo in `label` */
  kind: 'piece' | 'die' | 'counter' | 'note'
  /**
   * piece: `@cube:red`; die: `@d6:white` o il set del progetto; counter: `@counter:<colore>`
   */
  ref: string
  /** Dado del progetto: quale dado del set, da 1 */
  die: number
  x: number
  y: number
  value: number
  label: string
  /** note: l'etichetta che si vede sopra il segnalino (`label "…"`) */
  title?: string
  /** note: la misura in mm (`size=WxH`), se non è quella di partenza */
  w?: number
  h?: number
  /** `name=`: come le automazioni lo richiamano (`counter @punti +1`) */
  name?: string
  /** counter: mostra il punteggio totale del giocatore della sua area (`score`) */
  score?: boolean
  /** counter: non si vede sul tavolo e non allarga l'area (`hidden`); le automazioni lo usano */
  hidden?: boolean
  /** piece, die, counter: la misura rispetto a quella di partenza (`scale=150%` → 1.5) */
  scale?: number
}

/**
 * Un pezzo generico scritto nello schema (`cube:red`, `pawn`, `d6:white`) come riferimento con
 * `@` davanti, o null se non lo è
 */
export function genericRef(text: string): string | null {
  // {color}: il colore del giocatore dell'area (si sostituisce per ogni posto)
  const m = /^(pawn|meeple|cube|disc|d4|d6|d8|d10|d12|d20)(?::([#\w-]+|\{color\}))?$/i.exec(text)
  return m ? `@${m[1].toLowerCase()}${m[2] ? `:${m[2]}` : ''}` : null
}

export interface TableSnap {
  x: number
  y: number
  rotate: number
  rule: CellRule
  label: string
}

/** Il confronto di `where=` */
export type WhereOp = '=' | '!=' | '<' | '<=' | '>' | '>='

/** Le opzioni del tavolo scritte su una riga dello schema della preparazione */
export interface ItemExtra {
  /** Zona o carta che fa da casella: dove si aggancia ciò che accetta */
  rule?: CellRule
  snap?: boolean
  /** Il mazzo, dopo i fill, esce dal tavolo (leftover=box o hidden) */
  toBox?: boolean
  /** Il mazzo non si mescola all'inizio: resta nell'ordine del foglio (shuffle=no) */
  ordered?: boolean
  /** Mazzo o carta: ciò che ci si lascia sopra entra nella pila (stack=yes) */
  stack?: boolean
  /** Il mazzo, dopo i fill, si divide in tanti mazzetti quasi uguali, affiancati (split=N) */
  split?: number
  /**
   * Il mazzo prende solo le carte con quel valore nella colonna o nel campo calcolato
   * (where=colonna=valore; anche `!=`, `<`, `<=`, `>`, `>=`)
   */
  where?: { column: string; value: string; op?: WhereOp }
  /** Altri set le cui carte si mescolano nel mazzo (with=set,set) */
  with?: string[]
  /**
   * Il mazzo è una copia intera del set (`each`): in un'area del giocatore ognuno ha la sua, e
   * non toglie carte agli altri mazzi dello stesso set
   */
  each?: boolean
}

/**
 * Cosa vedono gli altri giocatori di una mano: niente (solo quante carte), i retri, i fronti o
 * la faccia opposta a quella che vede chi la tiene
 */
export type HandOthers = 'none' | 'back' | 'front' | 'flip'

export interface TableHand {
  name: string
  others: HandOthers
  /** Le carte in mano all'inizio: `count` da ogni mazzo con quel nome (del posto, se no comune) */
  deals?: { from: string; count: number }[]
}

/** private: come player, ma chi non la possiede la vede coperta finché non la mostra */
export type AreaKind = 'common' | 'player' | 'private'

export interface TableArea {
  kind: AreaKind
  label: string
  /** Gli elementi dello schema della preparazione, con le coordinate dell'area */
  setup: Setup
  /** Le opzioni del tavolo degli elementi, per indice in setup.items */
  extras: Record<number, ItemExtra>
  grids: TableGrid[]
  fills: TableFill[]
  supplies: TableSupply[]
  snaps: TableSnap[]
  tokens: TableToken[]
  bags: TableBag[]
  /**
   * Aree nascoste del giocatore (mano, obiettivi…), con quello che ne vedono gli altri; in
   * qualunque area, ogni posto ha la sua
   */
  hands: TableHand[]
  /** Pulsanti che eseguono un'automazione */
  buttons?: TableButton[]
  /** La griglia dell'area (come quella di Tabletop Simulator): `snapgrid …` */
  snapGrid?: SnapGrid
  /** L'area si allarga attorno ai pezzi lasciati sul suo bordo e sposta le altre (`grow`) */
  grow?: boolean
  /**
   * Area privata che vedono tutti tranne chi la possiede (`hide=owner`); senza, la vede solo lui
   * finché non la mostra
   */
  hideOwner?: boolean
  /** La misura minima dell'area in mm, dal suo angolo (`size=LxA`) */
  size?: { w: number; h: number }
}

/**
 * Un pulsante sul tavolo: `button x,y "Etichetta" run "Automazione" [size=WxH] [who=…] [key=…]
 * [when "passo o fase"] [color=…]`
 */
export interface TableButton {
  x: number
  y: number
  w: number
  h: number
  label: string
  /** Il nome dell'automazione che esegue */
  run: string
  /** Chi lo può premere: tutti (se manca), chi è di turno, l'amministratore o un posto (da 1) */
  who?: 'active' | 'admin' | number
  /** Il tasto che lo preme (una lettera, una cifra o F1-F12) */
  key?: string
  /** Si può premere solo in quel passo o in quella fase */
  when?: string
  color?: string
}

export const BUTTON_SIZE = { w: 30, h: 10 }

export interface TableSchema {
  players: { min: number; max: number }
  /** Il colore del piano del tavolo (`color #2f6b4f`) */
  color?: string
  /** Di quanti gradi girano i pezzi con Q ed E (`rotation 60`); manca = 90 */
  rotation?: number
  /** Turni, round, fasi e passi (`turns`, `round`, `phase`, `step`); manca = tavolo libero */
  flow?: TableFlow
  /** Le automazioni (`automation "nome"` con le righe rientrate sotto) */
  automations?: Automation[]
  /** Le righe dei punteggi (`score "Etichetta" =formula|manual`), nell'ordine del foglio */
  scores?: TableScore[]
  /** I punti dei singoli componenti (`card score`) */
  cardScores?: TableCardScore[]
  /** I calcoli per giocatore (`calc nome = formula`), fuori dal foglio dei punteggi */
  calcs?: TableCalc[]
  areas: TableArea[]
  /** Righe che non si capiscono */
  bad: { from: number; to: number }[]
  /** I commenti, per rimetterli al loro posto quando l'editor riscrive il testo */
  comments?: SchemaComments
  /** Le varianti del file (righe `variant`), da scegliere all'inizio della partita */
  variants?: TableVariant[]
  /** Le domande di fine partita (`question "testo" scale|choice|text`), nell'ordine scritto */
  questions?: TableQuestion[]
  /** Dove arrivano per email le risposte date dopo, con il link (`answers "nome@esempio.it"`) */
  answersEmail?: string
}

/**
 * Una domanda del modulo di fine partita: `question "Ti sei divertito?" scale 1-5`,
 * `question "Rigiocheresti?" choice "Sì" "No" "Forse"`, `question "Cosa cambieresti?" text`
 */
export interface TableQuestion {
  text: string
  kind: 'scale' | 'choice' | 'text'
  /** scale: gli estremi (di base 1-5) */
  min?: number
  max?: number
  /** choice: le risposte possibili */
  options?: string[]
}

/** La riga di una domanda, come la si scrive */
export function questionLine(q: TableQuestion): string {
  const head = `question${quoted(q.text)}`
  if (q.kind === 'scale') return `${head} scale ${q.min ?? 1}-${q.max ?? 5}`
  if (q.kind === 'choice') return `${head} choice${(q.options ?? []).map(quoted).join('')}`
  return `${head} text`
}

/** Legge una riga `question`; null se non va */
function parseQuestion(parts: { text: string; quoted: boolean }[]): TableQuestion | null {
  const [, label, kindWord, ...rest] = parts
  if (!label?.quoted || !label.text.trim()) return null
  const kind = (kindWord && !kindWord.quoted ? kindWord.text.toLowerCase() : 'text') as string
  if (kind === 'text') return rest.length ? null : { text: label.text, kind: 'text' }
  if (kind === 'scale') {
    if (rest.length > 1 || rest.some((r) => r.quoted)) return null
    const m = /^(-?\d+)-(-?\d+)$/.exec(rest[0]?.text ?? '1-5')
    if (!m) return null
    const min = Number(m[1])
    const max = Number(m[2])
    if (max <= min || max - min > 20) return null
    return { text: label.text, kind: 'scale', min, max }
  }
  if (kind === 'choice') {
    if (rest.length < 2 || rest.some((r) => !r.quoted || !r.text.trim())) return null
    return { text: label.text, kind: 'choice', options: rest.map((r) => r.text) }
  }
  return null
}

/** Un commento legato a una riga: quelli sopra di lei e quello in fondo */
export interface SchemaNote {
  /** La riga senza commento, spazi ridotti */
  key: string
  /** Le prime due parole: ritrova la riga anche se l'editor ne cambia le opzioni */
  loose: string
  before: string[]
  inline?: string
}

export interface SchemaComments {
  notes: SchemaNote[]
  /** I commenti dopo l'ultima riga */
  tail: string[]
}

/** Una riga che è tutta commento: inizia con # o // */
export function isCommentLine(line: string): boolean {
  const l = line.trim()
  return l.startsWith('#') || l.startsWith('//')
}

/**
 * Toglie il commento in fondo alla riga: ` // testo` oppure ` # testo` (cancelletto seguito da spazio,
 * così `#2f6b4f` resta un colore). Le virgolette proteggono il testo che contengono.
 */
export function splitComment(line: string): { code: string; comment?: string } {
  let quoted = false
  for (let i = 0; i < line.length; i++) {
    const c = line[i]
    if (c === '\\' && quoted) {
      i++
      continue
    }
    if (c === '"' || c === '“' || c === '”') quoted = c === '"' ? !quoted : c === '“'
    if (quoted || i === 0 || !/\s/.test(line[i - 1])) continue
    const slash = c === '/' && line[i + 1] === '/'
    const hash = c === '#' && (i + 1 >= line.length || /\s/.test(line[i + 1]))
    if (slash || hash) {
      const comment = line.slice(i + (slash ? 2 : 1)).trim()
      return { code: line.slice(0, i).trimEnd(), comment }
    }
  }
  return { code: line }
}

const noteKey = (line: string): string => line.trim().replace(/\s+/g, ' ')
const looseKey = (line: string): string => noteKey(line).split(' ').slice(0, 2).join(' ')

/** Rimette i commenti nel testo scritto dall'editor: prima la riga uguale, poi le prime due parole */
export function withComments(text: string, comments: SchemaComments | undefined): string {
  if (!comments || (!comments.notes.length && !comments.tail.length)) return text
  const lines = text.split('\n')
  const owner = new Map<number, number>()
  const used = new Set<number>()
  // per ultima la sola prima parola, se una delle due righe ha solo quella (`turns first=random`
  // che l'editor scrive `turns`)
  const word = (l: string): string => l.split(' ')[0]
  const lone = (l: string): boolean => !l.includes(' ')
  for (const pass of ['key', 'loose', 'word'] as const)
    lines.forEach((line, i) => {
      if (owner.has(i) || !line.trim()) return
      const want = pass === 'key' ? noteKey(line) : looseKey(line)
      const k = comments.notes.findIndex(
        (n, j) =>
          !used.has(j) &&
          (pass === 'word'
            ? word(n.loose) === word(want) && (lone(n.loose) || lone(want))
            : n[pass] === want)
      )
      if (k < 0) return
      owner.set(i, k)
      used.add(k)
    })
  // i commenti sopra una riga che non c'è più passano alla riga seguente
  const before = new Map<number, string[]>()
  let carry: string[] = []
  const at = new Map([...owner].map(([i, k]) => [k, i]))
  comments.notes.forEach((n, k) => {
    const i = at.get(k)
    if (i == null) carry.push(...n.before)
    else {
      before.set(i, [...carry, ...n.before])
      carry = []
    }
  })
  const out: string[] = []
  lines.forEach((line, i) => {
    const indent = /^\s*/.exec(line)?.[0] ?? ''
    for (const c of before.get(i) ?? []) out.push(indent + c)
    const k = owner.get(i)
    const inline = k == null ? undefined : comments.notes[k].inline
    out.push(inline ? `${line} // ${inline}` : line)
  })
  const tail = [...carry, ...comments.tail]
  if (tail.length) out.push('', ...tail)
  return out.join('\n')
}

const PAIR = /^(-?\d+(?:[.,]\d+)?),(-?\d+(?:[.,]\d+)?)$/
const GRID_SIZE = /^(\d+)x(\d+)$/i
const MM_SIZE = /^(\d+(?:[.,]\d+)?)x(\d+(?:[.,]\d+)?)$/i
const NAME = /^[\p{L}\p{N}_-]+$/u
const num = (s: string): number => Number(s.replace(',', '.'))

/** Le parole di una riga: le virgolette tengono insieme un testo */
function words(line: string): { text: string; quoted: boolean }[] | null {
  const out: { text: string; quoted: boolean }[] = []
  const re = /"((?:[^"\\]|\\.)*)"|(\S+)/g
  let m: RegExpExecArray | null
  while ((m = re.exec(line))) {
    if (m[1] !== undefined) out.push({ text: m[1].replace(/\\(["\\])/g, '$1'), quoted: true })
    else if (m[2].startsWith('"')) return null
    else out.push({ text: m[2], quoted: false })
  }
  return out
}

export const anyRule = (): CellRule => ({ accepts: 'any', face: 'any', locked: false, tags: [] })

/** Applica a una regola le opzioni accepts=, face=, rotate=, tag=; false se una non va */
function ruleOption(rule: CellRule, key: string, value: string): boolean {
  if (key === 'accepts') {
    const v = value.trim()
    if (v === 'any' || v === 'none') rule.accepts = v
    else {
      const list = v
        .split(',')
        .map((s) => decodeURIComponent(s.trim()))
        .filter(Boolean)
      if (!list.length) return false
      rule.accepts = list
    }
  } else if (key === 'face') {
    if (value !== 'up' && value !== 'down' && value !== 'any') return false
    rule.face = value
  } else if (key === 'rotate') {
    if (value !== 'locked' && value !== 'free') return false
    rule.locked = value === 'locked'
  } else if (key === 'write') {
    if (value !== 'yes' && value !== 'no') return false
    if (value === 'yes') rule.write = true
    else delete rule.write
  } else if (key === 'tag' || key === 'tags') {
    rule.tags = value
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
  } else return false
  return true
}

/**
 * Le caselle scritte come `all`, `r,c` o un rettangolo `r,c-r,c` (da 1); in uscita da 0.
 * null se una non va o esce dalla griglia.
 */
export function parseCells(
  specs: string[],
  rows: number,
  cols: number
): { row: number; col: number }[] | null {
  const out: { row: number; col: number }[] = []
  const add = (r: number, c: number): void => {
    if (!out.some((x) => x.row === r && x.col === c)) out.push({ row: r, col: c })
  }
  for (const s of specs) {
    if (s.toLowerCase() === 'all') {
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) add(r, c)
      continue
    }
    const m = /^(\d+),(\d+)(?:-(\d+),(\d+))?$/.exec(s)
    if (!m) return null
    const r0 = Number(m[1])
    const c0 = Number(m[2])
    const r1 = m[3] ? Number(m[3]) : r0
    const c1 = m[4] ? Number(m[4]) : c0
    for (const v of [r0, r1]) if (v < 1 || v > rows) return null
    for (const v of [c0, c1]) if (v < 1 || v > cols) return null
    for (let r = Math.min(r0, r1); r <= Math.max(r0, r1); r++)
      for (let c = Math.min(c0, c1); c <= Math.max(c0, c1); c++) add(r - 1, c - 1)
  }
  return out
}

/** Un riferimento con il solo set (`produzioni?side=back`) prende la prima carta */
export function withRow(ref: string): string {
  const q = ref.indexOf('?')
  const path = q < 0 ? ref : ref.slice(0, q)
  if (path.includes('/')) return ref
  return `${path}/1${q < 0 ? '' : ref.slice(q)}`
}

/** `{seat:Rosso|Verde|Blu}`: una voce per posto, in ordine dal primo */
export const SEAT_LIST = /\{seat:([^{}"]*)\}/g

/**
 * Il testo con `{seat:A|B|C}` sostituito dalla voce del posto (da 0); vuoto per i posti oltre la
 * lista
 */
export function seatPick(text: string, seat: number): string {
  return text.replace(SEAT_LIST, (_, list: string) => list.split('|')[seat]?.trim() ?? '')
}

/** Le voci di ogni `{seat:…}` del testo, per controllare i nomi dei set */
export function seatChoices(text: string): string[] {
  const m = [...text.matchAll(SEAT_LIST)]
  if (!m.length) return [text]
  const most = Math.max(...m.map((x) => x[1].split('|').length))
  return Array.from({ length: most }, (_, k) => seatPick(text, k))
}

const newArea = (kind: AreaKind, label: string): TableArea => ({
  kind,
  label,
  setup: { size: null, margin: null, items: [], bad: [], free: false },
  extras: {},
  grids: [],
  fills: [],
  supplies: [],
  snaps: [],
  tokens: [],
  bags: [],
  hands: []
})

/** Le opzioni che il tavolo aggiunge alle righe della preparazione */
const TABLE_OPTS =
  /^(accepts|face|tag|tags|leftover|shuffle|split|where|with|stack)=|^(snap|hidden|each)$/i

export function parseTableSchema(lines: string[], starts: number[]): TableSchema {
  const out: TableSchema = { players: { min: 1, max: 4 }, areas: [], bad: [] }
  let area: TableArea | null = null
  const current = (): TableArea => {
    if (!area) {
      area = newArea('common', '')
      out.areas.push(area)
    }
    return area
  }
  /** Righe fill e cell lette alla fine: la griglia può venire dopo */
  const later: {
    kind: 'cell' | 'fill'
    area: TableArea
    parts: string[]
    from: number
    to: number
  }[] = []

  /** L'automazione aperta: le righe rientrate sotto `automation` sono sue */
  let auto: Automation | null = null
  const comments: SchemaComments = { notes: [], tail: [] }
  lines.forEach((full, k) => {
    if (isCommentLine(full)) {
      comments.tail.push(full.trim())
      return
    }
    const { code: line, comment } = splitComment(full)
    const from = starts[k]
    const to = from + line.length
    const bad = (): void => {
      out.bad.push({ from, to })
    }
    const l = line.trim()
    if (!l) return
    if (comments.tail.length || comment) {
      comments.notes.push({
        key: noteKey(l),
        loose: looseKey(l),
        before: comments.tail,
        ...(comment ? { inline: comment } : {})
      })
      comments.tail = []
    }
    if (auto && /^\s/.test(line)) {
      auto.lines.push(l)
      if (!parseAutoLine(auto, l)) bad()
      return
    }
    auto = null
    // la formula di un punteggio può avere virgolette e spazi: si legge intera
    if (/^card\s+score(\s|$)/i.test(l)) {
      const cs = parseCardScoreLine(l)
      if (!cs) return bad()
      ;(out.cardScores ??= []).push(cs)
      return
    }
    if (/^calc(\s|$)/i.test(l)) {
      const c = parseCalcLine(l)
      if (!c) return bad()
      ;(out.calcs ??= []).push(c)
      return
    }
    if (/^score(\s|$)/i.test(l)) {
      const sc = parseScoreLine(l)
      if (!sc) return bad()
      ;(out.scores ??= []).push(sc)
      return
    }
    const parts = words(l)
    if (!parts?.length || parts[0].quoted) return bad()
    const head = parts[0].text.toLowerCase()
    const label = parts.find((p) => p.quoted)?.text ?? ''
    const plain = parts
      .slice(1)
      .filter((p) => !p.quoted)
      .map((p) => p.text)

    if (head === 'players') {
      const m = /^(\d+)(?:-(\d+))?$/.exec(plain[0] ?? '')
      if (!m || plain.length !== 1) return bad()
      const min = Number(m[1])
      const max = m[2] ? Number(m[2]) : min
      if (min < 1 || max < min || max > 12) return bad()
      out.players = { min, max }
      return
    }
    if (head === 'turns' || head === 'round' || head === 'phase' || head === 'step') {
      const f = (out.flow ??= newFlow())
      const opts = new Map<string, string>()
      for (const o of plain) {
        const kv = /^([a-z]+)=(.+)$/i.exec(o)
        if (!kv) return bad()
        opts.set(kv[1].toLowerCase(), kv[2].toLowerCase())
      }
      const allowed: Record<string, string[]> = {
        turns: ['order', 'first', 'pass', 'rotatefirst', 'marker'],
        round: ['max'],
        phase: ['mode', 'laps', 'order'],
        step: []
      }
      if ([...opts.keys()].some((k) => !allowed[head].includes(k))) return bad()
      if (head === 'turns') {
        const order = opts.get('order')
        if (order) {
          if (!['clockwise', 'counterclockwise', 'choose', 'free'].includes(order)) return bad()
          f.order = order as TableFlow['order']
        }
        const rot = opts.get('rotatefirst')
        if (rot) {
          if (!['yes', 'no'].includes(rot)) return bad()
          f.rotateFirst = rot === 'yes'
        }
        // il nome del pezzo tiene maiuscole e minuscole
        const marker = plain
          .find((o) => /^marker=/i.test(o))
          ?.slice(7)
          .replace(/^@/, '')
        if (marker !== undefined) {
          if (!marker) return bad()
          f.firstMarker = marker
        }
        const first = opts.get('first')
        if (first) {
          if (first === 'random' || first === 'choose') f.first = first
          else if (/^\d+$/.test(first) && Number(first) >= 1) f.first = Number(first)
          else return bad()
        }
        const pass = opts.get('pass')
        if (pass) {
          if (!['yes', 'no'].includes(pass)) return bad()
          f.pass = pass === 'yes'
        }
        return
      }
      if (head === 'round') {
        if (label) f.roundLabel = label
        const max = opts.get('max')
        if (max) {
          if (!/^\d+$/.test(max) || Number(max) < 1) return bad()
          f.maxRounds = Number(max)
        }
        return
      }
      if (head === 'phase') {
        const mode = opts.get('mode') ?? 'turn'
        if (mode !== 'turn' && mode !== 'simultaneous' && mode !== 'auto') return bad()
        const ph: FlowPhase = { name: label, mode, steps: [] }
        const laps = opts.get('laps')
        if (laps) {
          if (!/^\d+$/.test(laps) || Number(laps) < 1 || Number(laps) > 20 || mode === 'auto')
            return bad()
          if (Number(laps) > 1) ph.laps = Number(laps)
        }
        const order = opts.get('order')
        if (order) {
          if (!['reverse', 'clockwise', 'counterclockwise'].includes(order) || mode !== 'turn')
            return bad()
          ph.order = order as FlowPhase['order']
        }
        f.phases.push(ph)
        return
      }
      // un passo va nell'ultima fase a turni; senza fasi, in quella implicita
      if (!label) return bad()
      if (!f.phases.length) f.phases.push({ name: '', mode: 'turn', steps: [] })
      const last = f.phases[f.phases.length - 1]
      if (last.mode !== 'turn') return bad()
      last.steps.push(label)
      return
    }
    if (head === 'automation') {
      if (!label || plain.length) return bad()
      auto = newAutomation(label)
      ;(out.automations ??= []).push(auto)
      return
    }
    if (head === 'answers') {
      if (!label || plain.length || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(label)) return bad()
      out.answersEmail = label
      return
    }
    if (head === 'question') {
      const q = parseQuestion(parts)
      if (!q) return bad()
      ;(out.questions ??= []).push(q)
      return
    }
    if (head === 'rotation') {
      const n = Number(plain[0])
      if (plain.length !== 1 || !Number.isInteger(n) || n < 1 || n > 180) return bad()
      if (n === 90) delete out.rotation
      else out.rotation = n
      return
    }
    if (head === 'color' || head === 'colour') {
      const c = plain[0] ?? ''
      if (plain.length !== 1 || !/^(#[0-9a-f]{3}([0-9a-f]{3})?|[a-z]+)$/i.test(c)) return bad()
      out.color = c
      return
    }
    if (head === 'area') {
      const kind = plain[0]?.toLowerCase()
      const opts = plain.slice(1).map((o) => o.toLowerCase())
      const size = opts.map((o) => /^size=(.+)$/.exec(o)?.[1]).find(Boolean)
      const sz = size ? MM_SIZE.exec(size) : null
      if (
        (kind !== 'common' && kind !== 'player' && kind !== 'private') ||
        (size && !sz) ||
        opts.some(
          (o) =>
            o !== 'grow' &&
            !o.startsWith('size=') &&
            !(kind === 'private' && (o === 'hide=owner' || o === 'hide=others'))
        )
      )
        return bad()
      area = newArea(kind, label)
      if (opts.includes('grow')) area.grow = true
      if (opts.includes('hide=owner')) area.hideOwner = true
      if (sz) area.size = { w: num(sz[1]), h: num(sz[2]) }
      out.areas.push(area)
      return
    }
    // una mano sta in qualunque area: ogni posto ha la sua anche se è scritta fuori dalle aree
    // del giocatore (in quella comune, o prima di ogni `area`)
    if (head === 'hand') {
      const a = current()
      let others: HandOthers = 'back'
      // più mazzi: `from=@a count=3 from=@b count=1`, ogni count vale per il from prima
      const deals: { from: string; count: number }[] = []
      for (const o of plain) {
        const m = /^others=(none|back|front|flip)$/i.exec(o)
        const f = /^from=@(.+)$/i.exec(o)
        const c = /^count=(\d+)$/i.exec(o)
        if (m) others = m[1].toLowerCase() as HandOthers
        else if (f) deals.push({ from: f[1], count: 1 })
        else if (c && deals.length) deals[deals.length - 1].count = Number(c[1])
        else return bad()
      }
      a.hands.push({
        name: label || `hand ${a.hands.length + 1}`,
        others,
        ...(deals.length ? { deals } : {})
      })
      return
    }
    if (head === 'grid') {
      const [name, at, size, ...opts] = plain
      const p = PAIR.exec(at ?? '')
      const g = GRID_SIZE.exec(size ?? '')
      if (!name || !NAME.test(name) || !p || !g) return bad()
      const rows = Number(g[1])
      const cols = Number(g[2])
      if (rows < 1 || cols < 1 || rows * cols > 400) return bad()
      let cell: TableGrid['cell'] | null = null
      let gap = 0
      let snap = false
      let on: string | undefined
      for (const o of opts) {
        const kv = /^([a-z]+)=(.+)$/i.exec(o)
        if (o.toLowerCase() === 'snap') snap = true
        else if (kv && kv[1].toLowerCase() === 'on' && /^@[^\s@]+$/.test(kv[2])) on = kv[2].slice(1)
        else if (kv && kv[1].toLowerCase() === 'cell') {
          const mm = MM_SIZE.exec(kv[2])
          cell = mm
            ? { w: num(mm[1]), h: num(mm[2]) }
            : { set: decodeURIComponent(kv[2].replace(/^@/, '')) }
        } else if (kv && kv[1].toLowerCase() === 'gap' && !isNaN(num(kv[2]))) gap = num(kv[2])
        else return bad()
      }
      if (!cell) return bad()
      const a = current()
      if (a.grids.some((x) => x.name === name)) return bad()
      // di base una casella della misura di un set accetta quel set
      const base = (): CellRule =>
        'set' in cell! ? { ...anyRule(), accepts: [cell!.set] } : anyRule()
      a.grids.push({
        name,
        x: num(p[1]),
        y: num(p[2]),
        rows,
        cols,
        cell,
        gap,
        snap,
        label,
        rules: Array.from({ length: rows }, () => Array.from({ length: cols }, base)),
        ...(on ? { on } : {})
      })
      return
    }
    if (head === 'cell' || head === 'fill') {
      later.push({ kind: head, area: current(), parts: plain, from, to })
      return
    }
    if (head === 'snap') {
      const p = PAIR.exec(plain[0] ?? '')
      if (!p) return bad()
      const rule = anyRule()
      let rotate = 0
      for (const o of plain.slice(1)) {
        const kv = /^([a-z]+)=(.+)$/i.exec(o)
        if (!kv) return bad()
        const key = kv[1].toLowerCase()
        if (key === 'rotate' && /^-?\d+$/.test(kv[2])) rotate = Number(kv[2])
        else if (key === 'rotate') {
          if (!ruleOption(rule, key, kv[2])) return bad()
        } else if (!ruleOption(rule, key, kv[2])) return bad()
      }
      current().snaps.push({ x: num(p[1]), y: num(p[2]), rotate, rule, label })
      return
    }
    if (head === 'piece' || head === 'die' || head === 'counter' || head === 'note') {
      let words = plain
      let text = label
      let title = ''
      if (head === 'note') {
        // note x,y … ["testo"] [label "etichetta"]
        const rest = parts.slice(1)
        const k = rest.findIndex(
          (p, j) => !p.quoted && p.text.toLowerCase() === 'label' && rest[j + 1]?.quoted
        )
        if (k >= 0) {
          title = rest[k + 1].text
          rest.splice(k, 2)
        }
        text = rest.find((p) => p.quoted)?.text ?? ''
        words = rest.filter((p) => !p.quoted).map((p) => p.text)
      }
      const [first, ...more] = words
      const t: TableToken = { kind: head, ref: '', die: 1, x: 0, y: 0, value: 0, label: text }
      if (title) t.title = title
      const loose = head === 'counter' || head === 'note'
      const at = loose ? first : more.shift()
      if (head === 'note') t.ref = '@note'
      else if (head !== 'counter') {
        const g = genericRef(first ?? '')
        if (g && (head === 'die') !== /^@d\d/.test(g)) return bad()
        if (g) t.ref = g
        else if (head === 'die' && first) {
          // un dado del progetto: Set o Set/n (quale dado del set)
          const m = /^(.+?)(?:\/(\d+))?$/.exec(first)!
          t.ref = decodeURIComponent(m[1])
          t.die = m[2] ? Number(m[2]) : 1
        } else return bad()
      } else t.ref = '@counter'
      const p = PAIR.exec(at ?? '')
      if (!p) return bad()
      t.x = num(p[1])
      t.y = num(p[2])
      for (const o of more) {
        if (head === 'counter' && o.toLowerCase() === 'score') {
          t.score = true
          continue
        }
        if (head === 'counter' && o.toLowerCase() === 'hidden') {
          t.hidden = true
          continue
        }
        const kv = /^([a-z]+)=(.+)$/i.exec(o)
        const key = kv?.[1].toLowerCase()
        const sz = key === 'size' && head === 'note' ? MM_SIZE.exec(kv![2]) : null
        if (sz) {
          t.w = num(sz[1])
          t.h = num(sz[2])
        } else if (key === 'scale' && head !== 'note' && /^\d+(?:[.,]\d+)?%$/.test(kv![2])) {
          const k = num(kv![2].slice(0, -1)) / 100
          if (!(k > 0)) return bad()
          if (k !== 1) t.scale = k
        } else if (key === 'value' && /^-?\d+$/.test(kv![2])) t.value = Number(kv![2])
        else if (key === 'color' && loose) t.ref = `@${head}:${kv![2]}`
        else if (key === 'name' && /^[\w-]+$/.test(kv![2])) t.name = kv![2]
        else return bad()
      }
      current().tokens.push(t)
      return
    }
    if (head === 'button') {
      // le parole chiave seguite da un testo tra virgolette: run "…", when "…"
      const rest = parts.slice(1)
      const keyed: Record<string, string> = {}
      for (const kw of ['run', 'when']) {
        const j = rest.findIndex(
          (p, i) => !p.quoted && p.text.toLowerCase() === kw && rest[i + 1]?.quoted
        )
        if (j >= 0) {
          keyed[kw] = rest[j + 1].text
          rest.splice(j, 2)
        }
      }
      const text = rest.find((p) => p.quoted)?.text ?? ''
      const [at, ...opts] = rest.filter((p) => !p.quoted).map((p) => p.text)
      const p = PAIR.exec(at ?? '')
      if (!p || !keyed.run) return bad()
      const b: TableButton = {
        x: num(p[1]),
        y: num(p[2]),
        ...BUTTON_SIZE,
        label: text,
        run: keyed.run,
        ...(keyed.when ? { when: keyed.when } : {})
      }
      for (const o of opts) {
        const kv = /^([a-z]+)=(.+)$/i.exec(o)
        const key = kv?.[1].toLowerCase()
        const v = kv?.[2] ?? ''
        const sz = key === 'size' ? MM_SIZE.exec(v) : null
        if (sz) {
          b.w = num(sz[1])
          b.h = num(sz[2])
        } else if (key === 'who' && (v === 'active' || v === 'admin')) b.who = v
        else if (key === 'who' && /^\d+$/.test(v) && Number(v) >= 1) b.who = Number(v)
        else if (key === 'who' && (v === 'anyone' || v === 'all')) continue
        else if (key === 'key' && /^([a-z0-9]|f([1-9]|1[0-2]))$/i.test(v)) b.key = v.toUpperCase()
        else if (key === 'color') b.color = v
        else return bad()
      }
      ;(current().buttons ??= []).push(b)
      return
    }
    if (head === 'snapgrid') {
      // snapgrid <W>[x<H>] [hex] [flat] [offset=x,y] [snap=center|lines|both] [hide] [color=…]
      const [size, ...opts] = plain
      const g = newSnapGrid()
      const sz = MM_SIZE.exec(size ?? '')
      const one = /^\d+(?:[.,]\d+)?$/.test(size ?? '') ? num(size!) : null
      if (!sz && one === null) return bad()
      const square = !sz
      g.w = sz ? num(sz[1]) : one!
      g.h = sz ? num(sz[2]) : one!
      for (const o of opts) {
        const kv = /^([a-z]+)=(.+)$/i.exec(o)
        const key = (kv?.[1] ?? o).toLowerCase()
        const v = kv?.[2] ?? ''
        const off = key === 'offset' ? PAIR.exec(v) : null
        if (!kv && key === 'hex') g.hex = true
        else if (!kv && key === 'flat') g.flat = true
        else if (!kv && key === 'hide') g.show = false
        else if (!kv && key === 'show') g.show = true
        else if (off) {
          g.ox = num(off[1])
          g.oy = num(off[2])
        } else if (key === 'snap' && /^(center|lines|both)$/i.test(v))
          g.snap = v.toLowerCase() as SnapGrid['snap']
        else if (key === 'color') g.color = v
        else return bad()
      }
      // un esagono con una sola misura è regolare
      if (g.hex && square) g.h = hexHeight(g.w)
      if (g.w < 2 || g.h < 2) return bad()
      current().snapGrid = g
      return
    }
    if (head === 'bag') {
      const [at, ...opts] = plain
      const p = PAIR.exec(at ?? '')
      if (!p) return bad()
      const b: TableBag = {
        x: num(p[1]),
        y: num(p[2]),
        items: [],
        color: '',
        ordered: false,
        label
      }
      for (const o of opts) {
        const kv = /^(color|shuffle)=(.+)$/i.exec(o)
        if (kv?.[1].toLowerCase() === 'color') b.color = kv[2]
        else if (kv?.[1].toLowerCase() === 'shuffle') {
          if (!/^(yes|no)$/i.test(kv[2])) return bad()
          b.ordered = kv[2].toLowerCase() === 'no'
        } else {
          // un pezzo, con *n per quanti
          const m = /^(.+?)(?:\*(\d+))?$/.exec(o)!
          const g = genericRef(m[1])
          if (g && /^@d\d/.test(g)) return bad()
          const count = m[2] ? Number(m[2]) : 1
          if (count < 1 || count > 999) return bad()
          b.items.push({ card: g ?? withRow(m[1]), count })
        }
      }
      current().bags.push(b)
      return
    }
    if (head === 'supply') {
      const [card, ...opts] = plain
      if (!card) return bad()
      if (/^@d\d/.test(genericRef(card) ?? '')) return bad()
      const s: TableSupply = {
        card: genericRef(card) ?? withRow(card),
        x: 0,
        y: 0,
        on: null,
        count: null,
        label
      }
      let placed = false
      let each = false
      for (const o of opts) {
        const p = PAIR.exec(o)
        const kv = /^([a-z]+)=(.+)$/i.exec(o)
        if (p && !placed) {
          s.x = num(p[1])
          s.y = num(p[2])
          placed = true
        } else if (o.toLowerCase() === 'each') each = true
        else if (kv?.[1].toLowerCase() === 'on' && /^@[\p{L}\p{N}_-]+$/u.test(kv[2])) {
          s.on = kv[2].slice(1)
          placed = true
        } else if (kv?.[1].toLowerCase() === 'count' && /^\d+$/.test(kv[2])) s.count = Number(kv[2])
        else if (kv?.[1].toLowerCase() === 'name' && /^[\p{L}\p{N}_-]+$/u.test(kv[2]))
          s.name = kv[2]
        else if (kv?.[1].toLowerCase() === 'stack' && /^(yes|no)$/i.test(kv[2])) {
          if (kv[2].toLowerCase() === 'yes') s.stack = true
        } else return bad()
      }
      if (!placed || (each && !s.on) || (s.on && !each)) return bad()
      current().supplies.push(s)
      return
    }

    // le altre sono righe dello schema della preparazione, con le opzioni del tavolo tolte
    const extra: ItemExtra = {}
    const rule = anyRule()
    let ruled = false
    let ok = true
    const rest = parts.filter((p, i) => {
      if (p.quoted || i === 0 || !TABLE_OPTS.test(p.text)) return true
      // una zona nascosta: la legge lo schema (model/setup.ts)
      if (head === 'zone' && p.text.toLowerCase() === 'hidden') return true
      const eq = p.text.indexOf('=')
      const key = eq < 0 ? p.text : p.text.slice(0, eq)
      const value = eq < 0 ? '' : p.text.slice(eq + 1)
      const k2 = key.toLowerCase()
      if (k2 === 'snap') extra.snap = true
      else if (k2 === 'split') {
        if (head !== 'deck' || !/^\d+$/.test(value) || Number(value) < 2) ok = false
        else extra.split = Math.min(20, Number(value))
      } else if (k2 === 'where') {
        const m = /^([^=<>!]+)(<=|>=|!=|=|<|>)(.*)$/.exec(value)
        if (head !== 'deck' || !m) ok = false
        else
          extra.where = {
            column: decodeURIComponent(m[1]),
            value: decodeURIComponent(m[3]),
            ...(m[2] !== '=' ? { op: m[2] as WhereOp } : {})
          }
      } else if (k2 === 'with') {
        const list = value
          .split(',')
          .map((x) => decodeURIComponent(x.trim()))
          .filter(Boolean)
        if (head !== 'deck' || !list.length) ok = false
        else extra.with = list
      } else if (k2 === 'hidden') extra.toBox = true
      else if (k2 === 'each') {
        if (head !== 'deck') ok = false
        else extra.each = true
      } else if (k2 === 'stack') {
        if ((head !== 'deck' && head !== 'card') || !/^(yes|no)$/i.test(value)) ok = false
        else if (value.toLowerCase() === 'yes') extra.stack = true
      } else if (k2 === 'shuffle') {
        if (head !== 'deck' || !/^(yes|no)$/i.test(value)) ok = false
        else if (value.toLowerCase() === 'no') extra.ordered = true
      } else if (k2 === 'leftover') {
        if (value !== 'box') ok = false
        else extra.toBox = true
      } else {
        ruled = true
        if (!ruleOption(rule, k2, value)) ok = false
      }
      return false
    })
    if (!ok) return bad()
    if (ruled) extra.rule = rule
    const text = rest
      .map((p, i) =>
        p.quoted
          ? `"${p.text.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`
          : i === 1 && (head === 'deck' || head === 'card')
            ? withRow(p.text)
            : p.text
      )
      .join(' ')
    const parsed = parseSetup([text], [from])
    const a = current()
    if (parsed.bad.length) return bad()
    if (parsed.free) a.setup.free = true
    const items: SetupItem[] = parsed.items
    for (const it of items) {
      if (Object.keys(extra).length) a.extras[a.setup.items.length] = extra
      a.setup.items.push(it)
    }
  })
  if (comments.notes.length || comments.tail.length) out.comments = comments

  for (const l of later) {
    const bad = (): void => {
      out.bad.push({ from: l.from, to: l.to })
    }
    const [name, ...rest] = l.parts
    const grid = l.area.grids.find((g) => g.name === name)
    if (!grid) {
      bad()
      continue
    }
    // `write` da solo è un'opzione, non una casella
    const isOpt = (s: string): boolean => s.includes('=') || /^write$/i.test(s)
    const specs = rest.filter((s) => !isOpt(s))
    const opts = rest.filter(isOpt)
    const cells = parseCells(specs, grid.rows, grid.cols)
    if (!cells?.length) {
      bad()
      continue
    }
    if (l.kind === 'cell') {
      const changes = anyRule()
      const keys = new Set<string>()
      let ok = true
      for (const o of opts) {
        // `write` da solo vale `write=yes`
        const [key, value] = (/^write$/i.test(o) ? 'write=yes' : o).split('=')
        keys.add(key.toLowerCase().replace(/^tags$/, 'tag'))
        if (!ruleOption(changes, key.toLowerCase(), value)) ok = false
      }
      if (!ok) {
        bad()
        continue
      }
      for (const c of cells) {
        const r = grid.rules[c.row][c.col]
        if (keys.has('accepts')) r.accepts = changes.accepts
        if (keys.has('face')) r.face = changes.face
        if (keys.has('rotate')) r.locked = changes.locked
        if (keys.has('tag')) r.tags = changes.tags
        if (keys.has('write')) {
          if (changes.write) r.write = true
          else delete r.write
        }
      }
    } else {
      let deck = ''
      let face: CellFace = 'any'
      let ok = true
      for (const o of opts) {
        const [key, value] = o.split('=')
        if (key.toLowerCase() === 'from' && /^@[\p{L}\p{N}_-]+$/u.test(value)) deck = value.slice(1)
        else if (key.toLowerCase() === 'face' && ['up', 'down', 'any'].includes(value))
          face = value as CellFace
        else ok = false
      }
      if (!ok || !deck) {
        bad()
        continue
      }
      l.area.fills.push({ grid: grid.name, cells, from: deck, face })
    }
  }
  return out
}

/** Un numero come si scrive nello schema: al decimo, senza zeri inutili */
const mm = (n: number): string => String(Math.round(n * 10) / 10)
const refSet = (set: string): string => set.replace(/%/g, '%25').replace(/ /g, '%20')

/** L'opzione ` scale=N%` di un pezzo, vuota alla misura di partenza */
const scaleOpt = (k?: number): string =>
  k && k !== 1 ? ` scale=${Math.round(k * 1000) / 10}%` : ''

/** Quello che serve per scrivere un pezzo del tavolo nello schema */
export interface SchemaPiece {
  kind: 'card' | 'deck' | 'supply' | 'die' | 'counter' | 'bag' | 'note'
  set: string
  /** Riga della carta in cima, da 1 */
  row: number
  /** Centro in mm */
  x: number
  y: number
  w: number
  h: number
  rotate: number
  faceUp: boolean
  scale?: number
  count?: number | null
  cards?: number
  /** Dado: quale dado del set (da 1); segnalino: il numero */
  die?: number
  value?: number
  label?: string
  /** Segnalino di testo: il testo */
  text?: string
  /** Sacchetto: i pezzi dentro, raccolti per tipo, il colore e se si pesca in ordine */
  contents?: { set: string; row: number; count: number }[]
  color?: string
  ordered?: boolean
}

/**
 * Il blocco ```table che rimette i pezzi dove sono adesso, in un'area comune: carte, mazzi (di tutte
 * le carte del set non già sul tavolo) e riserve. Le coordinate sono l'angolo in alto a sinistra.
 */
export function writeTableSchema(
  pieces: SchemaPiece[],
  players: number,
  label: string,
  color?: string
): string {
  const lines = [
    `players ${players > 1 ? `1-${players}` : '1'}`,
    ...(color ? [`color ${color}`] : []),
    '',
    `area common "${label}"`
  ]
  if (pieces.length) {
    const x0 = Math.min(...pieces.map((p) => p.x - (p.rotate % 180 ? p.h : p.w) / 2))
    const y0 = Math.min(...pieces.map((p) => p.y - (p.rotate % 180 ? p.w : p.h) / 2))
    for (const p of pieces) {
      const turned = p.rotate % 180 !== 0
      const w = turned ? p.h : p.w
      const h = turned ? p.w : p.h
      const at = `${mm(p.x - w / 2 - x0)},${mm(p.y - h / 2 - y0)}`
      const side = p.faceUp ? '' : '?side=back'
      const rot = p.rotate ? ` rotate=${p.rotate}` : ''
      const scale = p.scale && p.scale !== 1 ? ` scale=${Math.round(p.scale * 100)}%` : ''
      const generic = p.set.startsWith('@') ? p.set.slice(1) : null
      const ref = generic ?? `${refSet(p.set)}/${p.row}${side}`
      const caption = p.label ? ` "${p.label.replace(/"/g, '\\"')}"` : ''
      if (p.kind === 'bag') {
        const items = (p.contents ?? []).map((c) => {
          const g = c.set.startsWith('@') ? c.set.slice(1) : `${refSet(c.set)}/${c.row}`
          return c.count > 1 ? `${g}*${c.count}` : g
        })
        lines.push(
          ['bag', at, ...items, ...(p.color ? [`color=${p.color}`] : [])]
            .concat(p.ordered ? ['shuffle=no'] : [])
            .join(' ') + caption
        )
      } else if (p.kind === 'note') {
        const color = p.set.split(':')[1]
        lines.push(
          `note ${at}${noteSize(p.w, p.h)}${color ? ` color=${color}` : ''}${quoted(p.text ?? '')}${p.label ? ` label${quoted(p.label)}` : ''}`
        )
      } else if (p.kind === 'counter') {
        const color = p.set.split(':')[1]
        lines.push(
          `counter ${at}${scale}${p.value ? ` value=${p.value}` : ''}${color ? ` color=${color}` : ''}${caption}`
        )
      } else if (p.kind === 'die')
        lines.push(
          `die ${generic ?? `${refSet(p.set)}${p.die && p.die > 1 ? `/${p.die}` : ''}`} ${at}${scale}${caption}`
        )
      else if (generic && p.kind === 'card') lines.push(`piece ${generic} ${at}${scale}`)
      else if (p.kind === 'supply')
        lines.push(`supply ${ref} ${at}${p.count != null ? ` count=${p.count}` : ''}`)
      else if (p.kind === 'deck')
        lines.push(`deck ${ref} ${at}${rot}${scale}${p.cards ? ` count=${p.cards}` : ''}`)
      else lines.push(`card ${ref} ${at}${rot}${scale}`)
    }
  }
  return lines.join('\n')
}

/** Le opzioni di una regola che non sono quelle di base */
function ruleText(rule: CellRule, base: CellRule): string {
  const out: string[] = []
  const list = (a: CellRule['accepts']): string =>
    typeof a === 'string' ? a : a.map((s) => encodeURIComponent(s)).join(',')
  if (list(rule.accepts) !== list(base.accepts)) out.push(`accepts=${list(rule.accepts)}`)
  if (rule.face !== base.face) out.push(`face=${rule.face}`)
  if (rule.locked !== base.locked) out.push(`rotate=${rule.locked ? 'locked' : 'free'}`)
  if (rule.tags.join(',') !== base.tags.join(',')) out.push(`tag=${rule.tags.join(',')}`)
  if (!!rule.write !== !!base.write) out.push(rule.write ? 'write' : 'write=no')
  return out.join(' ')
}

/** ` size=WxH` di un segnalino di testo, niente se ha la misura di partenza (36x14) */
const noteSize = (w: number, h: number): string =>
  Math.round(w * 10) === 360 && Math.round(h * 10) === 140 ? '' : ` size=${mm(w)}x${mm(h)}`

const quoted = (label: string): string =>
  label ? ` "${label.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"` : ''

/** Le righe di un'area, in un ordine che si rilegge uguale */
/** Che elemento dell'editor è una riga: il tipo e la posizione nella sua lista */
export type ElementKind = 'item' | 'grid' | 'supply' | 'bag' | 'token' | 'snap' | 'button' | 'hand'

/** Le righe degli elementi di un'area, ognuna col suo elemento */
export function areaElementLines(
  a: TableArea
): { kind: ElementKind; index: number; line: string }[] {
  const out: { kind: ElementKind; index: number; line: string }[] = []
  areaLines(a, (kind, index, line) => out.push({ kind, index, line }))
  return out
}

function areaLines(
  a: TableArea,
  tag?: (kind: ElementKind, index: number, line: string) => void
): string[] {
  const lines: string[] = []
  /** Una riga di un elemento */
  const put = (kind: ElementKind, index: number, line: string): void => {
    lines.push(line)
    tag?.(kind, index, line)
  }
  const sg = a.snapGrid
  if (sg) {
    const regular = sg.hex ? sg.h === hexHeight(sg.w) : sg.w === sg.h
    lines.push(
      [
        `snapgrid ${regular ? mm(sg.w) : `${mm(sg.w)}x${mm(sg.h)}`}`,
        ...(sg.hex ? ['hex'] : []),
        ...(sg.hex && sg.flat ? ['flat'] : []),
        ...(sg.ox || sg.oy ? [`offset=${mm(sg.ox)},${mm(sg.oy)}`] : []),
        ...(sg.snap !== 'center' ? [`snap=${sg.snap}`] : []),
        ...(sg.show ? [] : ['hide']),
        ...(sg.color ? [`color=${sg.color}`] : [])
      ].join(' ')
    )
  }
  a.setup.items.forEach((it, k) => {
    const extra = a.extras[k]
    const opts: string[] = []
    if (extra?.rule) {
      const r = ruleText(extra.rule, anyRule())
      if (r) opts.push(r)
    }
    if (extra?.snap) opts.push('snap')
    if (extra?.toBox) opts.push('leftover=box')
    if (extra?.ordered) opts.push('shuffle=no')
    if (extra?.stack) opts.push('stack=yes')
    // le graffe di {seat} e {seat:A|B} restano leggibili
    const enc = (x: string): string =>
      encodeURIComponent(x)
        .replace(/%2F/g, '/')
        .replace(/%7B/g, '{')
        .replace(/%7D/g, '}')
        .replace(/%7C/g, '|')
        .replace(/%3A/g, ':')
    if (extra?.each) opts.push('each')
    if (extra?.where)
      opts.push(`where=${enc(extra.where.column)}${extra.where.op ?? '='}${enc(extra.where.value)}`)
    if (extra?.with?.length) opts.push(`with=${extra.with.map(enc).join(',')}`)
    if (extra?.split) opts.push(`split=${extra.split}`)
    put('item', k, setupLine(it) + (opts.length ? ` ${opts.join(' ')}` : ''))
  })
  a.grids.forEach((g, gi) => {
    const cell = 'set' in g.cell ? refSet(g.cell.set) : `${mm(g.cell.w)}x${mm(g.cell.h)}`
    put(
      'grid',
      gi,
      `grid ${g.name} ${mm(g.x)},${mm(g.y)} ${g.rows}x${g.cols} cell=${cell}${g.gap ? ` gap=${mm(g.gap)}` : ''}${g.snap ? ' snap' : ''}${g.on ? ` on=@${g.on}` : ''}${quoted(g.label)}`
    )
  })
  // le regole delle caselle diverse da quella di base, raccolte per regola uguale
  for (const g of a.grids) {
    const base: CellRule = 'set' in g.cell ? { ...anyRule(), accepts: [g.cell.set] } : anyRule()
    const groups = new Map<string, string[]>()
    const total = g.rows * g.cols
    g.rules.forEach((row, r) =>
      row.forEach((rule, c) => {
        const text = ruleText(rule, base)
        if (!text) return
        groups.set(text, [...(groups.get(text) ?? []), `${r + 1},${c + 1}`])
      })
    )
    for (const [text, cells] of groups)
      lines.push(`cell ${g.name} ${cells.length === total ? 'all' : cells.join(' ')} ${text}`)
  }
  for (const f of a.fills) {
    const g = a.grids.find((x) => x.name === f.grid)
    const all = g && f.cells.length === g.rows * g.cols
    const cells = all ? 'all' : f.cells.map((c) => `${c.row + 1},${c.col + 1}`).join(' ')
    lines.push(
      `fill ${f.grid} ${cells} from=@${f.from}${f.face !== 'any' ? ` face=${f.face}` : ''}`
    )
  }
  const pieceRef = (card: string): string => (card.startsWith('@') ? card.slice(1) : card)
  a.supplies.forEach((s, si) => {
    const where = s.on ? `on=@${s.on} each` : `${mm(s.x)},${mm(s.y)}`
    put(
      'supply',
      si,
      `supply ${pieceRef(s.card)} ${where}${s.count !== null ? ` count=${s.count}` : ''}${s.stack ? ' stack=yes' : ''}${s.name ? ` name=${s.name}` : ''}${quoted(s.label)}`
    )
  })
  a.bags.forEach((b, bi) => {
    const items = b.items.map((i) => `${pieceRef(i.card)}${i.count > 1 ? `*${i.count}` : ''}`)
    put(
      'bag',
      bi,
      [`bag ${mm(b.x)},${mm(b.y)}`, ...items, ...(b.color ? [`color=${b.color}`] : [])]
        .concat(b.ordered ? ['shuffle=no'] : [])
        .join(' ') + quoted(b.label)
    )
  })
  ;(a.buttons ?? []).forEach((b, bi) =>
    put(
      'button',
      bi,
      [
        `button ${mm(b.x)},${mm(b.y)}${quoted(b.label)} run${quoted(b.run)}`,
        ...(b.w !== BUTTON_SIZE.w || b.h !== BUTTON_SIZE.h ? [`size=${mm(b.w)}x${mm(b.h)}`] : []),
        ...(b.who !== undefined ? [`who=${b.who}`] : []),
        ...(b.key ? [`key=${b.key}`] : []),
        ...(b.when ? [`when${quoted(b.when)}`] : []),
        ...(b.color ? [`color=${b.color}`] : [])
      ].join(' ')
    )
  )
  a.tokens.forEach((t, ti) => {
    const at = `${mm(t.x)},${mm(t.y)}${t.name ? ` name=${t.name}` : ''}${scaleOpt(t.scale)}`
    if (t.kind === 'note') {
      const color = t.ref.split(':')[1]
      put(
        'token',
        ti,
        `note ${at}${t.w && t.h ? noteSize(t.w, t.h) : ''}${color ? ` color=${color}` : ''}${quoted(t.label)}${t.title ? ` label${quoted(t.title)}` : ''}`
      )
    } else if (t.kind === 'counter') {
      const color = t.ref.split(':')[1]
      put(
        'token',
        ti,
        `counter ${at}${t.value ? ` value=${t.value}` : ''}${color ? ` color=${color}` : ''}${t.score ? ' score' : ''}${t.hidden ? ' hidden' : ''}${quoted(t.label)}`
      )
    } else if (t.kind === 'die') {
      const ref = t.ref.startsWith('@')
        ? t.ref.slice(1)
        : `${refSet(t.ref)}${t.die > 1 ? `/${t.die}` : ''}`
      put('token', ti, `die ${ref} ${at}${t.value ? ` value=${t.value}` : ''}${quoted(t.label)}`)
    } else put('token', ti, `piece ${t.ref.slice(1)} ${at}${quoted(t.label)}`)
  })
  a.snaps.forEach((p, pi) => {
    const r = ruleText(p.rule, anyRule())
    put(
      'snap',
      pi,
      `snap ${mm(p.x)},${mm(p.y)}${p.rotate ? ` rotate=${p.rotate}` : ''}${r ? ` ${r}` : ''}${quoted(p.label)}`
    )
  })
  a.hands.forEach((h, hi) =>
    put(
      'hand',
      hi,
      `hand${quoted(h.name)}${h.others !== 'back' ? ` others=${h.others}` : ''}${(h.deals ?? [])
        .map((d) => ` from=@${d.from} count=${d.count}`)
        .join('')}`
    )
  )
  return lines
}

/** Il testo del blocco ```table (senza recinto) di uno schema: si rilegge uguale */
/** Le righe dei turni, come si scrivono nello schema */
export function flowLines(f: TableFlow): string[] {
  const opts = [
    ...(f.order !== 'clockwise' ? [`order=${f.order}`] : []),
    ...(f.first !== 'random' ? [`first=${f.first}`] : []),
    ...(f.pass ? ['pass=yes'] : []),
    ...(f.rotateFirst ? ['rotatefirst=yes'] : []),
    ...(f.firstMarker ? [`marker=@${f.firstMarker}`] : [])
  ]
  const lines = [['turns', ...opts].join(' ')]
  lines.push(`round${quoted(f.roundLabel)}${f.maxRounds !== null ? ` max=${f.maxRounds}` : ''}`)
  // la fase implicita (senza nome, a turni) non si scrive: solo i suoi passi
  const implicit =
    f.phases.length === 1 &&
    !f.phases[0].name &&
    f.phases[0].mode === 'turn' &&
    (f.phases[0].laps ?? 1) <= 1 &&
    !f.phases[0].order
  for (const p of f.phases) {
    if (!implicit)
      lines.push(
        `phase${quoted(p.name)}${p.mode !== 'turn' ? ` mode=${p.mode}` : ''}${
          (p.laps ?? 1) > 1 ? ` laps=${p.laps}` : ''
        }${p.order ? ` order=${p.order}` : ''}`
      )
    for (const st of p.steps) lines.push(`step${quoted(st)}`)
  }
  return lines
}

/** Una struttura dei turni vuota: a turni in senso orario, chi inizia a caso */
export const newFlow = (): TableFlow => ({
  order: 'clockwise',
  first: 'random',
  pass: false,
  roundLabel: '',
  maxRounds: null,
  phases: []
})

export function schemaSource(schema: TableSchema): string {
  const { min, max } = schema.players
  const lines = [`players ${min === max ? min : `${min}-${max}`}`]
  if (schema.color) lines.push(`color ${schema.color}`)
  if (schema.rotation && schema.rotation !== 90) lines.push(`rotation ${schema.rotation}`)
  if (schema.flow) lines.push('', ...flowLines(schema.flow))
  if (schema.calcs?.length) lines.push('', ...schema.calcs.map(calcLine))
  if (schema.scores?.length) lines.push('', ...schema.scores.map(scoreLine))
  if (schema.cardScores?.length)
    lines.push(...(schema.scores?.length ? [] : ['']), ...schema.cardScores.map(cardScoreLine))
  if (schema.questions?.length) lines.push('', ...schema.questions.map(questionLine))
  if (schema.answersEmail) lines.push(`answers${quoted(schema.answersEmail)}`)
  for (const a of schema.automations ?? [])
    lines.push('', `automation${quoted(a.name)}`, ...a.lines.map((l) => `  ${l}`))
  for (const a of schema.areas) {
    lines.push(
      '',
      `area ${a.kind}${quoted(a.label)}${a.size ? ` size=${mm(a.size.w)}x${mm(a.size.h)}` : ''}${a.grow ? ' grow' : ''}${a.kind === 'private' && a.hideOwner ? ' hide=owner' : ''}`,
      ...areaLines(a)
    )
  }
  return withComments(lines.join('\n'), schema.comments)
}
