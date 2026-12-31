// L'immagine di presentazione disegnata su un canvas, pronta da salvare: il piano, i pezzi
// nell'ordine della scena, ognuno con la sua ombra, e la luce sopra tutto. Dall'alto e dritta si
// disegna direttamente; inclinata o girata passa dalla prospettiva (shot.ts).
import {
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
import { lightOnShot, renderShot, shotView, type ShotSolid } from './shot'
import { isPale, paintGround, paintLight, shadowOf } from './surface'

const loadImage = (url: string): Promise<HTMLImageElement | null> =>
  new Promise((ok) => {
    const img = new Image()
    img.onload = () => ok(img)
    img.onerror = () => ok(null)
    img.src = url
  })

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
  }
  return images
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
    const thick = it.thick ?? 0
    // poggia sul più alto dei pezzi che ha sotto il suo centro
    let z0 = 0
    for (const t of tops) if (t.z > z0 && inside(t.it, it.x, it.y)) z0 = t.z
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
  format: keyof typeof PROMO_FORMATS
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
  scene = shaped(scene, face, images)
  const ratio = PROMO_FORMATS[format]
  const height = Math.round(width / ratio)
  // il piano: una piastrella abbastanza grande perché la ripetizione a specchio non si noti
  const tile = Math.max(600, Math.max(scene.width, scene.height) * 1.5)
  const groundPx = width > 2000 ? 4096 : 2048
  const [ground, gctx] = canvasOf(groundPx, groundPx)
  paintGround(gctx, groundPx, groundPx, scene.surface, scene.color, groundPx / tile, seed)
  // i pezzi: solo il rettangolo che occupano, con un margine per le ombre
  const b = sceneBounds(scene.items)
  const pad = 20
  const rect: [number, number, number, number] = [
    b.x - pad,
    b.y - pad,
    b.w + 2 * pad,
    b.h + 2 * pad
  ]
  const mm = Math.min((width > 2000 ? 4096 : 2048) / Math.max(rect[2], rect[3]), 12)
  const [items, ictx] = canvasOf(rect[2] * mm, rect[3] * mm)
  drawItems(ictx, scene, face, images, mm, rect[0], rect[1], true)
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
  const shot = renderShot(
    { canvas: ground, rect: [scene.width / 2 - tile / 2, scene.height / 2 - tile / 2, tile, tile] },
    { canvas: items, rect },
    scene,
    view,
    Math.round(width),
    height,
    fogOf(scene.color),
    solidsOf(scene, face, images),
    scene.lightFrom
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
  return shot
}
