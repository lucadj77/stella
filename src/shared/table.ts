// Il tavolo di gioco di Stella: una partita è una lista di azioni. Lo stato del tavolo si ottiene
// applicandole in ordine allo stato iniziale; la stessa lista sarà il log, l'annulla e ciò che
// viaggia in rete. Qui c'è solo il modello, senza disegno né file: le misure in mm vengono dallo
// schema del tavolo (```setup) e le calcola chi prepara la partita (renderer/src/table/start.ts).

/** Una carta del progetto: set e riga, da 1 */
export interface TableCard {
  set: string
  row: number
}

/** Un oggetto sul tavolo: una carta sola o una pila (mazzo) */
export interface TablePiece {
  id: string
  kind: 'card' | 'deck'
  /** Le carte, dal fondo alla cima: una sola per kind 'card' */
  cards: TableCard[]
  /** Centro in mm, nelle coordinate dello schema */
  x: number
  y: number
  /** Larghezza e altezza in mm della carta dritta (scala compresa): servono a capire chi sta sopra chi */
  w: number
  h: number
  /** Rotazione in gradi, attorno al centro */
  rotate: number
  /** Scoperta: si vede il fronte della carta in cima */
  faceUp: boolean
  /** Misura rispetto a quella del template: 1 = 100% */
  scale?: number
  /** Didascalia dello schema (mazzi, scarti…) */
  label?: string
}

export interface TableState {
  /** In ordine di disegno: l'ultimo sta sopra */
  pieces: TablePiece[]
  /** Numero del prossimo oggetto creato (carte prese da un mazzo) */
  nextId: number
}

/** Chi ha fatto l'azione, quando e con che numero */
interface ActionHead {
  /** Da 1 */
  n: number
  /** ISO */
  at: string
  by: string
}

export type TableAction = ActionHead &
  (
    | { type: 'move'; id: string; x: number; y: number }
    /** Più oggetti spostati insieme dello stesso tratto; `id` è quello afferrato */
    | { type: 'moveGroup'; id: string; ids: string[]; dx: number; dy: number }
    | { type: 'flip'; id: string }
    | { type: 'rotate'; id: string; deg: number }
    /** La carta in cima a un mazzo diventa un oggetto a sé, in x, y */
    | { type: 'take'; id: string; x: number; y: number }
    /** Il mazzo nell'ordine nuovo: indici delle carte di prima (così il replay non tira a sorte) */
    | { type: 'shuffle'; id: string; order: number[] }
    /** Sopra tutti gli altri oggetti, anche quelli più piccoli */
    | { type: 'raise'; id: string }
    /** Sotto tutti gli altri oggetti */
    | { type: 'lower'; id: string }
  )

export type TableActionType = TableAction['type']

/** Un'azione senza numero, ora e autore: quello che chiede chi gioca */
export type TableActionBody = TableAction extends infer A
  ? A extends TableAction
    ? Omit<A, 'n' | 'at' | 'by'>
    : never
  : never

/** Come sta un oggetto nello schema, prima che la partita lo prepari */
export interface PieceInit {
  kind: 'card' | 'deck'
  /** Carta richiamata nello schema; per un mazzo: quale set, e la carta della figura */
  card: TableCard
  x: number
  y: number
  w: number
  h: number
  rotate: number
  faceUp: boolean
  scale?: number
  label?: string
}

/** Numeri a caso ripetibili dal seme (mulberry32) */
export function seededRandom(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Un ordine a caso di n elementi (Fisher-Yates): indici di quelli di prima */
export function shuffledOrder(n: number, random: () => number): number[] {
  const order = Array.from({ length: n }, (_, i) => i)
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[order[i], order[j]] = [order[j], order[i]]
  }
  return order
}

const sameCard = (a: TableCard, b: TableCard): boolean => a.set === b.set && a.row === b.row

/**
 * Il tavolo all'inizio della partita. Le carte sole restano quelle dello schema; un mazzo contiene
 * tutte le carte del suo set (con le copie, `copies`), tranne quelle che lo schema mette già sul
 * tavolo, mescolate con il seme.
 */
export function newTable(
  inits: PieceInit[],
  copies: (set: string) => TableCard[],
  seed: number
): TableState {
  const random = seededRandom(seed)
  // le carte dello schema escono dai mazzi del loro set, una copia per volta
  const onTable = inits.filter((p) => p.kind === 'card').map((p) => p.card)
  const taken = new Map<string, TableCard[]>()
  const pool = (set: string): TableCard[] => {
    let cards = taken.get(set)
    if (!cards) {
      cards = [...copies(set)]
      for (const c of onTable) {
        if (c.set !== set) continue
        const i = cards.findIndex((x) => sameCard(x, c))
        if (i >= 0) cards.splice(i, 1)
      }
      taken.set(set, cards)
    }
    return cards
  }
  // due mazzi dello stesso set si dividono le carte rimaste: tutte al primo
  const usedSets = new Set<string>()
  const pieces: TablePiece[] = inits.map((p, i) => {
    const base = {
      id: `p${i + 1}`,
      x: p.x,
      y: p.y,
      w: p.w,
      h: p.h,
      rotate: p.rotate,
      faceUp: p.faceUp,
      ...(p.scale !== undefined && p.scale !== 1 ? { scale: p.scale } : {}),
      ...(p.label ? { label: p.label } : {})
    }
    if (p.kind === 'card') return { ...base, kind: 'card', cards: [p.card] }
    const first = !usedSets.has(p.card.set)
    usedSets.add(p.card.set)
    const all = first ? pool(p.card.set) : []
    const order = shuffledOrder(all.length, random)
    const cards = order.map((k) => all[k])
    return { ...base, kind: cards.length === 1 ? 'card' : 'deck', cards }
  })
  return { pieces: pieces.filter((p) => p.cards.length > 0), nextId: inits.length + 1 }
}

/** L'oggetto con questo id, o undefined */
export const pieceById = (s: TableState, id: string): TablePiece | undefined =>
  s.pieces.find((p) => p.id === id)

/** La carta in cima, quella che si vede */
export const topCard = (p: TablePiece): TableCard => p.cards[p.cards.length - 1]

const area = (p: TablePiece): number => p.w * p.h

/** Il centro di q cade dentro il rettangolo di p (ruotato)? */
export function centerOn(q: TablePiece, p: TablePiece): boolean {
  const r = (-p.rotate * Math.PI) / 180
  const dx = q.x - p.x
  const dy = q.y - p.y
  const lx = dx * Math.cos(r) - dy * Math.sin(r)
  const ly = dx * Math.sin(r) + dy * Math.cos(r)
  return Math.abs(lx) <= p.w / 2 && Math.abs(ly) <= p.h / 2
}

/** Gli oggetti più piccoli appoggiati su p: sopra di lui nell'ordine, con il centro dentro */
export function riders(s: TableState, p: TablePiece): TablePiece[] {
  const i = s.pieces.findIndex((q) => q.id === p.id)
  return s.pieces.filter((q, k) => k > i && area(q) < area(p) && centerOn(q, p))
}

/**
 * Rimette p nell'ordine di disegno: sopra gli altri, ma sotto gli oggetti più piccoli su cui è
 * stato appoggiato (un token resta visibile anche se ci si posa sopra una carta). `carried` sono
 * gli oggetti che p porta con sé, già spostati: restano sopra di lui nel loro ordine.
 */
function place(s: TableState, p: TablePiece, carried: TablePiece[] = []): TableState {
  const moving = new Set([p.id, ...carried.map((q) => q.id)])
  const others = s.pieces.filter((q) => !moving.has(q.id))
  const above = others.filter((q) => area(q) < area(p) && centerOn(q, p))
  const below = others.filter((q) => !above.includes(q))
  return { ...s, pieces: [...below, p, ...carried, ...above] }
}

/**
 * Sposta insieme gli oggetti `ids` e quelli appoggiati su di loro. Il gruppo va sopra gli altri,
 * nel suo ordine, ma sotto gli oggetti più piccoli su cui è stato posato.
 */
export function moveGroup(s: TableState, ids: string[], dx: number, dy: number): TableState {
  const chosen = s.pieces.filter((p) => ids.includes(p.id))
  if (!chosen.length) return s
  const moving = new Set(chosen.map((p) => p.id))
  for (const p of chosen) for (const q of riders(s, p)) moving.add(q.id)
  const pieces = s.pieces.map((p) => (moving.has(p.id) ? { ...p, x: p.x + dx, y: p.y + dy } : p))
  const group = pieces.filter((p) => moving.has(p.id))
  const others = pieces.filter((p) => !moving.has(p.id))
  const above = others.filter((q) => group.some((p) => area(q) < area(p) && centerOn(q, p)))
  const below = others.filter((q) => !above.includes(q))
  return { ...s, pieces: [...below, ...group, ...above] }
}

/** Lo stato dopo l'azione; un'azione su un oggetto che non c'è non cambia niente */
export function applyAction(s: TableState, a: TableAction): TableState {
  const i = s.pieces.findIndex((p) => p.id === a.id)
  if (i < 0) return s
  const p = s.pieces[i]
  const rest = s.pieces.filter((_, k) => k !== i)
  switch (a.type) {
    case 'move': {
      // chi sta sopra si sposta con lui
      const dx = a.x - p.x
      const dy = a.y - p.y
      const carried = riders(s, p).map((q) => ({ ...q, x: q.x + dx, y: q.y + dy }))
      const byId = new Map(carried.map((q) => [q.id, q]))
      const moved = { ...s, pieces: s.pieces.map((q) => byId.get(q.id) ?? q) }
      return place(moved, { ...p, x: a.x, y: a.y }, carried)
    }
    case 'flip':
      // girare una pila la capovolge: la carta in fondo va in cima
      return place(s, { ...p, faceUp: !p.faceUp, cards: [...p.cards].reverse() })
    case 'rotate':
      return place(s, { ...p, rotate: (((p.rotate + a.deg) % 360) + 360) % 360 })
    case 'shuffle': {
      if (a.order.length !== p.cards.length) return s
      return place(s, { ...p, cards: a.order.map((k) => p.cards[k]) })
    }
    case 'moveGroup':
      return moveGroup(s, a.ids, a.dx, a.dy)
    case 'raise':
      return { ...s, pieces: [...rest, p] }
    case 'lower':
      return { ...s, pieces: [p, ...rest] }
    case 'take': {
      if (p.kind !== 'deck' || p.cards.length < 2) return s
      const card = topCard(p)
      const left = p.cards.slice(0, -1)
      const deck: TablePiece = { ...p, cards: left, kind: left.length === 1 ? 'card' : 'deck' }
      const taken: TablePiece = {
        id: `p${s.nextId}`,
        kind: 'card',
        cards: [card],
        x: a.x,
        y: a.y,
        w: p.w,
        h: p.h,
        rotate: p.rotate,
        faceUp: p.faceUp,
        ...(p.scale !== undefined ? { scale: p.scale } : {})
      }
      const pieces = s.pieces.map((q) => (q.id === p.id ? deck : q))
      return { pieces: [...pieces, taken], nextId: s.nextId + 1 }
    }
  }
}

/** Lo stato dopo tutte le azioni, in ordine */
export const replayTable = (start: TableState, actions: TableAction[]): TableState =>
  actions.reduce(applyAction, start)

/** L'id dell'oggetto che l'azione `take` crea, se applicata a questo stato */
export const takenId = (s: TableState): string => `p${s.nextId}`
