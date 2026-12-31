// L'immagine di presentazione disegnata su un canvas, pronta da salvare: il piano, i pezzi
// nell'ordine della scena, ognuno con la sua ombra, e la luce sopra tutto. Dall'alto e dritta si
// disegna direttamente; inclinata o girata passa dalla prospettiva (shot.ts).
import {
  PROMO_FORMATS,
  isFlat,
  sceneBounds,
  type PromoItem,
  type PromoScene
} from '../../../shared/promo'
import type { BakedFace } from '../table/faceBitmaps'
import { lightOnShot, renderShot, shotView } from './shot'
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

/** I pezzi con le loro ombre; `mm` pixel per millimetro, (ox, oy) l'angolo del canvas sul piano */
function drawItems(
  ctx: CanvasRenderingContext2D,
  scene: PromoScene,
  face: Face,
  images: Map<string, HTMLImageElement | null>,
  mm: number,
  ox = 0,
  oy = 0
): void {
  ctx.imageSmoothingQuality = 'high'
  for (const it of scene.items) {
    const f = face(it)
    const img = f ? images.get(f.url) : null
    if (!f || !img) continue
    const sh = shadowOf(scene.shadow, Math.max(it.w, it.h), scene.lightFrom)
    const under = it.under ?? 0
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
      ctx.drawImage(
        img,
        (-it.w / 2 - f.m) * mm,
        (-it.h / 2 - f.m) * mm,
        (it.w + 2 * f.m) * mm,
        (it.h + 2 * f.m) * mm
      )
      ctx.restore()
    }
  }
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
  drawItems(ictx, scene, face, images, mm, rect[0], rect[1])
  const view = shotView(scene.width, scene.height, ratio, scene.camera)
  const shot = renderShot(
    { canvas: ground, rect: [scene.width / 2 - tile / 2, scene.height / 2 - tile / 2, tile, tile] },
    { canvas: items, rect },
    scene,
    view,
    Math.round(width),
    height,
    fogOf(scene.color)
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
