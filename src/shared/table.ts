// Il tavolo di gioco di Stella: una partita è una lista di azioni. Lo stato del tavolo si ottiene
// applicandole in ordine allo stato iniziale; la stessa lista sarà il log, l'annulla e ciò che
// viaggia in rete. Qui c'è solo il modello, senza disegno né file: le misure in mm vengono dallo
// schema del tavolo (```setup) e le calcola chi prepara la partita (renderer/src/table/start.ts).

import { applyTurn, type TableFlow, type TurnOp, type TurnState } from './tableTurns'

/** Una carta del progetto: set e riga, da 1 */
export interface TableCard {
  /**
   * Il set del progetto; un pezzo generico (fuori dal progetto) comincia con `@`: `@cube:red`,
   * `@pawn:#2f6fde`, `@d6:white` (row = numero della faccia), `@counter`
   */
  set: string
  row: number
}

/** Le forme dei pezzi generici */
export const GENERIC_SHAPES = ['pawn', 'meeple', 'cube', 'disc'] as const
export type GenericShape = (typeof GENERIC_SHAPES)[number]
/** I colori dei pezzi generici */
export const PIECE_COLORS = [
  '#d64541',
  '#2f6fde',
  '#2e9e5b',
  '#f2c230',
  '#ef7d2d',
  '#8e5bc8',
  '#2b2b2b',
  '#f4f4f4'
]

/** I colori che si propongono ai giocatori, finché l'amministratore non ne sceglie altri */
export const SEAT_COLORS = [
  '#d64541',
  '#2f6fde',
  '#2e9e5b',
  '#f2c230',
  '#ef7d2d',
  '#8e5bc8',
  '#1fa3a3',
  '#e05a9c',
  '#8d6e4f',
  '#6b7380'
]

/** Il nome di ogni colore della tavolozza, per i testi */
export const PIECE_COLOR_NAMES: Record<string, string> = {
  '#d64541': 'red',
  '#2f6fde': 'blue',
  '#2e9e5b': 'green',
  '#f2c230': 'yellow',
  '#ef7d2d': 'orange',
  '#8e5bc8': 'purple',
  '#2b2b2b': 'black',
  '#f4f4f4': 'white'
}

/** Dadi generici: facce con i numeri */
export const GENERIC_DICE = ['d4', 'd6', 'd8', 'd10', 'd12', 'd20'] as const

/** Un pezzo generico: la forma (o il dado) e il colore; null per le carte del progetto */
export function genericOf(c: TableCard): { shape: string; color: string } | null {
  if (!c.set.startsWith('@')) return null
  const [shape, color = ''] = c.set.slice(1).split(':')
  return { shape, color }
}

/** Le facce di un dado generico dN, in un colore */
export const genericDieFaces = (sides: number, color: string): TableCard[] =>
  Array.from({ length: sides }, (_, k) => ({ set: `@d${sides}:${color}`, row: k + 1 }))

/**
 * Un oggetto sul tavolo: una carta sola, una pila (mazzo) o una riserva di pezzi uguali, da cui
 * se ne prende uno alla volta
 */
/** La misura più piccola di un segnalino di testo (mm) */
export const NOTE_MIN = 8
/** La misura più piccola di un pezzo generico ridimensionato (mm) */
export const PIECE_MIN = 4

/**
 * Si può ridimensionare sul tavolo: i segnalini di testo (liberamente) e, in proporzione, i pezzi
 * che non vengono dal progetto (pedine, cubetti, segnalini numerici, dadi e le loro riserve)
 */
export const resizable = (p: TablePiece): boolean =>
  !p.zone &&
  !p.locked &&
  (p.kind === 'note' ||
    p.kind === 'counter' ||
    p.kind === 'die' ||
    ((p.kind === 'card' || p.kind === 'supply') &&
      p.cards.length > 0 &&
      p.cards.every((c) => c.set.startsWith('@'))))

export type PieceKind = 'card' | 'deck' | 'supply' | 'die' | 'counter' | 'bag' | 'note'

export interface TablePiece {
  id: string
  kind: PieceKind
  /** Le carte, dal fondo alla cima: una sola per 'card' e per 'supply' (il pezzo della riserva) */
  cards: TableCard[]
  /** Nome dello schema (name=), per i mazzi da cui si pesca all'inizio */
  name?: string
  /** Pezzi rimasti in una riserva; null = senza fine */
  count?: number | null
  /** Fuori dal tavolo, in un'area nascosta di un giocatore (mano…): `hand:<posto>:<area>` */
  zone?: string
  /** Bloccato (L): non si sposta, né da solo né portato da ciò su cui sta */
  locked?: boolean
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
  /** Dado: l'indice della faccia in alto (in `cards`); segnalino: il numero */
  value?: number
  /**
   * Sacchetto: le misure dei pezzi dentro (come `cards`, dal fondo alla cima); il sacchetto è
   * grande `w` x `h` e si disegna da sé, con il colore `color`
   */
  sizes?: { w: number; h: number }[]
  color?: string
  /** Sacchetto: si pesca in ordine (l'ultimo entrato) invece che a caso */
  ordered?: boolean
  /** Segnalino di testo: quello che c'è scritto */
  text?: string
  /** Mazzo, carta o riserva: ciò che ci si lascia sopra entra nella pila (se no solo con G o B) */
  stack?: boolean
  /** Segnalino: mostra il punteggio totale del giocatore della sua area (non il suo numero) */
  score?: boolean
  /** Segnalino nascosto (`counter … hidden`): le automazioni lo usano, sul tavolo non si vede */
  hidden?: boolean
}

/** Misura di un sacchetto sul tavolo, in mm */
export const BAG_SIZE = 28
/** Il colore di base di un sacchetto */
export const BAG_COLOR = '#8a6d4b'
/** Come si disegna un sacchetto: un pezzo generico `@bag:<colore>` */
export const bagCard = (color?: string): TableCard => ({
  set: `@bag:${color || BAG_COLOR}`,
  row: 1
})

export interface TableState {
  /** In ordine di disegno: l'ultimo sta sopra */
  pieces: TablePiece[]
  /** Numero del prossimo oggetto creato (carte prese da un mazzo) */
  nextId: number
  /** Le aree private che chi le possiede ha mostrato agli altri: `private:<area>:<posto>` */
  revealed?: string[]
  /** Il testo scritto nelle caselle scrivibili: `<area>:<posto o c>:<griglia>:<r>,<c>` → testo */
  writes?: Record<string, string>
  /** La struttura dei turni dello schema, copiata all'inizio della partita */
  flow?: TableFlow
  /** Quanti giocatori al tavolo, per i turni */
  players?: number
  /** A che punto è la partita; manca finché non la si inizia */
  turn?: TurnState
  /** Le aree del tavolo, se qualcuna cresce (`area … grow`): misura e spostamento di ognuna */
  areas?: TableAreaBox[]
  /** I punteggi scritti a mano: `<etichetta>:<posto>` → numero (vedi tableScore.ts) */
  scores?: Record<string, number>
  /** Dove stavano i pezzi quando è iniziato il passo in corso (per `if placed @posto`) */
  mark?: Record<string, { x: number; y: number; zone?: string }>
  /** Lo stesso all'inizio del turno, della fase, del giro e della partita (`since=turn`…) */
  marks?: Partial<
    Record<
      'turn' | 'phase' | 'round' | 'game',
      Record<string, { x: number; y: number; zone?: string }>
    >
  >
}

/** Un'area del tavolo com'è adesso, in mm */
export interface TableAreaBox {
  x: number
  y: number
  w: number
  h: number
  /** La fila: le aree di una fila stanno una accanto all'altra (i posti di un'area) */
  row: number
  /** Si allarga attorno ai pezzi lasciati sul suo bordo */
  grow: boolean
  /** Di quanto si è spostata dalla posizione iniziale (spinta da un'area cresciuta) */
  dx: number
  dy: number
}

/** Dove va un pezzo trovato cercando: centro, e rotazione o faccia imposte da una casella */
export interface SearchPlace {
  x: number
  y: number
  rotate?: number
  faceUp?: boolean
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
  /** `rotate`: la casella dove si posa ha la rotazione bloccata */
  (
    | { type: 'move'; id: string; x: number; y: number; rotate?: number }
    /** Più oggetti spostati insieme dello stesso tratto; `id` è quello afferrato */
    | { type: 'moveGroup'; id: string; ids: string[]; dx: number; dy: number }
    /** Più oggetti messi ognuno al suo posto (disposti in file); `id` è il primo */
    | { type: 'arrange'; id: string; places: { id: string; x: number; y: number }[] }
    | { type: 'flip'; id: string }
    | { type: 'rotate'; id: string; deg: number }
    /** La carta in cima a un mazzo diventa un oggetto a sé, in x, y */
    | { type: 'take'; id: string; x: number; y: number; pick?: number }
    /** Il mazzo nell'ordine nuovo: indici delle carte di prima (così il replay non tira a sorte) */
    | { type: 'shuffle'; id: string; order: number[] }
    /** Sopra tutti gli altri oggetti, anche quelli più piccoli */
    | { type: 'raise'; id: string }
    /** Sotto tutti gli altri oggetti */
    | { type: 'lower'; id: string }
    /**
     * Una carta posata su un mazzo va in cima; su una carta uguale di misura forma un mazzo; su
     * una riserva dello stesso pezzo ci torna dentro; con `bottom` la carta va in fondo al mazzo
     */
    | { type: 'stack'; id: string; onto: string; bottom?: boolean }
    /** Blocca o sblocca l'oggetto */
    | { type: 'lock'; id: string; locked: boolean }
    /**
     * Più carte e mazzi della stessa misura riuniti in un mazzo (G, come in Tabletop Simulator):
     * resta al posto di `id`, con la sua faccia; gli altri vanno sopra nell'ordine dei livelli
     */
    | { type: 'group'; id: string; ids: string[] }
    /** Un oggetto nuovo preso dal vassoio dei componenti, con l'id che avrà */
    | { type: 'spawn'; id: string; piece: Omit<TablePiece, 'id'> }
    /** Nella mano (o in un'altra area nascosta) di un giocatore, in fondo; la carta si vede di fronte */
    | { type: 'stow'; id: string; zone: string; index?: number }
    /** Le prime `n` carte di un mazzo (o pezzi di una riserva, o la carta sola) nella mano */
    | { type: 'draw'; id: string; zone: string; count: number; picks?: number[] }
    /**
     * Cerca in un mazzo, un sacchetto o una riserva: i pezzi scelti (indici in `cards` di prima,
     * dal fondo alla cima; per una riserva tanti 0 quanti pezzi) escono scoperti o coperti, sul
     * tavolo ognuno al suo posto (`places`, nello stesso ordine) o nella mano `zone`
     */
    | {
        type: 'search'
        id: string
        picks: number[]
        faceUp: boolean
        places?: SearchPlace[]
        zone?: string
      }
    /** Un sacchetto da cui si pesca in ordine (l'ultimo messo) o a caso */
    | { type: 'bagOrder'; id: string; ordered: boolean }
    /** Ciò che si lascia sulla pila ci entra da solo (o no) */
    | { type: 'stackable'; id: string; on: boolean }
    /** Quanti pezzi ha una riserva (null = senza fine) */
    | { type: 'limit'; id: string; count: number | null }
    /**
     * Un dado tirato: la faccia uscita, scelta da chi tira (così il replay non tira a sorte);
     * con `set` la faccia è stata messa a mano
     */
    | { type: 'roll'; id: string; value: number; set?: boolean }
    /**
     * Qualcuno guarda la faccia nascosta di una carta coperta (Maiusc): non cambia niente, ma resta
     * nel registro e gli altri vedono l'occhio sulla carta
     */
    | { type: 'peek'; id: string }
    /** Il numero nuovo di un segnalino (contatore) */
    | { type: 'count'; id: string; value: number }
    /** Un'area privata (`id` = `private:<area>:<posto>`) mostrata agli altri o nascosta di nuovo */
    | { type: 'reveal'; id: string; shown: boolean }
    /** L'oggetto esce dal tavolo (eliminato) */
    | { type: 'remove'; id: string }
    /** Un segnalino di testo con una misura nuova (mm) e il centro nuovo */
    | { type: 'resize'; id: string; w: number; h: number; x: number; y: number }
    /**
     * Una nota di chi prova il gioco, legata a questo momento della partita: privata (la vedono chi
     * l'ha scritta e gli amministratori) o condivisa con il tavolo. Non cambia il tavolo; `id` vuoto
     */
    | { type: 'note'; id: string; text: string; shared: boolean }
    /**
     * Le risposte di un posto alle domande di fine partita (`question` del tavolo), nell'ordine
     * delle domande; non cambia il tavolo. `id` vuoto
     */
    | { type: 'feedback'; id: string; seat: number; answers: FeedbackAnswer[]; contact?: string }
    /** Il testo di un segnalino di testo (`id` del pezzo) o di una casella scrivibile (la sua chiave) */
    | {
        type: 'write'
        id: string
        text: string
        /** La chiave di prima della stessa casella (id del livello): la scritta passa alla nuova */
        was?: string
      }
    /** Un punteggio scritto a mano: `id` = `<etichetta>:<posto>`; null lo cancella */
    | { type: 'score'; id: string; value: number | null }
    /** Turni e fasi: inizio, passo, fine turno, passo, fatto, correzione; `id` vuoto */
    | ({ type: 'turn'; id: string } & TurnOp)
    /**
     * Le carte di più pezzi riunite coperte in un mazzo con quel nome, in x, y, nell'ordine dato
     * (gli scarti rimescolati nel mazzo); un altro pezzo con lo stesso nome lo perde
     */
    | {
        type: 'gather'
        id: string
        name: string
        ids: string[]
        x: number
        y: number
        order: number[]
      }
    /** Un'automazione: le mosse che ha fatto, gli avvisi mostrati a tutti e le righe del log */
    | {
        type: 'auto'
        id: string
        name: string
        steps: TableActionBody[]
        /** Fatta partire da un pulsante (si annulla da sola, non con la mossa prima) */
        button?: boolean
        /**
         * Le mosse di un bot (`name` è il suo posto): la regola del profilo che le ha decise. Nel log
         * sono mosse del giocatore, la regola va solo nel registro .jsonl
         */
        bot?: string
        messages?: string[]
        logs?: string[]
      }
  )

export type TableActionType = TableAction['type']

/** Un'azione senza numero, ora e autore: quello che chiede chi gioca */
/** Una risposta del modulo di fine partita: un numero della scala, una scelta, un testo, o niente */
export type FeedbackAnswer = number | string | null

/** Una mossa che non tocca il tavolo: una nota o le risposte di fine partita */
export const isRemark = (a: { type: string }): boolean => a.type === 'note' || a.type === 'feedback'

export type TableActionBody = TableAction extends infer A
  ? A extends TableAction
    ? Omit<A, 'n' | 'at' | 'by'>
    : never
  : never

/** Come sta un oggetto nello schema, prima che la partita lo prepari */
export interface PieceInit {
  kind: PieceKind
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
  name?: string
  /**
   * Mazzi e sacchetti: non mescolati, nell'ordine scritto con il primo in cima; un sacchetto in
   * ordine dà sempre quello in cima
   */
  ordered?: boolean
  /** Ciò che ci si lascia sopra entra nella pila (stack=yes) */
  stack?: boolean
  /** Bloccato fin dall'inizio: non si sposta a mano (un tabellone con una griglia sopra) */
  locked?: boolean
  /** Segnalino che mostra il punteggio totale (`counter … score`) */
  score?: boolean
  /** Segnalino nascosto (`counter … hidden`) */
  hidden?: boolean
  /** Solo per le riserve: quanti pezzi, null = senza fine */
  count?: number | null
  /** Solo per i sacchetti: i pezzi dentro, con le loro misure, e il colore */
  contents?: { card: TableCard; w: number; h: number }[]
  color?: string
  /** Dado: tutte le facce (card è quella in alto); segnalino: il numero iniziale */
  faces?: TableCard[]
  value?: number
  /** Segnalino di testo: il testo iniziale */
  text?: string
  /** Mazzo: altri set le cui carte ci si mescolano */
  with?: string[]
  /** Mazzo: per set, le sole righe (da 1) che prende; un set assente le prende tutte */
  rows?: Record<string, number[]>
  /**
   * Mazzo: una copia intera del set tutta sua (`each`), senza togliere carte agli altri mazzi;
   * in un'area del giocatore ogni posto ha la sua
   */
  own?: boolean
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
      ...(p.label ? { label: p.label } : {}),
      ...(p.name ? { name: p.name } : {}),
      ...(p.stack ? { stack: true } : {}),
      ...(p.locked ? { locked: true } : {}),
      ...(p.score ? { score: true } : {}),
      ...(p.hidden ? { hidden: true } : {})
    }
    if (p.kind === 'card') return { ...base, kind: 'card', cards: [p.card] }
    if (p.kind === 'die') {
      const faces = p.faces?.length ? p.faces : [p.card]
      const at = faces.findIndex((f) => sameCard(f, p.card))
      return { ...base, kind: 'die', cards: faces, value: Math.max(0, at) }
    }
    if (p.kind === 'counter')
      return { ...base, kind: 'counter', cards: [p.card], value: p.value ?? 0 }
    if (p.kind === 'note') return { ...base, kind: 'note', cards: [p.card], text: p.text ?? '' }
    if (p.kind === 'supply')
      return { ...base, kind: 'supply', cards: [p.card], count: p.count ?? null }
    if (p.kind === 'bag') {
      const items = p.contents ?? []
      // mescolato una volta all'inizio: anche quello in ordine resta ripetibile
      const order = p.ordered
        ? items.map((_, k) => items.length - 1 - k)
        : shuffledOrder(items.length, random)
      return {
        ...base,
        kind: 'bag',
        cards: order.map((k) => items[k].card),
        sizes: order.map((k) => ({ w: items[k].w, h: items[k].h })),
        ...(p.color ? { color: p.color } : {}),
        ...(p.ordered ? { ordered: true } : {})
      }
    }
    // ogni mazzo prende dalle carte rimaste del suo set (e degli altri `with`) quelle che gli
    // toccano: tutte, o solo le righe scelte; quelle prese non vanno ai mazzi dopo
    const all: TableCard[] = []
    for (const set of [p.card.set, ...(p.with ?? [])]) {
      // `each`: le carte vengono da una copia nuova del set, non da quelle rimaste
      const left = p.own ? [...copies(set)] : pool(set)
      const only = p.rows?.[set]
      const keep: TableCard[] = []
      for (const c of left) (!only || only.includes(c.row) ? all : keep).push(c)
      left.splice(0, left.length, ...keep)
    }
    const cards = p.ordered
      ? [...all].reverse()
      : shuffledOrder(all.length, random).map((k) => all[k])
    return { ...base, kind: cards.length === 1 ? 'card' : 'deck', cards }
  })
  return {
    pieces: pieces.filter((p) => p.cards.length > 0 || p.kind === 'bag'),
    nextId: inits.length + 1
  }
}

/** L'oggetto con questo id, o undefined */
export const pieceById = (s: TableState, id: string): TablePiece | undefined =>
  s.pieces.find((p) => p.id === id)

/** La carta in cima, quella che si vede */
export const topCard = (p: TablePiece): TableCard =>
  p.kind === 'bag'
    ? bagCard(p.color)
    : p.kind === 'die'
      ? (p.cards[p.value ?? 0] ?? p.cards[0])
      : p.cards[p.cards.length - 1]

/** Cosa c'è in un sacchetto, raccolto per tipo nell'ordine in cui compare la prima volta */
export function bagContents(p: TablePiece): { set: string; row: number; count: number }[] {
  const out: { set: string; row: number; count: number }[] = []
  for (const c of [...p.cards].reverse()) {
    const same = out.find((x) => x.set === c.set && x.row === c.row)
    if (same) same.count++
    else out.push({ set: c.set, row: c.row, count: 1 })
  }
  return out
}

/** Si può girare, mescolare, impilare: carte, mazzi e riserve; i dadi e i segnalini no */
const cardLike = (p: TablePiece): boolean =>
  p.kind !== 'die' && p.kind !== 'counter' && p.kind !== 'bag'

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
  if (p.zone) return []
  return s.pieces.filter(
    (q, k) => k > i && !q.zone && !q.locked && area(q) < area(p) && centerOn(q, p)
  )
}

/**
 * Rimette p nell'ordine di disegno: sopra gli altri, ma sotto gli oggetti più piccoli su cui è
 * stato appoggiato (un token resta visibile anche se ci si posa sopra una carta). `carried` sono
 * gli oggetti che p porta con sé, già spostati: restano sopra di lui nel loro ordine.
 */
function place(s: TableState, p: TablePiece, carried: TablePiece[] = []): TableState {
  const moving = new Set([p.id, ...carried.map((q) => q.id)])
  const others = s.pieces.filter((q) => !moving.has(q.id))
  const above = others.filter((q) => !q.zone && area(q) < area(p) && centerOn(q, p))
  const below = others.filter((q) => !above.includes(q))
  return { ...s, pieces: [...below, p, ...carried, ...above] }
}

/**
 * Sposta insieme gli oggetti `ids` e quelli appoggiati su di loro. Il gruppo va sopra gli altri,
 * nel suo ordine, ma sotto gli oggetti più piccoli su cui è stato posato.
 */
export function moveGroup(s: TableState, ids: string[], dx: number, dy: number): TableState {
  return moveEach(
    s,
    s.pieces.filter((p) => ids.includes(p.id)).map((p) => ({ id: p.id, x: p.x + dx, y: p.y + dy }))
  )
}

/**
 * Mette ogni oggetto al suo posto; quelli appoggiati sopra seguono il loro. Il gruppo va sopra
 * gli altri, ma sotto gli oggetti più piccoli su cui è stato posato.
 */
export function moveEach(
  s: TableState,
  places: { id: string; x: number; y: number }[]
): TableState {
  const delta = new Map<string, { dx: number; dy: number }>()
  for (const m of places) {
    const p = s.pieces.find((q) => q.id === m.id)
    if (p && !p.locked) delta.set(p.id, { dx: m.x - p.x, dy: m.y - p.y })
  }
  if (!delta.size) return s
  // quelli appoggiati seguono l'oggetto sotto, se non hanno un posto loro
  for (const [id, d] of [...delta]) {
    const p = s.pieces.find((q) => q.id === id)!
    for (const q of riders(s, p)) if (!delta.has(q.id)) delta.set(q.id, d)
  }
  const moving = new Set(delta.keys())
  const pieces = s.pieces.map((p) => {
    const d = delta.get(p.id)
    return d ? { ...p, x: p.x + d.dx, y: p.y + d.dy } : p
  })
  const group = pieces.filter((p) => moving.has(p.id))
  const others = pieces.filter((p) => !moving.has(p.id))
  const above = others.filter(
    (q) => !q.zone && group.some((p) => area(q) < area(p) && centerOn(q, p))
  )
  const below = others.filter((q) => !above.includes(q))
  return { ...s, pieces: [...below, ...group, ...above] }
}

/** Lo stato dopo l'azione; un'azione su un oggetto che non c'è non cambia niente */
export function applyAction(s: TableState, a: TableAction): TableState {
  const next = applyOne(s, a)
  return next.areas && next !== s && a.type !== 'auto' ? growAreas(s, next) : next
}

/** Spazio tra le aree, in mm (come nella disposizione iniziale del tavolo) */
const AREA_GAP = 30
/** Quanto fuori dal bordo un pezzo conta ancora come lasciato nell'area, in mm */
const GROW_REACH = 10
/** Il margine tra i pezzi e il bordo di un'area cresciuta, in mm */
const GROW_PAD = 4

/**
 * Larghezza e altezza del riquadro di un pezzo w×h ruotato di deg gradi: a 90° si scambiano, a
 * un angolo qualsiasi (con `rotation 60` nello schema) è il riquadro che contiene il pezzo girato
 */
export function rotatedSize(w: number, h: number, deg: number): { w: number; h: number } {
  const r = (((deg % 360) + 360) % 360) % 180
  if (r === 0) return { w, h }
  if (r === 90) return { w: h, h: w }
  const a = (r * Math.PI) / 180
  const c = Math.abs(Math.cos(a))
  const s = Math.abs(Math.sin(a))
  return { w: w * c + h * s, h: w * s + h * c }
}

/** Il riquadro di un pezzo sul tavolo, tenendo conto di quanto è ruotato */
function pieceBox(p: TablePiece): { x: number; y: number; w: number; h: number } {
  const { w, h } = rotatedSize(p.w, p.h, p.rotate)
  return { x: p.x - w / 2, y: p.y - h / 2, w, h }
}

const inside = (a: TableAreaBox, x: number, y: number): boolean =>
  x >= a.x && x <= a.x + a.w && y >= a.y && y <= a.y + a.h

/**
 * Le aree che crescono si allargano attorno ai pezzi spostati o arrivati sul loro bordo; le aree
 * che finirebbero sotto si spostano (con i loro pezzi) per lasciare lo spazio tra le aree
 */
export function growAreas(before: TableState, s: TableState): TableState {
  if (!s.areas?.some((a) => a.grow)) return s
  const old = new Map(before.pieces.map((p) => [p.id, p]))
  const moved = s.pieces.filter((p) => {
    if (p.zone) return false
    const o = old.get(p.id)
    return !o || o.x !== p.x || o.y !== p.y || o.rotate !== p.rotate || !!o.zone
  })
  if (!moved.length) return s
  let areas = s.areas.map((a) => ({ ...a }))
  let pieces = s.pieces
  for (const p of moved) {
    const now = pieces.find((q) => q.id === p.id)
    if (!now || now.zone) continue
    const b = pieceBox(now)
    // l'area dove sta il centro; se no una che cresce e che il pezzo tocca col bordo
    const home = areas.findIndex((a) => inside(a, now.x, now.y))
    const i =
      home >= 0
        ? areas[home].grow
          ? home
          : -1
        : areas.findIndex(
            (a) =>
              a.grow &&
              b.x < a.x + a.w + GROW_REACH &&
              b.x + b.w > a.x - GROW_REACH &&
              b.y < a.y + a.h + GROW_REACH &&
              b.y + b.h > a.y - GROW_REACH
          )
    if (i < 0) continue
    const a = areas[i]
    const x1 = Math.min(a.x, b.x - GROW_PAD)
    const y1 = Math.min(a.y, b.y - GROW_PAD)
    const x2 = Math.max(a.x + a.w, b.x + b.w + GROW_PAD)
    const y2 = Math.max(a.y + a.h, b.y + b.h + GROW_PAD)
    if (x1 === a.x && y1 === a.y && x2 === a.x + a.w && y2 === a.y + a.h) continue
    const grown = { ...a, x: x1, y: y1, w: x2 - x1, h: y2 - y1 }
    // chi spostare e di quanto: le file sopra e sotto, le aree accanto nella stessa fila
    const shift = areas.map(() => ({ dx: 0, dy: 0 }))
    const boxes = areas.map((x, k) => (k === i ? grown : { ...x }))
    const rows = [...new Set(boxes.map((x) => x.row))].sort((m, n) => m - n)
    const ri = rows.indexOf(a.row)
    const move = (k: number, dx: number, dy: number): void => {
      boxes[k].x += dx
      boxes[k].y += dy
      shift[k].dx += dx
      shift[k].dy += dy
    }
    const top = (r: number): number => Math.min(...boxes.filter((x) => x.row === r).map((x) => x.y))
    const bottom = (r: number): number =>
      Math.max(...boxes.filter((x) => x.row === r).map((x) => x.y + x.h))
    for (let k = ri + 1; k < rows.length; k++) {
      const need = bottom(rows[k - 1]) + AREA_GAP - top(rows[k])
      if (need > 0) boxes.forEach((x, j) => x.row === rows[k] && move(j, 0, need))
    }
    for (let k = ri - 1; k >= 0; k--) {
      const need = bottom(rows[k]) + AREA_GAP - top(rows[k + 1])
      if (need > 0) boxes.forEach((x, j) => x.row === rows[k] && move(j, 0, -need))
    }
    const same = boxes
      .map((x, j) => ({ x, j }))
      .filter((e) => e.x.row === a.row)
      .sort((m, n) => m.x.x - n.x.x)
    const at = same.findIndex((e) => e.j === i)
    for (let k = at + 1; k < same.length; k++) {
      const prev = same[k - 1].x
      const need = prev.x + prev.w + AREA_GAP - same[k].x.x
      if (need > 0) move(same[k].j, need, 0)
    }
    for (let k = at - 1; k >= 0; k--) {
      const next = same[k + 1].x
      const need = same[k].x.x + same[k].x.w + AREA_GAP - next.x
      if (need > 0) move(same[k].j, -need, 0)
    }
    // i pezzi delle aree spostate vanno con loro (non quelli che stanno nell'area cresciuta)
    pieces = pieces.map((q) => {
      if (q.zone || inside(grown, q.x, q.y)) return q
      const k = areas.findIndex((x) => inside(x, q.x, q.y))
      if (k < 0 || (!shift[k].dx && !shift[k].dy)) return q
      return { ...q, x: q.x + shift[k].dx, y: q.y + shift[k].dy }
    })
    areas = boxes.map((x, k) => ({
      ...x,
      dx: areas[k].dx + shift[k].dx,
      dy: areas[k].dy + shift[k].dy
    }))
  }
  return { ...s, pieces, areas }
}

function applyOne(s: TableState, a: TableAction): TableState {
  if (isRemark(a)) return s
  if (a.type === 'auto')
    return a.steps.reduce<TableState>(
      (x, b) => applyAction(x, { ...b, n: a.n, at: a.at, by: a.by } as TableAction),
      s
    )
  if (a.type === 'gather') {
    const gone = new Set(a.ids)
    const piles = s.pieces.filter(
      (p) => gone.has(p.id) && !p.zone && (p.kind === 'card' || p.kind === 'deck')
    )
    if (!piles.length) return s
    // coperte: una pila scoperta si gira, e la sua carta in cima va in fondo
    const cards = piles.flatMap((p) => (p.faceUp ? [...p.cards].reverse() : p.cards))
    if (a.order.length !== cards.length) return s
    const first = piles[0]
    const deck: TablePiece = {
      id: `p${s.nextId}`,
      kind: cards.length > 1 ? 'deck' : 'card',
      cards: a.order.map((k) => cards[k]),
      name: a.name,
      x: a.x,
      y: a.y,
      w: first.w,
      h: first.h,
      rotate: 0,
      faceUp: false,
      ...(first.scale !== undefined ? { scale: first.scale } : {})
    }
    const rest = s.pieces
      .filter((p) => !piles.includes(p))
      .map((p) => {
        if (p.name !== a.name) return p
        const q = { ...p }
        delete q.name
        return q
      })
    return { ...s, pieces: [deck, ...rest], nextId: s.nextId + 1 }
  }
  if (a.type === 'turn') {
    if (!s.flow) return s
    const turn = applyTurn(s.flow, s.players ?? 1, s.turn, a)
    if (turn === s.turn) return s
    const was = s.turn
    // un passo nuovo (o un altro giocatore): ci si segna dove stanno i pezzi
    const moved =
      !was ||
      !turn ||
      was.round !== turn.round ||
      was.phase !== turn.phase ||
      was.step !== turn.step ||
      was.active !== turn.active
    if (!moved) return { ...s, turn }
    const mark: NonNullable<TableState['mark']> = {}
    for (const p of s.pieces)
      mark[p.id] = p.zone ? { x: p.x, y: p.y, zone: p.zone } : { x: p.x, y: p.y }
    // e per il turno, la fase e il giro, quando cominciano
    const newRound = !was || !turn || was.round !== turn.round
    const newPhase = newRound || was.phase !== turn.phase
    const newTurn = newPhase || was.active !== turn.active
    const marks = {
      ...s.marks,
      ...(newTurn ? { turn: mark } : {}),
      ...(newPhase ? { phase: mark } : {}),
      ...(newRound ? { round: mark } : {}),
      ...(!was ? { game: mark } : {})
    }
    return { ...s, turn, mark, marks }
  }
  if (a.type === 'score') {
    const scores = { ...s.scores }
    if (a.value === null || !Number.isFinite(a.value)) delete scores[a.id]
    else scores[a.id] = a.value
    return { ...s, scores }
  }
  if (a.type === 'reveal') {
    const now = (s.revealed ?? []).filter((k) => k !== a.id)
    return { ...s, revealed: a.shown ? [...now, a.id] : now }
  }
  if (a.type === 'write') {
    const p = pieceById(s, a.id)
    // un segnalino di testo tiene appunti più lunghi di una casella
    const text = a.text.slice(0, p?.kind === 'note' ? 1000 : 200)
    if (p)
      return p.kind === 'note'
        ? { ...s, pieces: s.pieces.map((q) => (q.id === p.id ? { ...p, text } : q)) }
        : s
    const writes = { ...s.writes }
    if (text) writes[a.id] = text
    else delete writes[a.id]
    if (a.was && a.was !== a.id) delete writes[a.was]
    return { ...s, writes }
  }
  const moved = applyPieceAction(s, a)
  // alcune azioni rifanno lo stato da capo (pezzi e numero): turni e struttura restano
  const next =
    moved === s || (moved.flow === s.flow && moved.turn === s.turn && moved.areas === s.areas)
      ? moved
      : {
          ...moved,
          ...(s.areas && !moved.areas ? { areas: s.areas } : {}),
          ...(s.flow ? { flow: s.flow } : {}),
          ...(s.players !== undefined ? { players: s.players } : {}),
          ...(s.turn ? { turn: s.turn } : {}),
          ...(s.scores ? { scores: s.scores } : {})
        }
  // le azioni sui pezzi non toccano aree mostrate e caselle scritte
  if (next === s) return next
  let writes = s.writes
  // il foglio preso da una riserva si porta via quello che c'era scritto sopra
  const from = a.type === 'take' ? pieceById(s, a.id) : undefined
  if (from?.kind === 'supply' && writes && next.nextId > s.nextId) {
    const old = `card:${from.id}:`
    const to = `card:p${s.nextId}:`
    writes = Object.fromEntries(
      Object.entries(writes).map(([k, v]) => [k.startsWith(old) ? to + k.slice(old.length) : k, v])
    )
  }
  if (next.revealed === s.revealed && next.writes === writes) return next
  return {
    ...next,
    ...(s.revealed ? { revealed: s.revealed } : {}),
    ...(writes ? { writes } : {})
  }
}

function applyPieceAction(s: TableState, a: TableAction): TableState {
  if (
    a.type === 'reveal' ||
    a.type === 'write' ||
    a.type === 'score' ||
    a.type === 'note' ||
    a.type === 'feedback' ||
    a.type === 'turn' ||
    a.type === 'gather' ||
    a.type === 'auto'
  )
    return s
  if (a.type === 'spawn') {
    if (s.pieces.some((p) => p.id === a.id)) return s
    const n = Number(a.id.replace(/^p/, ''))
    return {
      pieces: [...s.pieces, { ...a.piece, id: a.id }],
      nextId: Number.isFinite(n) ? Math.max(s.nextId, n + 1) : s.nextId
    }
  }
  const i = s.pieces.findIndex((p) => p.id === a.id)
  if (i < 0) return s
  const p = s.pieces[i]
  const rest = s.pieces.filter((_, k) => k !== i)
  switch (a.type) {
    case 'move': {
      if (p.locked) return s
      // chi sta sopra si sposta con lui
      const dx = a.x - p.x
      const dy = a.y - p.y
      const carried = riders(s, p).map((q) => ({ ...q, x: q.x + dx, y: q.y + dy }))
      const byId = new Map(carried.map((q) => [q.id, q]))
      const moved = { ...s, pieces: s.pieces.map((q) => byId.get(q.id) ?? q) }
      // dalla mano al tavolo: la carta esce con la rotazione che aveva in mano
      const free: TablePiece = { ...p }
      delete free.zone
      const rotate = a.rotate ?? p.rotate
      return place(moved, { ...free, x: a.x, y: a.y, rotate }, carried)
    }
    case 'peek':
      return s
    case 'roll':
      if (p.kind !== 'die' || a.value < 0 || a.value >= p.cards.length) return s
      return place(s, { ...p, value: a.value })
    case 'stackable': {
      const q: TablePiece = { ...p }
      if (a.on) q.stack = true
      else delete q.stack
      return { ...s, pieces: s.pieces.map((x) => (x.id === p.id ? q : x)) }
    }
    case 'bagOrder': {
      if (p.kind !== 'bag') return s
      const q: TablePiece = { ...p }
      if (a.ordered) q.ordered = true
      else delete q.ordered
      return { ...s, pieces: s.pieces.map((x) => (x.id === p.id ? q : x)) }
    }
    case 'limit': {
      if (p.kind !== 'supply') return s
      const count = a.count === null ? null : Math.floor(a.count)
      if (count !== null && !(count >= 1)) return s
      return { ...s, pieces: s.pieces.map((q) => (q.id === p.id ? { ...p, count } : q)) }
    }
    case 'remove':
      return p.locked ? s : { ...s, pieces: rest }
    case 'resize': {
      if (!resizable(p)) return s
      const min = p.kind === 'note' ? NOTE_MIN : PIECE_MIN
      let w = Math.round(Math.min(400, Math.max(min, a.w)) * 10) / 10
      let h = Math.round(Math.min(400, Math.max(min, a.h)) * 10) / 10
      if (![w, h, a.x, a.y].every(Number.isFinite)) return s
      if (p.kind === 'note')
        return {
          ...s,
          pieces: s.pieces.map((q) => (q.id === p.id ? { ...p, w, h, x: a.x, y: a.y } : q))
        }
      // gli altri pezzi tengono la forma: conta il lato che cresce di più
      const k = Math.max(w / p.w, h / p.h)
      w = Math.round(p.w * k * 10) / 10
      h = Math.round(p.h * k * 10) / 10
      const scale = Math.round((p.scale ?? 1) * k * 100) / 100
      const next: TablePiece = { ...p, w, h, x: a.x, y: a.y, scale }
      if (scale === 1) delete next.scale
      return { ...s, pieces: s.pieces.map((q) => (q.id === p.id ? next : q)) }
    }
    case 'count':
      if (p.kind !== 'counter' || !Number.isFinite(a.value)) return s
      return { ...s, pieces: s.pieces.map((q) => (q.id === p.id ? { ...p, value: a.value } : q)) }
    case 'flip':
      if (!cardLike(p)) return s
      // girare una pila la capovolge: la carta in fondo va in cima
      {
        const q = { ...p, faceUp: !p.faceUp, cards: [...p.cards].reverse() }
        // in mano la carta resta al suo posto
        if (p.zone) return { ...s, pieces: s.pieces.map((x) => (x.id === p.id ? q : x)) }
        return place(s, q)
      }
    case 'rotate': {
      const q = { ...p, rotate: (((p.rotate + a.deg) % 360) + 360) % 360 }
      // in mano la carta resta al suo posto
      if (p.zone) return { ...s, pieces: s.pieces.map((x) => (x.id === p.id ? q : x)) }
      return place(s, q)
    }
    case 'shuffle': {
      if (p.kind === 'bag' && a.order.length === p.cards.length)
        return {
          ...s,
          pieces: s.pieces.map((x) =>
            x.id === p.id
              ? {
                  ...p,
                  cards: a.order.map((k) => p.cards[k]),
                  sizes: a.order.map((k) => p.sizes?.[k] ?? { w: p.w, h: p.h })
                }
              : x
          )
        }
      if (!cardLike(p) || a.order.length !== p.cards.length) return s
      return place(s, { ...p, cards: a.order.map((k) => p.cards[k]) })
    }
    case 'moveGroup':
      return moveGroup(s, a.ids, a.dx, a.dy)
    case 'arrange':
      return moveEach(s, a.places)
    case 'stack': {
      const o = pieceById(s, a.onto)
      if (!o || o.id === p.id || o.zone || p.locked) return s
      if (o.kind === 'bag') {
        // nel sacchetto entra un pezzo o un mazzo intero, con le sue misure
        if (p.kind !== 'card' && p.kind !== 'deck') return s
        const bag: TablePiece = {
          ...o,
          cards: [...o.cards, ...p.cards],
          sizes: [...(o.sizes ?? []), ...p.cards.map(() => ({ w: p.w, h: p.h }))]
        }
        return {
          ...s,
          pieces: s.pieces.filter((q) => q.id !== p.id).map((q) => (q.id === o.id ? bag : q))
        }
      }
      if (p.kind !== 'card') return s
      const card = topCard(p)
      let merged: TablePiece
      if (o.kind === 'supply') {
        if (o.cards[0].set !== card.set || o.cards[0].row !== card.row) return s
        merged = { ...o, count: o.count == null ? null : o.count + 1 }
      } else {
        if (genericOf(card) || !cardLike(o)) return s
        // la carta prende la faccia della pila su cui va
        merged = { ...o, kind: 'deck', cards: a.bottom ? [card, ...o.cards] : [...o.cards, card] }
      }
      return {
        ...s,
        pieces: s.pieces.filter((q) => q.id !== p.id).map((q) => (q.id === o.id ? merged : q))
      }
    }
    case 'group': {
      const fits = (q: TablePiece): boolean =>
        (q.kind === 'card' || q.kind === 'deck') &&
        !genericOf(topCard(q)) &&
        !q.zone &&
        !q.locked &&
        Math.abs(q.w - p.w) < 0.5 &&
        Math.abs(q.h - p.h) < 0.5
      if (!fits(p)) return s
      const others = s.pieces.filter((q) => q.id !== p.id && a.ids.includes(q.id) && fits(q))
      if (!others.length) return s
      // ogni pila entra con le sue carte nello stesso verso del mazzo
      const cards = others.flatMap((q) =>
        q.faceUp === p.faceUp ? q.cards : [...q.cards].reverse()
      )
      const merged: TablePiece = { ...p, kind: 'deck', cards: [...p.cards, ...cards] }
      const gone = new Set(others.map((q) => q.id))
      return place({ ...s, pieces: s.pieces.filter((q) => !gone.has(q.id)) }, merged)
    }
    case 'lock':
      return { ...s, pieces: s.pieces.map((q) => (q.id === p.id ? { ...q, locked: a.locked } : q)) }
    case 'stow': {
      if (p.kind !== 'card' || p.locked) return s
      const same = p.zone === a.zone
      // entrando in mano la carta tiene la faccia che aveva e si raddrizza
      const q: TablePiece = { ...p, zone: a.zone, rotate: same ? p.rotate : 0 }
      // al posto `index` tra le carte della stessa area, o in fondo
      const inZone = rest.filter((x) => x.zone === a.zone)
      const before = a.index !== undefined ? inZone[a.index] : undefined
      if (!before) return { ...s, pieces: [...rest, q] }
      const k = rest.indexOf(before)
      return { ...s, pieces: [...rest.slice(0, k), q, ...rest.slice(k)] }
    }
    case 'draw': {
      let state = s
      for (let k = 0; k < a.count; k++) {
        const d = pieceById(state, a.id)
        if (!d || d.locked) break
        if (d.kind === 'card') {
          state = applyAction(state, { ...a, type: 'stow', id: d.id, zone: a.zone })
          break
        }
        const before = state
        state = applyAction(state, {
          ...a,
          type: 'take',
          id: d.id,
          x: d.x,
          y: d.y,
          ...(a.picks?.[k] !== undefined ? { pick: a.picks[k] } : {})
        })
        if (state === before) {
          // l'ultima carta di un mazzo è ormai una carta sola
          continue
        }
        const taken = state.pieces[state.pieces.length - 1]
        state = applyAction(state, { ...a, type: 'stow', id: taken.id, zone: a.zone })
      }
      return state
    }
    case 'search':
      return searchPieces(s, p, a)
    case 'raise':
      return { ...s, pieces: [...rest, p] }
    case 'lower':
      return { ...s, pieces: [p, ...rest] }
    case 'take': {
      if (p.kind === 'bag') {
        // il pezzo scelto da chi pesca (a caso o l'ultimo entrato); il sacchetto vuoto resta
        if (!p.cards.length) return s
        const k = a.pick ?? p.cards.length - 1
        if (k < 0 || k >= p.cards.length) return s
        const size = p.sizes?.[k] ?? { w: p.w, h: p.h }
        const piece: TablePiece = {
          id: `p${s.nextId}`,
          kind: 'card',
          cards: [p.cards[k]],
          x: a.x,
          y: a.y,
          w: size.w,
          h: size.h,
          rotate: 0,
          faceUp: true
        }
        const bag: TablePiece = {
          ...p,
          cards: p.cards.filter((_, j) => j !== k),
          sizes: (p.sizes ?? []).filter((_, j) => j !== k)
        }
        const pieces = s.pieces.map((q) => (q.id === p.id ? bag : q))
        return { ...s, pieces: [...pieces, piece], nextId: s.nextId + 1 }
      }
      if (p.kind === 'supply') {
        if (p.count === 0) return s
        const count = p.count == null ? null : p.count - 1
        const piece: TablePiece = {
          id: `p${s.nextId}`,
          kind: 'card',
          cards: [p.cards[0]],
          x: a.x,
          y: a.y,
          w: p.w,
          h: p.h,
          rotate: p.rotate,
          faceUp: p.faceUp,
          ...(p.scale !== undefined ? { scale: p.scale } : {})
        }
        // una riserva finita sparisce
        const pieces =
          count === 0 ? rest : s.pieces.map((q) => (q.id === p.id ? { ...p, count } : q))
        return { ...s, pieces: [...pieces, piece], nextId: s.nextId + 1 }
      }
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
      return { ...s, pieces: [...pieces, taken], nextId: s.nextId + 1 }
    }
  }
}

/** Si può cercare dentro l'oggetto: un mazzo o un sacchetto non vuoti, una riserva non finita */
export function searchable(p: TablePiece): boolean {
  if (p.zone) return false
  if (p.kind === 'deck' || p.kind === 'bag') return p.cards.length > 0
  return p.kind === 'supply' && p.count !== 0
}

/** La misura di un pezzo dentro l'oggetto in cui si cerca */
export const searchSize = (p: TablePiece, k: number): { w: number; h: number } =>
  p.kind === 'bag' ? (p.sizes?.[k] ?? { w: p.w, h: p.h }) : { w: p.w, h: p.h }

function searchPieces(
  s: TableState,
  p: TablePiece,
  a: Extract<TableAction, { type: 'search' }>
): TableState {
  if (!searchable(p) || !a.picks.length) return s
  if (!a.zone && a.places?.length !== a.picks.length) return s
  const supply = p.kind === 'supply'
  const picks = supply ? a.picks.map(() => 0) : [...new Set(a.picks)]
  if (picks.length !== a.picks.length) return s
  if (!supply && picks.some((k) => !Number.isInteger(k) || k < 0 || k >= p.cards.length)) return s
  if (supply && p.count != null && picks.length > p.count) return s
  let nextId = s.nextId
  const made: TablePiece[] = picks.map((k, i) => {
    const size = searchSize(p, k)
    const at = a.places?.[i]
    return {
      id: `p${nextId++}`,
      kind: 'card',
      cards: [p.cards[supply ? 0 : k]],
      x: at?.x ?? p.x,
      y: at?.y ?? p.y,
      w: size.w,
      h: size.h,
      rotate: a.zone ? 0 : (at?.rotate ?? (p.kind === 'bag' ? 0 : p.rotate)),
      faceUp: a.zone ? a.faceUp : (at?.faceUp ?? a.faceUp),
      ...(p.kind !== 'bag' && p.scale !== undefined ? { scale: p.scale } : {}),
      ...(a.zone ? { zone: a.zone } : {})
    }
  })
  // quello che resta dove si è cercato
  const gone = new Set(picks)
  let source: TablePiece | null
  if (supply) {
    const count = p.count == null ? null : p.count - picks.length
    source = count === 0 ? null : { ...p, count }
  } else {
    const cards = p.cards.filter((_, k) => !gone.has(k))
    if (p.kind === 'bag')
      source = { ...p, cards, sizes: (p.sizes ?? []).filter((_, k) => !gone.has(k)) }
    else if (!cards.length) source = null
    else source = { ...p, cards, kind: cards.length === 1 ? 'card' : 'deck' }
  }
  let state: TableState = {
    ...s,
    pieces: source
      ? s.pieces.map((q) => (q.id === p.id ? source! : q))
      : s.pieces.filter((q) => q.id !== p.id),
    nextId
  }
  for (const q of made)
    state = q.zone ? { ...state, pieces: [...state.pieces, q] } : place(state, q)
  return state
}

/**
 * I centri di `sizes` pezzi disposti a griglia quasi quadrata (colonne = righe, o una in più),
 * attorno al punto `at`, in ordine di lettura; ogni casella è grande quanto il pezzo più grande
 */
export function squarePlaces(
  sizes: { w: number; h: number }[],
  at: { x: number; y: number },
  gap = 3
): { x: number; y: number }[] {
  const n = sizes.length
  if (!n) return []
  const cols = Math.ceil(Math.sqrt(n))
  const rows = Math.ceil(n / cols)
  const w = Math.max(...sizes.map((z) => z.w)) + gap
  const h = Math.max(...sizes.map((z) => z.h)) + gap
  const x0 = at.x - ((cols - 1) * w) / 2
  const y0 = at.y - ((rows - 1) * h) / 2
  return sizes.map((_, i) => ({
    x: Math.round((x0 + (i % cols) * w) * 100) / 100,
    y: Math.round((y0 + Math.floor(i / cols) * h) * 100) / 100
  }))
}

/** Dove va una carta pescata all'inizio della partita (fill) */
export interface DealSpot {
  x: number
  y: number
  rotate: number
  faceUp: boolean
  /** Nella mano di un giocatore (`hand:<posto>:<area>`) invece che sul tavolo */
  zone?: string
}

/**
 * Prepara il tavolo: la carta in cima al mazzo con quel nome va in ogni posto, una per posto, finché
 * ce ne sono. Non è un'azione della partita: fa parte dello stato iniziale.
 */
export function dealFrom(s: TableState, deck: string, spots: DealSpot[]): TableState {
  let state = s
  for (const spot of spots) {
    const i = state.pieces.findIndex((p) => p.name === deck && p.kind !== 'supply')
    if (i < 0) break
    const d = state.pieces[i]
    const card = topCard(d)
    const left = d.cards.slice(0, -1)
    const piece: TablePiece = {
      id: `p${state.nextId}`,
      kind: 'card',
      cards: [card],
      x: spot.x,
      y: spot.y,
      w: d.w,
      h: d.h,
      rotate: spot.rotate,
      faceUp: spot.faceUp,
      ...(d.scale !== undefined ? { scale: d.scale } : {})
    }
    const pieces = left.length
      ? state.pieces.map((q, k) =>
          k === i ? { ...d, cards: left, kind: left.length === 1 ? ('card' as const) : d.kind } : q
        )
      : state.pieces.filter((_, k) => k !== i)
    // sotto i pezzi più piccoli già posati sul posto (un biglietto resta sopra la carta)
    state = spot.zone
      ? {
          ...state,
          pieces: [...pieces, { ...piece, zone: spot.zone, rotate: 0 }],
          nextId: state.nextId + 1
        }
      : place({ ...state, pieces, nextId: state.nextId + 1 }, piece)
  }
  return state
}

/**
 * Divide un mazzo in `n` mazzetti quasi uguali (i primi hanno una carta in più), affiancati a
 * destra del primo che resta al suo posto; ognuno tiene nome ed etichetta, con il numero
 */
export function splitDeck(s: TableState, id: string, n: number, gap = 4): TableState {
  const d = pieceById(s, id)
  if (!d || d.kind !== 'deck' || n < 2) return s
  const size = Math.floor(d.cards.length / n)
  const extra = d.cards.length % n
  let at = 0
  let nextId = s.nextId
  const piles: TablePiece[] = []
  for (let k = 0; k < n; k++) {
    const cards = d.cards.slice(at, at + size + (k < extra ? 1 : 0))
    at += cards.length
    if (!cards.length) continue
    piles.push({
      ...d,
      id: k === 0 ? d.id : `p${nextId++}`,
      kind: cards.length > 1 ? 'deck' : 'card',
      cards,
      x: d.x + k * (d.w + gap),
      ...(d.label ? { label: `${d.label} ${k + 1}` } : {})
    })
  }
  const i = s.pieces.indexOf(d)
  return {
    ...s,
    pieces: [...s.pieces.slice(0, i), ...piles, ...s.pieces.slice(i + 1)],
    nextId
  }
}

/** Toglie dal tavolo i mazzi con questi nomi (le carte avanzate tornano nella scatola) */
export const boxDecks = (s: TableState, names: string[]): TableState => ({
  ...s,
  pieces: s.pieces.filter((p) => !p.name || !names.includes(p.name))
})

/**
 * I posti per disporre gli oggetti in `rows` file, come in Tabletop Simulator: le file hanno lo
 * stesso numero di pezzi, e quelli in più vanno uno a testa alle prime. Si parte dall'angolo in alto a sinistra del gruppo,
 * nell'ordine in cui stanno (dall'alto, poi da sinistra), con caselle grandi quanto il più grande.
 */
export function arrangePlaces(
  pieces: TablePiece[],
  rows: number,
  gap = 3
): { id: string; x: number; y: number }[] {
  if (!pieces.length || rows < 1) return []
  const w = Math.max(...pieces.map((p) => rotatedSize(p.w, p.h, p.rotate).w))
  const h = Math.max(...pieces.map((p) => rotatedSize(p.w, p.h, p.rotate).h))
  const x0 = Math.min(...pieces.map((p) => p.x)) - w / 2
  const y0 = Math.min(...pieces.map((p) => p.y)) - h / 2
  const sorted = [...pieces].sort((a, b) => a.y - b.y || a.x - b.x)
  // le file non sono più dei pezzi; quelli in più vanno uno a testa alle prime
  const n = Math.min(rows, sorted.length)
  const base = Math.floor(sorted.length / n)
  const extra = sorted.length % n
  const out: { id: string; x: number; y: number }[] = []
  let i = 0
  for (let r = 0; r < n; r++)
    for (let c = 0; c < base + (r < extra ? 1 : 0); c++) {
      const p = sorted[i++]
      out.push({ id: p.id, x: x0 + c * (w + gap) + w / 2, y: y0 + r * (h + gap) + h / 2 })
    }
  return out
}

/** Lo stato dopo tutte le azioni, in ordine */
export const replayTable = (start: TableState, actions: TableAction[]): TableState =>
  actions.reduce(applyAction, start)

/** L'id dell'oggetto che l'azione `take` crea, se applicata a questo stato */
export const takenId = (s: TableState): string => `p${s.nextId}`
