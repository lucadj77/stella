// L'aggiornamento degli oggetti di Stella sul tavolo aperto di Tabletop Simulator 2. Ogni carta e
// ogni pezzo esportato da Stella porta un'etichetta nascosta (Memo) con set e numero: con quella si
// ritrova sul tavolo e prende dai file appena esportati tutto quello che Stella decide (immagini,
// nome, descrizione, tag, snap point, misure, scala, spessore). Posizione, rotazione, blocco,
// ordine dei mazzi e carte in mano restano quelli del tavolo. Le carte nuove vanno in un mazzetto
// a parte, quelle che il progetto non ha più si segnalano e restano; un pezzo che cambia tipo
// dentro un mazzo esce e si mette accanto.

export type TtsData = Record<string, unknown>

/** I campi che restano quelli del tavolo */
const KEEP = new Set(['GUID', 'Transform', 'Locked', 'ContainedObjects', 'DeckIDs'])
/** I campi della faccia di una carta: si confrontano insieme (foglio e casella), non uno per uno */
const FACE = new Set(['CardID', 'CustomDeck'])
/** I campi che Stella scrive solo quando servono: se mancano nei file nuovi, si tolgono */
const OPTIONAL = ['Tags', 'AttachedSnapPoints']
const CARD = new Set(['Card', 'CardCustom'])
const DECK = new Set(['Deck', 'DeckCustom'])

const isObj = (v: unknown): v is TtsData => !!v && typeof v === 'object' && !Array.isArray(v)
const stellaMemo = (d: TtsData): string | null =>
  typeof d.Memo === 'string' && d.Memo.includes('"stella"') ? d.Memo : null
/** Il set scritto nell'etichetta */
function memoSet(memo: string): string {
  try {
    const s = (JSON.parse(memo) as { stella?: { set?: unknown } }).stella?.set
    return typeof s === 'string' ? s : ''
  } catch {
    return ''
  }
}
const kindOf = (name: unknown): string =>
  CARD.has(name as string) ? 'card' : DECK.has(name as string) ? 'deck' : String(name)

/** Le carte e i pezzi dei file esportati, per etichetta (le copie di una carta sono più voci) */
export function freshPieces(objects: TtsData[]): Map<string, TtsData[]> {
  const out = new Map<string, TtsData[]>()
  const walk = (d: TtsData): void => {
    const memo = stellaMemo(d)
    if (memo) {
      const list = out.get(memo) ?? []
      const own = { ...d }
      delete own.ContainedObjects
      list.push(own)
      out.set(memo, list)
    }
    if (Array.isArray(d.ContainedObjects)) for (const c of d.ContainedObjects) if (isObj(c)) walk(c)
  }
  objects.forEach(walk)
  return out
}

/** Un valore che TTS può anche non scrivere */
const blank = (v: unknown): boolean =>
  v === undefined || v === null || v === '' || v === false || (Array.isArray(v) && !v.length)

/**
 * Il valore del tavolo ha già tutto quello del valore nuovo: numeri uguali fino alla quarta cifra
 * (TTS li riscrive arrotondati), i campi in più che TTS aggiunge non contano, un campo vuoto vale
 * quanto uno che manca
 */
export function covers(fresh: unknown, old: unknown): boolean {
  if (blank(fresh)) return blank(old)
  if (typeof fresh === 'number' && typeof old === 'number') return Math.abs(fresh - old) < 1e-4
  if (Array.isArray(fresh))
    return (
      Array.isArray(old) && fresh.length === old.length && fresh.every((x, i) => covers(x, old[i]))
    )
  if (isObj(fresh)) return isObj(old) && Object.keys(fresh).every((k) => covers(fresh[k], old[k]))
  return fresh === old
}

/** Il pezzo del tavolo è diverso da quello appena esportato, in quello che decide Stella */
export function needsUpdate(old: TtsData, fresh: TtsData): boolean {
  for (const [k, v] of Object.entries(fresh))
    if (!KEEP.has(k) && !FACE.has(k) && k !== 'Name' && !covers(v, old[k])) return true
  if (cardFace(fresh) !== cardFace(old)) return true
  for (const k of OPTIONAL) if (!(k in fresh) && !blank(old[k])) return true
  const ft = isObj(fresh.Transform) ? fresh.Transform : {}
  const ot = isObj(old.Transform) ? old.Transform : {}
  return ['scaleX', 'scaleY', 'scaleZ'].some(
    (k) => typeof ft[k] === 'number' && !covers(ft[k], ot[k])
  )
}

/** Il pezzo del tavolo con i dati nuovi: quello che decide Stella cambia, il resto resta */
export function mergePiece(old: TtsData, fresh: TtsData): TtsData {
  const out: TtsData = { ...old }
  for (const [k, v] of Object.entries(fresh)) if (!KEEP.has(k)) out[k] = v
  for (const k of OPTIONAL) if (!(k in fresh)) delete out[k]
  // carta o mazzo: il nome dell'oggetto resta quello del tavolo (Card dentro un mazzo)
  if (kindOf(old.Name) === kindOf(fresh.Name)) out.Name = old.Name
  const t = isObj(old.Transform) ? { ...old.Transform } : {}
  if (isObj(fresh.Transform))
    for (const k of ['scaleX', 'scaleY', 'scaleZ'])
      if (typeof fresh.Transform[k] === 'number') t[k] = fresh.Transform[k]
  out.Transform = t
  return out
}

/** Un foglio di carte di un mazzo, per riconoscere lo stesso foglio con un numero diverso */
const sheetKey = (e: unknown): string =>
  isObj(e) ? JSON.stringify([e.FaceURL, e.BackURL, e.NumWidth, e.NumHeight]) : ''

/**
 * La faccia di una carta: il suo foglio e la casella nel foglio. Il numero del foglio cambia da
 * un mazzo all'altro, quindi non conta; conta la casella, che cambia quando cambiano le carte del
 * foglio (una tolta o aggiunta prima di lei)
 */
export function cardFace(d: TtsData): string {
  if (typeof d.CardID !== 'number') return ''
  const own = isObj(d.CustomDeck) ? d.CustomDeck : {}
  return `${sheetKey(own[String(Math.floor(d.CardID / 100))])}#${d.CardID % 100}`
}

/**
 * Riscrive i numeri delle carte di un mazzo: ogni carta porta il suo foglio (CustomDeck), ma fogli
 * di esportazioni diverse possono avere lo stesso numero. Lo stesso foglio prende un numero solo;
 * il mazzo riceve DeckIDs e CustomDeck delle sue carte, nell'ordine in cui sono.
 */
export function renumberDeck(deck: TtsData): void {
  const cards = (Array.isArray(deck.ContainedObjects) ? deck.ContainedObjects : []).filter(isObj)
  const bySheet = new Map<string, number>()
  const custom: Record<string, unknown> = {}
  const ids: number[] = []
  const old = isObj(deck.CustomDeck) ? deck.CustomDeck : {}
  for (const c of cards) {
    if (typeof c.CardID !== 'number') continue
    const n = Math.floor(c.CardID / 100)
    const slot = c.CardID % 100
    const own = isObj(c.CustomDeck) ? c.CustomDeck : {}
    const entry = own[String(n)] ?? old[String(n)]
    const key = sheetKey(entry)
    let id = bySheet.get(key)
    if (id === undefined) {
      id = n
      while (custom[String(id)] !== undefined) id++
      bySheet.set(key, id)
      custom[String(id)] = entry
    }
    const cardId = id * 100 + slot
    c.CardID = cardId
    c.CustomDeck = { [String(id)]: entry }
    ids.push(cardId)
  }
  deck.DeckIDs = ids
  deck.CustomDeck = custom
}

export interface TablePlan {
  /** Oggetti del tavolo da ricreare con i dati nuovi, dove sono */
  replace: { guid: string; data: TtsData }[]
  /** Pezzi usciti da un mazzo perché hanno cambiato tipo: si mettono dove dice il loro Transform */
  popped: TtsData[]
  /** Pezzi nuovi da mettere accanto al tavolo: le carte in un mazzetto, gli altri uno per uno */
  added: TtsData[]
  /** Quante carte e pezzi nuovi */
  addedCount: number
  /** Carte e pezzi cambiati (anche dentro i mazzi) */
  updated: number
  /** Pezzi che hanno cambiato tipo, ricreati nella stessa posizione */
  recreated: number
  /** Nomi delle carte e dei pezzi che il progetto non ha più (restano sul tavolo) */
  missing: string[]
}

/** Che cosa fare sul tavolo: `table` sono i dati degli oggetti del tavolo con pezzi di Stella */
export function planUpdate(
  table: TtsData[],
  fresh: Map<string, TtsData[]>,
  how: {
    /** Nome del mazzetto delle carte nuove */
    newDeckName: string
    /** I set esportati: un pezzo di un altro set non è sparito */
    sets: string[]
    /** Esportate solo alcune carte: nessun pezzo è sparito */
    partial: boolean
  }
): TablePlan {
  const plan: TablePlan = {
    replace: [],
    popped: [],
    added: [],
    addedCount: 0,
    updated: 0,
    recreated: 0,
    missing: []
  }
  const seen = new Set<string>()
  const missing = new Set<string>()
  const pick = (memo: string): TtsData => fresh.get(memo)![0]

  /** Un pezzo: i dati aggiornati e se è cambiato; null se è sparito ma resta com'è */
  const piece = (d: TtsData): { data: TtsData; changed: boolean } => {
    const memo = stellaMemo(d)
    if (!memo) return { data: d, changed: false }
    if (!fresh.has(memo)) {
      if (how.partial || !how.sets.includes(memoSet(memo))) return { data: d, changed: false }
      missing.add(typeof d.Nickname === 'string' && d.Nickname ? d.Nickname : memo)
      return { data: d, changed: false }
    }
    seen.add(memo)
    if (!needsUpdate(d, pick(memo))) return { data: d, changed: false }
    plan.updated++
    return { data: mergePiece(d, pick(memo)), changed: true }
  }

  for (const top of table) {
    const guid = typeof top.GUID === 'string' ? top.GUID : ''
    if (!guid) continue
    const memo = stellaMemo(top)
    if (memo && fresh.has(memo) && kindOf(top.Name) !== kindOf(pick(memo).Name)) {
      // cambiato tipo: si ricrea dai dati nuovi, nella stessa posizione
      seen.add(memo)
      const f = pick(memo)
      plan.replace.push({
        guid,
        data: { ...f, GUID: guid, Transform: keepPlace(top.Transform, f.Transform) }
      })
      plan.recreated++
      continue
    }
    let { data, changed } = piece(top)
    if (Array.isArray(top.ContainedObjects)) {
      const inside: TtsData[] = []
      let any = false
      for (const c of top.ContainedObjects) {
        if (!isObj(c)) continue
        const m = stellaMemo(c)
        if (
          m &&
          fresh.has(m) &&
          kindOf(c.Name) !== kindOf(pick(m).Name) &&
          DECK.has(top.Name as string)
        ) {
          // dentro un mazzo non sta più: esce e si mette accanto al mazzo
          seen.add(m)
          const f = pick(m)
          plan.popped.push({ ...f, Transform: beside(top.Transform, f.Transform) })
          plan.recreated++
          any = true
          continue
        }
        const r = piece(c)
        inside.push(r.data)
        any = any || r.changed
      }
      if (any) {
        data = { ...data, ContainedObjects: inside }
        // la misura di un mazzo è la scala del mazzo, non quella delle carte che contiene
        const first = inside.find((c) => isObj(c.Transform) && stellaMemo(c))
        if (first && isObj(first.Transform)) {
          const t: TtsData = isObj(data.Transform) ? { ...data.Transform } : {}
          for (const k of ['scaleX', 'scaleY', 'scaleZ'])
            if (typeof first.Transform[k] === 'number') t[k] = first.Transform[k]
          data.Transform = t
        }
        if (DECK.has(top.Name as string)) renumberDeck(data)
        changed = true
      }
    }
    if (changed) plan.replace.push({ guid, data })
  }

  // le carte e i pezzi nuovi
  const cards: TtsData[] = []
  for (const [memo, list] of fresh) {
    if (seen.has(memo)) continue
    for (const f of list) {
      plan.addedCount++
      if (kindOf(f.Name) === 'card') cards.push({ ...f, Name: 'Card' })
      else plan.added.push(f)
    }
  }
  if (cards.length === 1) plan.added.unshift({ ...cards[0], Name: 'CardCustom' })
  else if (cards.length) {
    const deck: TtsData = {
      Name: 'Deck',
      Transform: cards[0].Transform,
      Nickname: how.newDeckName,
      Description: '',
      ContainedObjects: cards,
      Locked: false,
      Grid: true,
      Snap: true,
      Hands: false
    }
    renumberDeck(deck)
    plan.added.unshift(deck)
  }
  plan.missing = [...missing]
  return plan
}

/** Posizione e rotazione del tavolo, scala dei dati nuovi */
function keepPlace(old: unknown, fresh: unknown): TtsData {
  const t: TtsData = isObj(old) ? { ...old } : {}
  if (isObj(fresh))
    for (const k of ['scaleX', 'scaleY', 'scaleZ'])
      if (typeof fresh[k] === 'number') t[k] = fresh[k]
  return t
}

/** Accanto a un oggetto del tavolo, un po' a destra */
function beside(old: unknown, fresh: unknown): TtsData {
  const t = keepPlace(old, fresh)
  if (typeof t.posX === 'number') t.posX += 3
  if (typeof t.posY === 'number') t.posY += 1
  return t
}
