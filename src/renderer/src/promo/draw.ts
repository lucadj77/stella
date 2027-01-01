// L'immagine di presentazione disegnata su un canvas, pronta da salvare: il piano, i pezzi
// nell'ordine della scena, ognuno con la sua ombra, e la luce sopra tutto. Dall'alto e dritta si
// disegna direttamente; inclinata o girata passa dalla prospettiva (shot.ts).
import { dieSolid, type Vec } from '../../../shared/model/solids'
import {
  dieCards,
  PROMO_FORMATS,
  isFlat,
  MEEPLE_THICK,
  STANDEE_THICK,
  sceneBounds,
  type PromoItem,
  type PromoScene
} from '../../../shared/promo'
import { genericOf } from '../../../shared/table'
import type { BakedFace } from '../table/faceBitmaps'
import { drawGeneric, genericColor } from './generic'
import { lightOnShot, renderShot, shotView, type ShotMeshFace, type ShotSolid } from './shot'
import { isPale, paintGround, paintLight, shadowOf } from './surface'

/** Le immagini già aperte: la stessa faccia serve a ogni ridisegno */
const opened = new Map<string, Promise<HTMLImageElement | null>>()

const loadImage = (url: string): Promise<HTMLImageElement | null> => {
  const known = opened.get(url)
  if (known) return known
  const made = new Promise<HTMLImageElement | null>((ok) => {
    const img = new Image()
    img.onload = () => ok(img)
    img.onerror = () => {
      opened.delete(url)
      ok(null)
    }
    img.src = url
  })
  if (opened.size > 600) opened.clear()
  opened.set(url, made)
  return made
}

/** Ciò che dell'inquadratura inclinata non cambia quando si muove solo la macchina */
interface ShotStage {
  key: string
  scene: PromoScene
  ground: HTMLCanvasElement
  tile: number
  items: HTMLCanvasElement
  rect: [number, number, number, number]
  bounds: { x: number; y: number; w: number; h: number }
  solids: ShotSolid[]
}
let stages: ShotStage[] = []

/** Di quanto si sposta ogni pezzo sotto la cima di un mazzo, in mm */
export const UNDER_STEP = 0.45

type Face = (item: PromoItem) => BakedFace | null

async function loadFaces(
  scene: PromoScene,
  face: Face
): Promise<Map<string, HTMLImageElement | null>> {
  const images = new Map<string, HTMLImageElement | null>()
  for (const it of scene.items) {
    const f = face(it)
    if (f && !images.has(f.url)) images.set(f.url, await loadImage(f.url))
    // di un dado servono tutte le facce
    for (const card of dieCards(it)?.cards ?? []) {
      const side = face({ ...it, card, faceUp: true })
      if (side && !images.has(side.url)) images.set(side.url, await loadImage(side.url))
    }
  }
  return images
}

const dot3 = (a: Vec, b: Vec): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const cross3 = (a: Vec, b: Vec): Vec => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0]
]
const unit3 = (a: Vec): Vec => {
  const l = Math.hypot(a[0], a[1], a[2]) || 1
  return [a[0] / l, a[1] / l, a[2] / l]
}

/**
 * Il solido di un dado posato sul piano con la sua faccia in alto: i vertici e le facce in mm, con
 * il centro del dado nell'origine e la base a quota zero, prima della rotazione del pezzo. Le
 * coordinate sono quelle del piano: x a destra, y verso chi guarda, z in alto
 */
function dieShape(it: PromoItem): {
  points: Vec[]
  faces: { n: Vec; o: Vec; r: Vec; u: Vec; w: number; h: number; p: Vec }[]
  height: number
  radius: number
} | null {
  const die = dieCards(it)
  // una moneta resta un dischetto
  if (!die || !it.die || it.die === 'd2') return null
  const solid = dieSolid(it.die, { width: it.w, height: it.h })
  const up = unit3(solid.upFor[die.value] ?? solid.upFor[0])
  // l'alto dell'immagine della faccia letta va lontano da chi guarda
  const top = solid.faces[die.value]?.up ?? [0, 0, 1]
  let north: Vec = [
    top[0] - dot3(top, up) * up[0],
    top[1] - dot3(top, up) * up[1],
    top[2] - dot3(top, up) * up[2]
  ]
  if (Math.hypot(...north) < 1e-6) north = cross3(up, Math.abs(up[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0])
  north = unit3(north)
  const east = cross3(north, up)
  const turn = (v: Vec): Vec => [dot3(v, east), -dot3(v, north), dot3(v, up)]
  const points = solid.points.map(turn)
  const low = Math.min(...points.map((q) => q[2]))
  for (const q of points) q[2] -= low
  const faces = solid.faces.map((f) => {
    const right = cross3(f.up, f.normal)
    const ps = f.verts.map((i) => solid.points[i])
    const c: Vec = [0, 1, 2].map((k) => ps.reduce((s, q) => s + q[k], 0) / ps.length) as Vec
    const xs = ps.map((q) => dot3([q[0] - c[0], q[1] - c[1], q[2] - c[2]], right))
    const ys = ps.map((q) => dot3([q[0] - c[0], q[1] - c[1], q[2] - c[2]], f.up))
    const minX = Math.min(...xs)
    const maxY = Math.max(...ys)
    const corner: Vec = [
      c[0] + right[0] * minX + f.up[0] * maxY,
      c[1] + right[1] * minX + f.up[1] * maxY,
      c[2] + right[2] * minX + f.up[2] * maxY
    ]
    const o = turn(corner)
    o[2] -= low
    const p = turn(ps[0])
    p[2] -= low
    return {
      n: turn(f.normal),
      o,
      r: turn(right),
      u: turn(f.up),
      w: Math.max(...xs) - minX,
      h: maxY - Math.min(...ys),
      p
    }
  })
  return {
    points,
    faces,
    height: Math.max(...points.map((q) => q[2])),
    radius: Math.max(...points.map((q) => Math.hypot(q[0], q[1])))
  }
}

/** Sotto questa inclinazione i pezzi in piedi si mostrano sdraiati, come dall'alto */
const UPRIGHT_FROM = 8
/** Sotto questa altezza un pezzo resta piatto sul piano: una carta non ha un fianco che si veda */
const FLAT_BELOW = 0.6

const standing = (it: PromoItem, scene: PromoScene): boolean =>
  !!it.upright && scene.camera.tilt >= UPRIGHT_FROM

/** Il pezzo da solo nel riquadro corrente: l'immagine della faccia, o il disegno di un pezzo generico */
function paintItem(
  ctx: CanvasRenderingContext2D,
  it: PromoItem,
  f: BakedFace | null,
  img: HTMLImageElement | null | undefined,
  mm: number,
  solid = false
): boolean {
  if (genericOf(it.card)) {
    ctx.save()
    ctx.scale(mm, mm)
    ctx.translate(-it.w / 2, -it.h / 2)
    drawGeneric(ctx, it.card, it.w, it.h, solid)
    ctx.restore()
    return true
  }
  if (!f || !img) return false
  ctx.drawImage(
    img,
    (-it.w / 2 - f.m) * mm,
    (-it.h / 2 - f.m) * mm,
    (it.w + 2 * f.m) * mm,
    (it.h + 2 * f.m) * mm
  )
  return true
}

/**
 * I pezzi con le loro ombre; `mm` pixel per millimetro, (ox, oy) l'angolo del canvas sul piano.
 * `shot` è il disegno per l'inquadratura inclinata: i mazzi non si allargano a scaletta (il loro
 * spessore lo fa il solido) e dei pezzi in piedi resta solo l'ombra, lunga, sul piano
 */
function drawItems(
  ctx: CanvasRenderingContext2D,
  scene: PromoScene,
  face: Face,
  images: Map<string, HTMLImageElement | null>,
  mm: number,
  ox = 0,
  oy = 0,
  shot = false
): void {
  ctx.imageSmoothingQuality = 'high'
  for (const it of scene.items) {
    const f = face(it)
    const img = f ? images.get(f.url) : null
    if (!genericOf(it.card) && (!f || !img)) continue
    const tall = it.thick ?? 0
    const sh = shadowOf(scene.shadow, Math.max(it.w, it.h), scene.lightFrom, shot ? tall : 0)
    if (shot && standing(it, scene)) {
      if (!sh.alpha) continue
      // l'ombra di un pezzo in piedi: la sua sagoma stesa sul piano, dalla parte opposta alla luce.
      // Si disegna il pezzo fuori dal canvas e se ne tiene solo l'ombra
      const away = 20000
      ctx.save()
      ctx.shadowColor = `rgba(0,0,0,${sh.alpha * 0.8})`
      ctx.shadowBlur = (1.2 + 2 * scene.shadow) * mm
      ctx.shadowOffsetX = away
      ctx.translate((it.x - ox) * mm - away, (it.y - oy) * mm)
      ctx.rotate(((scene.lightFrom + 180) * Math.PI) / 180)
      ctx.scale(1, 0.35 + 0.6 * scene.shadow)
      ctx.translate(0, (-it.h / 2) * mm)
      paintItem(ctx, it, f, img, mm)
      ctx.restore()
      continue
    }
    const shape = shot ? dieShape(it) : null
    if (shape) {
      // di un dado solido sul piano resta solo l'ombra: il dado lo disegna il suo solido
      if (!sh.alpha) continue
      const away = 20000
      const tallSh = shadowOf(scene.shadow, shape.radius * 2, scene.lightFrom, shape.height)
      ctx.save()
      ctx.shadowColor = `rgba(0,0,0,${tallSh.alpha})`
      ctx.shadowBlur = tallSh.blur * mm
      ctx.shadowOffsetX = away + tallSh.dx * mm
      ctx.shadowOffsetY = tallSh.dy * mm
      ctx.fillStyle = '#000'
      ctx.beginPath()
      ctx.arc((it.x - ox) * mm - away, (it.y - oy) * mm, shape.radius * 0.86 * mm, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()
      continue
    }
    const under = shot ? 0 : (it.under ?? 0)
    for (let k = under; k >= 0; k--) {
      ctx.save()
      // l'ombra non segue la rotazione del pezzo: la luce viene sempre dalla stessa parte
      ctx.translate((it.x - ox + k * UNDER_STEP) * mm, (it.y - oy + k * UNDER_STEP) * mm)
      if (k === under || k === 0) {
        ctx.shadowColor = `rgba(0,0,0,${k === 0 && under ? sh.alpha * 0.5 : sh.alpha})`
        ctx.shadowBlur = sh.blur * mm
        ctx.shadowOffsetX = sh.dx * mm
        ctx.shadowOffsetY = sh.dy * mm
      }
      ctx.rotate((it.rotate * Math.PI) / 180)
      paintItem(ctx, it, f, img, mm)
      ctx.restore()
    }
  }
}

const hexRgb = (color: string): [number, number, number] => {
  const m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(color)
  if (m) return [parseInt(m[1], 16), parseInt(m[2], 16), parseInt(m[3], 16)]
  const s = /^#?([0-9a-f])([0-9a-f])([0-9a-f])$/i.exec(color)
  return s
    ? [parseInt(s[1], 16) * 17, parseInt(s[2], 16) * 17, parseInt(s[3], 16) * 17]
    : [200, 200, 200]
}

/** Il colore che domina un'immagine: la media dei suoi pixel pieni, dove contano di più i più vivi */
function mainColor(img: HTMLImageElement): string {
  const [canvas, ctx] = canvasOf(24, 24)
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
  const d = ctx.getImageData(0, 0, canvas.width, canvas.height).data
  let r = 0
  let g = 0
  let b = 0
  let n = 0
  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] < 200) continue
    const max = Math.max(d[i], d[i + 1], d[i + 2])
    const min = Math.min(d[i], d[i + 1], d[i + 2])
    const k = 0.1 + (max ? (max - min) / max : 0)
    r += d[i] * k
    g += d[i + 1] * k
    b += d[i + 2] * k
    n += k
  }
  if (!n) return '#d9d9d9'
  const hex = (v: number): string =>
    Math.round(v / n)
      .toString(16)
      .padStart(2, '0')
  return `#${hex(r)}${hex(g)}${hex(b)}`
}

/**
 * La scena com'è nell'inquadratura inclinata: i pezzi che chiedono un'altra forma (`as`) la
 * prendono qui. Una pedina o un meeple diventano il pezzo generico del loro colore, in piedi; un
 * cubetto e un dischetto tengono la loro faccia e prendono lo spessore
 */
function shaped(
  scene: PromoScene,
  face: Face,
  images: Map<string, HTMLImageElement | null>
): PromoScene {
  if (!scene.items.some((it) => it.as)) return scene
  return {
    ...scene,
    items: scene.items.map((it) => {
      if (!it.as) return it
      if (it.as === 'stand') return { ...it, upright: true, thick: STANDEE_THICK, side: undefined }
      if (it.as === 'cube') return { ...it, thick: Math.min(it.w, it.h), side: 'body' as const }
      if (it.as === 'disc') return { ...it, thick: 5, side: 'body' as const }
      const f = face(it)
      const img = f ? images.get(f.url) : null
      const color = genericOf(it.card) ? genericColor(it.card) : img ? mainColor(img) : '#d9d9d9'
      const big = Math.max(it.w, it.h)
      const h = it.as === 'pawn' ? big * 1.5 : big * 1.2
      return {
        ...it,
        card: { set: `@${it.as}:${color}`, row: 0 },
        w: it.as === 'pawn' ? h * 0.65 : h,
        h,
        rotate: 0,
        upright: true,
        thick: it.as === 'meeple' ? MEEPLE_THICK : 0,
        side: it.as === 'meeple' ? ('body' as const) : undefined
      }
    })
  }
}

/** Di quanto è girata una sagoma in piedi rispetto a chi guarda: la sua rotazione, ma mai di taglio */
const yawOf = (rotate: number): number => {
  const a = ((((rotate + 180) % 360) + 360) % 360) - 180
  return Math.max(-40, Math.min(40, a))
}

/** Sta dentro il rettangolo girato di un pezzo? */
function inside(it: PromoItem, x: number, y: number): boolean {
  const a = (it.rotate * Math.PI) / 180
  const dx = x - it.x
  const dy = y - it.y
  const lx = dx * Math.cos(a) + dy * Math.sin(a)
  const ly = -dx * Math.sin(a) + dy * Math.cos(a)
  return Math.abs(lx) <= it.w / 2 && Math.abs(ly) <= it.h / 2
}

/**
 * I pezzi che nell'inquadratura inclinata hanno un volume: ognuno poggia su ciò che ha sotto (un
 * dado sul tabellone sta sopra il tabellone) ed è alto quanto dice il suo spessore
 */
function solidsOf(
  scene: PromoScene,
  face: Face,
  images: Map<string, HTMLImageElement | null>
): ShotSolid[] {
  const out: ShotSolid[] = []
  const tops: { it: PromoItem; z: number }[] = []
  for (const it of scene.items) {
    const f = face(it)
    const img = f ? images.get(f.url) : null
    const generic = genericOf(it.card)
    if (!generic && (!f || !img)) continue
    const up = standing(it, scene)
    const shape = dieShape(it)
    const thick = shape ? shape.height : (it.thick ?? 0)
    // poggia sul più alto dei pezzi che ha sotto il suo centro
    let z0 = 0
    for (const t of tops) if (t.z > z0 && inside(t.it, it.x, it.y)) z0 = t.z
    if (shape) {
      tops.push({ it, z: z0 + thick })
      const cards = dieCards(it)?.cards ?? []
      const a = (it.rotate * Math.PI) / 180
      const cos = Math.cos(a)
      const sin = Math.sin(a)
      const spin = (v: Vec): Vec => [v[0] * cos - v[1] * sin, v[0] * sin + v[1] * cos, v[2]]
      const place = (v: Vec): Vec => {
        const q = spin(v)
        return [q[0] + it.x, q[1] + it.y, q[2] + z0]
      }
      const px = Math.min(16, 900 / Math.max(it.w, it.h))
      let color: [number, number, number] | null = null
      const faces: ShotMeshFace[] = shape.faces.map((sf, k) => {
        const [image, ictx] = canvasOf(sf.w * px, sf.h * px)
        ictx.imageSmoothingQuality = 'high'
        ictx.translate(image.width / 2, image.height / 2)
        const card = cards[k] ?? it.card
        const side = { ...it, card, faceUp: true, w: sf.w, h: sf.h }
        const bf = face(side)
        paintItem(ictx, side, bf, bf ? images.get(bf.url) : null, px)
        if (!color) {
          // il corpo del dado: il colore della faccia vicino al bordo in basso
          for (const y of [0.9, 0.78, 0.6]) {
            const at = ictx.getImageData(
              Math.round(image.width * 0.5),
              Math.round(image.height * y),
              1,
              1
            ).data
            if (at[3] > 127) {
              color = [at[0], at[1], at[2]]
              break
            }
          }
        }
        const n = spin(sf.n)
        return {
          n,
          d: dot3(n, place(sf.p)),
          o: place(sf.o),
          r: spin(sf.r),
          u: spin(sf.u),
          w: sf.w,
          h: sf.h,
          image
        }
      })
      out.push({
        canvas: faces[0].image,
        x: it.x,
        y: it.y,
        w: it.w,
        h: it.h,
        m: 0,
        rotate: it.rotate,
        z0,
        z1: z0 + thick,
        side: 'color',
        color: color ?? [235, 235, 235],
        mesh: { points: shape.points.map(place), faces }
      })
      continue
    }
    if (!up) tops.push({ it, z: z0 + thick })
    if (!up && thick < FLAT_BELOW) continue
    const m = generic ? 0 : (f?.m ?? 0)
    const px = Math.min(up ? 14 : 6, 1400 / Math.max(it.w, it.h))
    const [canvas, ctx] = canvasOf((it.w + 2 * m) * px, (it.h + 2 * m) * px)
    ctx.imageSmoothingQuality = 'high'
    ctx.translate(canvas.width / 2, canvas.height / 2)
    paintItem(ctx, it, f, img, px, up)
    // lo spessore di una sagoma in piedi: il cartone di una pedina del progetto, il legno di un
    // meeple; una pedina tonda si mostra solo di fronte
    const deep = !up
      ? 0
      : !generic
        ? Math.max(thick, STANDEE_THICK)
        : generic.shape === 'meeple'
          ? MEEPLE_THICK
          : 0
    let side: ShotSolid['side'] = 'board'
    let color: [number, number, number] = [184, 173, 154]
    if (up && !generic) {
      // i fianchi di una pedina hanno il suo colore
      color = img ? hexRgb(mainColor(img)) : [226, 220, 206]
    } else if (generic) {
      side = 'color'
      color = hexRgb(genericColor(it.card))
    } else if (it.side === 'body') {
      // i fianchi hanno il colore del corpo del pezzo, preso vicino a un angolo della faccia
      side = 'color'
      const at = ctx.getImageData(
        Math.round(canvas.width * 0.14),
        Math.round(canvas.height * 0.14),
        1,
        1
      ).data
      color = at[3] > 127 ? [at[0], at[1], at[2]] : [235, 235, 235]
    } else if (it.side === 'cards') {
      side = 'cards'
      color = [240, 237, 229]
    }
    out.push({
      canvas,
      x: it.x,
      y: it.y,
      w: it.w,
      h: it.h,
      m,
      rotate: it.rotate,
      z0,
      z1: z0 + thick,
      side,
      color,
      ...(up ? { upright: true, depth: deep, yaw: yawOf(it.rotate) } : {}),
      ...(up && generic?.shape === 'pawn' ? { round: 'pawn' as const } : {})
    })
  }
  return out
}

const canvasOf = (w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] => {
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(w))
  canvas.height = Math.max(1, Math.round(h))
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('canvas')
  return [canvas, ctx]
}

/** Il colore del piano più scuro: quello in cui sfuma lontano dalla scena */
function fogOf(color: string): [number, number, number] {
  const m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(color)
  const rgb = m ? [m[1], m[2], m[3]].map((x) => parseInt(x, 16) / 255) : [0.2, 0.2, 0.2]
  return [rgb[0] * 0.22, rgb[1] * 0.22, rgb[2] * 0.22]
}

/**
 * L'immagine finita, larga `width` pixel. `format` dà le proporzioni quando l'inquadratura non è
 * quella dall'alto; `seed` è quello del piano
 */
export async function drawScene(
  scene: PromoScene,
  face: Face,
  width: number,
  seed: number,
  format: keyof typeof PROMO_FORMATS,
  /** Un disegno svelto, per mostrare l'inquadratura mentre si muove */
  fast = false,
  /** Per un disegno lungo: finché dice di sì si va avanti, a pezzi, senza fermare la finestra */
  alive?: () => boolean
): Promise<HTMLCanvasElement> {
  const images = await loadFaces(scene, face)
  const pale = isPale(scene.surface)
  if (isFlat(scene.camera)) {
    const mm = width / scene.width
    const [canvas, ctx] = canvasOf(width, scene.height * mm)
    paintGround(ctx, canvas.width, canvas.height, scene.surface, scene.color, mm, seed)
    drawItems(ctx, scene, face, images, mm)
    paintLight(ctx, canvas.width, canvas.height, scene.light, scene.lightFrom, pale)
    return canvas
  }
  const started = performance.now()
  const ratio = PROMO_FORMATS[format]
  const height = Math.round(width / ratio)
  // sopra questa larghezza piano e pezzi si preparano a una misura doppia: da vicino restano nitidi
  const big = width > 1600
  // il piano, i pezzi stesi e i solidi restano gli stessi finché si muove solo la macchina
  const key = [
    JSON.stringify({ ...scene, camera: scene.camera.tilt >= UPRIGHT_FROM }),
    seed,
    big,
    [...images].map(([url, img]) => (img ? `${url.length}${url.slice(-32)}` : '')).join(',')
  ].join('|')
  // due scene pronte: quella da schermo e quella grande, che si alternano mentre si guarda
  let st = stages.find((x) => x.key === key)
  const fresh = !st
  if (!st) {
    const posed = shaped(scene, face, images)
    // il piano: una piastrella abbastanza grande perché la ripetizione a specchio non si noti
    const tile = Math.max(600, Math.max(posed.width, posed.height) * 1.5)
    const groundPx = big ? 4096 : 2048
    const [ground, gctx] = canvasOf(groundPx, groundPx)
    paintGround(gctx, groundPx, groundPx, posed.surface, posed.color, groundPx / tile, seed)
    // i pezzi: solo il rettangolo che occupano, con un margine per le ombre
    const bounds = sceneBounds(posed.items)
    const pad = 20
    const rect: [number, number, number, number] = [
      bounds.x - pad,
      bounds.y - pad,
      bounds.w + 2 * pad,
      bounds.h + 2 * pad
    ]
    const mm = Math.min((big ? 4096 : 2048) / Math.max(rect[2], rect[3]), 12)
    const [items, ictx] = canvasOf(rect[2] * mm, rect[3] * mm)
    drawItems(ictx, posed, face, images, mm, rect[0], rect[1], true)
    st = {
      key,
      scene: posed,
      ground,
      tile,
      items,
      rect,
      bounds,
      solids: solidsOf(posed, face, images)
    }
    stages = [st, ...stages].slice(0, 2)
  }
  const { ground, tile, items, rect, bounds: b, solids } = st
  scene = { ...st.scene, camera: scene.camera }
  // si inquadrano i pezzi, con un po' d'aria: il piano attorno c'è comunque
  const air = Math.max(10, Math.min(b.w, b.h) * 0.06)
  const view = shotView(
    scene.width,
    scene.height,
    ratio,
    scene.camera,
    {
      x: b.x - air,
      y: b.y - air,
      w: b.w + 2 * air,
      h: b.h + 2 * air
    },
    // i pezzi in piedi e quelli alti: la loro cima deve stare nella foto
    scene.items
      .filter((it) => standing(it, scene) || (it.thick ?? 0) > 5)
      .map((it): [number, number, number] => [
        it.x,
        it.y,
        (standing(it, scene) ? it.h : (it.thick ?? 0)) + air
      ])
  )
  // un disegno lungo si fa a pezzi: la finestra resta viva, e un'inquadratura più nuova lo ferma
  let breath = performance.now()
  const pause = alive
    ? async (): Promise<boolean> => {
        if (performance.now() - breath < 20) return true
        await new Promise((ok) => setTimeout(ok, 0))
        breath = performance.now()
        return alive()
      }
    : undefined
  const shot = await renderShot(
    { canvas: ground, rect: [scene.width / 2 - tile / 2, scene.height / 2 - tile / 2, tile, tile] },
    { canvas: items, rect },
    scene,
    view,
    Math.round(width),
    height,
    fogOf(scene.color),
    solids,
    scene.lightFrom,
    fast,
    pause
  )
  const ctx = shot.getContext('2d')
  if (ctx)
    paintLight(
      ctx,
      shot.width,
      shot.height,
      scene.light,
      lightOnShot(scene.lightFrom, scene.camera),
      pale
    )
  // quanto ci ha messo: lo leggono le prove di velocità
  performance.mark('promo-shot', {
    detail: { ms: Math.round(performance.now() - started), width: shot.width, fast, fresh }
  })
  return shot
}
