// L'inquadratura in prospettiva dell'immagine di presentazione: il piano e i pezzi, disegnati
// piatti su due canvas, diventano due superfici viste da una macchina fotografica inclinata e
// girata attorno alla scena. Il piano si ripete a specchio all'infinito e sfuma nel buio lontano.
// Il disegno è fatto pixel per pixel, senza la scheda grafica: viene uguale su ogni computer.
import type { PromoCamera } from '../../../shared/promo'

/** Apertura verticale dell'obiettivo, in gradi: un tele leggero, che non deforma i pezzi */
const FOV = 30
/** Quanto della foto resta libero attorno alla scena */
const FILL = 0.94

type V3 = [number, number, number]

export interface ShotView {
  pos: V3
  right: V3
  up: V3
  forward: V3
  tx: number
  ty: number
  /** Spostamento verticale dell'obiettivo, perché la scena inclinata resti al centro */
  shift: number
}

const dot = (a: V3, b: V3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]

/** Dove cade sulla foto un punto del piano: x e y fra -1 e 1 (y verso l'alto) */
export function project(view: ShotView, x: number, y: number): { x: number; y: number } {
  const q: V3 = [x - view.pos[0], y - view.pos[1], -view.pos[2]]
  const z = dot(q, view.forward)
  return { x: dot(q, view.right) / (z * view.tx), y: dot(q, view.up) / (z * view.ty) - view.shift }
}

/**
 * La macchina fotografica che guarda il centro di una scena larga `w` e alta `h` (mm), con
 * l'inclinazione e il giro chiesti, alla distanza da cui la scena riempie la foto di proporzioni
 * `ratio`; lo zoom poi avvicina o allontana
 */
export function shotView(w: number, h: number, ratio: number, camera: PromoCamera): ShotView {
  const tilt = (Math.min(62, Math.max(0, camera.tilt)) * Math.PI) / 180
  const turn = (camera.turn * Math.PI) / 180
  // da che parte sta chi guarda, sul piano (0 = dal lato basso della scena)
  const vx = Math.sin(turn)
  const vy = Math.cos(turn)
  const sin = Math.sin(tilt)
  const cos = Math.cos(tilt)
  const ty = Math.tan((FOV * Math.PI) / 360)
  const base = {
    right: [vy, -vx, 0] as V3,
    up: [-cos * vx, -cos * vy, sin] as V3,
    forward: [-sin * vx, -sin * vy, -cos] as V3,
    tx: ty * ratio,
    ty
  }
  const at = (d: number): ShotView => {
    const view: ShotView = {
      ...base,
      pos: [w / 2 + d * sin * vx, h / 2 + d * sin * vy, d * cos],
      shift: 0
    }
    const pts = [
      [0, 0],
      [w, 0],
      [0, h],
      [w, h]
    ].map(([x, y]) => project(view, x, y))
    const ys = pts.map((p) => p.y)
    view.shift = (Math.max(...ys) + Math.min(...ys)) / 2
    return view
  }
  const fits = (d: number): boolean => {
    const view = at(d)
    return [
      [0, 0],
      [w, 0],
      [0, h],
      [w, h]
    ].every(([x, y]) => {
      const p = project(view, x, y)
      return Math.abs(p.x) <= FILL && Math.abs(p.y) <= FILL
    })
  }
  let near = Math.max(w, h) * 0.2
  let far = Math.max(w, h) * 40
  for (let i = 0; i < 40; i++) {
    const mid = (near + far) / 2
    if (fits(mid)) far = mid
    else near = mid
  }
  return at(far / Math.min(2.5, Math.max(0.5, camera.zoom || 1)))
}

/** L'angolo della luce com'è sulla foto, quando la scena è girata */
export const lightOnShot = (from: number, camera: PromoCamera): number => from + camera.turn

export interface ShotLayer {
  canvas: HTMLCanvasElement
  /** Il rettangolo del piano che il canvas copre, in mm: x, y, larghezza, altezza */
  rect: [number, number, number, number]
}

/** Un'immagine a più misure, ognuna la metà della precedente: da lontano si legge la più piccola */
interface Pyramid {
  levels: { data: Uint8ClampedArray; w: number; h: number }[]
}

function pyramid(source: HTMLCanvasElement): Pyramid {
  const levels: Pyramid['levels'] = []
  let from: HTMLCanvasElement = source
  for (;;) {
    const ctx = from.getContext('2d', { willReadFrequently: true })
    if (!ctx) throw new Error('canvas')
    levels.push({
      data: ctx.getImageData(0, 0, from.width, from.height).data,
      w: from.width,
      h: from.height
    })
    if (from.width <= 8 || from.height <= 8 || levels.length >= 8) break
    const half = document.createElement('canvas')
    half.width = Math.max(1, from.width >> 1)
    half.height = Math.max(1, from.height >> 1)
    const hc = half.getContext('2d', { willReadFrequently: true })
    if (!hc) throw new Error('canvas')
    hc.imageSmoothingQuality = 'high'
    hc.drawImage(from, 0, 0, half.width, half.height)
    from = half
  }
  return { levels }
}

/**
 * Disegna la foto: `ground` è una piastrella del piano (si ripete a specchio), `items` i pezzi con
 * le ombre su fondo trasparente. Restituisce il canvas con l'immagine, senza la luce
 */
export function renderShot(
  ground: ShotLayer,
  items: ShotLayer,
  scene: { width: number; height: number },
  view: ShotView,
  width: number,
  height: number,
  fog: [number, number, number]
): HTMLCanvasElement {
  const out = document.createElement('canvas')
  out.width = width
  out.height = height
  const ctx = out.getContext('2d')
  if (!ctx) throw new Error('canvas')
  const image = ctx.createImageData(width, height)
  const px = image.data
  const g = pyramid(ground.canvas)
  const it = pyramid(items.canvas)
  const [gx, gy, gw, gh] = ground.rect
  const [ix, iy, iw, ih] = items.rect
  const { pos, right, up, forward, tx, ty, shift } = view
  const cx = scene.width / 2
  const cy = scene.height / 2
  const big = Math.max(scene.width, scene.height)
  const fogFrom = big * 1.6
  const fogTo = big * 5.5
  const fr = fog[0] * 255
  const fg = fog[1] * 255
  const fb = fog[2] * 255
  // quanto piano copre un pixel a distanza 1 dalla macchina, in mm
  const spread = (2 * ty) / height
  const gScale = g.levels[0].w / gw
  const iScale = it.levels[0].w / iw
  const sample = [0, 0, 0, 0]
  /** Legge un punto di un'immagine alla misura adatta, sfumando fra i quattro pixel vicini */
  const read = (p: Pyramid, u: number, v: number, texels: number): void => {
    const lod = texels <= 1 ? 0 : Math.min(p.levels.length - 1, Math.round(Math.log2(texels)))
    const L = p.levels[lod]
    const x = u * L.w - 0.5
    const y = v * L.h - 0.5
    const x0 = Math.max(0, Math.min(L.w - 1, Math.floor(x)))
    const y0 = Math.max(0, Math.min(L.h - 1, Math.floor(y)))
    const x1 = Math.min(L.w - 1, x0 + 1)
    const y1 = Math.min(L.h - 1, y0 + 1)
    const ax = Math.max(0, Math.min(1, x - x0))
    const ay = Math.max(0, Math.min(1, y - y0))
    const d = L.data
    const a = (y0 * L.w + x0) * 4
    const b = (y0 * L.w + x1) * 4
    const c = (y1 * L.w + x0) * 4
    const e = (y1 * L.w + x1) * 4
    for (let k = 0; k < 4; k++)
      sample[k] =
        (d[a + k] * (1 - ax) + d[b + k] * ax) * (1 - ay) +
        (d[c + k] * (1 - ax) + d[e + k] * ax) * ay
  }
  /** Una coordinata ripetuta a specchio: 0…1, poi 1…0, e così via */
  const mirror = (u: number): number => {
    const m = u - 2 * Math.floor(u / 2)
    return m > 1 ? 2 - m : m
  }
  for (let y = 0; y < height; y++) {
    const ny = (1 - ((y + 0.5) / height) * 2 + shift) * ty
    for (let x = 0; x < width; x++) {
      const nx = (((x + 0.5) / width) * 2 - 1) * tx
      const dz = forward[2] + right[2] * nx + up[2] * ny
      const o = (y * width + x) * 4
      px[o + 3] = 255
      // sopra l'orizzonte del piano: solo il buio lontano
      if (dz > -1e-4) {
        px[o] = fr
        px[o + 1] = fg
        px[o + 2] = fb
        continue
      }
      const dx = forward[0] + right[0] * nx + up[0] * ny
      const dy = forward[1] + right[1] * nx + up[1] * ny
      const t = -pos[2] / dz
      const wx = pos[0] + t * dx
      const wy = pos[1] + t * dy
      // il pixel copre più piano quanto più lo guarda di striscio
      const len = Math.sqrt(dx * dx + dy * dy + dz * dz)
      const cover = t * spread * Math.sqrt(len / -dz)
      read(g, mirror((wx - gx) / gw), mirror((wy - gy) / gh), cover * gScale)
      let r = sample[0]
      let gg = sample[1]
      let b = sample[2]
      const far = Math.hypot(wx - cx, wy - cy)
      if (far > fogFrom) {
        const f0 = Math.min(1, (far - fogFrom) / (fogTo - fogFrom))
        const f = f0 * f0 * (3 - 2 * f0)
        r += (fr - r) * f
        gg += (fg - gg) * f
        b += (fb - b) * f
      }
      const u = (wx - ix) / iw
      const v = (wy - iy) / ih
      if (u > 0 && u < 1 && v > 0 && v < 1) {
        read(it, u, v, cover * iScale)
        const a = sample[3] / 255
        if (a > 0) {
          r += (sample[0] - r) * a
          gg += (sample[1] - gg) * a
          b += (sample[2] - b) * a
        }
      }
      px[o] = r
      px[o + 1] = gg
      px[o + 2] = b
    }
  }
  ctx.putImageData(image, 0, 0)
  return out
}
