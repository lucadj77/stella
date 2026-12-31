// Registrazione di un playtest su Tabletop Simulator: gli eventi che il registratore Lua manda
// dal tavolo diventano mosse leggibili (playtest/<nome>.jsonl) e un riassunto (playtest/<nome>.md).
// Qui c'è solo la parte senza rete né file: riconoscere i componenti del progetto, mettere
// insieme gli eventi (staccare una carta dal mazzo e posarla = pescarla) e scrivere il riassunto.

import { safeName } from './export'
import { cubeFaces, DIE_ROWS, isCubeDie, type DieType } from './model/dice'
import { changesMarkdown, type DataChanges, type PlaytestData } from './playtestData'
import { rowLetters } from './model/rowLetters'

/** Cartella del progetto con i playtest registrati */
export const PLAYTEST_DIR = 'playtest'

/** Un oggetto del tavolo come lo descrive il registratore */
export interface PlaytestObj {
  guid: string
  name?: string
  type?: string
  /** Nome del modello in TTS (Die_6, PlayerPawn, Figurine_Custom…) */
  model?: string
  /** Carte: CardID di TTS (foglio * 100 + posizione nel foglio) */
  cardId?: number
  /** Carte: immagine del foglio dei fronti; segnalini e tessere: immagine del fronte */
  face?: string
  /** Etichetta nascosta scritta da Stella all'esportazione (vedi playtestMemo) */
  memo?: string
  /** Mazzi e sacchetti: quanti oggetti contengono */
  count?: number
  /** Carte: coperta (faccia in giù) */
  down?: boolean
  /** Dadi: valore in alto */
  value?: number | string
  /** Colore dell'oggetto (0-1), per le pedine e i meeple di Tabletop Simulator */
  tint?: { r: number; g: number; b: number }
}

/** Un evento ricevuto dal tavolo */
export interface PlaytestEvent {
  /** Quando è arrivato, ISO */
  at: string
  ev: string
  player?: string
  /** Nome Steam del giocatore seduto a quel colore */
  pname?: string
  obj?: PlaytestObj
  from?: PlaytestObj
  into?: PlaytestObj
  zone?: string
  zoneType?: string
  /** Colore del proprietario della mano, se TTS lo dice */
  zoneColor?: string
  flip?: number
  text?: string
  shared?: boolean
  tabs?: { title?: string; body?: string; color?: string }[]
}

/** Una riga di un set, per dare un nome ai componenti sul tavolo */
export interface PlaytestRow {
  /** Posizione nel set, da 1 (come ExportCard.n) */
  n: number
  /** Codice breve: la colonna id se c'è, se no il numero */
  id: string
  /** Nome leggibile: etichetta del template, o la colonna titolo/nome */
  name: string
  /** Copie: le righe con 0 copie non vanno sul tavolo */
  count: number
}

export interface PlaytestSet {
  name: string
  /** Set di dadi: il tipo di dado, per trovare la riga di ogni faccia */
  die?: DieType
  /** Nome dei file esportati (safeName del set, reso unico) */
  stem: string
  rows: PlaytestRow[]
}

/** Cosa sa Stella del progetto per riconoscere i componenti sul tavolo */
export interface PlaytestCatalog {
  /** Nome del progetto: è anche la cartella in Saved Objects di TTS */
  project: string
  sets: PlaytestSet[]
  /**
   * Per i tavoli esportati prima dell'etichetta nascosta: le carte distinte di ogni mazzo
   * esportato, in ordine, come "foglio:posizione" (letto da <stem>.json in Saved Objects)
   */
  deckOrders?: Record<string, string[]>
}

/** Componente riconosciuto */
export interface PlaytestComponent {
  /** set/id per le righe riconosciute; altrimenti il nome o il GUID */
  ref: string
  label: string
  kind: 'card' | 'deck' | 'piece' | 'die' | 'other'
  set?: string
  count?: number
  known: boolean
  /** Nome dato dal colore ("pedina rossa"): se due oggetti lo condividono si aggiunge il GUID */
  byColor?: boolean
}

export type PlaytestActionKind =
  | 'start'
  | 'end'
  | 'draw'
  | 'take'
  | 'play'
  | 'return'
  | 'move'
  | 'flip'
  | 'shuffle'
  | 'roll'
  | 'seat'
  /** Turni e fasi sul tavolo di Stella */
  | 'turn'
  | 'reload'
  | 'note'
  | 'notebook'
  /** Un'automazione del tavolo è partita */
  | 'auto'
  /** Le risposte di un giocatore alle domande di fine partita (tavolo di Stella) */
  | 'feedback'

export interface PlaytestAction {
  n: number
  /** ISO */
  time: string
  player?: string
  action: PlaytestActionKind
  component?: string
  /** Nome leggibile del componente */
  label?: string
  source?: string
  /** Pescate: carte rimaste nel mazzo */
  left?: number
  to?: string
  hidden?: boolean
  faceUp?: boolean
  shared?: boolean
  note?: string
  value?: string
  /** Fatta da un'automazione del tavolo: il suo nome (allora player è vuoto) */
  auto?: string
  /** Fatta da un bot del tavolo: la regola del suo profilo che l'ha decisa */
  bot?: string
  text: string
}

export type PlaytestLang = 'it' | 'en'

/** Etichetta nascosta (Memo di TTS) che l'esportazione mette su carte e pezzi */
export function playtestMemo(project: string, set: string, n: number): string {
  return JSON.stringify({ stella: { project, set, n } })
}

/** Etichetta nascosta di un dado (o moneta): il numero del dado nel set, da 1 */
export function playtestDieMemo(project: string, set: string, die: number): string {
  return JSON.stringify({ stella: { project, set, die } })
}

function parseMemo(
  memo: string | undefined
): { project: string; set: string; n?: number; die?: number } | null {
  if (!memo || !memo.startsWith('{')) return null
  try {
    const m = JSON.parse(memo).stella
    return m && typeof m.set === 'string' && (typeof m.n === 'number' || typeof m.die === 'number')
      ? m
      : null
  } catch {
    return null
  }
}

/** Parti di un indirizzo file:/// o di un percorso, con / o \ */
function pathParts(url: string): string[] {
  return url.replace(/^file:\/*/i, '').split(/[\\/]+/)
}

/**
 * Immagine esportata da Stella per questo progetto? Le immagini stanno in
 * <Saved Objects>/<progetto>/[lingua/]images/ o in <progetto>/export/[lingua/]tts/images/
 */
function imageOf(url: string | undefined, catalog: PlaytestCatalog): { file: string } | null {
  if (!url) return null
  const parts = pathParts(url)
  const i = parts.lastIndexOf('images')
  if (i < 1 || i !== parts.length - 2) return null
  const folder = safeFolder(catalog.project)
  const near = parts.slice(Math.max(0, i - 3), i)
  if (!near.includes(folder) && !near.includes('tts')) return null
  return { file: parts[i + 1] }
}

const safeFolder = (s: string): string => safeName(s || 'Stella')

/** Il codice da mostrare: la colonna id se c'è, se no le lettere della riga (A, B… AA) */
export const rowCode = (r: Pick<PlaytestRow, 'n' | 'id'>): string =>
  r.id === String(r.n) ? rowLetters(r.n - 1) : r.id

const rowLabel = (r: PlaytestRow): string => r.name || rowCode(r)

function fromRow(
  set: PlaytestSet,
  row: PlaytestRow | undefined,
  kind: PlaytestComponent['kind']
): PlaytestComponent {
  if (!row) return { ref: `${set.name}/?`, label: set.name, kind, set: set.name, known: false }
  // un nome che è solo un numero (o nessun nome) dice poco: si aggiunge il set, "biglietti D"
  const name = rowLabel(row)
  const label = !row.name || /^\d+$/.test(name) ? `${set.name} ${name}` : name
  return { ref: `${set.name}/${row.id}`, label, kind, set: set.name, known: true }
}

/** k-esima riga del set con almeno una copia (le altre non sono state esportate) */
function nthPresent(set: PlaytestSet, k: number): PlaytestRow | undefined {
  return set.rows.filter((r) => r.count > 0)[k]
}

/** Riga del progetto di un oggetto del tavolo, se è un componente esportato da Stella */
export function findRow(
  o: Pick<PlaytestObj, 'memo' | 'face' | 'cardId'>,
  catalog: PlaytestCatalog
): { set: PlaytestSet; row?: PlaytestRow; die?: number } | null {
  const memo = parseMemo(o.memo)
  if (memo) {
    const set = catalog.sets.find((s) => s.name === memo.set)
    if (!set || memo.project !== catalog.project) return null
    if (typeof memo.die === 'number') return { set, die: memo.die }
    return { set, row: set.rows.find((r) => r.n === memo.n) }
  }
  const img = imageOf(o.face, catalog)
  if (!img) return null
  // dadi e monete: <set>_die_N.png, N è il numero del dado nel set
  const die = /^(.+)_die_(\d+)\.png$/i.exec(img.file)
  if (die) {
    const set = catalog.sets.find((s) => s.stem === die[1])
    return set ? { set, die: Number(die[2]) } : null
  }
  const card = /^(.+)_faces_(\d+)\.png$/i.exec(img.file)
  if (card && o.cardId != null) {
    const set = catalog.sets.find((s) => s.stem === card[1])
    if (!set) return null
    const sheet = Number(card[2])
    const slot = o.cardId % 100
    const order = catalog.deckOrders?.[set.stem]
    const k = order ? order.indexOf(`${sheet}:${slot}`) : sheet === 1 ? slot : -1
    return { set, row: k >= 0 ? nthPresent(set, k) : undefined }
  }
  const piece = /^(.+)_(\d+)(_back)?\.png$/i.exec(img.file)
  if (piece) {
    const set = catalog.sets.find((s) => s.stem === piece[1])
    if (!set) return null
    return { set, row: nthPresent(set, Number(piece[2]) - 1) }
  }
  return null
}

/** Colori dei giocatori di Tabletop Simulator (0-1) */
const PLAYER_COLORS: [PlayerColor, number, number, number][] = [
  ['White', 1, 1, 1],
  ['Brown', 0.443, 0.231, 0.09],
  ['Red', 0.856, 0.1, 0.094],
  ['Orange', 0.956, 0.392, 0.113],
  ['Yellow', 0.905, 0.898, 0.172],
  ['Green', 0.192, 0.701, 0.168],
  ['Teal', 0.129, 0.694, 0.607],
  ['Blue', 0.118, 0.53, 1],
  ['Purple', 0.627, 0.125, 0.941],
  ['Pink', 0.96, 0.439, 0.807],
  ['Grey', 0.5, 0.5, 0.5],
  ['Black', 0.25, 0.25, 0.25]
]
type PlayerColor =
  | 'White'
  | 'Brown'
  | 'Red'
  | 'Orange'
  | 'Yellow'
  | 'Green'
  | 'Teal'
  | 'Blue'
  | 'Purple'
  | 'Pink'
  | 'Grey'
  | 'Black'

/** Colori in italiano: femminile (pedina) e maschile (meeple) */
const IT_COLORS: Record<PlayerColor, [string, string]> = {
  White: ['bianca', 'bianco'],
  Brown: ['marrone', 'marrone'],
  Red: ['rossa', 'rosso'],
  Orange: ['arancione', 'arancione'],
  Yellow: ['gialla', 'giallo'],
  Green: ['verde', 'verde'],
  Teal: ['verde acqua', 'verde acqua'],
  Blue: ['blu', 'blu'],
  Purple: ['viola', 'viola'],
  Pink: ['rosa', 'rosa'],
  Grey: ['grigia', 'grigio'],
  Black: ['nera', 'nero']
}

/** Il colore di giocatore più vicino alla tinta dell'oggetto */
function playerColor(t: PlaytestObj['tint']): PlayerColor | null {
  if (!t || [t.r, t.g, t.b].some((v) => typeof v !== 'number')) return null
  let best: PlayerColor | null = null
  let dist = Infinity
  for (const [name, r, g, b] of PLAYER_COLORS) {
    const d = (t.r - r) ** 2 + (t.g - g) ** 2 + (t.b - b) ** 2
    if (d < dist) [best, dist] = [name, d]
  }
  return best
}

/**
 * Nome della faccia uscita su un dado esportato da Stella: Tabletop Simulator dà il numero della
 * faccia (da 1), la riga è quella che l'export ha messo su quella faccia. Un nome che è solo un
 * numero, o nessuna riga, lascia il valore com'è
 */
export function dieFace(o: PlaytestObj | undefined, catalog: PlaytestCatalog): string {
  const value = String(o?.value ?? '?')
  const v = Number(value)
  if (!o || !Number.isInteger(v) || v < 1) return value
  const hit = findRow(o, catalog)
  const die = hit?.set.die
  if (!hit || hit.die == null || !die) return value
  const rows = DIE_ROWS[die]
  const faces = Array.from({ length: rows }, (_, k) => k)
  const k = isCubeDie(die) ? cubeFaces(faces, die)[v - 1] : (v - 1) % rows
  if (k == null) return value
  const row = nthPresent(hit.set, (hit.die - 1) * rows + k)
  const name = row ? rowLabel(row) : ''
  return name && !/^\d+$/.test(name) ? name : value
}

/** Nome e riferimento di un oggetto del tavolo */
export function describe(
  o: PlaytestObj | undefined,
  catalog: PlaytestCatalog,
  lang: PlaytestLang
): PlaytestComponent {
  const T = TEXT[lang]
  if (!o) return { ref: '?', label: '?', kind: 'other', known: false }
  const type = o.type ?? ''
  if (type === 'Deck' || type === 'Bag' || type === 'Infinite') {
    const label = o.name || T.unnamedDeck(o.guid)
    return { ref: o.name || o.guid, label, kind: 'deck', count: o.count, known: !!o.name }
  }
  const hit = findRow(o, catalog)
  const kind: PlaytestComponent['kind'] =
    type === 'Card' ? 'card' : type === 'Dice' ? 'die' : hit ? 'piece' : 'other'
  if (hit?.die != null) {
    // il nome dato dall'export ("Dado", "Dado 2") se c'è ancora, se no set e numero
    const label = o.name || `${hit.set.name} ${hit.die}`
    const dieKind = type === 'Dice' || type === 'Coin' ? 'die' : kind
    return {
      ref: `${hit.set.name}/die${hit.die}`,
      label,
      kind: dieKind,
      set: hit.set.name,
      known: true
    }
  }
  if (hit) return fromRow(hit.set, hit.row, kind)
  if (o.name) return { ref: o.name, label: o.name, kind, known: false }
  if (type === 'Card') return { ref: o.guid, label: T.unnamedCard(o.guid), kind, known: false }
  const die = /^Die_(\d+)/.exec(o.model ?? '')
  if (die) return { ref: o.guid, label: `d${die[1]} ${o.guid}`, kind: 'die', known: false }
  if (type === 'Dice')
    return { ref: o.guid, label: T.unnamedDie(o.guid), kind: 'die', known: false }
  const color = playerColor(o.tint)
  if (/pawn/i.test(o.model ?? ''))
    return color
      ? { ref: o.guid, label: T.pawn(color), kind: 'piece', known: false, byColor: true }
      : { ref: o.guid, label: T.unnamedPawn(o.guid), kind: 'piece', known: false }
  if (type === 'Figurine')
    return color
      ? { ref: o.guid, label: T.meeple(color), kind: 'piece', known: false, byColor: true }
      : { ref: o.guid, label: T.unnamedMeeple(o.guid), kind: 'piece', known: false }
  return { ref: o.guid, label: T.unnamedPiece(o.guid), kind, known: false }
}

/** Oggetti visti su un tavolo e quanti sono del progetto, per set */
export function countKnown(
  objects: Pick<PlaytestObj, 'memo' | 'face' | 'cardId'>[],
  catalog: PlaytestCatalog
): { sets: { name: string; count: number }[]; total: number } {
  const by = new Map<string, number>()
  for (const o of objects) {
    const hit = findRow(o, catalog)
    if (hit) by.set(hit.set.name, (by.get(hit.set.name) ?? 0) + 1)
  }
  const sets = catalog.sets
    .filter((s) => by.has(s.name))
    .map((s) => ({ name: s.name, count: by.get(s.name) ?? 0 }))
  return { sets, total: objects.length }
}

/**
 * Carte distinte di un mazzo salvato da Stella (<stem>.json in Saved Objects), in ordine, come
 * "foglio:posizione": servono a riconoscere le carte dei tavoli esportati prima dell'etichetta
 */
export function deckOrder(saved: unknown): string[] {
  const objects = (saved as { ObjectStates?: Record<string, unknown>[] })?.ObjectStates ?? []
  const ids: number[] = []
  for (const o of objects) {
    const contained = (o.ContainedObjects as { CardID?: number }[] | undefined) ?? [o]
    for (const c of contained) if (typeof c.CardID === 'number') ids.push(c.CardID)
  }
  const seen: string[] = []
  for (const id of ids) {
    const key = `${Math.floor(id / 100)}:${id % 100}`
    if (!seen.includes(key)) seen.push(key)
  }
  return seen
}

// ——— Dagli eventi alle mosse ———

interface Pending {
  comp: PlaytestComponent
  deck: string
  /** Da dove: "dal mazzo X", "dal sacchetto X", "da una pila" */
  from: string
  left: number
  time: string
}

const WITHIN_MS = 2500

/** Mette insieme gli eventi del tavolo in mosse numerate */
export function buildActions(
  events: PlaytestEvent[],
  catalog: PlaytestCatalog,
  lang: PlaytestLang
): PlaytestAction[] {
  const T = TEXT[lang]
  const actions: PlaytestAction[] = []
  const names = new Map<string, string>()
  const drawn = new Map<string, Pending>()
  const picker = new Map<string, string>()
  /** Oggetti presi in mano e non ancora posati: girarli fa parte della stessa mossa */
  const held = new Set<string>()
  /**
   * Ultimo stato noto di ogni carta (coperta?), da prese, rilasci e giri: una carta scoperta sul
   * tavolo messa in mano si nomina. TTS non manda la presa quando una carta va in mano con un
   * tasto o un trascinamento di gruppo, quindi conta anche il rilascio o il giro di prima
   */
  const lastDown = new Map<string, boolean>()
  /** Carte girate mentre erano prese (non pescate): il giro si scrive quando vengono posate */
  const heldFlip = new Map<string, boolean>()
  /** Carte in mano: GUID → colore */
  const inHand = new Map<string, string>()
  const zoneOwner = new Map<string, string>()
  let seat: string | undefined
  /** Nome Steam → colore dove siede */
  const colorOf = new Map<string, string>()
  /** Ultimo colore che ha fatto qualcosa: per le mani di cui TTS non dice il proprietario */
  let lastActor: string | undefined
  let lastKey = ''
  /** Chi gioca: il nome in TTS con il colore tra parentesi, o solo il colore */
  const D = (c: string | undefined): string | undefined =>
    c && names.get(c) ? `${names.get(c)} (${c})` : c
  const add = (a: Omit<PlaytestAction, 'n'>): PlaytestAction => {
    const full = { n: actions.length + 1, ...a }
    actions.push(full)
    return full
  }
  // due pedine dello stesso colore: dalla seconda in poi il nome porta anche il GUID
  const colorNames = new Map<string, string>()
  const desc = (o: PlaytestObj | undefined): PlaytestComponent => {
    const c = describe(o, catalog, lang)
    if (!c.byColor || !o) return c
    const first = colorNames.get(c.label)
    if (first === undefined) colorNames.set(c.label, o.guid)
    else if (first !== o.guid) return { ...c, label: `${c.label} ${o.guid}` }
    return c
  }

  for (const e of events) {
    // lo stesso evento due volte di fila (registratore aggiunto due volte): conta una volta sola
    const key = JSON.stringify({ ...e, at: '' })
    if (key === lastKey) continue
    lastKey = key
    if (e.player && e.pname) names.set(e.player, e.pname)
    if (e.player && e.player !== 'Grey' && e.ev !== 'color') lastActor = e.player
    const p = e.player
    switch (e.ev) {
      case 'pickup':
        if (e.obj && p) picker.set(e.obj.guid, p)
        if (e.obj) {
          held.add(e.obj.guid)
          if (e.obj.down != null) lastDown.set(e.obj.guid, e.obj.down)
        }
        break
      case 'leave': {
        if (!e.obj || !e.from) break
        const from = desc(e.from)
        held.add(e.obj.guid)
        drawn.set(e.obj.guid, {
          comp: desc(e.obj),
          deck: from.label,
          from: T.fromWhere(e.from.type, from.label, from.known),
          left: Math.max(0, (e.from.count ?? 1) - 1),
          time: e.at
        })
        break
      }
      case 'drop': {
        if (!e.obj) break
        const c = desc(e.obj)
        const who = p ?? seat
        held.delete(e.obj.guid)
        const flipped = heldFlip.get(e.obj.guid)
        heldFlip.delete(e.obj.guid)
        if (flipped != null && !drawn.has(e.obj.guid))
          add({
            time: e.at,
            player: who,
            action: 'flip',
            component: c.ref,
            label: c.label,
            faceUp: flipped,
            text: T.flip(D(who), c.label, flipped, c.kind)
          })
        const pending = drawn.get(e.obj.guid)
        const faceUp = e.obj.down == null ? undefined : !e.obj.down
        if (e.obj.down != null) lastDown.set(e.obj.guid, e.obj.down)
        if (pending) {
          drawn.delete(e.obj.guid)
          add({
            time: e.at,
            player: who,
            action: 'draw',
            component: c.ref,
            label: c.label,
            source: pending.deck,
            left: pending.left,
            to: 'table',
            ...(faceUp != null ? { faceUp } : {}),
            text:
              c.kind === 'card'
                ? T.drawTable(D(who), c.label, pending.deck, pending.left, faceUp)
                : T.takeOut(D(who), c.label, pending.from)
          })
        } else if (inHand.has(e.obj.guid)) {
          inHand.delete(e.obj.guid)
          add({
            time: e.at,
            player: who,
            action: 'play',
            component: c.ref,
            label: c.label,
            to: 'table',
            text: T.play(D(who), c.label)
          })
        } else if (c.kind === 'deck') {
          add({
            time: e.at,
            player: who,
            action: 'move',
            component: c.ref,
            label: c.label,
            text: T.moveDeck(D(who), c.label, c.count)
          })
        } else {
          add({
            time: e.at,
            player: who,
            action: 'move',
            component: c.ref,
            label: c.label,
            text: T.move(D(who), c.label, c.kind)
          })
        }
        break
      }
      case 'enter': {
        // un oggetto posato su un mazzo o in un sacchetto: la mossa appena scritta diventa "mette nel"
        if (!e.obj || !e.into) break
        const into = desc(e.into)
        const c = desc(e.obj)
        const last = actions[actions.length - 1]
        const owner = inHand.get(e.obj.guid)
        if (owner) {
          inHand.delete(e.obj.guid)
          add({
            time: e.at,
            player: owner,
            action: 'return',
            component: c.ref,
            label: c.label,
            to: into.label,
            hidden: true,
            text: T.returnHidden(D(owner), T.intoWhere(e.into.type, into.label, into.known))
          })
        } else if (
          last &&
          last.component === c.ref &&
          (last.action === 'move' || last.action === 'play') &&
          Date.parse(e.at) - Date.parse(last.time) < WITHIN_MS
        ) {
          const where = T.intoWhere(e.into.type, into.label, into.known)
          last.to = into.label
          if (last.action === 'play') last.text = T.playInto(D(last.player), c.label, where)
          else {
            last.action = 'return'
            last.text = T.returnTo(D(last.player), c.label, where)
          }
        }
        break
      }
      case 'enterZone': {
        if (e.zoneType !== 'Hand' || !e.obj) break
        const c = desc(e.obj)
        if (e.zoneColor) zoneOwner.set(e.zone ?? '', e.zoneColor)
        // da soli si gioca per tutti: la mano è del colore dove si siede; in più persone di chi ha agito
        const solo = new Set(colorOf.keys()).size <= 1
        const owner =
          e.zoneColor ??
          zoneOwner.get(e.zone ?? '') ??
          picker.get(e.obj.guid) ??
          (solo ? (seat ?? lastActor) : (lastActor ?? seat))
        const holder = owner ?? '?'
        if (inHand.get(e.obj.guid) === holder) break
        inHand.set(e.obj.guid, holder)
        const pending = drawn.get(e.obj.guid)
        if (pending) {
          drawn.delete(e.obj.guid)
          add({
            time: e.at,
            player: owner,
            action: 'draw',
            component: c.ref,
            label: c.label,
            source: pending.deck,
            to: `hand:${owner ?? '?'}`,
            hidden: true,
            text: T.drawHand(D(owner), pending.deck)
          })
        } else {
          // presa dal tavolo scoperta: tutti l'hanno vista
          const visible = lastDown.get(e.obj.guid) === false
          add({
            time: e.at,
            player: owner,
            action: 'take',
            component: c.ref,
            label: c.label,
            to: `hand:${owner ?? '?'}`,
            hidden: !visible,
            text: visible ? T.takeCard(D(owner), c.label) : T.take(D(owner))
          })
        }
        break
      }
      case 'randomize': {
        const c = desc(e.obj)
        if (c.kind === 'die') break
        const last = actions[actions.length - 1]
        if (last && last.action === 'shuffle' && last.component === c.ref) break
        add({
          time: e.at,
          player: p,
          action: 'shuffle',
          component: c.ref,
          label: c.label,
          text: T.shuffle(D(p), c.label, c.count)
        })
        break
      }
      case 'roll': {
        const c = desc(e.obj)
        const value = dieFace(e.obj, catalog)
        add({
          time: e.at,
          player: p,
          action: 'roll',
          component: c.ref,
          label: c.label,
          value,
          text: T.roll(D(p), c.label, value)
        })
        break
      }
      case 'flip': {
        if (!e.obj) break
        const c = desc(e.obj)
        lastDown.set(e.obj.guid, !(e.flip === 0 || e.flip === 360))
        // una carta in mano si gira senza che gli altri vedano niente; una carta presa e non ancora
        // posata si gira come parte della mossa (pescarla, spostarla): la dice la mossa
        if (inHand.has(e.obj.guid)) break
        if (held.has(e.obj.guid)) {
          if (!drawn.has(e.obj.guid)) heldFlip.set(e.obj.guid, e.flip === 0 || e.flip === 360)
          break
        }
        const up = e.flip === 0 || e.flip === 360
        add({
          time: e.at,
          player: p,
          action: 'flip',
          component: c.ref,
          label: c.label,
          faceUp: up,
          text: T.flip(D(p), c.label, up, c.kind)
        })
        break
      }
      case 'color': {
        if (!p || p === 'Grey') break
        // la stessa persona che cambia colore (nelle prove da soli si gioca per tutti)
        const who = e.pname
        if (who) {
          const prev = colorOf.get(who)
          if (prev && prev !== p)
            add({ time: e.at, player: p, action: 'seat', text: T.seat(who, p) })
          colorOf.set(who, p)
        } else if (seat && p !== seat) {
          add({ time: e.at, player: p, action: 'seat', text: T.seat(names.get(seat) ?? '', p) })
        }
        seat = p
        break
      }
      case 'reload':
        add({ time: e.at, action: 'reload', text: T.reload })
        break
      case 'note': {
        const note = (e.text ?? '').replace(/^\s*note\+?:\s*/i, '').trim()
        if (!note) break
        add({
          time: e.at,
          player: p,
          action: 'note',
          shared: !!e.shared,
          note,
          text: T.note(D(p), !!e.shared, note)
        })
        break
      }
    }
  }
  return actions
}

/** Testo nuovo di ogni pagina del notebook rispetto all'inizio della registrazione */
export function notebookAdditions(
  before: PlaytestEvent['tabs'],
  after: PlaytestEvent['tabs']
): { color: string; title: string; text: string }[] {
  const out: { color: string; title: string; text: string }[] = []
  for (const tab of after ?? []) {
    const body = (tab.body ?? '').trim()
    if (!body) continue
    const old = (before ?? []).find((b) => b.title === tab.title && b.color === tab.color)
    const was = (old?.body ?? '').trim()
    if (body === was) continue
    const text = was && body.startsWith(was) ? body.slice(was.length).trim() : body
    if (text) out.push({ color: tab.color || '', title: tab.title || '', text })
  }
  return out
}

export interface PlaytestRecord {
  game: string
  /** ISO */
  started: string
  ended: string
  actions: PlaytestAction[]
  /** Colore → nome Steam */
  names: Record<string, string>
  /** Carte in mano a fine registrazione: colore → nomi */
  hands: Record<string, string[]>
  /** Il tavolo di gioco di Stella su cui si è giocato (il suo nome); manca per Tabletop Simulator */
  table?: string
  /** Tavolo di Stella: nome del giocatore → il suo colore (chip nel riassunto) */
  colors?: Record<string, string>
  /** Tavolo di Stella: il foglio dei punteggi alla fine (giocatori nell'ordine dei posti) */
  scores?: PlaytestScores
  /** Tavolo di Stella: le domande di fine partita e le risposte di chi le ha date */
  feedback?: PlaytestFeedback
  /** Tavolo di Stella: il nome del tavolo senza varianti, per ritrovare le sue partite */
  tableBase?: string
  /** Tavolo di Stella: le righe dei set usati, com'erano durante la partita */
  data?: PlaytestData
  /** Tavolo di Stella: che cosa è cambiato nei dati dalla partita precedente dello stesso tavolo */
  dataChanges?: DataChanges
  /** Tavolo di Stella: il posto (da 0) di chi ha cominciato, con i turni */
  firstSeat?: number
  /** Tavolo di Stella: i round giocati, con i turni */
  rounds?: number
  /** Tavolo di Stella: per set, le righe (da 1) delle carte che i giocatori hanno mosso */
  played?: Record<string, number[]>
  /** Chi vuole ricevere il questionario più tardi: giocatore → email o telefono */
  contacts?: Record<string, string>
  /** Le pause di una partita salvata e ripresa più tardi: da quando a quando */
  breaks?: { from: string; to: string }[]
  /** Che cosa si voleva capire con questa partita, scritto da chi l'ha organizzata */
  goal?: string
  /** Una partita giocata a un tavolo vero e annotata a mano: non ha mosse registrate */
  physical?: PlaytestPhysical
}

/** Gli appunti di una partita al tavolo vero */
export interface PlaytestPhysical {
  /** Quanto è durata, in minuti (non ci sono mosse da cui ricavarlo) */
  minutes: number
  /** Che cosa ha funzionato */
  worked?: string
  /** Che cosa non ha funzionato */
  problems?: string
  /** Le modifiche da provare la prossima volta */
  changes?: string
}

/** Una domanda di fine partita, come nel tavolo (`question`) */
export interface PlaytestQuestion {
  text: string
  kind: 'scale' | 'choice' | 'text'
  min?: number
  max?: number
  options?: string[]
}

export interface PlaytestFeedback {
  questions: PlaytestQuestion[]
  /** Per ogni giocatore che ha risposto, le risposte nell'ordine delle domande */
  answers: { player: string; values: (number | string | null)[] }[]
}

export interface PlaytestScores {
  players: string[]
  rows: { label: string; values: (number | null)[] }[]
  totals: number[]
}

/** Mosse complete: eventi, pagine del notebook scritte durante la prova, carte rimaste in mano */
export function buildRecord(
  game: string,
  events: PlaytestEvent[],
  catalog: PlaytestCatalog,
  lang: PlaytestLang,
  ended?: string
): PlaytestRecord {
  const T = TEXT[lang]
  const sorted = [...events].sort((a, b) => a.at.localeCompare(b.at))
  const nbStart = sorted.find((e) => e.ev === 'notebook-start')
  const nbEnd = [...sorted].reverse().find((e) => e.ev === 'notebook')
  const actions = buildActions(sorted, catalog, lang)
  const names: Record<string, string> = {}
  for (const e of sorted) if (e.player && e.pname) names[e.player] = e.pname
  if (nbEnd)
    for (const a of notebookAdditions(nbStart?.tabs, nbEnd.tabs)) {
      const player = a.color && a.color !== 'Grey' ? a.color : undefined
      actions.push({
        n: actions.length + 1,
        time: nbEnd.at,
        player,
        action: 'notebook',
        note: a.text,
        shared: false,
        text: T.notebook(
          player && names[player] ? `${names[player]} (${player})` : player,
          a.title,
          a.text
        )
      })
    }
  // carte in mano alla fine: chi le ha pescate o prese e non le ha più giocate né rimesse
  const hands: Record<string, string[]> = {}
  const held = new Map<string, { owner: string; ref: string }>()
  for (const a of actions) {
    if ((a.action === 'draw' || a.action === 'take') && a.to?.startsWith('hand:') && a.component)
      held.set(`${a.n}`, { owner: a.to.slice(5), ref: a.component })
    if ((a.action === 'play' || a.action === 'return') && a.component)
      for (const [k, h] of held)
        if (h.ref === a.component) {
          held.delete(k)
          break
        }
  }
  for (const h of held.values()) (hands[h.owner] ??= []).push(labelOfRef(h.ref, catalog))
  const started = sorted[0]?.at ?? new Date().toISOString()
  return {
    game,
    started,
    ended: ended ?? sorted[sorted.length - 1]?.at ?? started,
    actions,
    names,
    hands
  }
}

function labelOfRef(ref: string, catalog: PlaytestCatalog): string {
  const i = ref.lastIndexOf('/')
  if (i > 0) {
    const set = catalog.sets.find((s) => s.name === ref.slice(0, i))
    const row = set?.rows.find((r) => r.id === ref.slice(i + 1))
    // il codice si aggiunge al nome solo se è un vero codice, non il numero di riga
    if (row)
      return row.name
        ? row.id === String(row.n)
          ? row.name
          : `${row.name} (${row.id})`
        : `${set!.name} ${rowCode(row)}`
  }
  return ref
}

// ——— File ———

const pad = (n: number): string => String(n).padStart(2, '0')

/** Ora locale hh:mm:ss */
export function clock(iso: string, seconds = true): string {
  const d = new Date(iso)
  const s = `${pad(d.getHours())}:${pad(d.getMinutes())}`
  return seconds ? `${s}:${pad(d.getSeconds())}` : s
}

/** Nome dei file di una registrazione: "2026-12-05 14.06 Rising Stars" */
export function playtestName(game: string, started: Date): string {
  const d = started
  const date = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
  return `${date} ${pad(d.getHours())}.${pad(d.getMinutes())} ${safeFolder(game)}`
}

/** Il log: la prima riga dice cos'è, poi una mossa per riga, l'ultima chiude */
export function playtestJsonl(r: PlaytestRecord, recorder: string): string {
  const head = {
    n: 0,
    action: 'start',
    time: r.started,
    game: r.game,
    table: r.table ? `Stella: ${r.table}` : 'Tabletop Simulator',
    recorder,
    players: r.names,
    // il tavolo di Stella: quanto serve a riscrivere il riassunto dal solo log
    ...(r.colors ? { colors: r.colors } : {}),
    ...(r.table ? { hands: r.hands } : {}),
    ...(r.scores ? { scores: r.scores } : {}),
    ...(r.feedback ? { feedback: r.feedback } : {}),
    ...(r.tableBase ? { tableBase: r.tableBase } : {}),
    ...(r.dataChanges ? { dataChanges: r.dataChanges } : {}),
    ...(r.firstSeat !== undefined ? { firstSeat: r.firstSeat } : {}),
    ...(r.rounds !== undefined ? { rounds: r.rounds } : {}),
    ...(r.played ? { played: r.played } : {}),
    ...(r.breaks?.length ? { breaks: r.breaks } : {}),
    ...(r.contacts && Object.keys(r.contacts).length ? { contacts: r.contacts } : {}),
    ...(r.goal ? { goal: r.goal } : {}),
    ...(r.physical ? { physical: r.physical } : {}),
    ...(r.data ? { data: r.data } : {})
  }
  const end = { n: r.actions.length + 1, action: 'end', time: r.ended }
  return [head, ...r.actions, end].map((x) => JSON.stringify(x)).join('\n') + '\n'
}

/**
 * Il record di un playtest del tavolo di Stella riletto dal suo log (.jsonl): le frasi delle mosse
 * restano quelle scritte allora. null se il log non è di un tavolo di Stella.
 */
export function tableRecordFromJsonl(text: string): PlaytestRecord | null {
  const rows: Record<string, unknown>[] = []
  for (const l of text.split('\n'))
    if (l.trim())
      try {
        rows.push(JSON.parse(l))
      } catch {
        // riga tagliata
      }
  const head = rows[0]
  if (head?.action !== 'start' || typeof head.table !== 'string') return null
  if (!head.table.startsWith('Stella: ')) return null
  const end = rows.find((x) => x.action === 'end')
  const actions = rows.filter((x) => x !== head && x !== end) as unknown as PlaytestAction[]
  return {
    game: String(head.game ?? ''),
    started: String(head.time ?? ''),
    ended: String(end?.time ?? actions[actions.length - 1]?.time ?? head.time ?? ''),
    actions,
    names: (head.players as Record<string, string>) ?? {},
    hands: (head.hands as Record<string, string[]>) ?? {},
    table: head.table.slice('Stella: '.length),
    ...(head.colors ? { colors: head.colors as Record<string, string> } : {}),
    ...(head.scores ? { scores: head.scores as PlaytestScores } : {}),
    ...(head.feedback ? { feedback: head.feedback as PlaytestFeedback } : {}),
    ...(typeof head.tableBase === 'string' ? { tableBase: head.tableBase } : {}),
    ...(head.data ? { data: head.data as PlaytestData } : {}),
    ...(head.dataChanges ? { dataChanges: head.dataChanges as DataChanges } : {}),
    ...(typeof head.firstSeat === 'number' ? { firstSeat: head.firstSeat } : {}),
    ...(typeof head.rounds === 'number' ? { rounds: head.rounds } : {}),
    ...(head.played ? { played: head.played as Record<string, number[]> } : {}),
    ...(Array.isArray(head.breaks)
      ? { breaks: head.breaks as { from: string; to: string }[] }
      : {}),
    ...(head.contacts && typeof head.contacts === 'object'
      ? { contacts: head.contacts as Record<string, string> }
      : {}),
    ...(typeof head.goal === 'string' && head.goal ? { goal: head.goal } : {}),
    ...(head.physical && typeof head.physical === 'object'
      ? { physical: head.physical as PlaytestPhysical }
      : {})
  }
}

/** Oltre questo silenzio fra due mosse la partita era ferma, anche senza una pausa registrata */
const IDLE_MS = 30 * 60000

/**
 * I minuti di gioco: dall'inizio alla fine, tolte le pause fra un salvataggio e la ripresa
 * e i silenzi di oltre mezz'ora fra due mosse (le partite registrate prima delle pause)
 */
export function playedMinutes(r: PlaytestRecord): number {
  if (r.physical) return Math.max(0, Math.round(r.physical.minutes))
  const times = [r.started, ...r.actions.map((a) => a.time), r.ended]
    .map((x) => Date.parse(x))
    .filter((x) => !Number.isNaN(x))
    .sort((a, b) => a - b)
  const breaks = (r.breaks ?? []).map((b) => [Date.parse(b.from), Date.parse(b.to)] as const)
  let ms = 0
  for (let i = 1; i < times.length; i++) {
    const [a, b] = [times[i - 1], times[i]]
    let gap = b - a
    for (const [from, to] of breaks) gap -= Math.max(0, Math.min(b, to) - Math.max(a, from))
    if (gap > 0 && gap <= IDLE_MS) ms += gap
  }
  return Math.max(0, Math.round(ms / 60000))
}

/** Le note di un riassunto (la sezione Note/Notes), una per riga, senza il link alla mossa */
export function playtestNotes(md: string): string[] {
  const lines = md.split('\n')
  const start = lines.findIndex((l) => /^## (Note|Notes)\s*$/.test(l))
  if (start < 0) return []
  const out: string[] = []
  for (const l of lines.slice(start + 1)) {
    if (l.startsWith('## ')) break
    if (l.startsWith('- ')) out.push(l.replace(/\s*\[[^\]]*\]\(#[^)]*\)\s*$/, ''))
  }
  return out
}

const escapeMd = (s: string): string => s.replace(/\|/g, '\\|').replace(/\r?\n/g, ' ')

/** Il riassunto in Markdown */
export function playtestMarkdown(r: PlaytestRecord, logFile: string, lang: PlaytestLang): string {
  const T = TEXT[lang]
  // le automazioni non sono giocatori (i log vecchi le hanno come «⚙ Nome»)
  const autoOf = (a: PlaytestAction): string | undefined =>
    a.auto ?? (a.player?.startsWith('⚙ ') ? a.player.slice(2) : undefined)
  const players = [
    ...new Set(
      r.actions
        .filter((a) => !autoOf(a))
        .map((a) => a.player)
        .filter((p): p is string => !!p && p !== 'Grey')
    )
  ]
  const autos = [...new Set(r.actions.map(autoOf).filter((x): x is string => !!x))]
  const minutes = playedMinutes(r)
  const count = (p: string, ...kinds: PlaytestActionKind[]): number =>
    r.actions.filter((a) => a.player === p && kinds.includes(a.action)).length
  const rolls = r.actions.some((a) => a.action === 'roll')
  const disp = (p: string): string => (r.names[p] ? `${r.names[p]} (${p})` : p)
  const who = players.map(disp)
  const L: string[] = []
  L.push(`# ${T.title(r.game, new Date(r.started))}`, '')
  // i colori dei giocatori, per i chip del riassunto (un commento: non si vede altrove)
  if (r.colors && Object.keys(r.colors).length)
    L.push(`<!-- colors ${JSON.stringify(r.colors)} -->`, '')
  if (r.physical) return [...L, ...physicalLines(r, minutes, lang)].join('\n')
  L.push(
    T.info(
      clock(r.started, false),
      clock(r.ended, false),
      minutes,
      who.join(', ') || '—',
      logFile,
      r.table
    ),
    ''
  )
  if (r.goal) L.push(`## ${T.goal}`, '', escapeMd(r.goal), '')
  L.push(`## ${T.inShort}`, '')
  const cols = [
    T.colPlayer,
    T.colDraws,
    T.colMoves,
    T.colFlips,
    T.colShuffles,
    ...(rolls ? [T.colRolls] : []),
    T.colNotes
  ]
  L.push(`| ${cols.join(' | ')} |`, `| ${cols.map(() => '---').join(' | ')} |`)
  for (const p of players) {
    const cells = [
      disp(p),
      count(p, 'draw', 'take'),
      count(p, 'move', 'play', 'return'),
      count(p, 'flip'),
      count(p, 'shuffle'),
      ...(rolls ? [count(p, 'roll')] : []),
      count(p, 'note', 'notebook')
    ]
    L.push(`| ${cells.join(' | ')} |`)
  }
  L.push('')
  if (autos.length) {
    L.push(`## ${T.autos}`, '')
    L.push(`| ${T.colAuto} | ${T.colRuns} | ${T.colMoves} |`, '| --- | ---: | ---: |')
    for (const name of autos) {
      const mine = r.actions.filter((a) => autoOf(a) === name)
      const runs = mine.filter((a) => a.action === 'auto').length
      L.push(`| ${escapeMd(name)} | ${runs} | ${mine.length - runs} |`)
    }
    L.push('')
  }
  if (r.scores?.rows.length) {
    const sc = r.scores
    L.push(`## ${T.scores}`, '')
    L.push(
      `|  | ${sc.players.map(escapeMd).join(' | ')} |`,
      `| --- | ${sc.players.map(() => '---:').join(' | ')} |`
    )
    for (const row of sc.rows)
      L.push(
        `| ${escapeMd(row.label)} | ${row.values.map((v) => (v === null ? '–' : v)).join(' | ')} |`
      )
    L.push(`| ${T.total} | ${sc.totals.join(' | ')} |`, '')
  }
  if (r.feedback?.answers.length) L.push(...feedbackLines(r.feedback, T))
  if (r.contacts && Object.keys(r.contacts).length)
    L.push(
      `## ${T.contacts}`,
      '',
      ...Object.entries(r.contacts).map(
        ([p, c]) => `- ${escapeMd(r.names[p] || p)}: ${escapeMd(c)}`
      ),
      ''
    )
  if (r.dataChanges) L.push(...changesMarkdown(r.dataChanges, lang))
  const notes = r.actions.filter((a) => a.action === 'note' || a.action === 'notebook')
  if (notes.length) {
    L.push(`## ${T.notes}`, '')
    for (const a of notes) {
      const kind =
        a.action === 'notebook'
          ? T.kindNotebook
          : r.table
            ? a.shared
              ? T.kindSharedTable
              : T.kindPrivateTable
            : a.shared
              ? T.kindShared
              : T.kindPrivate
      L.push(
        `- **${clock(a.time, false)} ${a.player ? disp(a.player) : '—'}** (${kind}): ${escapeMd(a.note ?? '')} [${T.goTo(a.n)}](#${T.anchor}-${a.n})`
      )
    }
    L.push('')
  }
  L.push(`## ${T.moves}`, '')
  if (!r.actions.length) L.push(T.noMoves)
  for (const g of groupActions(r.actions)) {
    const a = g[0]
    const text =
      g.length > 1 ? `${groupText(g, lang, r.names)} (${T.range(a.n, g[g.length - 1].n)})` : a.text
    const mark = a.action === 'note' || a.action === 'notebook' ? '📝 ' : ''
    L.push(`${a.n}. ${clock(a.time)} ${mark}${escapeMd(text)}`)
  }
  L.push('')
  const hands = Object.entries(r.hands).filter(([, cards]) => cards.length)
  if (hands.length) {
    L.push(`## ${T.hands}`, '')
    for (const [p, cards] of hands) L.push(`- ${p}: ${cards.map(escapeMd).join(', ')}`)
    L.push('')
  }
  return L.join('\n')
}

/** Il riassunto di una partita al tavolo vero, dopo il titolo: appunti e punteggi, niente mosse */
function physicalLines(r: PlaytestRecord, minutes: number, lang: PlaytestLang): string[] {
  const T = TEXT[lang]
  const ph = r.physical!
  const players = r.scores?.players ?? Object.values(r.names)
  const L: string[] = []
  L.push(
    T.physicalInfo(clock(r.started, false), minutes, players.map(escapeMd).join(', ') || '—'),
    ''
  )
  const first = r.firstSeat !== undefined ? players[r.firstSeat] : undefined
  const facts = [
    ...(first ? [T.firstPlayer(escapeMd(first))] : []),
    ...(r.rounds !== undefined ? [T.roundsPlayed(r.rounds)] : [])
  ]
  if (facts.length) L.push(facts.join(' '), '')
  const section = (title: string, text?: string): void => {
    if (text?.trim()) L.push(`## ${title}`, '', ...paragraphs(text), '')
  }
  section(T.goal, r.goal)
  if (r.scores?.rows.length) {
    const sc = r.scores
    L.push(`## ${T.scores}`, '')
    L.push(
      `|  | ${sc.players.map(escapeMd).join(' | ')} |`,
      `| --- | ${sc.players.map(() => '---:').join(' | ')} |`
    )
    for (const row of sc.rows)
      L.push(
        `| ${escapeMd(row.label)} | ${row.values.map((v) => (v === null ? '–' : v)).join(' | ')} |`
      )
    if (sc.rows.length > 1) L.push(`| ${T.total} | ${sc.totals.join(' | ')} |`)
    L.push('')
  }
  section(T.worked, ph.worked)
  section(T.problems, ph.problems)
  section(T.changes, ph.changes)
  if (r.dataChanges) L.push(...changesMarkdown(r.dataChanges, lang))
  return L
}

/** Un testo scritto a mano, riga per riga: le righe che cominciano con - o * restano un elenco */
const paragraphs = (text: string): string[] =>
  text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l)
    .map((l) => (/^[-*•]\s+/.test(l) ? `- ${escapeMd(l.replace(/^[-*•]\s+/, ''))}` : escapeMd(l)))
    .flatMap((l, i, all) => (l.startsWith('- ') && all[i + 1]?.startsWith('- ') ? [l] : [l, '']))
    .slice(0, -1)

/** Media delle risposte numeriche, a un decimale; null se nessuno ha risposto */
export function feedbackMean(values: (number | string | null)[]): number | null {
  const nums = values.filter((v): v is number => typeof v === 'number')
  return nums.length ? Math.round((nums.reduce((a, b) => a + b, 0) / nums.length) * 10) / 10 : null
}

/** La sezione delle risposte di fine partita: una riga per domanda, una colonna per giocatore */
function feedbackLines(f: PlaytestFeedback, T: (typeof TEXT)['en']): string[] {
  const L: string[] = [`## ${T.feedback}`, '']
  const scale = f.questions.some((q) => q.kind === 'scale')
  L.push(
    `| ${T.question} | ${f.answers.map((a) => escapeMd(a.player)).join(' | ')}${scale ? ` | ${T.mean}` : ''} |`,
    `| --- | ${f.answers.map(() => '---').join(' | ')}${scale ? ' | ---:' : ''} |`
  )
  f.questions.forEach((q, i) => {
    const vals = f.answers.map((a) => a.values[i] ?? null)
    const label = q.kind === 'scale' ? `${q.text} (${q.min ?? 1}-${q.max ?? 5})` : q.text
    const mean = q.kind === 'scale' ? feedbackMean(vals) : null
    L.push(
      `| ${escapeMd(label)} | ${vals.map((v) => (v === null || v === '' ? '–' : escapeMd(String(v)))).join(' | ')}${scale ? ` | ${mean ?? '–'}` : ''} |`
    )
  })
  L.push('')
  return L
}

/** Mosse uguali di fila (stesso giocatore, stessa azione, stesso mazzo, a pochi secondi) */
const GROUP_MS = 4000
const GROUPABLE: PlaytestActionKind[] = ['draw', 'take', 'flip', 'move']

export function groupActions(actions: PlaytestAction[]): PlaytestAction[][] {
  const out: PlaytestAction[][] = []
  for (const a of actions) {
    const g = out[out.length - 1]
    const last = g?.[g.length - 1]
    const same =
      last &&
      GROUPABLE.includes(a.action) &&
      a.action === last.action &&
      a.player === last.player &&
      a.auto === last.auto &&
      a.source === last.source &&
      (a.to ?? '') === (last.to ?? '') &&
      a.faceUp === last.faceUp &&
      a.hidden === last.hidden &&
      a.label != null &&
      last.label != null &&
      // si spostano insieme solo le carte, non mazzi o pedine
      (a.action !== 'move' || (!!a.component?.includes('/') && !!last.component?.includes('/'))) &&
      Date.parse(a.time) - Date.parse(last.time) <= GROUP_MS
    if (same) g.push(a)
    else out.push([a])
  }
  return out
}

/** Una riga per un gruppo di mosse uguali */
function groupText(g: PlaytestAction[], lang: PlaytestLang, names: Record<string, string>): string {
  const T = TEXT[lang]
  const a = g[0]
  const who = a.auto
    ? `⚙ ${a.auto}`
    : a.player && names[a.player]
      ? `${names[a.player]} (${a.player})`
      : a.player
  const labels = g.map((x) => x.label ?? '?')
  if (a.action === 'draw' && a.hidden) return T.drawHandMany(who, g.length, a.source ?? '?')
  if (a.action === 'draw') {
    const left = g[g.length - 1].left ?? 0
    return T.drawTableMany(who, labels, a.source ?? '?', left, a.faceUp)
  }
  if (a.action === 'take')
    return a.hidden ? T.takeMany(who, g.length) : T.takeManyCards(who, labels)
  if (a.action === 'flip') return T.flipMany(who, labels, a.faceUp !== false)
  return T.moveMany(who, [...new Set(labels)])
}

// ——— Testi ———

const IT_MONTHS = [
  'gennaio',
  'febbraio',
  'marzo',
  'aprile',
  'maggio',
  'giugno',
  'luglio',
  'agosto',
  'settembre',
  'ottobre',
  'novembre',
  'dicembre'
]
const EN_MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December'
]

const q = (s: string): string => `«${s}»`
const qe = (s: string): string => `"${s}"`
const P = (p: string | undefined): string => p ?? '?'

const TEXT = {
  it: {
    title: (game: string, d: Date) =>
      `${game}, playtest del ${d.getDate()} ${IT_MONTHS[d.getMonth()]} ${d.getFullYear()}`,
    info: (from: string, to: string, min: number, players: string, file: string, table?: string) =>
      `Registrato da Stella ${table ? `sul tavolo di gioco «${table}»` : 'su Tabletop Simulator'}, dalle ${from} alle ${to} (${min < 1 ? 'meno di un minuto' : min === 1 ? '1 minuto' : `${min} minuti`}). Giocatori: ${players}. Log completo: \`${file}\`.`,
    physicalInfo: (at: string, min: number, players: string) =>
      `Partita giocata a un tavolo vero e annotata a mano, alle ${at}${min ? ` (${min === 1 ? '1 minuto' : `${min} minuti`})` : ''}. Giocatori: ${players}.`,
    firstPlayer: (p: string) => `Ha cominciato ${p}.`,
    roundsPlayed: (n: number) => (n === 1 ? '1 round giocato.' : `${n} round giocati.`),
    goal: 'Obiettivo della sessione',
    worked: 'Che cosa ha funzionato',
    problems: 'Che cosa non ha funzionato',
    changes: 'Modifiche da provare',
    inShort: 'In breve',
    autos: 'Automazioni',
    colAuto: 'Automazione',
    colRuns: 'Volte',
    scores: 'Punteggi',
    total: 'Totale',
    colPlayer: 'Giocatore',
    colDraws: 'Pescate',
    colMoves: 'Spostamenti',
    colFlips: 'Carte girate',
    colShuffles: 'Mescolate',
    colRolls: 'Tiri di dado',
    colNotes: 'Note',
    notes: 'Note',
    feedback: 'Domande di fine partita',
    contacts: 'Contatti per il questionario',
    question: 'Domanda',
    mean: 'Media',
    kindNotebook: 'notebook',
    kindShared: 'chat, condivisa',
    kindPrivate: 'chat, privata',
    kindSharedTable: 'condivisa',
    kindPrivateTable: 'privata',
    goTo: (n: number) => `vai alla mossa ${n}`,
    anchor: 'mossa',
    moves: 'Mosse',
    noMoves: 'Nessuna mossa registrata.',
    hands: 'Carte in mano a fine registrazione',
    unnamedDeck: (g: string) => `mazzo ${g}`,
    unnamedCard: (g: string) => `carta ${g}`,
    unnamedDie: (g: string) => `dado ${g}`,
    unnamedMeeple: (g: string) => `meeple ${g}`,
    unnamedPawn: (g: string) => `pedina ${g}`,
    pawn: (c: PlayerColor) => `pedina ${IT_COLORS[c][0]}`,
    meeple: (c: PlayerColor) => `meeple ${IT_COLORS[c][1]}`,
    unnamedPiece: (g: string) => `pezzo ${g}`,
    drawTable: (p: string | undefined, c: string, deck: string, left: number, up?: boolean) =>
      `${P(p)} pesca ${q(c)} dal mazzo ${deck} e la mette sul tavolo${up === false ? ' coperta' : up ? ' scoperta' : ''} (nel mazzo ne restano ${left})`,
    drawTableMany: (
      p: string | undefined,
      cs: string[],
      deck: string,
      left: number,
      up?: boolean
    ) =>
      `${P(p)} pesca ${cs.length} carte dal mazzo ${deck} e le mette sul tavolo${up === false ? ' coperte' : up ? ' scoperte' : ''} (nel mazzo ne restano ${left}): ${cs.map(q).join(', ')}`,
    drawHandMany: (p: string | undefined, n: number, deck: string) =>
      `${P(p)} pesca in mano ${n} carte dal mazzo ${deck}`,
    flipMany: (p: string | undefined, cs: string[], up: boolean) =>
      `${P(p)} gira ${cs.length} carte a faccia ${up ? 'in su' : 'in giù'}: ${cs.map(q).join(', ')}`,
    moveMany: (p: string | undefined, cs: string[]) =>
      `${P(p)} sposta ${cs.length} carte: ${cs.map(q).join(', ')}`,
    range: (a: number, b: number) => `mosse ${a}–${b}`,
    drawHand: (p: string | undefined, deck: string) =>
      `${P(p)} pesca in mano una carta dal mazzo ${deck}`,
    take: (p: string | undefined) => `${P(p)} prende in mano una carta`,
    takeCard: (p: string | undefined, c: string) => `${P(p)} prende in mano ${q(c)}`,
    takeMany: (p: string | undefined, n: number) => `${P(p)} prende in mano ${n} carte`,
    takeManyCards: (p: string | undefined, cs: string[]) =>
      `${P(p)} prende in mano ${cs.length} carte: ${cs.map(q).join(', ')}`,
    play: (p: string | undefined, c: string) => `${P(p)} gioca ${q(c)} dalla mano`,
    returnHidden: (p: string | undefined, where: string) =>
      `${P(p)} mette una carta della mano ${where}`,
    returnTo: (p: string | undefined, c: string, where: string) => `${P(p)} mette ${q(c)} ${where}`,
    playInto: (p: string | undefined, c: string, where: string) =>
      `${P(p)} gioca ${q(c)} dalla mano e la mette ${where}`,
    takeOut: (p: string | undefined, c: string, from: string) => `${P(p)} prende ${c} ${from}`,
    fromWhere: (type: string | undefined, label: string, known: boolean) =>
      type === 'Deck'
        ? known
          ? `dal mazzo ${label}`
          : 'da una pila di carte'
        : type === 'Bag' || type === 'Infinite'
          ? known
            ? `dal sacchetto ${label}`
            : 'da un sacchetto'
          : 'da una pila',
    intoWhere: (type: string | undefined, label: string, known: boolean) =>
      type === 'Deck'
        ? known
          ? `nel mazzo ${label}`
          : 'in una pila di carte'
        : type === 'Bag' || type === 'Infinite'
          ? known
            ? `nel sacchetto ${label}`
            : 'in un sacchetto'
          : 'in una pila',
    move: (p: string | undefined, c: string, kind: string) =>
      kind === 'card' ? `${P(p)} sposta ${q(c)}` : `${P(p)} sposta ${c}`,
    moveDeck: (p: string | undefined, c: string, n?: number) =>
      `${P(p)} sposta il mazzo ${c}${n != null ? ` (${n === 1 ? '1 carta' : `${n} carte`})` : ''}`,
    shuffle: (p: string | undefined, c: string, n?: number) =>
      `${P(p)} mescola il mazzo ${c}${n != null ? ` (${n === 1 ? '1 carta' : `${n} carte`})` : ''}`,
    roll: (p: string | undefined, c: string, v: string) => `${P(p)} tira ${c}: esce ${v}`,
    flip: (p: string | undefined, c: string, up: boolean, kind: string) =>
      `${P(p)} gira ${kind === 'card' ? q(c) : c} a faccia ${up ? 'in su' : 'in giù'}`,
    seat: (name: string, p: string) => `${name || 'Il giocatore'} passa al posto ${p}`,
    reload: 'La partita è stata ricaricata in TTS: il registratore è stato rimesso',
    note: (p: string | undefined, shared: boolean, t: string) =>
      `${P(p)}, nota ${shared ? 'condivisa' : 'privata'} in chat: ${t}`,
    notebook: (p: string | undefined, title: string, t: string) =>
      `${p ?? title ?? '?'}, notebook${title && !p?.includes(title) ? ` (${title})` : ''}: ${t}`
  },
  en: {
    title: (game: string, d: Date) =>
      `${game}, playtest of ${EN_MONTHS[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`,
    info: (from: string, to: string, min: number, players: string, file: string, table?: string) =>
      `Recorded by Stella ${table ? `on the game table «${table}»` : 'on Tabletop Simulator'}, from ${from} to ${to} (${min < 1 ? 'less than a minute' : min === 1 ? '1 minute' : `${min} minutes`}). Players: ${players}. Full log: \`${file}\`.`,
    physicalInfo: (at: string, min: number, players: string) =>
      `Game played at a real table and noted by hand, at ${at}${min ? ` (${min === 1 ? '1 minute' : `${min} minutes`})` : ''}. Players: ${players}.`,
    firstPlayer: (p: string) => `${p} went first.`,
    roundsPlayed: (n: number) => (n === 1 ? '1 round played.' : `${n} rounds played.`),
    goal: 'Goal of the session',
    worked: 'What worked',
    problems: 'What did not work',
    changes: 'Changes to try',
    inShort: 'At a glance',
    autos: 'Automations',
    colAuto: 'Automation',
    colRuns: 'Runs',
    scores: 'Scores',
    total: 'Total',
    colPlayer: 'Player',
    colDraws: 'Draws',
    colMoves: 'Moves',
    colFlips: 'Cards flipped',
    colShuffles: 'Shuffles',
    colRolls: 'Die rolls',
    colNotes: 'Notes',
    notes: 'Notes',
    feedback: 'End-of-game questions',
    contacts: 'Contacts for the questions',
    question: 'Question',
    mean: 'Mean',
    kindNotebook: 'notebook',
    kindShared: 'chat, shared',
    kindPrivate: 'chat, private',
    kindSharedTable: 'shared',
    kindPrivateTable: 'private',
    goTo: (n: number) => `go to move ${n}`,
    anchor: 'move',
    moves: 'Moves',
    noMoves: 'No moves recorded.',
    hands: 'Cards in hand at the end',
    unnamedDeck: (g: string) => `deck ${g}`,
    unnamedCard: (g: string) => `card ${g}`,
    unnamedDie: (g: string) => `die ${g}`,
    unnamedMeeple: (g: string) => `meeple ${g}`,
    unnamedPawn: (g: string) => `pawn ${g}`,
    pawn: (c: PlayerColor) => `${c.toLowerCase()} pawn`,
    meeple: (c: PlayerColor) => `${c.toLowerCase()} meeple`,
    unnamedPiece: (g: string) => `piece ${g}`,
    drawTable: (p: string | undefined, c: string, deck: string, left: number, up?: boolean) =>
      `${P(p)} draws ${qe(c)} from the ${deck} deck and puts it on the table${up === false ? ' face down' : up ? ' face up' : ''} (${left} left in the deck)`,
    drawTableMany: (
      p: string | undefined,
      cs: string[],
      deck: string,
      left: number,
      up?: boolean
    ) =>
      `${P(p)} draws ${cs.length} cards from the ${deck} deck and puts them on the table${up === false ? ' face down' : up ? ' face up' : ''} (${left} left in the deck): ${cs.map(qe).join(', ')}`,
    drawHandMany: (p: string | undefined, n: number, deck: string) =>
      `${P(p)} draws ${n} cards from the ${deck} deck into their hand`,
    flipMany: (p: string | undefined, cs: string[], up: boolean) =>
      `${P(p)} flips ${cs.length} cards face ${up ? 'up' : 'down'}: ${cs.map(qe).join(', ')}`,
    moveMany: (p: string | undefined, cs: string[]) =>
      `${P(p)} moves ${cs.length} cards: ${cs.map(qe).join(', ')}`,
    range: (a: number, b: number) => `moves ${a}–${b}`,
    drawHand: (p: string | undefined, deck: string) =>
      `${P(p)} draws a card from the ${deck} deck into their hand`,
    take: (p: string | undefined) => `${P(p)} takes a card into their hand`,
    takeCard: (p: string | undefined, c: string) => `${P(p)} takes ${qe(c)} into their hand`,
    takeMany: (p: string | undefined, n: number) => `${P(p)} takes ${n} cards into their hand`,
    takeManyCards: (p: string | undefined, cs: string[]) =>
      `${P(p)} takes ${cs.length} cards into their hand: ${cs.map(qe).join(', ')}`,
    play: (p: string | undefined, c: string) => `${P(p)} plays ${qe(c)} from their hand`,
    returnHidden: (p: string | undefined, where: string) =>
      `${P(p)} puts a card from their hand ${where}`,
    returnTo: (p: string | undefined, c: string, where: string) => `${P(p)} puts ${qe(c)} ${where}`,
    playInto: (p: string | undefined, c: string, where: string) =>
      `${P(p)} plays ${qe(c)} from their hand ${where}`,
    takeOut: (p: string | undefined, c: string, from: string) => `${P(p)} takes ${c} ${from}`,
    fromWhere: (type: string | undefined, label: string, known: boolean) =>
      type === 'Deck'
        ? known
          ? `from the ${label} deck`
          : 'from a pile of cards'
        : type === 'Bag' || type === 'Infinite'
          ? known
            ? `from the ${label} bag`
            : 'from a bag'
          : 'from a stack',
    intoWhere: (type: string | undefined, label: string, known: boolean) =>
      type === 'Deck'
        ? known
          ? `into the ${label} deck`
          : 'onto a pile of cards'
        : type === 'Bag' || type === 'Infinite'
          ? known
            ? `into the ${label} bag`
            : 'into a bag'
          : 'onto a stack',
    move: (p: string | undefined, c: string, kind: string) =>
      kind === 'card' ? `${P(p)} moves ${qe(c)}` : `${P(p)} moves ${c}`,
    moveDeck: (p: string | undefined, c: string, n?: number) =>
      `${P(p)} moves the ${c} deck${n != null ? ` (${n === 1 ? '1 card' : `${n} cards`})` : ''}`,
    shuffle: (p: string | undefined, c: string, n?: number) =>
      `${P(p)} shuffles the ${c} deck${n != null ? ` (${n === 1 ? '1 card' : `${n} cards`})` : ''}`,
    roll: (p: string | undefined, c: string, v: string) => `${P(p)} rolls ${c}: ${v}`,
    flip: (p: string | undefined, c: string, up: boolean, kind: string) =>
      `${P(p)} flips ${kind === 'card' ? qe(c) : c} face ${up ? 'up' : 'down'}`,
    seat: (name: string, p: string) => `${name || 'The player'} moves to the ${p} seat`,
    reload: 'The game was reloaded in TTS: the recorder was put back',
    note: (p: string | undefined, shared: boolean, t: string) =>
      `${P(p)}, ${shared ? 'shared' : 'private'} note in chat: ${t}`,
    notebook: (p: string | undefined, title: string, t: string) =>
      `${p ?? title ?? '?'}, notebook${title && !p?.includes(title) ? ` (${title})` : ''}: ${t}`
  }
} satisfies Record<PlaytestLang, unknown>
