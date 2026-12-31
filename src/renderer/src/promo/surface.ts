// Il piano su cui stanno i componenti dell'immagine di presentazione, dipinto su un canvas: legno,
// feltro, ardesia, carta o un colore pieno. Le misure delle venature seguono i millimetri della
// scena, così l'anteprima e l'immagine salvata mostrano lo stesso piano.
import { seededRandom } from '../../../shared/table'
import type { PromoSurface } from '../../../shared/promo'

type Ctx = CanvasRenderingContext2D

/** Una grana fine su tutto il piano: punti chiari e scuri */
function grain(ctx: Ctx, w: number, h: number, strength: number, random: () => number): void {
  const size = 256
  const tile = document.createElement('canvas')
  tile.width = tile.height = size
  const tc = tile.getContext('2d')
  if (!tc) return
  const data = tc.createImageData(size, size)
  for (let i = 0; i < data.data.length; i += 4) {
    const v = random()
    const light = v > 0.5
    data.data[i] = data.data[i + 1] = data.data[i + 2] = light ? 255 : 0
    data.data[i + 3] = Math.abs(v - 0.5) * 2 * 255 * strength
  }
  tc.putImageData(data, 0, 0)
  const pattern = ctx.createPattern(tile, 'repeat')
  if (!pattern) return
  ctx.save()
  ctx.fillStyle = pattern
  ctx.fillRect(0, 0, w, h)
  ctx.restore()
}

/** Le assi di un tavolo di legno: tono diverso per asse, venature e giunte */
function planks(ctx: Ctx, w: number, h: number, mm: number, random: () => number): void {
  const plank = 72 * mm
  for (let y = -random() * plank * 0.6; y < h; y += plank) {
    ctx.save()
    ctx.beginPath()
    ctx.rect(0, y, w, plank)
    ctx.clip()
    const tone = (random() - 0.5) * 0.2
    ctx.fillStyle = tone > 0 ? `rgba(255,236,200,${tone})` : `rgba(30,12,0,${-tone})`
    ctx.fillRect(0, y, w, plank)
    const lines = Math.round(plank / (1.5 * mm))
    for (let k = 0; k < lines; k++) {
      const y0 = y + random() * plank
      const amp = (0.4 + random() * 2.2) * mm
      const len = (140 + random() * 320) * mm
      const phase = random() * Math.PI * 2
      ctx.strokeStyle =
        random() < 0.6
          ? `rgba(40,18,0,${0.05 + random() * 0.1})`
          : `rgba(255,230,190,${0.04 + random() * 0.07})`
      ctx.lineWidth = (0.15 + random() * 0.55) * mm
      ctx.beginPath()
      for (let x = 0; x <= w + 8 * mm; x += 8 * mm) {
        const yy = y0 + Math.sin((x / len) * Math.PI * 2 + phase) * amp
        if (x === 0) ctx.moveTo(x, yy)
        else ctx.lineTo(x, yy)
      }
      ctx.stroke()
    }
    // dove un'asse finisce e ne comincia un'altra
    const joint = random() * w
    ctx.fillStyle = 'rgba(20,8,0,0.4)'
    ctx.fillRect(joint, y, 0.5 * mm, plank)
    ctx.restore()
    ctx.fillStyle = 'rgba(20,8,0,0.45)'
    ctx.fillRect(0, y - 0.3 * mm, w, 0.6 * mm)
    ctx.fillStyle = 'rgba(255,235,200,0.12)'
    ctx.fillRect(0, y + 0.3 * mm, w, 0.3 * mm)
  }
}

/** Le fibre del feltro: tanti trattini corti in ogni direzione */
function fibers(ctx: Ctx, w: number, h: number, mm: number, random: () => number): void {
  const count = Math.min(40000, Math.round(((w / mm) * (h / mm)) / 3))
  ctx.lineWidth = Math.max(0.6, 0.12 * mm)
  for (let i = 0; i < count; i++) {
    const x = random() * w
    const y = random() * h
    const a = random() * Math.PI * 2
    const l = (0.6 + random() * 1.6) * mm
    ctx.strokeStyle =
      random() < 0.5
        ? `rgba(255,255,255,${0.03 + random() * 0.05})`
        : `rgba(0,0,0,${0.04 + random() * 0.06})`
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l)
    ctx.stroke()
  }
}

/**
 * Dipinge il piano su tutto il canvas. `mm` è quanti pixel fa un millimetro della scena; lo stesso
 * seme dà lo stesso piano
 */
export function paintSurface(
  ctx: Ctx,
  w: number,
  h: number,
  surface: PromoSurface,
  color: string,
  mm: number,
  seed: number
): void {
  const random = seededRandom(seed)
  ctx.fillStyle = color
  ctx.fillRect(0, 0, w, h)
  if (surface === 'plain') return
  if (surface === 'wood') planks(ctx, w, h, mm, random)
  if (surface === 'felt') fibers(ctx, w, h, mm, random)
  grain(ctx, w, h, surface === 'felt' ? 0.16 : surface === 'paper' ? 0.05 : 0.09, random)
  // la luce: più chiaro verso l'alto a sinistra, più scuro ai bordi, come in una foto
  const r = Math.hypot(w, h)
  const light = ctx.createRadialGradient(w * 0.3, h * 0.25, 0, w * 0.3, h * 0.25, r * 0.7)
  light.addColorStop(0, `rgba(255,255,255,${surface === 'paper' ? 0.25 : 0.13})`)
  light.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = light
  ctx.fillRect(0, 0, w, h)
  const dark = ctx.createRadialGradient(w / 2, h / 2, r * 0.28, w / 2, h / 2, r * 0.62)
  dark.addColorStop(0, 'rgba(0,0,0,0)')
  dark.addColorStop(1, `rgba(0,0,0,${surface === 'paper' ? 0.16 : 0.42})`)
  ctx.fillStyle = dark
  ctx.fillRect(0, 0, w, h)
}

/** L'ombra dei pezzi, in mm: quanto è spostata, quanto è sfumata e quanto è scura */
export function shadowOf(amount: number, size: number): { d: number; blur: number; alpha: number } {
  // un pezzo grande (un tabellone) non è più alto di una carta: l'ombra non cresce con la misura
  const k = Math.min(1, Math.max(0.5, size / 60))
  return {
    d: (0.5 + 1.3 * amount) * k,
    blur: (1.4 + 3 * amount) * k,
    alpha: amount ? 0.22 + 0.33 * amount : 0
  }
}
