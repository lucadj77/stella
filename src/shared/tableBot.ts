// I bot del tavolo di gioco: un profilo (`tables/bot/<nome>.bot`) è una lista di regole scritta
// dal designer o da un agente IA. Quando tocca al suo posto, il tavolo prova le regole del passo in
// corso, ne sceglie una tra quelle possibili e la esegue con le mosse di un giocatore. Qui ci sono
// la lettura del file e il calcolo delle mosse; chi le fa e quando sta in TableView.
//
//   bot "Prudente" table="Rising Stars", "Rising Stars 2" pick=order wait=1
//   rule "Prende una fila" step "Prendi dal mercato" [weight=2] [again]
//     if hand > 0                        (le condizioni delle automazioni)
//     take line from=@mercato best=SUM(line.punti)
//     either | cycle                     (una delle mosse rientrate sotto)
//       …
//   calc mancanti = MAX(0; {card.nD} - COUNT(hand, attore=drammatico))
//
// Il bot vede solo quello che vede il suo posto: una carta coperta fuori dalla sua mano non ha
// valori, e tra carte così sceglie il caso.

import {
  newAutomation,
  parseAutoLine,
  runAutomation,
  autoReady,
  spotOnTop,
  type AutoBox,
  type AutoCond,
  type AutoPlace,
  type AutoStep,
  type AutoWorld
} from './tableAuto'
import {
  applyAction,
  pieceById,
  type TableAction,
  type TableActionBody,
  type TableCard,
  type TablePiece,
  type TableState
} from './table'
import { componentValue, gridLines, type CardScoreWorld } from './tableCardScore'
import { pieceMatches, toNumber } from './tableScore'
import type { TurnOp } from './tableTurns'

/** Come il bot sceglie tra le regole possibili */
export type BotPick = 'order' | 'random' | 'choose' | 'score'

/** Un criterio di scelta: il valore più alto, il più basso, quello in mezzo, il primo, il caso */
export interface BotCrit {
  kind: 'best' | 'least' | 'median' | 'first' | 'random'
  /** Un campo della carta, un `calc` o una formula */
  expr?: string
}

type Cmp = '=' | '!=' | '>' | '<' | '>=' | '<='

/** `where=mancanti=0`: un valore della carta confrontato con un numero (o un calcolo) */
export interface BotWhere {
  expr: string
  cmp: Cmp
  value: string
}

/** Una parte della mossa: da dove (o dove) e come si scelgono i pezzi */
export interface BotSide {
  /** `hand`, `@this` o `@<posto>` (anche con campi: `@riserva-{card.attore}`) */
  place?: string
  /** Il nome di un'area nascosta, per `to="Obiettivi"` */
  hand?: string
  filters: Record<string, string>
  where: BotWhere[]
  crits: BotCrit[]
  /** Caselle: first, random, empty, best=…, least=… */
  cell?: string
  face?: 'up' | 'down'
}

export interface BotMove {
  verb: 'take' | 'play' | 'move' | 'flip' | 'discard' | 'press' | 'pass' | 'done' | 'auto'
  /** Quanti: un numero, all, each, line (una fila intera) o un calcolo `=…` */
  count: number | 'all' | 'each' | 'line' | string
  src: BotSide
  dst?: BotSide
  /** `else to=…`: dove va se `to` non trova posto */
  alt?: BotSide
  /** discard: quante carte restano in mano */
  keep?: number
  /** press: l'etichetta del pulsante */
  text?: string
  /** Un'azione delle automazioni (counter, roll, refill, deal, log…) */
  auto?: AutoStep
  /** Peso per `either` */
  weight: number
  line: string
}

export interface BotGroup {
  group: 'either' | 'cycle'
  moves: BotMove[]
}

export interface BotRule {
  label: string
  step?: string
  weight: number
  again: boolean
  conds: AutoCond[]
  moves: (BotMove | BotGroup)[]
}

export interface BotProfile {
  name: string
  /** I tavoli su cui gioca; vuoto = tutti */
  tables: string[]
  pick: BotPick
  /** Secondi tra una mossa e l'altra */
  wait: number
  confirm: boolean
  rules: BotRule[]
  calcs: Record<string, string>
  /** Le righe che non si capiscono (da 1) */
  bad: { line: number; text: string }[]
}

const CMPS: Cmp[] = ['>=', '<=', '!=', '=', '>', '<']

/**
 * Le parole di una riga: gli spazi separano solo fuori dalle virgolette e dalle parentesi, così
 * `best=SUM(line.punti)` e `=MAX(0; {card.nD} - 1)` restano interi
 */
export function botWords(line: string): string[] {
  const out: string[] = []
  let cur = ''
  let q = false
  let depth = 0
  for (const ch of line) {
    if (ch === '"') q = !q
    else if (!q && ch === '(') depth++
    else if (!q && ch === ')') depth = Math.max(0, depth - 1)
    if (!q && depth === 0 && /\s/.test(ch)) {
      if (cur) out.push(cur)
      cur = ''
    } else cur += ch
  }
  if (cur) out.push(cur)
  return out
}

const unquote = (s: string): string =>
  /^".*"$/s.test(s) ? s.slice(1, -1).replace(/\\(["\\])/g, '$1') : s

/** `nome op valore` di un where= */
function parseWhere(v: string): BotWhere | null {
  // il primo confronto fuori dalle parentesi
  let depth = 0
  for (let i = 0; i < v.length; i++) {
    const ch = v[i]
    if (ch === '(') depth++
    else if (ch === ')') depth--
    else if (depth === 0) {
      const op = CMPS.find((c) => v.startsWith(c, i))
      if (op && i > 0) {
        const value = v.slice(i + op.length).trim()
        if (!value) return null
        return { expr: v.slice(0, i).trim(), cmp: op, value }
      }
    }
  }
  return null
}

const newSide = (): BotSide => ({ filters: {}, where: [], crits: [] })

/** Le parole di una parte (prima di to=, dopo to=, dopo else) dentro la parte */
function readSide(side: BotSide, words: string[], verb: BotMove['verb'], dst: boolean): boolean {
  for (const w of words) {
    const low = w.toLowerCase()
    if (low === 'first' || low === 'random') {
      side.crits.push({ kind: low })
      continue
    }
    const kv = /^([\p{L}\p{N}_-]+)=(.+)$/su.exec(w)
    if (!kv) return false
    const key = kv[1].toLowerCase()
    const value = unquote(kv[2])
    if (key === 'from' || key === 'to') {
      if (/^@/.test(value) || value.toLowerCase() === 'hand') side.place = value
      else side.hand = value
    } else if (key === 'best' || key === 'least' || key === 'median')
      side.crits.push({ kind: key, expr: value })
    else if (key === 'where') {
      const wh = parseWhere(value)
      if (!wh) return false
      side.where.push(wh)
    } else if (key === 'cell') side.cell = value
    else if (key === 'face' && (dst || verb === 'flip')) {
      // flip e la destinazione: la faccia da mettere; altrove è un filtro
      if (value !== 'up' && value !== 'down') return false
      side.face = value
    } else side.filters[kv[1]] = value
  }
  return true
}

/** Legge una mossa del bot; null se non si capisce */
export function parseBotMove(line: string): BotMove | null {
  const w = botWords(line.trim())
  if (!w.length) return null
  const head = w[0].toLowerCase()
  let weight = 1
  const rest = w.slice(1).filter((x) => {
    const m = /^weight=(\d+(?:\.\d+)?)$/i.exec(x)
    if (m) weight = Number(m[1])
    return !m
  })
  if (head === 'press') {
    const text = rest.length === 1 ? unquote(rest[0]) : ''
    if (!text) return null
    return { verb: 'press', count: 1, src: newSide(), text, weight, line }
  }
  if (head === 'pass' || head === 'done') {
    if (rest.length) return null
    return { verb: head, count: 1, src: newSide(), weight, line }
  }
  if (!['take', 'play', 'move', 'flip', 'discard'].includes(head)) {
    // un'azione delle automazioni, con le stesse parole
    const a = newAutomation('')
    if (!parseAutoLine(a, line.trim()) || a.steps.length !== 1) return null
    return { verb: 'auto', count: 1, src: newSide(), auto: a.steps[0], weight, line }
  }
  const verb = head as BotMove['verb']
  let count: BotMove['count'] = 1
  let k = 0
  const first = rest[0]?.toLowerCase()
  if (first && (/^\d+$/.test(first) || ['all', 'each', 'line'].includes(first))) {
    count = /^\d+$/.test(first) ? Number(first) : first
    k = 1
  } else if (first?.startsWith('=')) {
    count = rest[0]
    k = 1
  }
  if (count === 'line' && verb !== 'take') return null
  if (typeof count === 'number' && count < 1) return null
  const move0: { keep?: number } = {}
  // keep=n (discard) vale dovunque sia scritto
  const words = rest.slice(k).filter((x) => {
    const m = /^keep=(\d+)$/i.exec(x)
    if (m) move0.keep = Number(m[1])
    return !m
  })
  // flip <posto>: il posto viene subito
  const src = newSide()
  if (verb === 'flip') {
    if (!/^@/.test(words[0] ?? '')) return null
    src.place = words.shift()!
  }
  const elseAt = words.findIndex((x) => x.toLowerCase() === 'else')
  const main = elseAt >= 0 ? words.slice(0, elseAt) : words
  const after = elseAt >= 0 ? words.slice(elseAt + 1) : []
  const toAt = main.findIndex((x) => /^to=/i.test(x))
  const before = toAt >= 0 ? main.slice(0, toAt) : main
  const move: BotMove = { verb, count, src, weight, line, ...move0 }
  if (!readSide(src, before, verb, false)) return null
  if (toAt >= 0) {
    move.dst = newSide()
    if (!readSide(move.dst, main.slice(toAt), verb, true)) return null
  }
  if (after.length) {
    if (!/^to=/i.test(after[0])) return null
    move.alt = newSide()
    if (!readSide(move.alt, after, verb, true)) return null
  }
  if (verb !== 'flip' && !src.place) return null
  if (
    (verb === 'play' || verb === 'move' || verb === 'discard') &&
    !move.dst?.place &&
    !move.dst?.hand
  )
    return null
  if (verb === 'discard' && src.place?.toLowerCase() !== 'hand') return null
  return move
}

/** Legge un file .bot */
export function parseBot(text: string, fallbackName = 'Bot'): BotProfile {
  const out: BotProfile = {
    name: fallbackName,
    tables: [],
    pick: 'order',
    wait: 1,
    confirm: false,
    rules: [],
    calcs: {},
    bad: []
  }
  let rule: BotRule | null = null
  let ruleIndent = 0
  let group: { g: BotGroup; indent: number } | null = null
  const lines = text.split(/\r?\n/)
  lines.forEach((raw, i) => {
    // i commenti: righe con # o //, e ` # …` / ` // …` in fondo, fuori dalle virgolette
    const noComment = stripComment(raw)
    if (!noComment.trim()) return
    const indent = noComment.length - noComment.trimStart().length
    const line = noComment.trim()
    const bad = (): void => {
      out.bad.push({ line: i + 1, text: line })
    }
    const head = line.split(/\s+/)[0].toLowerCase()
    if (indent === 0 || !rule || indent <= ruleIndent) {
      rule = null
      group = null
      if (head === 'bot') {
        if (!readHeader(out, line)) bad()
        return
      }
      if (head === 'calc') {
        const m = /^calc\s+([\p{L}\p{N}_]+)\s*=\s*(.+)$/su.exec(line)
        if (!m) return bad()
        out.calcs[m[1].toLowerCase()] = m[2].trim()
        return
      }
      if (head === 'rule') {
        const r = readRule(line)
        if (!r) return bad()
        out.rules.push(r)
        rule = r
        ruleIndent = indent
        return
      }
      return bad()
    }
    const r = rule as BotRule
    if (group && indent > group.indent) {
      const m = parseBotMove(line)
      if (!m) return bad()
      group.g.moves.push(m)
      return
    }
    group = null
    if (head === 'if') {
      const a = newAutomation('')
      if (!parseAutoLine(a, line)) return bad()
      r.conds.push(...a.conds)
      return
    }
    if (head === 'either' || head === 'cycle') {
      if (line.split(/\s+/).length > 1) return bad()
      const g: BotGroup = { group: head, moves: [] }
      r.moves.push(g)
      group = { g, indent }
      return
    }
    const m = parseBotMove(line)
    if (!m) return bad()
    r.moves.push(m)
  })
  return out
}

/** La riga senza il commento */
export function stripComment(line: string): string {
  const t = line.trimStart()
  if (t.startsWith('#') || t.startsWith('//')) return ''
  let q = false
  for (let i = 0; i < line.length; i++) {
    const ch = line[i]
    if (ch === '"') q = !q
    if (q || !/\s/.test(ch)) continue
    const tail = line.slice(i + 1)
    if (tail.startsWith('# ') || tail === '#' || tail.startsWith('// ') || tail === '//')
      return line.slice(0, i).replace(/\s+$/, '')
  }
  return line
}

function readHeader(out: BotProfile, line: string): boolean {
  let rest = line.replace(/^bot\s+/i, '')
  const name = /^"((?:[^"\\]|\\.)*)"/.exec(rest)
  if (!name) return false
  out.name = name[1].replace(/\\(["\\])/g, '$1').trim() || out.name
  rest = rest.slice(name[0].length)
  // table="A", "B": una lista di nomi tra virgolette (o uno senza)
  const tab = /\btable=((?:"[^"]*"\s*,\s*)*"[^"]*"|[^\s"]+)/i.exec(rest)
  if (tab) {
    out.tables = [...tab[1].matchAll(/"([^"]*)"|([^\s",]+)/g)]
      .map((m) => (m[1] ?? m[2]).trim())
      .filter(Boolean)
    rest = rest.slice(0, tab.index) + rest.slice(tab.index + tab[0].length)
  }
  for (const w of rest.split(/\s+/).filter(Boolean)) {
    const low = w.toLowerCase()
    if (low === 'confirm') out.confirm = true
    else if (/^pick=(order|random|choose|score)$/.test(low)) out.pick = low.slice(5) as BotPick
    else if (/^wait=\d+(\.\d+)?$/.test(low)) out.wait = Number(low.slice(5))
    else return false
  }
  return true
}

function readRule(line: string): BotRule | null {
  const w = botWords(line.replace(/^rule\b/i, '').trim())
  const r: BotRule = { label: '', weight: 1, again: false, conds: [], moves: [] }
  for (let k = 0; k < w.length; k++) {
    const x = w[k]
    const low = x.toLowerCase()
    if (x.startsWith('"') && !r.label && k === 0) r.label = unquote(x)
    else if (low === 'step' && w[k + 1]?.startsWith('"')) r.step = unquote(w[++k])
    else if (low === 'again') r.again = true
    else if (/^weight=\d+(\.\d+)?$/.test(low)) r.weight = Number(low.slice(7))
    else return null
  }
  return r
}

/** Il profilo vale per quel tavolo? */
export const botFits = (b: BotProfile, table: string): boolean =>
  !b.tables.length || b.tables.some((t) => t.toLowerCase() === table.toLowerCase())

// ——— il gioco ———

/** Quello che il bot chiede al tavolo: i posti delle automazioni, i campi, i punteggi */
export interface BotWorld extends AutoWorld {
  pieces: CardScoreWorld
  score(s: TableState, seat: number, label?: string): number
}

/** Quello che il bot ricorda tra un turno e l'altro (le righe di `cycle`) */
export interface BotMemory {
  cycles: Record<string, number>
}

export const newBotMemory = (): BotMemory => ({ cycles: {} })

/** La mossa che il bot fa: una regola, le sue mosse e cosa succede al turno */
export interface BotPlay {
  rule: string
  /** Indice della regola nel profilo */
  index: number
  steps: TableActionBody[]
  /** Un pulsante da premere dopo le mosse */
  press?: string
  /** Passa o segna Fatto */
  turn?: TurnOp
  again: boolean
  /** Con pick=choose: le righe di either/cycle scelte, per distinguere le voci dell'elenco */
  detail?: string
}

const inBox = (
  p: { x: number; y: number },
  b: { x: number; y: number; w: number; h: number }
): boolean => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h

const area = (p: TablePiece): number => p.w * p.h

const isCard = (p: TablePiece): boolean =>
  (p.kind === 'card' || p.kind === 'deck') && !!p.cards[0] && !p.cards[0].set.startsWith('@')

/**
 * Se `q` occupa la casella per `p`: un pezzo molto più piccolo (una star, un segnalino su una
 * carta) non la occupa, e quando `p` arriva resta sopra
 */
const covers = (q: TablePiece, p: TablePiece): boolean => q.w * q.h >= 0.5 * p.w * p.h

const cmp = (a: number, op: Cmp, b: number): boolean =>
  op === '='
    ? a === b
    : op === '!='
      ? a !== b
      : op === '>'
        ? a > b
        : op === '<'
          ? a < b
          : op === '>='
            ? a >= b
            : a <= b

/** Le mosse possibili del bot adesso, una per regola che può giocare (in ordine di file) */
export function botChoices(
  bot: BotProfile,
  s: TableState,
  world: BotWorld,
  seat: number,
  mem: BotMemory,
  all = true,
  /** pick=choose: ogni riga di either/cycle diventa una voce */
  expand = false
): BotChoice[] {
  const step = currentStep(s)
  const plays: BotChoice[] = []
  for (let i = 0; i < bot.rules.length; i++) {
    const r = bot.rules[i]
    if (r.step && r.step.toLowerCase() !== (step ?? '').toLowerCase()) continue
    if (!autoReady({ ...newAutomation(''), conds: r.conds }, s, world, seat)) continue
    if (expand) {
      plays.push(...expandRule(bot, r, i, s, world, seat, mem))
      continue
    }
    const p = runRule(bot, r, i, s, world, seat, mem)
    if (!p) continue
    plays.push(p)
    if (!all) break
  }
  return plays
}

/** Le voci di una regola per pick=choose: una per ogni riga dei suoi gruppi either/cycle */
function expandRule(
  bot: BotProfile,
  r: BotRule,
  i: number,
  s: TableState,
  world: BotWorld,
  seat: number,
  mem: BotMemory
): BotChoice[] {
  const groups = r.moves
    .map((m, k) => ('group' in m && m.moves.length ? k : -1))
    .filter((k) => k >= 0)
  let combos: Record<number, number>[] = [{}]
  for (const k of groups) {
    const g = r.moves[k] as BotGroup
    combos = combos.flatMap((c) => g.moves.map((_, j) => ({ ...c, [k]: j })))
    if (combos.length > 24) break
  }
  const out: BotChoice[] = []
  for (const c of combos.slice(0, 24)) {
    const p = runRule(bot, r, i, s, world, seat, mem, groups.length ? c : undefined)
    if (!p) continue
    const detail = groups
      .filter((k) => c[k] !== undefined)
      .map((k) => (r.moves[k] as BotGroup).moves[c[k]].line.trim())
      .join(' · ')
    if (detail) p.detail = detail
    // con cycle la riga scelta fa avanzare la sequenza, come se l'avesse scelta il bot
    if (groups.length) {
      for (const k of groups)
        if ((r.moves[k] as BotGroup).group === 'cycle' && c[k] !== undefined)
          p.cycles = { ...(p.cycles ?? {}), [`${i}:${k}`]: c[k] + 1 }
    }
    out.push(p)
  }
  return out
}

/**
 * La mossa che il bot sceglie da solo, ancora da confermare (`botCommit`): con pick=order la prima
 * regola che può giocare, con score quella che alza di più il punteggio, con random a caso secondo
 * i pesi; con choose la prima (la sceglie una persona dall'elenco di `botChoices`)
 */
export function botPick(
  bot: BotProfile,
  s: TableState,
  world: BotWorld,
  seat: number,
  mem: BotMemory
): BotChoice | null {
  const plays = botChoices(bot, s, world, seat, mem, bot.pick !== 'order' && bot.pick !== 'choose')
  if (!plays.length) return null
  if (bot.pick === 'score') {
    // la mossa che alza di più il suo punteggio; a pari, la prima
    let best = plays[0]
    let top = -Infinity
    for (const p of plays) {
      const v = world.score(applySteps(s, p.steps), seat)
      if (v > top) {
        top = v
        best = p
      }
    }
    return best
  }
  if (bot.pick === 'random') return weighted(plays, (p) => bot.rules[p.index].weight, world)
  return plays[0]
}

/** La mossa che il bot fa da solo, già segnata nella sua memoria */
export function botPlay(
  bot: BotProfile,
  s: TableState,
  world: BotWorld,
  seat: number,
  mem: BotMemory
): BotPlay | null {
  const p = botPick(bot, s, world, seat, mem)
  return p ? botCommit(p, mem) : null
}

/** Una mossa possibile, con le righe di `cycle` che fa avanzare se la si sceglie */
export type BotChoice = BotPlay & { cycles?: Record<string, number> }

/** Le frecce di una mossa sul tavolo: da dove a dove va ogni pezzo; `at` = un punto senza partenza */
export interface BotArrow {
  from?: { x: number; y: number }
  to: { x: number; y: number }
  flip?: boolean
}

/** Le frecce delle mosse di una regola, provandole una dopo l'altra sullo stato */
export function botArrows(s: TableState, steps: TableActionBody[]): BotArrow[] {
  const out: BotArrow[] = []
  let cur = s
  for (const b of steps) {
    const a = b as { type: string; id?: string; x?: number; y?: number; onto?: string }
    const p = a.id ? pieceById(cur, a.id) : undefined
    const from = p && !p.zone ? { x: p.x, y: p.y } : undefined
    if ((a.type === 'move' || a.type === 'take') && a.x !== undefined && a.y !== undefined)
      out.push({ ...(from ? { from } : {}), to: { x: a.x, y: a.y } })
    else if (a.type === 'stack' && a.onto) {
      const t = pieceById(cur, a.onto)
      if (t) out.push({ ...(from ? { from } : {}), to: { x: t.x, y: t.y } })
    } else if (a.type === 'flip' && from) out.push({ to: from, flip: true })
    // in mano: un cerchio sul pezzo che parte
    else if (a.type === 'stow' && from) out.push({ to: from })
    cur = applySteps(cur, [b])
  }
  // un pezzo che va prima sul tavolo e poi sulla pila: una freccia sola; senza strada, un cerchio
  const same = (a?: { x: number; y: number }, b?: { x: number; y: number }): boolean =>
    !!a && !!b && Math.abs(a.x - b.x) < 0.01 && Math.abs(a.y - b.y) < 0.01
  return out
    .filter((x, i) => !(out[i + 1]?.from && same(out[i + 1].from, x.to) && !x.flip))
    .map((x) => (x.from && same(x.from, x.to) ? { to: x.to } : x))
}

/** Le righe di `cycle` usate vanno avanti solo per la regola fatta davvero */
export function botCommit(p: BotChoice, mem: BotMemory): BotPlay {
  if (p.cycles) Object.assign(mem.cycles, p.cycles)
  const out = { ...p }
  delete (out as { cycles?: unknown }).cycles
  return out
}

/** Il nome del passo in corso, se la fase è a turni */
export function currentStep(s: TableState): string | undefined {
  const t = s.turn
  const ph = t && s.flow ? s.flow.phases[t.phase] : undefined
  return ph?.mode === 'turn' ? ph.steps[t!.step] : undefined
}

function weighted<T>(list: T[], w: (x: T) => number, world: AutoWorld): T {
  const total = list.reduce((n, x) => n + Math.max(0, w(x)), 0)
  if (total <= 0) return list[world.random(list.length)]
  let r = (world.random(1_000_000) / 1_000_000) * total
  for (const x of list) {
    r -= Math.max(0, w(x))
    if (r < 0) return x
  }
  return list[list.length - 1]
}

const applySteps = (s: TableState, steps: TableActionBody[]): TableState =>
  steps.reduce((x, b) => applyAction(x, { ...b, n: 0, at: '', by: '' } as TableAction), s)

/** Esegue una regola sullo stato; null se non trova niente da fare */
function runRule(
  bot: BotProfile,
  rule: BotRule,
  index: number,
  state: TableState,
  world: BotWorld,
  seat: number,
  mem: BotMemory,
  /** Per ogni gruppo either/cycle (indice della riga nella regola) la riga da usare */
  forced?: Record<number, number>
): (BotPlay & { cycles?: Record<string, number> }) | null {
  const ex = new Exec(bot, state, world, seat)
  const cycles: Record<string, number> = {}
  let did = false
  let failed = false
  // una mossa che doveva muovere qualcosa e non trova niente ferma la regola: le mosse dopo
  // (per esempio il pagamento di una carta che non è stata girata) non si fanno
  let stopped = false
  rule.moves.forEach((m, k) => {
    if (stopped) return
    if (!('group' in m)) {
      if (ex.run(m)) did = true
      else if (ex.want > 0) stopped = true
      return
    }
    const list = m.moves
    if (!list.length) return
    // either: una a caso (coi pesi), poi le altre se quella non trova niente; cycle: in ordine
    let order: number[]
    if (forced?.[k] !== undefined) order = [forced[k]]
    else if (m.group === 'either') {
      order = []
      const left = list.map((_, j) => j)
      while (left.length) {
        const j = weighted(left, (x) => list[x].weight, world)
        order.push(j)
        left.splice(left.indexOf(j), 1)
      }
    } else {
      const key = `${index}:${k}`
      const at = (mem.cycles[key] ?? 0) % list.length
      order = list.map((_, j) => (at + j) % list.length)
    }
    for (const j of order) {
      const snap = ex.save()
      if (ex.run(list[j])) {
        did = true
        if (m.group === 'cycle') cycles[`${index}:${k}`] = j + 1
        return
      }
      ex.restore(snap)
    }
    if (forced?.[k] !== undefined) failed = true
    stopped = true
  })
  if (!did || failed) return null
  return {
    rule: rule.label || `#${index + 1}`,
    index,
    steps: ex.steps,
    ...(ex.press ? { press: ex.press } : {}),
    ...(ex.turn ? { turn: ex.turn } : {}),
    again: rule.again,
    cycles
  }
}

/** L'esecuzione di una regola: lo stato che cambia mossa dopo mossa */
class Exec {
  s: TableState
  steps: TableActionBody[] = []
  thisId?: string
  press?: string
  turn?: TurnOp
  private players: number
  constructor(
    private bot: BotProfile,
    state: TableState,
    private world: BotWorld,
    private seat: number
  ) {
    this.s = state
    this.players = state.players ?? 1
  }

  save(): { s: TableState; n: number; thisId?: string; press?: string; turn?: TurnOp } {
    return {
      s: this.s,
      n: this.steps.length,
      thisId: this.thisId,
      press: this.press,
      turn: this.turn
    }
  }

  restore(x: ReturnType<Exec['save']>): void {
    this.s = x.s
    this.steps.length = x.n
    this.thisId = x.thisId
    this.press = x.press
    this.turn = x.turn
  }

  private push(b: TableActionBody): boolean {
    const next = applyAction(this.s, { ...b, n: 0, at: '', by: '' } as TableAction)
    if (next === this.s) return false
    this.steps.push(b)
    this.s = next
    return true
  }

  private get thisPiece(): TablePiece | undefined {
    return this.thisId ? pieceById(this.s, this.thisId) : undefined
  }

  /** Le aree nascoste del bot */
  private zones(): { name: string; zone: string }[] {
    return this.world.hands(this.seat)
  }

  private handCards(): TablePiece[] {
    const zones = new Set(this.zones().map((h) => h.zone))
    return this.s.pieces.filter((p) => p.zone && zones.has(p.zone))
  }

  /** Il bot vede la faccia di questo pezzo? */
  private sees(p: TablePiece): boolean {
    if (p.faceUp) return true
    const zones = new Set(this.zones().map((h) => h.zone))
    return !!p.zone && zones.has(p.zone)
  }

  /**
   * Un posto con i campi al loro posto: `{card.campo}` della carta in corso
   * (`@riserva-{card.attore}`) e `{piece.campo}` del pezzo che si sposta (`@riserva-{piece.tipo}`)
   */
  private ref(place: string, moving?: TablePiece): string {
    const card = this.thisPiece?.cards[this.thisPiece.cards.length - 1]
    const piece = moving?.cards[moving.cards.length - 1]
    const field = (c: TableCard | undefined, n: string, all: string): string =>
      c ? (this.world.pieces.field(c, n.trim()) ?? '').trim() : all
    return place
      .replace(/\{card\.([^{}]+)\}/gi, (all, n: string) => field(card, n, all))
      .replace(/\{piece\.([^{}]+)\}/gi, (all, n: string) => field(piece, n, all))
  }

  private place(ref: string, moving?: TablePiece): AutoPlace | null {
    return this.world.place(this.ref(ref, moving), this.seat)
  }

  /** Il valore di un criterio per un pezzo: un campo, un calc o una formula; NaN se non si sa */
  value(
    expr: string,
    p: TablePiece,
    other?: TableCard,
    groups?: Record<string, TablePiece[]>
  ): number {
    if (!groups && !this.sees(p)) return NaN
    const calc = this.bot.calcs[expr.toLowerCase()]
    const formula = calc ?? (/^[\p{L}\p{N}_ -]+$/u.test(expr) ? `{card.${expr}}` : expr)
    if (/^\{card\.[^{}]+\}$/.test(formula) && !groups) {
      const card = p.cards[p.cards.length - 1]
      const v = this.world.pieces.field(card, formula.slice(6, -1).trim())
      return v === undefined ? NaN : toNumber(v)
    }
    return componentValue(formula, this.s, this.world.pieces, p, this.seat, {
      players: this.players,
      ...(groups ? { groups } : {}),
      ...(other ? { other } : {})
    })
  }

  /** I pezzi che passano filtri e where */
  private filter(list: TablePiece[], side: BotSide, other?: TableCard): TablePiece[] {
    return list.filter((p) => {
      if (!pieceMatches(p, side.filters, this.world.pieces)) return false
      return side.where.every((w) => {
        const v = this.value(w.expr, p, other)
        const n = Number(w.value)
        const right = Number.isFinite(n) ? n : this.value(w.value, p, other)
        return Number.isFinite(v) && cmp(v, w.cmp, right)
      })
    })
  }

  /** Sceglie n pezzi coi criteri, uno dopo l'altro */
  private choose<T>(
    list: T[],
    crits: BotCrit[],
    n: number,
    value: (expr: string, x: T) => number
  ): T[] {
    const left = [...list]
    const out: T[] = []
    const cache = new Map<string, number>()
    const val = (expr: string, x: T, k: number): number => {
      const key = `${expr}|${list.indexOf(x)}|${k}`
      let v = cache.get(key)
      if (v === undefined) {
        v = value(expr, x)
        cache.set(key, v)
      }
      return v
    }
    while (out.length < n && left.length) {
      let pool = [...left]
      crits.forEach((c, k) => {
        if (pool.length < 2) return
        if (c.kind === 'first') {
          pool = [pool[0]]
          return
        }
        if (c.kind === 'random' || !c.expr) return
        const vals = pool.map((x) => val(c.expr!, x, k))
        const known = vals.filter((v) => Number.isFinite(v))
        if (!known.length) return
        let want: number[]
        if (c.kind === 'best') want = [Math.max(...known)]
        else if (c.kind === 'least') want = [Math.min(...known)]
        else {
          const sorted = [...known].sort((a, b) => a - b)
          const mid = (sorted.length - 1) / 2
          want = [sorted[Math.floor(mid)], sorted[Math.ceil(mid)]]
        }
        pool = pool.filter((_, j) => want.includes(vals[j]))
        // con la mediana fra due file centrali se ne tiene una a caso
        if (c.kind === 'median' && want[0] !== want[1]) {
          const v = want[this.world.random(2)]
          pool = pool.filter((x) => val(c.expr!, x, k) === v)
        }
      })
      const pick = pool[this.world.random(pool.length)]
      out.push(pick)
      left.splice(left.indexOf(pick), 1)
    }
    return out
  }

  /** Quanti pezzi chiede la mossa; un calcolo si fa sulla carta in corso */
  /** Quanti pezzi chiedeva l'ultima mossa: con 0 (uno scarto calcolato a zero) non fare niente va bene */
  want = 1

  private howMany(m: BotMove, available: number): number {
    this.want = this.count(m, available)
    return this.want
  }

  private count(m: BotMove, available: number): number {
    if (m.verb === 'discard' && m.keep !== undefined) return Math.max(0, available - m.keep)
    if (m.count === 'all' || m.count === 'each') return available
    if (typeof m.count === 'number') return m.count
    if (m.count === 'line') return 1
    // un numero calcolato si fa sulla carta della regola (@this): se ne legge i campi e la carta
    // non c'è, non si muove niente
    if (!this.thisPiece && /\{card\./i.test(String(m.count))) return 0
    const p = this.thisPiece ?? this.handCards()[0]
    if (!p) return 0
    const v = componentValue(m.count, this.s, this.world.pieces, p, this.seat, {
      players: this.players
    })
    return Number.isFinite(v) ? Math.max(0, Math.floor(v)) : 0
  }

  /** I pezzi da cui la mossa prende */
  private sources(side: BotSide): TablePiece[] {
    const ref = side.place ?? ''
    if (ref.toLowerCase() === 'hand') return this.handCards()
    if (ref.toLowerCase() === '@this') {
      const t = this.thisPiece
      if (!t) return []
      return this.s.pieces.filter(
        (q) => q.id !== t.id && !q.zone && area(q) < area(t) && inBox(q, boxOf(t))
      )
    }
    const place = this.place(ref)
    if (!place) return []
    const free = this.s.pieces.filter((p) => !p.zone)
    if (place.kind === 'cells')
      return free.filter((p) => isCard(p) && place.cells.some((c) => inBox(p, c)))
    if (place.kind === 'zone') return free.filter((p) => inBox(p, place.box))
    return free.filter((p) => p.name === place.name)
  }

  /** Esegue una mossa; false se non ha fatto niente */
  run(m: BotMove): boolean {
    this.want = 1
    const before = this.steps.length
    switch (m.verb) {
      case 'press':
        this.press = m.text
        return true
      case 'pass':
        this.turn = { op: 'pass' }
        return true
      case 'done':
        this.turn = { op: 'done', seat: this.seat }
        return true
      case 'auto': {
        const a = { ...newAutomation(''), steps: [m.auto!] }
        // @this e {card.campo}: la carta giocata o girata per ultima dalla regola
        const t = this.thisPiece
        const r = runAutomation(a, this.s, this.world, this.seat, {
          piece: t?.id,
          card: t?.cards[t.cards.length - 1]
        })
        for (const b of r?.steps ?? []) this.push(b)
        break
      }
      case 'flip': {
        const want = m.src.face
        const cands = this.filter(
          this.sources(m.src).filter(
            (p) => p.kind === 'card' && (!want || p.faceUp !== (want === 'up'))
          ),
          m.src
        )
        for (const p of this.choose(cands, m.src.crits, this.howMany(m, cands.length), (e, x) =>
          this.value(e, x)
        ))
          if (this.push({ type: 'flip', id: p.id })) this.thisId = p.id
        break
      }
      case 'take':
        this.take(m)
        break
      case 'play':
      case 'move':
      case 'discard': {
        const cands = this.filter(this.sources(m.src), m.src).filter((p) => p.kind === 'card')
        const n = this.howMany(m, cands.length)
        const picked = this.choose(cands, m.src.crits, n, (e, x) => this.value(e, x))
        for (const p of picked) {
          const ok = this.send(p, m.dst!) || (m.alt ? this.send(p, m.alt) : false)
          if (ok && m.verb === 'play') this.thisId = p.id
        }
        break
      }
    }
    return this.steps.length > before
  }

  private take(m: BotMove): void {
    const ref = m.src.place ?? ''
    if (m.count === 'line') {
      const grid = this.ref(ref).replace(/^@/, '')
      const lines = gridLines(this.s, this.world.pieces, grid, this.seat)
        .map((l) => this.filter(l, m.src))
        .filter((l) => l.length)
      const [line] = this.choose(lines, m.src.crits, 1, (e, l) =>
        this.value(e, l[0], undefined, { line: l, 'line+self': l })
      )
      for (const p of line ?? []) this.send(p, m.dst ?? { ...newSide(), place: 'hand' })
      return
    }
    const place = this.place(ref)
    const dst = m.dst ?? { ...newSide(), place: 'hand' }
    if (place?.kind === 'piece') {
      // da un mazzo o da una riserva: i pezzi in cima, senza guardarli
      const n = this.howMany(m, Infinity)
      for (let k = 0; k < n; k++) {
        const d = this.s.pieces.find(
          (p) => p.name === place.name && !p.zone && (p.kind !== 'supply' || p.count !== 0)
        )
        if (!d) break
        if (d.kind === 'card') {
          if (!this.send(d, dst)) break
          continue
        }
        const spot = this.spotFor(d, dst)
        if (!spot) break
        if (!this.push({ type: 'take', id: d.id, x: spot.x, y: spot.y })) break
        const taken = this.s.pieces[this.s.pieces.length - 1]
        if (spot.stow) this.push({ type: 'stow', id: taken.id, zone: spot.stow })
        else if (spot.onto) this.push({ type: 'stack', id: taken.id, onto: spot.onto })
        if (spot.face !== undefined && pieceById(this.s, taken.id)?.faceUp !== spot.face)
          this.push({ type: 'flip', id: taken.id })
      }
      return
    }
    const cands = this.filter(this.sources(m.src), m.src).filter((p) => p.kind === 'card')
    for (const p of this.choose(cands, m.src.crits, this.howMany(m, cands.length), (e, x) =>
      this.value(e, x)
    ))
      this.send(p, dst)
  }

  /**
   * Dove va un pezzo: in mano (stow), su una pila (onto), o in un punto del tavolo; null se la
   * destinazione non ha posto
   */
  private spotFor(
    p: TablePiece,
    side: BotSide
  ): { x: number; y: number; stow?: string; onto?: string; face?: boolean } | null {
    const face = side.face === 'up' ? true : side.face === 'down' ? false : undefined
    const ref = side.place?.toLowerCase()
    if (side.hand !== undefined || ref === 'hand') {
      const hands = this.zones()
      const h = (side.hand ? hands.find((x) => x.name === side.hand) : undefined) ?? hands[0]
      return h ? { x: p.x, y: p.y, stow: h.zone } : null
    }
    if (ref === '@this') {
      const t = this.thisPiece
      return t ? this.onTop(t, p) : null
    }
    const place = this.place(side.place ?? '', p)
    if (!place) return null
    const card = p.cards[p.cards.length - 1]
    if (place.kind === 'piece') {
      const d = this.s.pieces.find((q) => q.name === place.name && !q.zone && q.id !== p.id)
      // in una riserva dello stesso pezzo: ci rientra e il suo numero cresce
      if (
        d?.kind === 'supply' &&
        p.kind === 'card' &&
        d.cards[0]?.set === card?.set &&
        d.cards[0]?.row === card?.row
      )
        return { x: d.x, y: d.y, onto: d.id }
      if (d && (d.kind === 'deck' || d.kind === 'card'))
        return { x: d.x, y: d.y, onto: d.id, ...(face !== undefined ? { face } : {}) }
      return place.home ? { ...place.home, ...(face !== undefined ? { face } : {}) } : null
    }
    if (place.kind === 'zone') {
      const there = this.s.pieces.find(
        (q) => q.id !== p.id && !q.zone && isCard(q) && inBox(q, place.box)
      )
      if (there && p.kind === 'card' && isCard(p))
        return { x: there.x, y: there.y, onto: there.id, ...(face !== undefined ? { face } : {}) }
      return { x: place.box.cx, y: place.box.cy, ...(face !== undefined ? { face } : {}) }
    }
    // caselle: sopra una carta che passa i filtri, oppure una casella vuota
    const onCards =
      Object.keys(side.filters).length ||
      side.where.length ||
      side.crits.length ||
      (side.face !== undefined && side.cell === undefined)
    if (onCards) {
      const occupied = this.s.pieces.filter(
        (q) => q.id !== p.id && !q.zone && isCard(q) && place.cells.some((c) => inBox(q, c))
      )
      const faceFilter = side.face
        ? occupied.filter((q) => q.faceUp === (side.face === 'up'))
        : occupied
      const cands = this.filter(faceFilter, { ...side, face: undefined }, card)
      const [t] = this.choose(cands, side.crits, 1, (e, x) => this.value(e, x, card))
      return t ? this.onTop(t, p) : null
    }
    const empty = place.cells.filter(
      (c) =>
        !this.s.pieces.some(
          (q) => q.id !== p.id && isCard(q) && !q.zone && inBox(q, c) && covers(q, p)
        ) &&
        (!c.ok || c.ok(card))
    )
    if (!empty.length) return null
    const how = (side.cell ?? 'first').toLowerCase()
    let c: AutoBox | undefined
    if (how === 'first' || how === 'empty') c = empty[0]
    else if (how === 'random') c = empty[this.world.random(empty.length)]
    else {
      const m = /^(best|least)=(.+)$/i.exec(side.cell ?? '')
      if (!m) c = empty[0]
      else {
        const kind = m[1].toLowerCase() as 'best' | 'least'
        const expr = m[2]
        // prova la carta in ogni casella e guarda il punteggio (o il calcolo) che ne viene
        const [best] = this.choose(empty, [{ kind, expr }], 1, (e, box) => {
          const s2 = applyAction(this.s, {
            type: 'move',
            id: p.id,
            x: box.cx,
            y: box.cy,
            n: 0,
            at: '',
            by: ''
          } as TableAction)
          if (e.toLowerCase() === 'score') return this.world.score(s2, this.seat)
          const moved = pieceById(s2, p.id)
          if (!moved) return NaN
          const was = this.s
          this.s = s2
          const v = this.value(e, moved)
          this.s = was
          return v
        })
        c = best
      }
    }
    if (!c) return null
    const want = face ?? c.faceUp
    return { x: c.cx, y: c.cy, ...(want !== undefined ? { face: want } : {}) }
  }

  /**
   * Il punto su una carta dove va un pezzo piccolo (una star): uno accanto all'altro, tre per fila
   * dal centro in giù, così non si coprono; un pezzo grande va al centro
   */
  private onTop(t: TablePiece, p: TablePiece): { x: number; y: number } {
    return spotOnTop(this.s, t, p)
  }

  /** Porta un pezzo a destinazione; false se non c'è posto */
  private send(p: TablePiece, side: BotSide): boolean {
    const spot = this.spotFor(p, side)
    if (!spot) return false
    if (spot.stow) return this.push({ type: 'stow', id: p.id, zone: spot.stow })
    const was = this.steps.length
    if (spot.onto) {
      if (spot.face !== undefined && p.faceUp !== spot.face) this.push({ type: 'flip', id: p.id })
      // dalla mano: prima sul tavolo, poi sulla pila
      if (p.zone) this.push({ type: 'move', id: p.id, x: spot.x, y: spot.y })
      this.push({ type: 'stack', id: p.id, onto: spot.onto })
    } else {
      // i pezzi piccoli già lì (una star su una casella) restano sopra la carta che arriva
      const small = this.s.pieces.filter(
        (q) =>
          q.id !== p.id &&
          !q.zone &&
          !covers(q, p) &&
          Math.abs(q.x - spot.x) < p.w / 2 &&
          Math.abs(q.y - spot.y) < p.h / 2
      )
      this.push({ type: 'move', id: p.id, x: spot.x, y: spot.y })
      if (spot.face !== undefined && pieceById(this.s, p.id)?.faceUp !== spot.face)
        this.push({ type: 'flip', id: p.id })
      for (const q of small) this.push({ type: 'raise', id: q.id })
    }
    return this.steps.length > was
  }
}

const boxOf = (p: TablePiece): { x: number; y: number; w: number; h: number } => {
  const rotated = Math.abs(Math.round(p.rotate / 90)) % 2 === 1
  const w = rotated ? p.h : p.w
  const h = rotated ? p.w : p.h
  return { x: p.x - w / 2, y: p.y - h / 2, w, h }
}
