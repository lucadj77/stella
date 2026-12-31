// L'immagine di presentazione disegnata su un canvas, pronta da salvare: il piano, poi i pezzi
// nell'ordine della scena, ognuno con la sua ombra.
import type { PromoItem, PromoScene } from '../../../shared/promo'
import type { BakedFace } from '../table/faceBitmaps'
import { paintSurface, shadowOf } from './surface'

const loadImage = (url: string): Promise<HTMLImageElement | null> =>
  new Promise((ok) => {
    const img = new Image()
    img.onload = () => ok(img)
    img.onerror = () => ok(null)
    img.src = url
  })

/** Di quanto si sposta ogni pezzo sotto la cima di un mazzo, in mm */
export const UNDER_STEP = 0.45

export async function drawScene(
  scene: PromoScene,
  face: (item: PromoItem) => BakedFace | null,
  width: number,
  seed: number
): Promise<HTMLCanvasElement> {
  const mm = width / scene.width
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(width)
  canvas.height = Math.round(scene.height * mm)
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('canvas')
  paintSurface(ctx, canvas.width, canvas.height, scene.surface, scene.color, mm, seed)
  ctx.imageSmoothingQuality = 'high'
  const images = new Map<string, HTMLImageElement | null>()
  for (const it of scene.items) {
    const f = face(it)
    if (f && !images.has(f.url)) images.set(f.url, await loadImage(f.url))
  }
  for (const it of scene.items) {
    const f = face(it)
    const img = f ? images.get(f.url) : null
    if (!f || !img) continue
    const sh = shadowOf(scene.shadow, Math.max(it.w, it.h))
    const under = it.under ?? 0
    for (let k = under; k >= 0; k--) {
      ctx.save()
      // l'ombra non segue la rotazione del pezzo: la luce viene sempre dalla stessa parte
      ctx.translate((it.x + k * UNDER_STEP) * mm, (it.y + k * UNDER_STEP) * mm)
      if (k === under || k === 0) {
        ctx.shadowColor = `rgba(0,0,0,${k === 0 && under ? sh.alpha * 0.5 : sh.alpha})`
        ctx.shadowBlur = sh.blur * mm
        ctx.shadowOffsetX = ctx.shadowOffsetY = sh.d * mm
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
  return canvas
}
