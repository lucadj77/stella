// La grafica di una scatola come template di Stella: la fustella stesa dà misura e forma al
// template (i pezzi di una scatola con coperchio stanno affiancati), e testi, immagini e forme
// sono livelli, disegnati con l'editor dei template. Il template porta con sé la fustella
// (`net`): l'editor la mostra sopra i livelli come guida fissa, il PDF la usa per ritagliare.
import { isNoted, resolveSide, type SideContext } from './boxSides'
import type { BoxSpec, TextFormat } from './boxSpec'
import { normalizeTemplate, type RawLayer } from './normalize'
import type { Template, TemplateNet } from './template'
import type { BoxRect } from './tuckBox'

/** Un pezzo della fustella, per come serve alla grafica */
export interface ArtPiece {
  /** 'tuck', 'lid', 'base', 'band', 'hinged' */
  piece: string
  width: number
  height: number
  cut: string
  folds: [number, number, number, number][]
  /** I lati: dove stanno nel pezzo e in che verso si leggono (gradi) */
  panels: { id: string; rect: BoxRect; base: number }[]
}

const r2 = (n: number): number => Math.round(n * 100) / 100
/** Spazio fra due pezzi affiancati nello stesso template, in mm */
export const ART_GAP = 10

/** La fustella di una scatola come la porta il template: i pezzi affiancati, con il loro posto */
export function netOf(pieces: ArtPiece[], box: string): TemplateNet {
  let x = 0
  const out: TemplateNet['pieces'] = []
  for (const q of pieces) {
    out.push({
      piece: q.piece,
      x: r2(x),
      y: 0,
      width: r2(q.width),
      height: r2(q.height),
      cut: q.cut,
      folds: q.folds.map(([x1, y1, x2, y2]) => `M${r2(x1)} ${r2(y1)}L${r2(x2)} ${r2(y2)}`).join(''),
      panels: q.panels.map((p) => ({
        id: p.id,
        x: r2(x + p.rect.x),
        y: r2(p.rect.y),
        w: r2(p.rect.w),
        h: r2(p.rect.h),
        turn: p.base
      }))
    })
    x += q.width + ART_GAP
  }
  return { box, pieces: out }
}

/** La misura del template: tutti i pezzi affiancati */
export function netSize(net: TemplateNet): { width: number; height: number } {
  return {
    width: r2(Math.max(1, ...net.pieces.map((q) => q.x + q.width))),
    height: r2(Math.max(1, ...net.pieces.map((q) => q.y + q.height)))
  }
}

/** Un nome libero per il template di una scatola */
export function artName(box: string, taken: string[]): string {
  let name = box
  for (let n = 2; taken.includes(name); n++) name = `${box} ${n}`
  return name
}

/**
 * Un livello grande quanto un lato e girato come il lato si legge: il riquadro del livello è
 * quello del lato visto dritto, centrato sul lato e ruotato
 */
export function onPanel(
  rect: BoxRect,
  turn: number
): { x: number; y: number; w: number; h: number; rotation: number } {
  const odd = Math.abs(turn) % 180 !== 0
  const w = odd ? rect.h : rect.w
  const h = odd ? rect.w : rect.h
  return {
    x: r2(rect.x + rect.w / 2 - w / 2),
    y: r2(rect.y + rect.h / 2 - h / 2),
    w: r2(w),
    h: r2(h),
    rotation: ((turn % 360) + 360) % 360
  }
}

/** Una scritta al centro di un lato, girata come il lato */
export function panelText(
  name: string,
  text: string,
  rect: BoxRect,
  turn: number,
  color: string
): RawLayer {
  const box = onPanel(rect, turn)
  const max = Math.min(28, Math.max(6, Math.round((box.h * 0.6 * 72) / 25.4)))
  return {
    type: 'text',
    name,
    text,
    ...box,
    padding: Math.min(2.5, box.h * 0.12),
    weight: 700,
    color,
    align: 'center',
    valign: 'middle',
    wrap: true,
    balance: true,
    size: Math.min(max, 14),
    fit: 'grow',
    minSize: 4,
    maxSize: max
  }
}

/** Un'immagine o un componente (`card:Set/riga`) su un lato, intera, girata come il lato */
export function panelImage(
  name: string,
  src: string,
  rect: BoxRect,
  turn: number,
  cover = false
): RawLayer {
  const box = onPanel(rect, turn)
  const pad = cover ? 0 : Math.min(3, Math.min(box.w, box.h) * 0.08)
  return {
    type: 'image',
    name,
    src,
    fit: cover ? 'cover' : 'contain',
    x: r2(box.x + pad),
    y: r2(box.y + pad),
    w: r2(box.w - 2 * pad),
    h: r2(box.h - 2 * pad),
    rotation: box.rotation
  }
}

/** Il nome del livello che fa da cartoncino colorato, in fondo a tutti */
export const STOCK_LAYER = 'card stock'

/**
 * Il template di una scatola: grande quanto la fustella stesa, senza abbondanza né angoli.
 * `layers` dal più alto al più basso; sotto tutti il cartoncino colorato, bloccato.
 */
export function artTemplate(
  name: string,
  pieces: ArtPiece[],
  box: string,
  color: string,
  layers: RawLayer[]
): Template {
  const net = netOf(pieces, box)
  const { width, height } = netSize(net)
  return normalizeTemplate({
    name,
    kind: 'card',
    width,
    height,
    bleed: 0,
    safeMargin: 0,
    cornerRadius: 0,
    net,
    // il primo livello sta sopra tutti: il cartoncino va in fondo
    front: [
      ...layers,
      {
        type: 'shape',
        name: STOCK_LAYER,
        shape: 'rect',
        x: 0,
        y: 0,
        w: width,
        h: height,
        fill: color || '#ffffff',
        stroke: null,
        locked: true
      }
    ],
    back: []
  })
}

interface Box4 {
  x: number
  y: number
  w: number
  h: number
}

/**
 * Il template dopo che la scatola ha cambiato misure: prende la fustella nuova, e ogni livello
 * il cui centro stava dentro un lato si sposta con quel lato, tenendo la sua misura. Quelli stesi
 * su più lati restano dove sono. Ritorna lo stesso oggetto se la fustella non è cambiata.
 */
export function fitArt(tpl: Template, pieces: ArtPiece[], box: string): Template {
  const net = netOf(pieces, box)
  const old = tpl.net
  if (old && JSON.stringify(old) === JSON.stringify(net)) return tpl
  const { width, height } = netSize(net)
  const was = old?.pieces.flatMap((q) => q.panels) ?? []
  const now = net.pieces.flatMap((q) => q.panels)
  const holds = (p: Box4, l: Box4): boolean => {
    const cx = l.x + l.w / 2
    const cy = l.y + l.h / 2
    return cx >= p.x && cx <= p.x + p.w && cy >= p.y && cy <= p.y + p.h
  }
  const move = <L extends Box4 & { name: string }>(l: L): L => {
    // il cartoncino colorato segue il template intero
    if (l.name === STOCK_LAYER) return { ...l, x: 0, y: 0, w: width, h: height }
    const from = was.find((p) => holds(p, l))
    const to = from && now.find((p) => p.id === from.id)
    if (!from || !to) return l
    return {
      ...l,
      x: r2(l.x + (to.x + to.w / 2) - (from.x + from.w / 2)),
      y: r2(l.y + (to.y + to.h / 2) - (from.y + from.h / 2))
    }
  }
  return { ...tpl, width, height, net, front: tpl.front.map(move) }
}

/**
 * I livelli di partenza di una scatola, dal più alto al più basso: quello che i lati portavano
 * prima (la prima carta davanti, il suo retro dietro, il titolo sui fianchi, le scelte fatte lato
 * per lato), ognuno al suo posto e nel verso in cui il lato si legge.
 */
export function seedLayers(spec: BoxSpec, net: TemplateNet, ctx: SideContext): RawLayer[] {
  const out: RawLayer[] = []
  const enc = (s: string): string => s.replace(/ /g, '%20')
  for (const p of net.pieces.flatMap((q) => q.panels)) {
    const s = resolveSide(spec, p.id, ctx)
    const own = spec.sides?.[p.id]
    const turn = p.turn + s.turn
    const title = s.title.trim()
    const sub = s.subtitle.trim()
    const hasPic = s.picture.kind !== 'none'
    // con una figura le scritte prendono una fascia; senza, tutto il lato
    const flat = onPanel(p, turn)
    const small = Math.min(flat.w, flat.h) < 5
    if (small) continue
    const words = (
      text: string,
      name: string,
      f: TextFormat | undefined,
      part: [number, number]
    ): void => {
      if (!text) return
      // la fascia, per chi legge il lato dritto: da `part[0]` a `part[1]` dell'altezza
      const band = sliceOf(p, turn, part[0], part[1])
      const layer = panelText(name, text, band, turn, f?.color || spec.ink)
      out.push({
        ...layer,
        ...(f?.font ? { font: f.font } : {}),
        ...(f && f.size > 0 ? { size: f.size, fit: 'shrink' } : {}),
        weight: f && !f.bold ? 400 : 700,
        italic: !!f?.italic,
        ...(f?.outline ? { stroke: { color: f.outline, width: '7%' } } : {})
      })
    }
    const top = hasPic && s.place === 'above' && (title || sub) ? 0.28 : 0
    const fTitle = own?.titleFormat ?? (isNoted(p.id) ? spec.noteFormat : spec.titleFormat)
    const fSub = own?.subtitleFormat ?? spec.noteFormat
    const span: [number, number] = top ? [0, top] : [0, 1]
    if (title && sub) {
      const cut = span[0] + (span[1] - span[0]) * 0.58
      words(title, `${p.id} title`, fTitle, [span[0], cut])
      words(sub, `${p.id} subtitle`, fSub, [cut, span[1]])
    } else {
      words(title, `${p.id} title`, fTitle, span)
      words(sub, `${p.id} subtitle`, fSub, span)
    }
    const c = s.picture
    if (c.kind !== 'none') {
      const src =
        c.kind === 'image'
          ? c.src
          : `card:${enc(c.set)}/${c.row + 1}${c.side === 'back' ? '?side=back' : ''}`
      const area = top ? sliceOf(p, turn, top, 1) : p
      const layer = panelImage(`${p.id} picture`, src, area, turn + s.spin, s.fill)
      out.push({ ...layer, x: r2(Number(layer.x) + s.dx), y: r2(Number(layer.y) + s.dy) })
    }
  }
  return out
}

/** Una fascia di un lato, da `from` a `to` della sua altezza per chi lo legge girato di `turn` */
function sliceOf(r: BoxRect, turn: number, from: number, to: number): BoxRect {
  const t = ((turn % 360) + 360) % 360
  if (t === 0) return { x: r.x, y: r.y + r.h * from, w: r.w, h: r.h * (to - from) }
  if (t === 180) return { x: r.x, y: r.y + r.h * (1 - to), w: r.w, h: r.h * (to - from) }
  // girato a destra il «sopra» di chi legge è il bordo destro, a sinistra il bordo sinistro
  if (t === 90) return { x: r.x + r.w * (1 - to), y: r.y, w: r.w * (to - from), h: r.h }
  return { x: r.x + r.w * from, y: r.y, w: r.w * (to - from), h: r.h }
}

/**
 * Le linee dritte della fustella a cui agganciare i livelli: le pieghe e i tratti orizzontali e
 * verticali del contorno, nelle coordinate del template. Curve e tratti obliqui non agganciano.
 */
export function netLines(net: TemplateNet): { x: number[]; y: number[] } {
  const xs = new Set<number>()
  const ys = new Set<number>()
  // quanti numeri prende ogni comando, e dove sta il punto d'arrivo
  const ARITY: Record<string, number> = {
    M: 2,
    L: 2,
    H: 1,
    V: 1,
    A: 7,
    Q: 4,
    C: 6,
    S: 4,
    T: 2,
    Z: 0
  }
  for (const q of net.pieces) {
    for (const d of [q.cut, q.folds]) {
      let x = 0
      let y = 0
      let sx = 0
      let sy = 0
      const seg = (nx: number, ny: number, straight: boolean): void => {
        if (straight && Math.hypot(nx - x, ny - y) > 0.5) {
          if (Math.abs(nx - x) < 0.01) xs.add(r2(q.x + x))
          if (Math.abs(ny - y) < 0.01) ys.add(r2(q.y + y))
        }
        x = nx
        y = ny
      }
      for (const m of d.matchAll(/([MLHVAQCSTZ])([^MLHVAQCSTZ]*)/gi)) {
        const c = m[1].toUpperCase()
        const rel = m[1] !== c
        const v = (m[2].match(/-?\d*\.?\d+(?:e-?\d+)?/gi) ?? []).map(Number)
        const n = ARITY[c]
        if (c === 'Z') {
          seg(sx, sy, true)
          continue
        }
        for (let i = 0; i + n <= v.length; i += n) {
          const a = v.slice(i, i + n)
          // dopo il primo punto un M prosegue come L
          const cmd = c === 'M' && i > 0 ? 'L' : c
          const ex = cmd === 'V' ? x : (rel ? x : 0) + (cmd === 'H' ? a[0] : a[n - 2])
          const ey = cmd === 'H' ? y : (rel ? y : 0) + a[n - 1]
          if (cmd === 'M') {
            x = sx = ex
            y = sy = ey
          } else seg(ex, ey, cmd === 'L' || cmd === 'H' || cmd === 'V')
        }
      }
    }
  }
  return { x: [...xs].sort((a, b) => a - b), y: [...ys].sort((a, b) => a - b) }
}
