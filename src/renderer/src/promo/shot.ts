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
export function project(view: ShotView, x: number, y: number, z = 0): { x: number; y: number } {
  const q: V3 = [x - view.pos[0], y - view.pos[1], z - view.pos[2]]
  const far = dot(q, view.forward)
  return {
    x: dot(q, view.right) / (far * view.tx),
    y: dot(q, view.up) / (far * view.ty) - view.shift
  }
}

/**
 * La macchina fotografica che guarda il centro di una scena larga `w` e alta `h` (mm), con
 * l'inclinazione e il giro chiesti, alla distanza da cui la scena riempie la foto di proporzioni
 * `ratio`; lo zoom poi avvicina o allontana
 */
export function shotView(
  w: number,
  h: number,
  ratio: number,
  camera: PromoCamera,
  /** Il rettangolo da inquadrare, se non è tutta la scena: quello dei pezzi */
  box: { x: number; y: number; w: number; h: number } = { x: 0, y: 0, w, h },
  /** Le cime dei pezzi alti (x, y, altezza): devono stare anche loro nella foto */
  tops: [number, number, number][] = []
): ShotView {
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
  const cx = box.x + box.w / 2
  const cy = box.y + box.h / 2
  const corners: number[][] = [
    [box.x, box.y, 0],
    [box.x + box.w, box.y, 0],
    [box.x, box.y + box.h, 0],
    [box.x + box.w, box.y + box.h, 0],
    ...tops
  ]
  const at = (d: number): ShotView => {
    const view: ShotView = {
      ...base,
      pos: [cx + d * sin * vx, cy + d * sin * vy, d * cos],
      shift: 0
    }
    const ys = corners.map(([x, y, z]) => project(view, x, y, z).y)
    view.shift = (Math.max(...ys) + Math.min(...ys)) / 2
    return view
  }
  const fits = (d: number): boolean => {
    const view = at(d)
    return corners.every(([x, y, z]) => {
      const p = project(view, x, y, z)
      return Math.abs(p.x) <= FILL && Math.abs(p.y) <= FILL
    })
  }
  const size = Math.max(box.w, box.h, 1)
  let near = size * 0.2
  let far = size * 40
  for (let i = 0; i < 40; i++) {
    const mid = (near + far) / 2
    if (fits(mid)) far = mid
    else near = mid
  }
  const view = at(far / Math.min(2.5, Math.max(0.5, camera.zoom || 1)))
  // spostarsi sul piano: la macchina si muove di lato, senza cambiare direzione
  view.pos = [view.pos[0] + (camera.panX ?? 0), view.pos[1] + (camera.panY ?? 0), view.pos[2]]
  return view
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

/** Le misure già calcolate di un'immagine: muovendo l'inquadratura le immagini restano le stesse */
const pyramids = new WeakMap<HTMLCanvasElement, Map<number, Pyramid>>()

function pyramid(source: HTMLCanvasElement, most = 8): Pyramid {
  const known = pyramids.get(source)?.get(most)
  if (known) return known
  const made = buildPyramid(source, most)
  const byMost = pyramids.get(source) ?? new Map<number, Pyramid>()
  byMost.set(most, made)
  pyramids.set(source, byMost)
  return made
}

function buildPyramid(source: HTMLCanvasElement, most: number): Pyramid {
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
    if (from.width <= 8 || from.height <= 8 || levels.length >= most) break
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

/** Un pezzo con il suo volume: un solido alto quanto il pezzo, o una sagoma in piedi */
export interface ShotSolid {
  /** Il pezzo da solo, senza ombra: il suo contorno (la trasparenza) è la base del solido */
  canvas: HTMLCanvasElement
  /** Centro, misure (mm) e margine trasparente attorno al pezzo nel canvas */
  x: number
  y: number
  w: number
  h: number
  m: number
  /** Gradi in senso orario */
  rotate: number
  /** Da che altezza a che altezza sta, in mm */
  z0: number
  z1: number
  /** I fianchi: carte impilate, cartone, o il colore del pezzo */
  side: 'cards' | 'board' | 'color'
  color: [number, number, number]
  /** In piedi: la figura si alza da z0 per `h`, girata verso chi guarda */
  upright?: boolean
  /** In piedi: quanto è spessa la sagoma, in mm (0 = senza spessore) */
  depth?: number
  /** In piedi: di quanti gradi è girata rispetto a chi guarda */
  yaw?: number
  /** Un solido tondo attorno al suo asse, alto `h` e largo `w`: una pedina */
  round?: 'pawn'
  /** Un solido a facce piane (un dado), già al suo posto sul piano: ogni faccia ha la sua immagine */
  mesh?: { points: [number, number, number][]; faces: ShotMeshFace[] }
}

/** Una faccia di un solido, in mm sul piano (z in alto) */
export interface ShotMeshFace {
  /** La normale verso fuori e la sua distanza dall'origine */
  n: [number, number, number]
  d: number
  /** L'angolo in alto a sinistra dell'immagine, e i suoi versi destra e alto */
  o: [number, number, number]
  r: [number, number, number]
  u: [number, number, number]
  w: number
  h: number
  image: HTMLCanvasElement
}

/** Il raggio di una pedina larga w e alta h all'altezza z: un cono con una testa a sfera */
function pawnRadius(w: number, h: number, z: number): number {
  if (z < 0 || z > h) return 0
  const body = z <= 0.58 * h ? (0.42 - (0.26 * z) / (0.58 * h)) * w : 0
  const k = (0.26 * w) ** 2 - (z - 0.74 * h) ** 2
  return Math.max(body, k > 0 ? Math.sqrt(k) : 0)
}

/**
 * Disegna la foto: `ground` è una piastrella del piano (si ripete a specchio), `items` i pezzi con
 * le ombre su fondo trasparente. Restituisce il canvas con l'immagine, senza la luce
 */
export async function renderShot(
  ground: ShotLayer,
  items: ShotLayer,
  scene: { width: number; height: number },
  view: ShotView,
  width: number,
  height: number,
  fog: [number, number, number],
  solids: ShotSolid[] = [],
  lightFrom = 0,
  /** Un disegno svelto mentre l'inquadratura si muove: un campione per pixel sui pezzi con volume */
  fast = false,
  /**
   * Chiamata ogni tanto fra una riga e l'altra: lascia respirare la finestra, e con `false` ferma
   * il disegno (l'immagine resta a metà: chi l'ha fermato non la usa)
   */
  pause?: () => Promise<boolean>
): Promise<HTMLCanvasElement> {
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
    if (pause && y % 24 === 0 && !(await pause())) return out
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
  // i pezzi con un volume, dal più lontano al più vicino; `depth` tiene il più vicino per pixel
  if (solids.length) {
    const depth = new Float32Array(width * height).fill(Infinity)
    const la = (lightFrom * Math.PI) / 180
    const lx = Math.sin(la)
    const ly = -Math.cos(la)
    const fl = Math.hypot(forward[0], forward[1]) || 1
    const fhx = forward[0] / fl
    const fhy = forward[1] / fl
    const far = (s: ShotSolid): number => Math.hypot(s.x - pos[0], s.y - pos[1])
    const toPixel = (x: number, y: number, z: number): [number, number] => {
      const qx = x - pos[0]
      const qy = y - pos[1]
      const qz = z - pos[2]
      const zz = qx * forward[0] + qy * forward[1] + qz * forward[2]
      const sx = (qx * right[0] + qy * right[1] + qz * right[2]) / (zz * tx)
      const sy = (qx * up[0] + qy * up[1] + qz * up[2]) / (zz * ty) - shift
      return [((sx + 1) / 2) * width, ((1 - sy) / 2) * height]
    }
    const SUB = fast ? [0.5] : [0.25, 0.75]
    const full = SUB.length * SUB.length
    for (const s of [...solids].sort((a, b) => far(b) - far(a))) {
      const tex = pyramid(s.canvas, s.upright ? 8 : 1)
      const L = tex.levels[0]
      const tw = s.w + 2 * s.m
      const th = s.h + 2 * s.m
      const rot = (s.rotate * Math.PI) / 180
      const cos = Math.cos(rot)
      const sin = Math.sin(rot)
      // il riquadro della foto che il pezzo può toccare
      const corners: [number, number][] = []
      const meshTex = s.mesh ? s.mesh.faces.map((f) => pyramid(f.image, 6)) : []
      if (s.mesh) {
        for (const q of s.mesh.points) corners.push(toPixel(q[0], q[1], q[2]))
      } else if (s.upright) {
        // il riquadro attorno alla sagoma, comunque sia girata
        const reach = tw / 2 + (s.depth ?? 0)
        for (const a of [-1, 1])
          for (const b of [-1, 1])
            for (const z of [s.z0, s.z0 + s.h + s.m])
              corners.push(toPixel(s.x + a * reach, s.y + b * reach, z))
      } else {
        for (const a of [-1, 1])
          for (const b of [-1, 1])
            for (const z of [s.z0, s.z1]) {
              const ax = (a * tw) / 2
              const by = (b * th) / 2
              corners.push(toPixel(s.x + ax * cos - by * sin, s.y + ax * sin + by * cos, z))
            }
      }
      const x0 = Math.max(0, Math.floor(Math.min(...corners.map((c) => c[0])) - 1))
      const x1 = Math.min(width - 1, Math.ceil(Math.max(...corners.map((c) => c[0])) + 1))
      const y0 = Math.max(0, Math.floor(Math.min(...corners.map((c) => c[1])) - 1))
      const y1 = Math.min(height - 1, Math.ceil(Math.max(...corners.map((c) => c[1])) + 1))
      /** Quanto è pieno il pezzo in un punto del piano, da 0 a 255 */
      const alphaAt = (wx: number, wy: number): number => {
        const ddx = wx - s.x
        const ddy = wy - s.y
        const u = ((ddx * cos + ddy * sin) / tw + 0.5) * L.w - 0.5
        const v = ((-ddx * sin + ddy * cos) / th + 0.5) * L.h - 0.5
        if (u < -1 || v < -1 || u > L.w || v > L.h) return 0
        const u0 = Math.floor(u)
        const v0 = Math.floor(v)
        const au = u - u0
        const av = v - v0
        const at = (i: number, j: number): number =>
          i < 0 || j < 0 || i >= L.w || j >= L.h ? 0 : L.data[(j * L.w + i) * 4 + 3]
        return (
          (at(u0, v0) * (1 - au) + at(u0 + 1, v0) * au) * (1 - av) +
          (at(u0, v0 + 1) * (1 - au) + at(u0 + 1, v0 + 1) * au) * av
        )
      }
      for (let y = y0; y <= y1; y++) {
        if (pause && y % 24 === 0 && !(await pause())) return out
        for (let x = x0; x <= x1; x++) {
          let hits = 0
          let r = 0
          let gg = 0
          let b = 0
          let near = Infinity
          for (const oy of SUB) {
            const ny = (1 - ((y + oy) / height) * 2 + shift) * ty
            for (const ox of SUB) {
              const nx = (((x + ox) / width) * 2 - 1) * tx
              const dx = forward[0] + right[0] * nx + up[0] * ny
              const dy = forward[1] + right[1] * nx + up[1] * ny
              const dz = forward[2] + right[2] * nx + up[2] * ny
              if (dz > -1e-4) continue
              const len = Math.sqrt(dx * dx + dy * dy + dz * dz)
              if (s.mesh) {
                // un solido convesso: il raggio entra dalla faccia più lontana fra quelle che guarda
                let tIn = -Infinity
                let tOut = Infinity
                let fIn = -1
                let miss = false
                for (let i = 0; i < s.mesh.faces.length; i++) {
                  const f = s.mesh.faces[i]
                  const den = f.n[0] * dx + f.n[1] * dy + f.n[2] * dz
                  const dist = f.d - (f.n[0] * pos[0] + f.n[1] * pos[1] + f.n[2] * pos[2])
                  if (den < -1e-9) {
                    const t = dist / den
                    if (t > tIn) {
                      tIn = t
                      fIn = i
                    }
                  } else if (den > 1e-9) {
                    const t = dist / den
                    if (t < tOut) tOut = t
                  } else if (dist < 0) {
                    miss = true
                    break
                  }
                }
                if (miss || fIn < 0 || tIn >= tOut || tIn <= 0) continue
                const f = s.mesh.faces[fIn]
                const qx = pos[0] + tIn * dx - f.o[0]
                const qy = pos[1] + tIn * dy - f.o[1]
                const qz = pos[2] + tIn * dz - f.o[2]
                const fu = (qx * f.r[0] + qy * f.r[1] + qz * f.r[2]) / f.w
                const fv = -(qx * f.u[0] + qy * f.u[1] + qz * f.u[2]) / f.h
                const T = meshTex[fIn]
                // quanta immagine copre il pixel: di più se la faccia è vista di taglio
                const facing = Math.max(0.15, -(f.n[0] * dx + f.n[1] * dy + f.n[2] * dz) / len)
                read(T, fu, fv, (tIn * spread * (T.levels[0].w / f.w)) / facing)
                const a = fu < 0 || fv < 0 || fu > 1 || fv > 1 ? 0 : sample[3] / 255
                // luce dall'alto e dal suo lato
                const diffuse = Math.max(0, f.n[0] * lx * 0.62 + f.n[1] * ly * 0.62 + f.n[2] * 0.78)
                const shade = 0.5 + 0.64 * diffuse
                hits++
                r += Math.min(255, (sample[0] * a + s.color[0] * (1 - a)) * shade)
                gg += Math.min(255, (sample[1] * a + s.color[1] * (1 - a)) * shade)
                b += Math.min(255, (sample[2] * a + s.color[2] * (1 - a)) * shade)
                if (tIn < near) near = tIn
                continue
              }
              if (s.round) {
                // un solido tondo: si avanza lungo il raggio finché non si entra
                const tA = (s.z0 + s.h - pos[2]) / dz
                const tB = (s.z0 - pos[2]) / dz
                const inside = (t: number): boolean =>
                  Math.hypot(pos[0] + t * dx - s.x, pos[1] + t * dy - s.y) <=
                  pawnRadius(s.w, s.h, pos[2] + t * dz - s.z0)
                const steps = Math.max(8, Math.min(200, Math.ceil((len * (tB - tA)) / 0.3)))
                let before = tA
                let hit = -1
                for (let k = 0; k <= steps; k++) {
                  const t = tA + ((tB - tA) * k) / steps
                  if (inside(t)) {
                    let lo = before
                    let hi = t
                    for (let i = 0; i < 6; i++) {
                      const mid = (lo + hi) / 2
                      if (inside(mid)) hi = mid
                      else lo = mid
                    }
                    hit = hi
                    break
                  }
                  before = t
                }
                if (hit < 0) continue
                const hx = pos[0] + hit * dx - s.x
                const hy = pos[1] + hit * dy - s.y
                const hz = pos[2] + hit * dz - s.z0
                const hr = Math.hypot(hx, hy) || 1e-6
                // la normale: verso fuori, piegata secondo il profilo
                const slope =
                  (pawnRadius(s.w, s.h, hz + 0.15) - pawnRadius(s.w, s.h, hz - 0.15)) / 0.3
                let n0 = hx / hr
                let n1 = hy / hr
                let n2 = -slope
                const nl = Math.hypot(n0, n1, n2) || 1
                n0 /= nl
                n1 /= nl
                n2 /= nl
                // luce dall'alto e dal suo lato, più un riflesso
                const diffuse = Math.max(0, n0 * lx * 0.62 + n1 * ly * 0.62 + n2 * 0.78)
                const hxv = lx * 0.62 - dx / len
                const hyv = ly * 0.62 - dy / len
                const hzv = 0.78 - dz / len
                const hl = Math.hypot(hxv, hyv, hzv) || 1
                const spec = Math.max(0, (n0 * hxv + n1 * hyv + n2 * hzv) / hl) ** 24 * 70
                const shade = 0.42 + 0.66 * diffuse
                hits++
                r += Math.min(255, s.color[0] * shade + spec)
                gg += Math.min(255, s.color[1] * shade + spec)
                b += Math.min(255, s.color[2] * shade + spec)
                if (hit < near) near = hit
                continue
              }
              if (s.upright && (s.depth ?? 0) > 0) {
                // una sagoma spessa in piedi: di fronte la sua figura, attorno il taglio
                const yaw = ((s.yaw ?? 0) * Math.PI) / 180
                const yc = Math.cos(yaw)
                const ys = Math.sin(yaw)
                // la normale (via da chi guarda) e l'asse della larghezza, girati
                const nx2 = fhx * yc - fhy * ys
                const ny2 = fhx * ys + fhy * yc
                const ax2 = right[0] * yc - right[1] * ys
                const ay2 = right[0] * ys + right[1] * yc
                const dn = dx * nx2 + dy * ny2
                if (dn < 1e-6) continue
                const on = (pos[0] - s.x) * nx2 + (pos[1] - s.y) * ny2
                const half = (s.depth ?? 0) / 2
                const tIn = (-half - on) / dn
                const tOut = (half - on) / dn
                /** Quanto è piena la sagoma nel punto del raggio a distanza t, da 0 a 255 */
                const fill = (t: number): number => {
                  const pz = pos[2] + t * dz
                  if (pz < s.z0) return 0
                  const along = (pos[0] + t * dx - s.x) * ax2 + (pos[1] + t * dy - s.y) * ay2
                  const u = (along / tw + 0.5) * L.w - 0.5
                  const v = ((s.h + s.m - (pz - s.z0)) / th) * L.h - 0.5
                  const u0 = Math.round(u)
                  const v0 = Math.round(v)
                  return u0 < 0 || v0 < 0 || u0 >= L.w || v0 >= L.h
                    ? 0
                    : L.data[(v0 * L.w + u0) * 4 + 3]
                }
                if (fill(tIn) > 127) {
                  const pz = pos[2] + tIn * dz
                  const along = (pos[0] + tIn * dx - s.x) * ax2 + (pos[1] + tIn * dy - s.y) * ay2
                  read(
                    tex,
                    along / tw + 0.5,
                    (s.h + s.m - (pz - s.z0)) / th,
                    ((tIn * spread) / tw) * L.w
                  )
                  // girata rispetto alla luce prende un po' meno luce
                  const lit = 0.9 + 0.1 * yc
                  hits++
                  r += sample[0] * lit
                  gg += sample[1] * lit
                  b += sample[2] * lit
                  if (tIn < near) near = tIn
                  continue
                }
                const steps = Math.max(2, Math.min(48, Math.ceil((s.depth ?? 0) / 0.2)))
                let before = tIn
                let hit = -1
                for (let k = 1; k <= steps; k++) {
                  const t = tIn + ((tOut - tIn) * k) / steps
                  if (fill(t) > 127) {
                    let lo = before
                    let hi = t
                    for (let i = 0; i < 4; i++) {
                      const mid = (lo + hi) / 2
                      if (fill(mid) > 127) hi = mid
                      else lo = mid
                    }
                    hit = hi
                    break
                  }
                  before = t
                }
                if (hit < 0) continue
                // il taglio: più chiaro dove guarda in alto, più scuro sui fianchi
                const pzh = pos[2] + hit * dz
                const above = (() => {
                  // sopra questo punto la sagoma è vuota: è un bordo che guarda in alto
                  const alongH = (pos[0] + hit * dx - s.x) * ax2 + (pos[1] + hit * dy - s.y) * ay2
                  const u0 = Math.round((alongH / tw + 0.5) * L.w - 0.5)
                  const v0 = Math.round(((s.h + s.m - (pzh + 0.8 - s.z0)) / th) * L.h - 0.5)
                  return u0 < 0 || v0 < 0 || u0 >= L.w || v0 >= L.h
                    ? true
                    : L.data[(v0 * L.w + u0) * 4 + 3] < 128
                })()
                const shade = above ? 0.96 : 0.68
                hits++
                r += s.color[0] * shade
                gg += s.color[1] * shade
                b += s.color[2] * shade
                if (hit < near) near = hit
                continue
              }
              if (s.upright) {
                // una figura dritta, girata verso chi guarda
                const den = dx * fhx + dy * fhy
                if (den < 1e-6) continue
                const t = ((s.x - pos[0]) * fhx + (s.y - pos[1]) * fhy) / den
                const pz = pos[2] + t * dz
                if (pz < s.z0 || pz > s.z0 + s.h + s.m) continue
                const along =
                  (pos[0] + t * dx - s.x) * right[0] + (pos[1] + t * dy - s.y) * right[1]
                const u = along / tw + 0.5
                const v = (s.h + s.m - (pz - s.z0)) / th
                if (u <= 0 || u >= 1 || v <= 0 || v >= 1) continue
                read(tex, u, v, ((t * spread) / tw) * L.w)
                const a = sample[3] / 255
                if (a < 0.02) continue
                hits += a
                r += sample[0] * a
                gg += sample[1] * a
                b += sample[2] * a
                if (a > 0.5 && t < near) near = t
                continue
              }
              const tTop = (s.z1 - pos[2]) / dz
              const tBot = (s.z0 - pos[2]) / dz
              let px0 = pos[0] + tTop * dx
              let py0 = pos[1] + tTop * dy
              if (alphaAt(px0, py0) > 127) {
                // la faccia in alto: è quella della scena, con le ombre di ciò che ha sopra
                const cover = tTop * spread * Math.sqrt(len / -dz)
                read(it, (px0 - ix) / iw, (py0 - iy) / ih, cover * iScale)
                const a = sample[3] / 255
                hits++
                r += sample[0] * a + s.color[0] * (1 - a)
                gg += sample[1] * a + s.color[1] * (1 - a)
                b += sample[2] * a + s.color[2] * (1 - a)
                if (tTop < near) near = tTop
                continue
              }
              // un fianco: si scende lungo il raggio finché non si entra nel pezzo
              const run = Math.hypot(dx, dy) * (tBot - tTop)
              const steps = Math.max(1, Math.min(96, Math.ceil(run / 0.2)))
              let before = tTop
              let hit = -1
              for (let k = 1; k <= steps; k++) {
                const t = tTop + ((tBot - tTop) * k) / steps
                if (alphaAt(pos[0] + t * dx, pos[1] + t * dy) > 127) {
                  let lo = before
                  let hi = t
                  for (let i = 0; i < 5; i++) {
                    const mid = (lo + hi) / 2
                    if (alphaAt(pos[0] + mid * dx, pos[1] + mid * dy) > 127) hi = mid
                    else lo = mid
                  }
                  hit = hi
                  break
                }
                before = t
              }
              if (hit < 0) continue
              px0 = pos[0] + hit * dx
              py0 = pos[1] + hit * dy
              const pz = pos[2] + hit * dz
              // da che parte guarda il fianco: verso dove il pezzo finisce
              const e = 0.5
              let gx2 = alphaAt(px0 - e, py0) - alphaAt(px0 + e, py0)
              let gy2 = alphaAt(px0, py0 - e) - alphaAt(px0, py0 + e)
              const gl = Math.hypot(gx2, gy2) || 1
              gx2 /= gl
              gy2 /= gl
              const up01 = (pz - s.z0) / Math.max(0.01, s.z1 - s.z0)
              let shade = (0.56 + 0.36 * Math.max(0, gx2 * lx + gy2 * ly)) * (0.86 + 0.14 * up01)
              let cr = s.color[0]
              let cg = s.color[1]
              let cb = s.color[2]
              if (s.side === 'cards') {
                // il taglio delle carte: righe sottili, una per carta
                const f = (pz - s.z0) / 0.3
                shade *= 0.95 + 0.05 * Math.cos(f * Math.PI * 2)
              } else if (s.side === 'board' && s.z1 - pz < 0.3) {
                // la carta stampata incollata sul cartone
                cr = 236
                cg = 232
                cb = 222
              }
              hits++
              r += cr * shade
              gg += cg * shade
              b += cb * shade
              if (hit < near) near = hit
            }
          }
          if (!hits) continue
          const at = y * width + x
          if (near > depth[at]) continue
          const c = Math.min(1, hits / full)
          const o = at * 4
          px[o] += (r / hits - px[o]) * c
          px[o + 1] += (gg / hits - px[o + 1]) * c
          px[o + 2] += (b / hits - px[o + 2]) * c
          if (c >= 0.5 && near < Infinity) depth[at] = near
        }
      }
    }
  }
  ctx.putImageData(image, 0, 0)
  return out
}
