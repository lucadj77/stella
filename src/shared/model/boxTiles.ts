// Un pezzo troppo grande per il foglio, diviso in una griglia di fogli: ogni foglio porta una
// fetta del pezzo e, sui bordi dove il pezzo continua, una striscia tratteggiata da incollare
// sotto il bordo del foglio vicino, segnata con la stessa lettera. Così non c'è limite di misura.
import { BOX_SHEETS, SHEET_MARGIN, type BoxSheet } from './tuckBox'

/** Larghezza della striscia da incollare */
export const TILE_TAB = 10
/** Margine a sinistra e sopra la fetta, per le lettere dei bordi che ricevono una striscia */
export const TILE_NOTE = 5

export interface Tile {
  col: number
  row: number
  /** La fetta del pezzo, in mm del pezzo */
  x0: number
  y0: number
  x1: number
  y1: number
  /** Le lettere delle giunte: la striscia a destra e sotto, il bordo che la riceve a sinistra e sopra */
  right: string
  bottom: string
  left: string
  top: string
  /** Misura sul foglio, con strisce e margine delle lettere */
  width: number
  height: number
}

export interface Tiling {
  /** Il foglio, già in piedi o sdraiato */
  w: number
  h: number
  cols: number
  rows: number
  tiles: Tile[]
}

const r2 = (n: number): number => Math.round(n * 100) / 100

/** A, B… Z, poi A2, B2… */
export const joinLetter = (i: number): string =>
  String.fromCharCode(65 + (i % 26)) + (i >= 26 ? String(Math.floor(i / 26) + 1) : '')

/** La griglia per un foglio largo `sw` e alto `sh`; null se il foglio è troppo piccolo */
export function tileGrid(pw: number, ph: number, sw: number, sh: number): Tiling | null {
  const roomW = sw - 2 * SHEET_MARGIN - TILE_NOTE
  const roomH = sh - 2 * SHEET_MARGIN - TILE_NOTE
  // ogni foglio, tranne l'ultimo della fila, cede una striscia alla giunta
  const count = (size: number, room: number): number =>
    size <= room ? 1 : room - TILE_TAB < 20 ? 0 : Math.ceil(size / (room - TILE_TAB))
  const cols = count(pw, roomW)
  const rows = count(ph, roomH)
  if (!cols || !rows) return null
  const tiles: Tile[] = []
  const across = (cols - 1) * rows
  for (let row = 0; row < rows; row++)
    for (let col = 0; col < cols; col++) {
      const x0 = r2((pw * col) / cols)
      const x1 = r2((pw * (col + 1)) / cols)
      const y0 = r2((ph * row) / rows)
      const y1 = r2((ph * (row + 1)) / rows)
      const v = (c: number): string => joinLetter(row * (cols - 1) + c)
      const hz = (r: number): string => joinLetter(across + r * cols + col)
      const right = col < cols - 1 ? v(col) : ''
      const bottom = row < rows - 1 ? hz(row) : ''
      tiles.push({
        col,
        row,
        x0,
        y0,
        x1,
        y1,
        right,
        bottom,
        left: col > 0 ? v(col - 1) : '',
        top: row > 0 ? hz(row - 1) : '',
        width: r2(x1 - x0 + (right ? TILE_TAB : 0) + TILE_NOTE),
        height: r2(y1 - y0 + (bottom ? TILE_TAB : 0) + TILE_NOTE)
      })
    }
  return { w: sw, h: sh, cols, rows, tiles }
}

/** La griglia con meno fogli, a foglio in piedi o sdraiato; null se il foglio è troppo piccolo */
export function tilesFor(pw: number, ph: number, sheet: Exclude<BoxSheet, 'fit'>): Tiling | null {
  const [a, b] = BOX_SHEETS[sheet]
  const up = tileGrid(pw, ph, a, b)
  const side = tileGrid(pw, ph, b, a)
  if (!up || !side) return up ?? side
  return side.tiles.length < up.tiles.length ? side : up
}

const esc = (s: string): string =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

/**
 * Il disegno di una fetta. `piece` è l'SVG intero del pezzo (in mm, con il suo viewBox),
 * `outline` il suo contorno da tagliare: strisce e tagli si disegnano solo dove c'è il pezzo.
 */
export function tileSvg(
  piece: string,
  outline: string,
  tile: Tile,
  id: string,
  notes: { tab(letter: string): string; edge(letter: string): string }
): string {
  const vb = /viewBox="([-\d.]+) ([-\d.]+) ([-\d.]+) ([-\d.]+)"/.exec(piece)
  if (!vb) return piece
  // il pezzo intero dentro la fetta, alla sua misura: si vede solo quello che il ritaglio lascia
  const nested = piece
    .replace(/ width="[\d.]+mm"/, ` x="${vb[1]}" width="${vb[3]}"`)
    .replace(/ height="[\d.]+mm"/, ` y="${vb[2]}" height="${vb[4]}"`)
  const { x0, y0, x1, y1 } = tile
  const tw = tile.right ? TILE_TAB : 0
  const th = tile.bottom ? TILE_TAB : 0
  const w = r2(x1 - x0 + tw)
  const h = r2(y1 - y0 + th)
  const out: string[] = []
  out.push(
    `<defs><clipPath id="${id}-r"><rect x="${x0}" y="${y0}" width="${w}" height="${h}"/></clipPath>` +
      `<clipPath id="${id}-o"><path d="${outline}"/></clipPath>` +
      `<pattern id="${id}-h" width="2.4" height="2.4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">` +
      `<line x1="0" y1="0" x2="0" y2="2.4" stroke="#8a8a8a" stroke-width="0.25"/></pattern></defs>`
  )
  out.push(`<g clip-path="url(#${id}-r)">${nested}</g>`)
  const text = (s: string, x: number, y: number, turn: number, size: number): string =>
    `<text x="${r2(x)}" y="${r2(y)}" transform="rotate(${turn} ${r2(x)} ${r2(y)})" font-family="Inter, Helvetica, Arial, sans-serif" font-weight="700" font-size="${size}" fill="#333333" text-anchor="middle" dominant-baseline="central" data-box="tile-note">${esc(s)}</text>`
  const strip = (x: number, y: number, sw: number, sh: number): string =>
    `<rect x="${r2(x)}" y="${r2(y)}" width="${r2(sw)}" height="${r2(sh)}" fill="#ffffff" fill-opacity="0.9"/>` +
    `<rect x="${r2(x)}" y="${r2(y)}" width="${r2(sw)}" height="${r2(sh)}" fill="url(#${id}-h)" data-box="tile-tab"/>`
  const line = (xa: number, ya: number, xb: number, yb: number, dash: boolean): string =>
    `<line x1="${r2(xa)}" y1="${r2(ya)}" x2="${r2(xb)}" y2="${r2(yb)}" stroke="${dash ? '#808080' : '#000000'}" stroke-width="${dash ? 0.2 : 0.25}"${dash ? ' stroke-dasharray="0.6 1.2"' : ''} data-box="${dash ? 'tile-align' : 'cut'}"/>`
  const on: string[] = []
  if (tile.right) {
    on.push(strip(x1, y0, TILE_TAB, h))
    // dove arriva il bordo del foglio vicino, e dove si taglia la striscia
    on.push(line(x1, y0, x1, y0 + h, true))
    on.push(line(x1 + TILE_TAB, y0, x1 + TILE_TAB, y0 + h, false))
    on.push(text(notes.tab(tile.right), x1 + TILE_TAB / 2, (y0 + y1) / 2, -90, 2.8))
  }
  if (tile.bottom) {
    on.push(strip(x0, y1, x1 - x0, TILE_TAB))
    on.push(line(x0, y1, x0 + w, y1, true))
    on.push(line(x0, y1 + TILE_TAB, x0 + w, y1 + TILE_TAB, false))
    on.push(text(notes.tab(tile.bottom), (x0 + x1) / 2, y1 + TILE_TAB / 2, 0, 2.8))
  }
  if (tile.left) on.push(line(x0, y0, x0, y0 + h, false))
  if (tile.top) on.push(line(x0, y0, x0 + w, y0, false))
  out.push(`<g clip-path="url(#${id}-r)"><g clip-path="url(#${id}-o)">${on.join('')}</g></g>`)
  // fuori dalla fetta, nel margine: la lettera della striscia che questo bordo riceve
  if (tile.left) out.push(text(notes.edge(tile.left), x0 - TILE_NOTE / 2, (y0 + y1) / 2, -90, 2.6))
  if (tile.top) out.push(text(notes.edge(tile.top), (x0 + x1) / 2, y0 - TILE_NOTE / 2, 0, 2.6))
  const vw = r2(w + TILE_NOTE)
  const vh = r2(h + TILE_NOTE)
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${vw}mm" height="${vh}mm" ` +
    `viewBox="${r2(x0 - TILE_NOTE)} ${r2(y0 - TILE_NOTE)} ${vw} ${vh}" data-tile="${tile.col}-${tile.row}">${out.join('')}</svg>`
  )
}
