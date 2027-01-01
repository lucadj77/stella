// Gli altri tipi di scatola: la scatola in due pezzi (fondo e coperchio) e la fascetta per il
// mazzo. Ognuna è fatta di una o due fustelle semplici, senza divisione su più fogli: qui la
// geometria, il disegno in SVG e la disposizione sui fogli, in millimetri.
import {
  BOX_SHEETS,
  faces,
  hatch,
  label,
  note,
  SHEET_MARGIN,
  type BoxFaces,
  type BoxRect,
  type BoxSheet,
  backgroundSvg,
  type BoxBackground
} from './tuckBox'

export type BoxKind = 'tuck' | 'lid' | 'band' | 'hinged'

export interface NetPanel {
  /** Nome del lato: chi chiama ci mette un'immagine o una scritta */
  key: string
  rect: BoxRect
  /** Di quanto va girato ciò che sta sul lato perché si legga dritto a scatola montata */
  turn: number
}

/** Una fustella stesa: contorno, pieghe, lati e zone da incollare */
export interface BoxNet {
  name: 'lid' | 'base' | 'band' | 'hinged'
  width: number
  height: number
  cut: string
  folds: [number, number, number, number][]
  panels: NetPanel[]
  glue: BoxRect[]
}

const r2 = (n: number): number => Math.round(n * 100) / 100
const p = (x: number, y: number): string => `${r2(x)} ${r2(y)}`

/**
 * Un vassoio: il fondo `w` × `h` con quattro pareti alte `d`. Le pareti corte (sopra e sotto nel
 * disegno) portano alle estremità le linguette, che si incollano dentro le pareti lunghe.
 */
export function trayNet(name: 'lid' | 'base', w: number, h: number, d: number): BoxNet {
  const g = r2(Math.max(4, Math.min(d - 1, 12)))
  const x0 = d
  const x1 = d + w
  const y0 = d
  const y1 = d + h
  const W = w + 2 * d
  const H = h + 2 * d
  const s = Math.min(1.5, d / 4)
  const cut =
    `M${p(x0, 0)} L${p(x1, 0)} ` +
    `L${p(x1 + g, s)} L${p(x1 + g, y0 - s)} L${p(x1, y0)} ` +
    `L${p(W, y0)} L${p(W, y1)} L${p(x1, y1)} ` +
    `L${p(x1 + g, y1 + s)} L${p(x1 + g, H - s)} L${p(x1, H)} ` +
    `L${p(x0, H)} ` +
    `L${p(x0 - g, H - s)} L${p(x0 - g, y1 + s)} L${p(x0, y1)} ` +
    `L${p(0, y1)} L${p(0, y0)} L${p(x0, y0)} ` +
    `L${p(x0 - g, y0 - s)} L${p(x0 - g, s)} Z`
  const folds: BoxNet['folds'] = [
    [x0, y0, x1, y0],
    [x0, y1, x1, y1],
    [x0, y0, x0, y1],
    [x1, y0, x1, y1],
    [x0, 0, x0, y0],
    [x1, 0, x1, y0],
    [x0, y1, x0, H],
    [x1, y1, x1, H]
  ].map((f) => f.map(r2) as [number, number, number, number])
  return {
    name,
    width: r2(W),
    height: r2(H),
    cut,
    folds,
    panels: [
      { key: 'center', rect: { x: x0, y: y0, w, h }, turn: 0 },
      { key: 'wallTop', rect: { x: x0, y: 0, w, h: d }, turn: 180 },
      { key: 'wallBottom', rect: { x: x0, y: y1, w, h: d }, turn: 0 },
      { key: 'wallLeft', rect: { x: 0, y: y0, w: d, h }, turn: 90 },
      { key: 'wallRight', rect: { x: x1, y: y0, w: d, h }, turn: -90 }
    ],
    glue: [
      { x: x0 - g, y: 0, w: g, h: d },
      { x: x1, y: 0, w: g, h: d },
      { x: x0 - g, y: y1, w: g, h: d },
      { x: x1, y: y1, w: g, h: d }
    ]
  }
}

/** Quanto il coperchio è più largo del fondo per lato, in mm: lo spessore di due cartoncini */
export const LID_CLEARANCE = 1

/** La scatola in due pezzi: il coperchio, un filo più largo, e il fondo */
export function lidBoxNets(W: number, H: number, D: number): BoxNet[] {
  const base = trayNet('base', W, H, D)
  return [
    trayNet('lid', r2(W + 2 * LID_CLEARANCE), r2(H + 2 * LID_CLEARANCE), D),
    // il fondo sta con l'apertura in su: sulle sue pareti l'alto di chi legge è il bordo libero
    {
      ...base,
      panels: base.panels.map((x) => (x.key === 'center' ? x : { ...x, turn: x.turn + 180 }))
    }
  ]
}

/**
 * La scatola automontante da spedizione, in un pezzo e senza colla: il fondo `W` × `H` con quattro
 * pareti alte `D` e il coperchio unito alla parete di dietro. Le pareti davanti e dietro portano
 * alle estremità due orecchie che si piegano lungo i fianchi; ogni fianco è doppio: si ribalta
 * sopra le orecchie e le sue due linguette entrano nelle fessure tagliate nel fondo, così tutto
 * resta fermo. Il coperchio ha tre alette, davanti e ai lati, che scendono dentro le pareti;
 * quella davanti porta ai due lati una linguetta che si piega all'indietro ed entra nel fianco
 * doppio da una fessura tagliata sulla sua piega, all'angolo davanti: così il coperchio resta chiuso.
 */
export function hingedNet(W: number, H: number, D: number): BoxNet {
  // la parete ribaltata: un filo meno alta, per arrivare al fondo senza forzare
  const Di = r2(Math.max(3, D - 1))
  // le linguette dei fianchi e le loro fessure
  const T = 3
  const L = r2(Math.max(6, Math.min(16, H / 5)))
  // le orecchie: lunghe abbastanza da restare prese sotto il fianco ribaltato
  const e = r2(Math.max(5, Math.min(H / 2 - 1, Math.max(D * 1.5, 12))))
  // le alette del coperchio: un filo meno alte delle pareti, per entrare senza forzare
  const f = r2(Math.max(4, D - 1.5))
  // le linguette ai lati dell'aletta davanti, e la fessura lunga un filo di più
  const a = r2(Math.max(5, Math.min(14, H / 4)))
  const ff = f
  const M = Math.max(D + Di + T, e, f, a)
  const x0 = M
  const x1 = M + W
  const yL0 = ff
  const yL1 = yL0 + H
  const yB0 = yL1 + D
  const yB1 = yB0 + H
  const yEnd = yB1 + D
  const width = W + 2 * M
  const s = Math.min(1.5, D / 4)
  const k = Math.min(2.5, f / 2)
  // le fessure delle linguette del coperchio: sulla piega del fianco doppio, all'angolo davanti
  const lidSlots = [x0 - D, x1 + D]
    .map((x) => `M${p(x, yB1 - a - 1.5)} L${p(x, yB1 - 0.5)}`)
    .join(' ')
  const ear = Math.min(1.5, ff / 4)
  // dove stanno le due linguette lungo il fianco
  const tabs = [yB0 + H * 0.25 - L / 2, yB0 + H * 0.75 - L / 2]
  const xr = x1 + D + Di
  const xl = x0 - D - Di
  const right = tabs
    .map((y) => `L${p(xr, y)} L${p(xr + T, y + 1)} L${p(xr + T, y + L - 1)} L${p(xr, y + L)} `)
    .join('')
  const left = [...tabs]
    .reverse()
    .map((y) => `L${p(xl, y + L)} L${p(xl - T, y + L - 1)} L${p(xl - T, y + 1)} L${p(xl, y)} `)
    .join('')
  // le fessure nel fondo, un millimetro dentro la piega: lì entra la parete ribaltata
  const slots = tabs
    .flatMap((y) => [x0 + 1, x1 - 1].map((x) => `M${p(x, y - 0.5)} L${p(x, y + L + 0.5)}`))
    .join(' ')
  const cut =
    `M${p(x0, 0)} L${p(x1, 0)} L${p(x1 + a, ear)} L${p(x1 + a, yL0 - 1 - ear)} L${p(x1, yL0 - 1)} L${p(x1, yL0)} ` +
    `L${p(x1 + f, yL0 + k)} L${p(x1 + f, yL1 - k)} L${p(x1, yL1)} ` +
    `L${p(x1 + e, yL1 + s)} L${p(x1 + e, yB0 - s)} L${p(x1, yB0)} ` +
    `L${p(xr, yB0)} ${right}L${p(xr, yB1)} L${p(x1, yB1)} ` +
    `L${p(x1 + e, yB1 + s)} L${p(x1 + e, yEnd - s)} L${p(x1, yEnd)} ` +
    `L${p(x0, yEnd)} ` +
    `L${p(x0 - e, yEnd - s)} L${p(x0 - e, yB1 + s)} L${p(x0, yB1)} ` +
    `L${p(xl, yB1)} ${left}L${p(xl, yB0)} L${p(x0, yB0)} ` +
    `L${p(x0 - e, yB0 - s)} L${p(x0 - e, yL1 + s)} L${p(x0, yL1)} ` +
    `L${p(x0 - f, yL1 - k)} L${p(x0 - f, yL0 + k)} L${p(x0, yL0)} ` +
    `L${p(x0, yL0 - 1)} L${p(x0 - a, yL0 - 1 - ear)} L${p(x0 - a, ear)} Z ` +
    slots +
    ' ' +
    lidSlots
  const folds: BoxNet['folds'] = [
    [x0, yL0, x1, yL0],
    [x0, yL0, x0, yL1],
    [x1, yL0, x1, yL1],
    [x0, yL1, x1, yL1],
    [x0, yB0, x1, yB0],
    [x0, yB0, x0, yB1],
    [x1, yB0, x1, yB1],
    [x0, yB1, x1, yB1],
    [x0, yL1, x0, yB0],
    [x1, yL1, x1, yB0],
    [x0, yB1, x0, yEnd],
    [x1, yB1, x1, yEnd],
    [x0 - D, yB0, x0 - D, yB1],
    [x1 + D, yB0, x1 + D, yB1],
    [x0, 0, x0, yL0 - 1],
    [x1, 0, x1, yL0 - 1]
  ].map((q) => q.map(r2) as [number, number, number, number])
  return {
    name: 'hinged',
    width: r2(width),
    height: r2(yEnd),
    cut,
    folds,
    panels: [
      // il coperchio si legge con la cerniera lontana: nel disegno è capovolto
      { key: 'center', rect: { x: x0, y: yL0, w: W, h: H }, turn: 180 },
      { key: 'wallTop', rect: { x: x0, y: yL1, w: W, h: D }, turn: 0 },
      { key: 'wallBottom', rect: { x: x0, y: yB1, w: W, h: D }, turn: 180 },
      { key: 'wallLeft', rect: { x: x0 - D, y: yB0, w: D, h: H }, turn: -90 },
      { key: 'wallRight', rect: { x: x1, y: yB0, w: D, h: H }, turn: 90 },
      { key: 'bottom', rect: { x: x0, y: yB0, w: W, h: H }, turn: 0 }
    ],
    glue: []
  }
}

/** Altezza proposta per la fascetta: un terzo abbondante della carta */
export function bandHeight(H: number): number {
  return Math.round(Math.max(15, Math.min(40, H * 0.35)))
}

/** La fascetta: una striscia alta `band` che gira intorno al mazzo e si chiude con una linguetta */
export function bandNet(W: number, D: number, band: number): BoxNet {
  const G = r2(Math.min(12, Math.max(6, D * 0.8)))
  const xa = G
  const xb = xa + W
  const xc = xb + D
  const xd = xc + W
  const xe = xd + D
  const s = Math.min(2, band / 6)
  const cut = `M${p(xa, 0)} L${p(xe, 0)} L${p(xe, band)} L${p(xa, band)} L${p(0, band - s)} L${p(0, s)} Z`
  return {
    name: 'band',
    width: r2(xe),
    height: r2(band),
    cut,
    folds: [xa, xb, xc, xd].map(
      (x) => [r2(x), 0, r2(x), r2(band)] as [number, number, number, number]
    ),
    panels: [
      { key: 'back', rect: { x: xa, y: 0, w: W, h: band }, turn: 0 },
      { key: 'left', rect: { x: xb, y: 0, w: D, h: band }, turn: 90 },
      { key: 'front', rect: { x: xc, y: 0, w: W, h: band }, turn: 0 },
      { key: 'right', rect: { x: xd, y: 0, w: D, h: band }, turn: -90 }
    ],
    glue: [{ x: 0, y: 0, w: G, h: band }]
  }
}

/** La misura, letta dritta, di ciò che sta su un lato */
export function panelSize(panel: NetPanel): { w: number; h: number } {
  const { w, h } = panel.rect
  return panel.turn % 180 === 0 ? { w, h } : { w: h, h: w }
}

export interface NetArt {
  color: string
  ink: string
  folds: boolean
  /** Un'immagine già pronta per lato, con la chiave `<fustella>.<lato>` */
  faces: Record<string, BoxFaces>
  /** Un'immagine sotto i lati, stesa su più lati o su tutto il pezzo */
  background?: BoxBackground
  /** Le figure dei lati che si stendono su altri lati */
  spreads?: BoxBackground[]
  /** Scritte per i lati senza immagine, finché le immagini non sono pronte */
  texts?: Record<string, string>
  /** La parola «colla» sulle linguette, e il nome del pezzo scritto accanto */
  glueNote?: string
  pieceNote?: string
}

const esc = (s: string): string =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

/** Spazio sotto la fustella per il nome del pezzo */
export const NET_NOTE_ROOM = 6

/** Una fustella in SVG, in millimetri e a misura vera */
export function netSvg(net: BoxNet, art: NetArt): string {
  const out: string[] = []
  out.push(
    `<path d="${net.cut}" fill="${esc(art.color || '#ffffff')}" stroke="none" data-box="fill"/>`
  )
  if (art.background) out.push(backgroundSvg(art.background, `net-bg-${net.name}`))
  ;(art.spreads ?? []).forEach((sp, i) => out.push(backgroundSvg(sp, `net-sp-${net.name}-${i}`)))
  for (const panel of net.panels) {
    const id = `${net.name}.${panel.key}`
    const pic = art.faces[id]
    if (pic) out.push(faces(pic, panel.rect, panel.turn))
    else if (art.texts?.[id]) out.push(label(art.texts[id], panel.rect, panel.turn, art.ink, 8))
  }
  net.glue.forEach((g, i) => {
    out.push(hatch({ x: g.x, y: g.y - 2.5, w: g.w, h: g.h + 5 }, `net-glue-${net.name}-${i}`))
    if (art.glueNote && g.h >= 12)
      out.push(note(art.glueNote, g.x + g.w / 2, g.y + g.h / 2, -90, Math.min(2.6, g.w * 0.45)))
  })
  if (art.folds)
    for (const [x1, y1, x2, y2] of net.folds)
      out.push(
        `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#808080" stroke-width="0.2" stroke-dasharray="1.5 1.5" data-box="fold"/>`
      )
  out.push(
    `<path d="${net.cut}" fill="none" stroke="#000000" stroke-width="0.25" stroke-linejoin="round" data-box="cut"/>`
  )
  if (art.pieceNote)
    out.push(note(art.pieceNote, net.width / 2, net.height + NET_NOTE_ROOM / 2, 0, 3))
  const h = net.height + (art.pieceNote ? NET_NOTE_ROOM : 0)
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${r2(net.width + 1)}mm" height="${r2(h + 1)}mm" ` +
    `viewBox="-0.5 -0.5 ${r2(net.width + 1)} ${r2(h + 1)}" data-net="${net.name}">${out.join('')}</svg>`
  )
}

export interface NetsLayout {
  w: number
  h: number
  /** Per ogni pagina: quali fustelle e dove, con l'angolo in alto a sinistra */
  pages: { net: number; x: number; y: number }[][]
  fits: boolean
}

/**
 * Le fustelle sui fogli: tutte su uno, affiancate o una sopra l'altra, se ci stanno; altrimenti
 * una per foglio. Il foglio è in piedi o sdraiato, lo stesso per tutte le pagine.
 */
export function netsLayout(nets: BoxNet[], sheet: BoxSheet): NetsLayout {
  const gap = 8
  const sizes = nets.map((n) => ({ w: n.width, h: n.height + NET_NOTE_ROOM }))
  const row = (): { w: number; h: number } => ({
    w: sizes.reduce((s, n) => s + n.w, 0) + gap * (sizes.length - 1),
    h: Math.max(...sizes.map((n) => n.h))
  })
  const column = (): { w: number; h: number } => ({
    w: Math.max(...sizes.map((n) => n.w)),
    h: sizes.reduce((s, n) => s + n.h, 0) + gap * (sizes.length - 1)
  })
  const place = (pw: number, ph: number, how: 'row' | 'column'): NetsLayout['pages'][number] => {
    const all = how === 'row' ? row() : column()
    let at = how === 'row' ? (pw - all.w) / 2 : (ph - all.h) / 2
    return sizes.map((n, i) => {
      const item =
        how === 'row'
          ? { net: i, x: r2(at), y: r2((ph - n.h) / 2) }
          : { net: i, x: r2((pw - n.w) / 2), y: r2(at) }
      at += (how === 'row' ? n.w : n.h) + gap
      return item
    })
  }
  if (sheet === 'fit') {
    const all = row()
    const w = r2(all.w + 2 * SHEET_MARGIN)
    const h = r2(all.h + 2 * SHEET_MARGIN)
    return { w, h, pages: [place(w, h, 'row')], fits: true }
  }
  const [a, b] = BOX_SHEETS[sheet]
  const turns = [
    [a, b],
    [b, a]
  ] as const
  for (const [pw, ph] of turns)
    for (const how of ['row', 'column'] as const) {
      const all = how === 'row' ? row() : column()
      if (all.w <= pw - 2 * SHEET_MARGIN && all.h <= ph - 2 * SHEET_MARGIN)
        return { w: pw, h: ph, pages: [place(pw, ph, how)], fits: true }
    }
  const alone = (pw: number, ph: number): NetsLayout['pages'] =>
    sizes.map((n, i) => [{ net: i, x: r2((pw - n.w) / 2), y: r2((ph - n.h) / 2) }])
  for (const [pw, ph] of turns)
    if (sizes.every((n) => n.w <= pw - 2 * SHEET_MARGIN && n.h <= ph - 2 * SHEET_MARGIN))
      return { w: pw, h: ph, pages: alone(pw, ph), fits: true }
  return { w: a, h: b, pages: alone(a, b), fits: false }
}

/** Le pagine da stampare: ogni disegno al suo posto sul foglio, a misura vera */
export function sheetsHtml(
  pages: { svg: string; x: number; y: number }[][],
  w: number,
  h: number,
  title: string
): string {
  const body = pages
    .map(
      (page) =>
        `<section>${page
          .map(
            (it) =>
              `<div style="position:absolute;left:${r2(it.x - 0.5)}mm;top:${r2(it.y - 0.5)}mm">${it.svg}</div>`
          )
          .join('')}</section>`
    )
    .join('')
  return (
    `<!doctype html><html><head><meta charset="utf-8"><title>${esc(title)}</title><style>` +
    `@page{size:${w}mm ${h}mm;margin:0}html,body{margin:0;padding:0}` +
    `section{width:${w}mm;height:${h}mm;position:relative;overflow:hidden;page-break-after:always;break-after:page}` +
    `section:last-child{page-break-after:auto;break-after:auto}svg{display:block}` +
    `</style></head><body>${body}</body></html>`
  )
}
