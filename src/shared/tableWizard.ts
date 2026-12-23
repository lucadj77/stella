import type { ComponentKind } from './model/template'
import type { GenericShape } from './table'

// Il percorso a domande per un tavolo nuovo: le risposte su ogni componente diventano le righe di
// un file .table, con i pezzi già disposti nelle aree. Scrive solo righe che il formato conosce, così
// il risultato si ritocca dopo in Prepara il tavolo come un tavolo fatto a mano.

/** Quello che il percorso sa di un set del progetto */
export interface WizardSet {
  name: string
  kind: ComponentKind
  /** La misura di una carta, in mm */
  w: number
  h: number
  /** Le copie di ogni riga del foglio */
  rows: number[]
  /** Quanti dadi ne escono (per un set di facce di dado) */
  dice: number
  /** Le colonne del foglio */
  headers: string[]
}

/** Come si dividono fra i giocatori le carte di un mazzo nell'area del giocatore */
export type WizardShare = 'copy' | 'column' | 'divide'

/** Le risposte su un componente */
export interface WizardComp {
  set: string
  use: boolean
  area: 'common' | 'player'
  /** Tessere, segnalini, pedine: riserva, sacchetto o mazzo coperto */
  form?: 'deck' | 'supply' | 'bag'
  /** Riserva: quanti pezzi per riga (0 = senza fine; manca = le copie del foglio) */
  count?: number
  /** Mazzo nell'area del giocatore: una copia a testa, le carte col suo numero, diviso fra tutti */
  share?: WizardShare
  /** share=column: la colonna col numero del giocatore */
  column?: string
  /** Tabellone nell'area del giocatore: la riga del set col numero del posto */
  perSeat?: boolean
  /** Carte in mano a ogni giocatore all'inizio (0 = nessuna) */
  hand?: number
  /** Carte sul tavolo all'inizio, in una griglia */
  grid?: { rows: number; cols: number; face: 'up' | 'down'; on?: string }
  /** Le carte che avanzano: mazzo di pesca, nella scatola, in mazzetti */
  leftover?: 'deck' | 'box' | 'split'
  split?: number
  /** Nell'ordine del foglio, senza mescolare */
  ordered?: boolean
  /** Una pila degli scarti accanto al mazzo */
  discard?: boolean
  /** Quando il mazzo finisce: niente, si rimescolano gli scarti, finisce la partita */
  empty?: 'nothing' | 'reshuffle' | 'end'
}

/** Pezzi generici: cubetti, pedine, meeple, dischetti */
export interface WizardPieces {
  shape: GenericShape
  count: number
  area: 'common' | 'player'
  /** Nell'area comune; nell'area del giocatore è il suo colore */
  color?: string
}

export interface WizardAnswers {
  players: { min: number; max: number }
  comps: WizardComp[]
  pieces: WizardPieces[]
}

/** I testi che finiscono nel file, nella lingua dell'interfaccia */
export interface WizardTexts {
  common: string
  player: string
  hand: string
  /** Le parole per i nomi delle pile degli scarti e delle griglie, come `scarti` e `tavolo` */
  discardsId: string
  tableId: string
  discards(set: string): string
  reshuffle(set: string): string
  endGame(set: string): string
}

/** La griglia disegnata sul template di un tabellone, in mm dal suo angolo */
export interface WizardBoardGrid {
  x: number
  y: number
  rows: number
  cols: number
  gap: number
}

/** Le domande che valgono per un set, dal suo tipo */
export function wizardDefaults(s: WizardSet): WizardComp {
  const base = { set: s.name, use: true, area: 'common' as const }
  switch (s.kind) {
    case 'board':
      return { ...base }
    case 'die':
      return { ...base }
    case 'token':
    case 'standee':
      return { ...base, form: 'supply' }
    case 'tile':
      return { ...base, form: 'deck', ordered: false, leftover: 'deck' }
    default:
      return { ...base, hand: 0, leftover: 'deck', discard: false, empty: 'nothing' }
  }
}

/** Un nome per i riferimenti `@nome`: minuscolo, senza spazi né simboli */
export function wizardId(text: string): string {
  const id = text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
  return id || 'x'
}

const GAP = 10
const mm = (n: number): string => String(Math.round(n * 10) / 10)
const refSet = (set: string): string => set.replace(/%/g, '%25').replace(/ /g, '%20')
const quoted = (label: string): string =>
  label ? ` "${label.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"` : ''
const PIECE = 16

/** Un pezzo da disporre: la sua misura e le righe che scrive dove finisce */
interface Box {
  w: number
  h: number
  lines(x: number, y: number): string[]
}

/** I pezzi in file, da sinistra a destra, andando a capo oltre la larghezza */
function pack(boxes: Box[], width: number): string[] {
  const max = Math.max(width, ...boxes.map((b) => b.w))
  const out: string[] = []
  let x = 0
  let y = 0
  let rowH = 0
  for (const b of boxes) {
    if (x > 0 && x + b.w > max) {
      x = 0
      y += rowH + GAP
      rowH = 0
    }
    out.push(...b.lines(x, y))
    if (b.w) x += b.w + GAP
    rowH = Math.max(rowH, b.h)
  }
  return out
}

/** Il testo del tavolo dalle risposte */
export function wizardTable(
  a: WizardAnswers,
  sets: WizardSet[],
  texts: WizardTexts,
  boardGrid?: (set: string) => WizardBoardGrid | null
): string {
  const { min, max } = a.players
  const head = [`players ${min === max ? min : `${min}-${max}`}`]
  const automations: string[] = []
  const used = new Set<string>()
  /** Un nome libero, per due mazzi dello stesso set o nomi che si somigliano */
  const unique = (base: string): string => {
    let n = base
    for (let k = 2; used.has(n); k++) n = `${base}-${k}`
    used.add(n)
    return n
  }
  const area = { common: [] as Box[], player: [] as Box[] }
  const before = { common: [] as Box[], player: [] as Box[] }
  const extra = { common: [] as string[], player: [] as string[] }
  const hands: string[] = []
  const comps = a.comps.filter((c) => c.use)
  const setOf = (name: string): WizardSet | undefined => sets.find((s) => s.name === name)
  // i tabelloni per primi, con il nome che le griglie usano per posarcisi sopra
  const boards = new Map<string, { name: string; area: 'common' | 'player' }>()
  for (const c of comps) {
    const s = setOf(c.set)
    if (!s || s.kind !== 'board') continue
    const name = unique(wizardId(s.name))
    boards.set(s.name, { name, area: c.area })
    const ref = refSet(s.name)
    if (c.area === 'player' && c.perSeat !== false) {
      before.player.push({
        w: s.w,
        h: s.h,
        lines: (x, y) => [`card ${ref}/{seat} ${mm(x)},${mm(y)} name=${name}`]
      })
      continue
    }
    s.rows.forEach((_, i) =>
      before[c.area].push({
        w: s.w,
        h: s.h,
        lines: (x, y) => [
          `card ${ref}/${i + 1} ${mm(x)},${mm(y)} name=${i ? unique(`${name}-${i + 1}`) : name}`
        ]
      })
    )
  }
  for (const c of comps) {
    const s = setOf(c.set)
    if (!s || s.kind === 'board') continue
    const ref = refSet(s.name)
    const id = wizardId(s.name)
    if (s.kind === 'die') {
      for (let k = 1; k <= Math.max(1, s.dice); k++)
        area[c.area].push({
          w: PIECE,
          h: PIECE,
          lines: (x, y) => [`die ${ref}/${k} ${mm(x)},${mm(y)}`]
        })
      continue
    }
    const form = s.kind === 'card' ? 'deck' : (c.form ?? 'supply')
    if (form === 'supply') {
      s.rows.forEach((copies, i) => {
        const count = c.count === undefined ? copies : c.count
        area[c.area].push({
          w: s.w,
          h: s.h,
          lines: (x, y) => [
            `supply ${ref}/${i + 1} ${mm(x)},${mm(y)}${count > 0 ? ` count=${count}` : ''} name=${unique(s.rows.length > 1 ? `${id}-${i + 1}` : id)}`
          ]
        })
      })
      continue
    }
    if (form === 'bag') {
      const items = s.rows.map((copies, i) => `${ref}/${i + 1}${copies > 1 ? `*${copies}` : ''}`)
      area[c.area].push({
        w: 30,
        h: 30,
        lines: (x, y) => [`bag ${mm(x)},${mm(y)} ${items.join(' ')}${quoted(s.name)}`]
      })
      continue
    }
    // un mazzo: diviso fra tutti sta nell'area comune e finisce nelle mani
    const total = s.rows.reduce((n, k) => n + k, 0)
    const divide = c.area === 'player' && c.share === 'divide'
    const where = divide ? 'common' : c.area
    const name = unique(id)
    const opts: string[] = [`name=${name}`]
    if (c.area === 'player' && c.share === 'copy') opts.push('each')
    if (c.area === 'player' && c.share === 'column' && c.column)
      opts.push(`where=${refSet(c.column)}={seat}`)
    if (c.ordered) opts.push('shuffle=no')
    if (divide || c.leftover === 'box') opts.push('leftover=box')
    else if (c.leftover === 'split' && (c.split ?? 0) > 1) opts.push(`split=${c.split}`)
    if (divide) hands.push(`from=@${name} count={FLOOR(${total} / players)}`)
    else if ((c.hand ?? 0) > 0) hands.push(`from=@${name} count=${c.hand}`)
    const discard =
      !divide && (c.discard || c.empty === 'reshuffle') ? unique(`${texts.discardsId}-${id}`) : null
    // anche un mazzo che va nella scatola ha il suo posto: in Prepara il tavolo si vede
    area[where].push({
      w: s.w + (discard ? s.w + GAP : 0),
      h: s.h,
      lines: (x, y) => [
        `deck ${ref}/1?side=back ${mm(x)},${mm(y)} ${opts.join(' ')}${quoted(s.name)}`,
        ...(discard
          ? [
              `zone ${mm(x + s.w + GAP)},${mm(y)} ${mm(s.w)}x${mm(s.h)} name=${discard}${quoted(texts.discards(s.name))}`
            ]
          : [])
      ]
    })
    if (c.grid && c.grid.rows > 0 && c.grid.cols > 0) {
      const g = c.grid
      const grid = unique(`${id}-${texts.tableId}`)
      const board = g.on ? boards.get(g.on) : undefined
      const fill = `fill ${grid} all from=@${name} face=${g.face}`
      if (board && board.area === where) {
        const spec = boardGrid?.(g.on!) ?? null
        const rows = spec?.rows ?? g.rows
        const cols = spec?.cols ?? g.cols
        extra[where].push(
          `grid ${grid} ${mm(spec?.x ?? 5)},${mm(spec?.y ?? 5)} ${rows}x${cols} cell=${ref} gap=${mm(spec?.gap ?? 4)} snap on=@${board.name}`,
          fill
        )
      } else {
        const gap = 4
        area[where].push({
          w: g.cols * s.w + (g.cols - 1) * gap,
          h: g.rows * s.h + (g.rows - 1) * gap,
          lines: (x, y) => [
            `grid ${grid} ${mm(x)},${mm(y)} ${g.rows}x${g.cols} cell=${ref} gap=${gap} snap`,
            fill
          ]
        })
      }
    }
    if (!divide && c.empty === 'reshuffle' && discard)
      automations.push(
        '',
        `automation${quoted(texts.reshuffle(s.name))}`,
        `  on deck.empty @${name}`,
        `  shuffle @${name} reshuffle=@${discard}`
      )
    if (!divide && c.empty === 'end')
      automations.push(
        '',
        `automation${quoted(texts.endGame(s.name))}`,
        `  on deck.empty @${name}`,
        '  end game'
      )
  }
  for (const p of a.pieces) {
    if (p.count < 1) continue
    const color = p.area === 'player' ? '{color}' : (p.color ?? '#808080')
    area[p.area].push({
      w: PIECE,
      h: PIECE,
      lines: (x, y) => [
        p.count === 1
          ? `piece ${p.shape}:${color} ${mm(x)},${mm(y)}`
          : `supply ${p.shape}:${color} ${mm(x)},${mm(y)} count=${p.count}`
      ]
    })
  }
  const body = (k: 'common' | 'player', width: number): string[] => {
    // i tabelloni sopra, il resto sotto di loro
    const top = pack(before[k], width)
    const h = boxesHeight(before[k], width)
    const rest = pack(area[k], width).map((l) => shift(l, h ? h + GAP : 0))
    return [...top, ...extra[k], ...rest]
  }
  const out = [...head]
  const common = body('common', 600)
  if (common.length) out.push('', `area common${quoted(texts.common)}`, ...common)
  const player = body('player', 400)
  if (hands.length) player.push(`hand${quoted(texts.hand)} others=back ${hands.join(' ')}`)
  // un'area del giocatore minima, perché le etichette dei posti non si sovrappongano
  if (player.length) out.push('', `area player${quoted(texts.player)} size=160x90`, ...player)
  out.push(...automations)
  return out.join('\n') + '\n'
}

/** Quanto spazio in altezza prendono i pezzi disposti da pack */
function boxesHeight(boxes: Box[], width: number): number {
  if (!boxes.length) return 0
  const max = Math.max(width, ...boxes.map((b) => b.w))
  let x = 0
  let y = 0
  let rowH = 0
  for (const b of boxes) {
    if (x > 0 && x + b.w > max) {
      x = 0
      y += rowH + GAP
      rowH = 0
    }
    if (b.w) x += b.w + GAP
    rowH = Math.max(rowH, b.h)
  }
  return y + rowH
}

/** Sposta in basso la posizione `x,y` di una riga (la prima coppia di numeri) */
function shift(line: string, dy: number): string {
  if (!dy) return line
  return line.replace(/ (-?[\d.]+),(-?[\d.]+)(?= |$)/, (_, x, y) => ` ${x},${mm(Number(y) + dy)}`)
}

/** Un tavolo senza componenti: solo giocatori, colore, rotazione e aree vuote */
export function tableIsEmpty(text: string): boolean {
  return text
    .split('\n')
    .map((l) => l.replace(/\s(\/\/|#).*$/, '').trim())
    .every(
      (l) =>
        !l || l.startsWith('//') || l.startsWith('#') || /^(players|color|rotation|area)\b/.test(l)
    )
}
