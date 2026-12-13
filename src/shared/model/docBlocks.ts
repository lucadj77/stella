import { documentBoxes, parseDocument, type DocBlock } from './document'
import type { DocBox } from './docBox'
import type { DocEdit } from './docEdit'

// Lavorare sulla pagina di un documento: scegliere un blocco (un titolo, un paragrafo, una tabella,
// una riga di immagini, un riquadro intero…), spostarlo, duplicarlo, eliminarlo, inserirne uno
// nuovo in un punto. Ogni gesto diventa una modifica del testo Markdown limitata alle righe del
// blocco: il resto del file, commenti e righe che Stella non capisce compresi, resta com'è.

/** Un pezzo del documento che si sceglie e si sposta intero */
export interface DocItem {
  /** Posizione nel documento, nell'ordine: un riquadro viene prima dei blocchi che contiene */
  index: number
  kind: DocBlock['kind'] | 'box'
  /** Inizio della prima riga e fine dell'ultima, senza le righe vuote attorno */
  from: number
  to: number
  /** Il blocco, per tutti tranne i riquadri */
  block?: DocBlock
  /** Il riquadro: il blocco che sta dentro un riquadro, o il riquadro stesso */
  box?: DocBox
}

/** Un punto in cui lasciare o inserire un blocco: sempre all'inizio di una riga, o in fondo */
export interface DocSlot {
  at: number
  /** L'elemento prima del quale va; null per la fine di un riquadro o del documento */
  before: DocItem | null
  /** La fine del riquadro in cui sta il punto (prima della riga che lo chiude) */
  boxEnd?: DocBox
}

const lineStarts = (src: string): number[] => {
  const out = [0]
  for (let i = 0; i < src.length; i++) if (src[i] === '\n') out.push(i + 1)
  return out
}

/**
 * I blocchi e i riquadri del documento con le righe che occupano. Un blocco finisce all'ultima
 * riga piena prima del blocco dopo, di una riga di un riquadro o di una riga <!-- clear -->.
 */
export function documentItems(source: string): DocItem[] {
  const src = source.replace(/\r\n?/g, '\n')
  const blocks = parseDocument(src)
  const boxes = documentBoxes(src)
  const starts = lineStarts(src)
  const lines = src.split('\n')
  // inizio delle righe che chiudono un blocco: riquadri e clear
  const stops = new Set<number>()
  for (const b of boxes) {
    stops.add(b.from)
    if (b.endFrom !== null) stops.add(b.endFrom)
  }
  for (let k = 0; k < lines.length; k++)
    if (/^\s*<!--\s*clear\s*-->\s*$/.test(lines[k])) stops.add(starts[k])
  const lineOf = (pos: number): number => {
    let lo = 0
    let hi = starts.length - 1
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1
      if (starts[mid] <= pos) lo = mid
      else hi = mid - 1
    }
    return lo
  }
  // i commenti %% contano come righe vuote, come per il parser
  const plain = src.replace(/%%[\s\S]*?(?:%%|$)/g, (c) => c.replace(/[^\n]/g, ' ')).split('\n')
  const items: DocItem[] = []
  blocks.forEach((b, k) => {
    // le proprietà mostrate in testa non sono un blocco del testo
    if (b.from === 0 && b.kind === 'table' && !b.header.length && /^---\s*$/.test(lines[0])) return
    const first = lineOf(b.from)
    const next = blocks[k + 1]
    let stop = next ? lineOf(next.from) : lines.length
    for (let l = first + 1; l < stop; l++)
      if (stops.has(starts[l])) {
        stop = l
        break
      }
    let last = stop - 1
    while (last > first && !plain[last].trim()) last--
    items.push({
      index: 0,
      kind: b.kind,
      from: b.from,
      to: starts[last] + lines[last].length,
      block: b,
      ...(b.box ? { box: b.box } : {})
    })
  })
  for (const box of boxes) items.push({ index: 0, kind: 'box', from: box.from, to: box.to, box })
  items.sort((a, b) => a.from - b.from || (a.kind === 'box' ? -1 : 1))
  items.forEach((it, k) => (it.index = k))
  return items
}

/** L'elemento che comincia in `from` (un riquadro se `box`) */
export function itemAt(items: DocItem[], from: number, box = false): DocItem | undefined {
  return items.find((it) => it.from === from && (it.kind === 'box') === box)
}

/**
 * I punti in cui si può lasciare un blocco: prima di ogni blocco e di ogni riquadro, in fondo a
 * ogni riquadro (dentro) e in fondo al documento
 */
export function documentSlots(source: string, items = documentItems(source)): DocSlot[] {
  const slots: DocSlot[] = []
  let open: DocBox[] = []
  const end = (b: DocBox): number => b.endFrom ?? b.to
  const close = (upTo: number): void => {
    for (const b of open.filter((x) => end(x) <= upTo).sort((x, y) => end(x) - end(y)))
      slots.push({ at: end(b), before: null, boxEnd: b })
    open = open.filter((x) => end(x) > upTo)
  }
  for (const it of items) {
    close(it.from)
    slots.push({ at: it.from, before: it })
    if (it.kind === 'box') open.push(it.box!)
  }
  close(Infinity)
  slots.push({ at: source.length, before: null })
  return slots
}

/** Il pezzo di testo tra from e to, con le righe intere */
function wholeLines(src: string, from: number, to: number): [number, number] {
  const start = src.lastIndexOf('\n', from - 1) + 1
  const nl = src.indexOf('\n', to)
  return [start, nl < 0 ? src.length : nl]
}

/**
 * Toglie le righe tra from e to e lascia una sola riga vuota tra quello che c'era prima e quello
 * che viene dopo. Restituisce il testo e dove sono finiti i due lati.
 */
function cut(src: string, from: number, to: number): { text: string; at: number } {
  const [a, b] = wholeLines(src, from, to)
  let before = src.slice(0, a)
  let after = src.slice(b)
  before = before.replace(/\n*$/, '')
  after = after.replace(/^\n*/, '')
  const glue = before && after ? '\n\n' : ''
  const tail = !after && before && src.endsWith('\n') ? '\n' : ''
  return { text: before + glue + after + tail, at: before.length + (before && after ? 2 : 0) }
}

/** Inserisce `md` su righe sue nel punto `at` (inizio di una riga o fine del testo) */
export function insertAt(src: string, at: number, md: string): DocEdit {
  const pos = Math.max(0, Math.min(at, src.length))
  const before = src.slice(0, pos)
  const after = src.slice(pos)
  const lead = !before || before.endsWith('\n\n') ? '' : before.endsWith('\n') ? '\n' : '\n\n'
  const tail = !after ? '' : after.startsWith('\n\n') ? '' : after.startsWith('\n') ? '\n' : '\n\n'
  const from = before.length + lead.length
  return { text: before + lead + md + tail + after, from, to: from + md.length }
}

/** Toglie un elemento (con un riquadro va via anche il suo contenuto) */
export function removeItem(src: string, item: Pick<DocItem, 'from' | 'to'>): DocEdit {
  const out = cut(src, item.from, item.to)
  return { text: out.text, from: out.at, to: out.at }
}

/** Una copia dell'elemento subito sotto di lui */
export function duplicateItem(src: string, item: Pick<DocItem, 'from' | 'to'>): DocEdit {
  const [a, b] = wholeLines(src, item.from, item.to)
  return insertAt(src, b, src.slice(a, b))
}

/**
 * Sposta l'elemento nel punto `at` del testo di adesso; lasciarlo dove già sta, o dentro sé
 * stesso, non cambia nulla
 */
export function moveItem(src: string, item: Pick<DocItem, 'from' | 'to'>, at: number): DocEdit {
  const [a, b] = wholeLines(src, item.from, item.to)
  if (at >= a && at <= b + 1) return { text: src, from: item.from, to: item.to }
  const piece = src.slice(a, b)
  const out = cut(src, item.from, item.to)
  // il punto dopo il pezzo tolto si sposta indietro quanto si è accorciato il testo
  const target = at > b ? at - (src.length - out.text.length) : at
  return insertAt(out.text, Math.max(0, Math.min(target, out.text.length)), piece)
}

/**
 * Sposta l'elemento prima di quello che lo precede (-1) o dopo quello che lo segue (+1), tra gli
 * elementi allo stesso livello: dentro un riquadro resta nel riquadro, uno fuori salta i riquadri
 * interi
 */
export function moveItemBy(src: string, item: DocItem, dir: -1 | 1): DocEdit | null {
  const inBox = item.kind !== 'box' && item.box ? item.box.from : null
  // gli elementi allo stesso livello: dentro un riquadro i suoi blocchi, fuori i riquadri interi
  const peers = documentItems(src).filter((it) =>
    inBox !== null ? it.kind !== 'box' && it.box?.from === inBox : it.kind === 'box' || !it.box
  )
  const k = peers.findIndex(
    (it) => it.from === item.from && (it.kind === 'box') === (item.kind === 'box')
  )
  if (k < 0) return null
  if (dir < 0) return k === 0 ? null : moveItem(src, item, peers[k - 1].from)
  if (k === peers.length - 1) return null
  const next = peers[k + 1]
  const [, end] = wholeLines(src, next.from, next.to)
  // subito dopo l'elemento che segue: dopo l'ultimo di un riquadro si resta dentro
  return moveItem(src, item, Math.min(end + 1, src.length))
}

/** Cambia (o toglie, con null) le opzioni dopo il ? della sorgente di un'immagine o di una carta */
export function withSourceOptions(src: string, changes: Record<string, string | null>): string {
  const raw = src.trim()
  const q = raw.indexOf('?')
  const path = q < 0 ? raw : raw.slice(0, q)
  const parts =
    q < 0
      ? []
      : raw
          .slice(q + 1)
          .split('&')
          .filter((p) => p.trim())
  const keyOf = (p: string): string => p.split('=')[0].trim()
  const out: string[] = []
  const done = new Set<string>()
  for (const p of parts) {
    const k = keyOf(p)
    if (k in changes) {
      if (!done.has(k) && changes[k] !== null) out.push(`${k}=${changes[k]}`)
      done.add(k)
    } else out.push(p)
  }
  for (const [k, v] of Object.entries(changes))
    if (!done.has(k) && v !== null) out.push(`${k}=${v}`)
  return out.length ? `${path}?${out.join('&')}` : path
}

const IMAGE = /!\[([^\]]*)\]\(([^)]*)\)/g

/**
 * Cambia le opzioni di un'immagine (o di una carta) di una riga di immagini: `image` è il suo
 * numero nella riga; null le cambia tutte
 */
export function setFigureOptions(
  src: string,
  item: Pick<DocItem, 'from' | 'to'>,
  image: number | null,
  changes: Record<string, string | null>
): DocEdit {
  const piece = src.slice(item.from, item.to)
  let k = -1
  const next = piece.replace(IMAGE, (whole, alt: string, source: string) => {
    k++
    if (image !== null && image !== k) return whole
    return `![${alt}](${withSourceOptions(source, changes)})`
  })
  return {
    text: src.slice(0, item.from) + next + src.slice(item.to),
    from: item.from,
    to: item.from + next.length
  }
}

/**
 * Allineamento e testo accanto di una riga di immagini: valgono per tutta la riga e si leggono
 * dalla prima immagine che li scrive, quindi si scrivono sulla prima e si tolgono dalle altre
 */
export function setFigureLayout(
  src: string,
  item: Pick<DocItem, 'from' | 'to'>,
  key: 'align' | 'wrap',
  value: string | null
): DocEdit {
  const cleared = setFigureOptions(src, item, null, { [key]: null })
  return setFigureOptions(cleared.text, { from: item.from, to: cleared.to }, 0, { [key]: value })
}

/** Cambia una riga `chiave: valore` dell'intestazione di un'anatomia o di uno schema del tavolo */
export function setFenceOption(
  src: string,
  item: Pick<DocItem, 'from' | 'to'>,
  key: string,
  value: string | null
): DocEdit {
  const piece = src.slice(item.from, item.to)
  const lines = piece.split('\n')
  const re = new RegExp(`^\\s*${key}\\s*[: ]`, 'i')
  const at = lines.findIndex((l, i) => i > 0 && i < lines.length - 1 && re.test(l))
  if (at >= 0) {
    if (value === null) lines.splice(at, 1)
    else lines[at] = lines[at].replace(/^(\s*\S+?\s*[: ]\s*).*$/, (_, head: string) => head + value)
  } else if (value !== null) {
    lines.splice(1, 0, `${key}: ${value}`)
  }
  const next = lines.join('\n')
  return {
    text: src.slice(0, item.from) + next + src.slice(item.to),
    from: item.from,
    to: item.from + next.length
  }
}

/** Scrive `width=N%` in una riga di commento (`<!-- box … -->` o `<!-- table … -->`); null la toglie */
function commentWidth(line: string, value: string | null): string {
  const re = /\s+width=\S+/i
  if (re.test(line)) return line.replace(re, value === null ? '' : ` width=${value}`)
  if (value === null) return line
  return line.replace(/\s*-->\s*$/, ` width=${value} -->`)
}

/**
 * Larghezza di un riquadro, una tabella, un'anatomia o uno schema del tavolo, in percentuale della
 * riga (da 10 a 100; 100 toglie la larghezza). Si riscrive solo la riga che la porta.
 */
export function setBlockWidth(src: string, item: DocItem, percent: number): DocEdit | null {
  const pct = Math.max(10, Math.min(100, Math.round(percent)))
  const value = pct >= 100 ? null : `${pct}%`
  if (item.kind === 'anatomy' || item.kind === 'setup')
    return setFenceOption(src, item, 'width', value)
  const replaceLine = (from: number, to: number, line: string): DocEdit => {
    const text = src.slice(0, from) + line + src.slice(to)
    return { text, from: item.from, to: item.to + line.length - (to - from) }
  }
  if (item.kind === 'box' && item.box) {
    const { from, headTo } = item.box
    return replaceLine(from, headTo, commentWidth(src.slice(from, headTo), value))
  }
  if (item.kind === 'table') {
    const start = src.lastIndexOf('\n', item.to - 1) + 1
    const last = src.slice(start, item.to)
    if (/^\s*<!--\s*table\b/i.test(last)) {
      const next = commentWidth(last, value)
      // una riga dell'aspetto rimasta vuota si toglie, con il suo a capo
      if (/^\s*<!--\s*table\s*-->\s*$/i.test(next)) return replaceLine(start - 1, item.to, '')
      return replaceLine(start, item.to, next)
    }
    if (value === null) return null
    return replaceLine(item.to, item.to, `\n<!-- table width=${value} -->`)
  }
  return null
}
