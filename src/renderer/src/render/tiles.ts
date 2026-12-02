// Piastrelle di un livello immagine con "ripeti", disegnate una per una.
// Un <pattern> SVG nella stampa in PDF di Chromium diventa un'immagine raster a 72 dpi: la
// texture esce sfocata e le forme sembrano più grandi. Le piastrelle esplicite restano
// vettoriali; oltre un certo numero si torna al pattern, che a schermo regge meglio.

/** Oltre questo numero di piastrelle si usa il pattern */
export const MAX_TILES = 1500

interface Box {
  x: number
  y: number
  w: number
  h: number
}

/**
 * Angoli in alto a sinistra delle piastrelle (nelle coordinate della trama, prima della
 * rotazione) che coprono il riquadro `area`; la trama parte da `cell` e gira di `angle` gradi
 * intorno a (cx, cy). Null se servono più di `max` piastrelle.
 */
export function tileOrigins(
  area: Box,
  cell: Box,
  angle: number,
  cx: number,
  cy: number,
  max = MAX_TILES
): { x: number; y: number }[] | null {
  if (!(cell.w > 0 && cell.h > 0)) return null
  // il riquadro riportato nelle coordinate della trama (rotazione all'indietro)
  const rad = (-angle * Math.PI) / 180
  const cos = Math.cos(rad)
  const sin = Math.sin(rad)
  const xs: number[] = []
  const ys: number[] = []
  for (const [px, py] of [
    [area.x, area.y],
    [area.x + area.w, area.y],
    [area.x, area.y + area.h],
    [area.x + area.w, area.y + area.h]
  ]) {
    const dx = px - cx
    const dy = py - cy
    xs.push(cx + dx * cos - dy * sin)
    ys.push(cy + dx * sin + dy * cos)
  }
  const i0 = Math.floor((Math.min(...xs) - cell.x) / cell.w)
  const i1 = Math.ceil((Math.max(...xs) - cell.x) / cell.w)
  const j0 = Math.floor((Math.min(...ys) - cell.y) / cell.h)
  const j1 = Math.ceil((Math.max(...ys) - cell.y) / cell.h)
  if ((i1 - i0) * (j1 - j0) > max) return null
  const out: { x: number; y: number }[] = []
  for (let j = j0; j < j1; j++)
    for (let i = i0; i < i1; i++) out.push({ x: cell.x + i * cell.w, y: cell.y + j * cell.h })
  return out
}
