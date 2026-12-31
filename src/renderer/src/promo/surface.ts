// Il piano su cui stanno i componenti dell'immagine di presentazione, dipinto su un canvas, e la
// luce che gli sta sopra. Le misure delle venature seguono i millimetri della scena, così
// l'anteprima e l'immagine salvata mostrano lo stesso piano.
import { seededRandom } from '../../../shared/table'
import type { PromoLight, PromoSurface } from '../../../shared/promo'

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

/** Trattini corti in ogni direzione: le fibre del feltro, o i granelli del sughero */
function strokes(
  ctx: Ctx,
  w: number,
  h: number,
  mm: number,
  random: () => number,
  o: { each: number; length: number; width: number; alpha: number }
): void {
  const count = Math.min(120000, Math.round(((w / mm) * (h / mm)) / o.each))
  ctx.lineWidth = Math.max(0.6, o.width * mm)
  ctx.lineCap = 'round'
  for (let i = 0; i < count; i++) {
    const x = random() * w
    const y = random() * h
    const a = random() * Math.PI * 2
    const l = (0.4 + random()) * o.length * mm
    ctx.strokeStyle =
      random() < 0.5
        ? `rgba(255,255,255,${o.alpha * (0.5 + random())})`
        : `rgba(0,0,0,${o.alpha * 1.3 * (0.5 + random())})`
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l)
    ctx.stroke()
  }
}

/** Macchie grandi e morbide, chiare e scure: il cemento, il fondo del marmo */
function blotches(
  ctx: Ctx,
  w: number,
  h: number,
  mm: number,
  random: () => number,
  alpha: number
): void {
  const count = Math.min(900, Math.round(((w / mm) * (h / mm)) / 2500) + 12)
  for (let i = 0; i < count; i++) {
    const x = random() * w
    const y = random() * h
    const r = (25 + random() * 90) * mm
    const g = ctx.createRadialGradient(x, y, 0, x, y, r)
    const tone = random() < 0.5 ? '255,255,255' : '0,0,0'
    g.addColorStop(0, `rgba(${tone},${alpha * (0.4 + random() * 0.6)})`)
    g.addColorStop(1, `rgba(${tone},0)`)
    ctx.fillStyle = g
    ctx.fillRect(x - r, y - r, 2 * r, 2 * r)
  }
}

/** Le vene del marmo: linee spezzate che vagano, alcune marcate e molte appena accennate */
function veins(ctx: Ctx, w: number, h: number, mm: number, random: () => number): void {
  const count = Math.min(260, Math.round(((w / mm) * (h / mm)) / 9000) + 6)
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  for (let i = 0; i < count; i++) {
    let x = random() * w
    let y = random() * h
    let a = random() * Math.PI * 2
    const strong = random() < 0.25
    ctx.strokeStyle = `rgba(70,74,84,${strong ? 0.1 + random() * 0.12 : 0.04 + random() * 0.05})`
    ctx.lineWidth = (strong ? 0.5 + random() * 1.2 : 0.2 + random() * 0.4) * mm
    ctx.beginPath()
    ctx.moveTo(x, y)
    const steps = 20 + Math.floor(random() * 50)
    for (let k = 0; k < steps; k++) {
      a += (random() - 0.5) * 0.9
      const l = (4 + random() * 14) * mm
      x += Math.cos(a) * l
      y += Math.sin(a) * l
      ctx.lineTo(x, y)
    }
    ctx.stroke()
  }
}

/** La trama del lino: fili orizzontali e verticali, ognuno un po' più chiaro o più scuro */
function weave(ctx: Ctx, w: number, h: number, mm: number, random: () => number): void {
  const step = Math.max(1.5, 0.55 * mm)
  for (let y = 0; y < h; y += step) {
    ctx.fillStyle =
      random() < 0.5 ? `rgba(255,255,255,${random() * 0.1})` : `rgba(0,0,0,${random() * 0.12})`
    ctx.fillRect(0, y, w, step * 0.55)
  }
  for (let x = 0; x < w; x += step) {
    ctx.fillStyle =
      random() < 0.5 ? `rgba(255,255,255,${random() * 0.09})` : `rgba(0,0,0,${random() * 0.11})`
    ctx.fillRect(x, 0, step * 0.55, h)
  }
}

/**
 * Dipinge il piano su tutto il canvas, senza luce. `mm` è quanti pixel fa un millimetro della
 * scena; lo stesso seme dà lo stesso piano
 */
export function paintGround(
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
  if (surface === 'felt')
    strokes(ctx, w, h, mm, random, { each: 3, length: 1.4, width: 0.12, alpha: 0.05 })
  if (surface === 'cork') {
    blotches(ctx, w, h, mm, random, 0.08)
    strokes(ctx, w, h, mm, random, { each: 5, length: 1.1, width: 0.7, alpha: 0.11 })
  }
  if (surface === 'concrete') blotches(ctx, w, h, mm, random, 0.13)
  if (surface === 'slate') blotches(ctx, w, h, mm, random, 0.07)
  if (surface === 'marble') {
    blotches(ctx, w, h, mm, random, 0.1)
    veins(ctx, w, h, mm, random)
  }
  if (surface === 'linen') weave(ctx, w, h, mm, random)
  const fine: Partial<Record<PromoSurface, number>> = {
    felt: 0.16,
    paper: 0.05,
    marble: 0.03,
    concrete: 0.14
  }
  grain(ctx, w, h, fine[surface] ?? 0.09, random)
}

/** Dove sta la luce sull'immagine: il centro del chiarore, in frazioni di larghezza e altezza */
const lightSpot = (from: number): { x: number; y: number } => {
  const a = (from * Math.PI) / 180
  return { x: 0.5 + Math.sin(a) * 0.3, y: 0.5 - Math.cos(a) * 0.3 }
}

/**
 * La luce sopra tutta l'immagine, pezzi compresi: un chiarore dalla parte da cui viene, una tinta
 * e i bordi che scuriscono, come in una foto. `from` è l'angolo della luce sull'immagine
 */
export function paintLight(
  ctx: Ctx,
  w: number,
  h: number,
  light: PromoLight,
  from: number,
  pale: boolean
): void {
  if (light === 'flat') return
  const r = Math.hypot(w, h)
  const spot = lightSpot(from)
  const cx = spot.x * w
  const cy = spot.y * h
  const set = {
    day: { glow: 0.14, reach: 0.7, tint: '', edge: 0.4, from: 0.28, to: 0.62 },
    warm: {
      glow: 0.22,
      reach: 0.6,
      tint: 'rgba(255,150,50,0.16)',
      edge: 0.62,
      from: 0.2,
      to: 0.58
    },
    cool: {
      glow: 0.12,
      reach: 0.75,
      tint: 'rgba(90,150,255,0.14)',
      edge: 0.45,
      from: 0.26,
      to: 0.62
    },
    spot: { glow: 0.3, reach: 0.42, tint: '', edge: 0.88, from: 0.1, to: 0.46 }
  }[light]
  ctx.save()
  if (set.tint) {
    ctx.globalCompositeOperation = 'soft-light'
    ctx.fillStyle = set.tint
    ctx.fillRect(0, 0, w, h)
    ctx.fillRect(0, 0, w, h)
    ctx.globalCompositeOperation = 'source-over'
  }
  const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, r * set.reach)
  glow.addColorStop(
    0,
    `rgba(255,${light === 'warm' ? 236 : 255},${light === 'warm' ? 200 : 255},${pale ? set.glow * 1.6 : set.glow})`
  )
  glow.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, w, h)
  // il buio ai bordi parte da dove sta la luce: il lato opposto scurisce di più
  const dx = w / 2 + (cx - w / 2) * (light === 'spot' ? 0.8 : 0.35)
  const dy = h / 2 + (cy - h / 2) * (light === 'spot' ? 0.8 : 0.35)
  const dark = ctx.createRadialGradient(dx, dy, r * set.from, dx, dy, r * set.to)
  dark.addColorStop(0, 'rgba(0,0,0,0)')
  dark.addColorStop(1, `rgba(0,0,0,${pale ? set.edge * 0.45 : set.edge})`)
  ctx.fillStyle = dark
  ctx.fillRect(0, 0, w, h)
  ctx.restore()
}

/** I piani chiari: su questi la luce si vede meno, e i bordi scuriscono meno */
export const isPale = (surface: PromoSurface): boolean =>
  surface === 'paper' || surface === 'marble' || surface === 'plain'

/**
 * L'ombra dei pezzi sul piano, in mm: di quanto è spostata (dalla parte opposta alla luce), quanto
 * è sfumata e quanto è scura
 */
export function shadowOf(
  amount: number,
  size: number,
  from: number,
  tall = 0
): { dx: number; dy: number; blur: number; alpha: number } {
  // un pezzo grande (un tabellone) non è più alto di una carta: l'ombra non cresce con la misura
  const k = Math.min(1, Math.max(0.5, size / 60))
  const a = (from * Math.PI) / 180
  // un pezzo alto (un mazzo, un dado) getta un'ombra più lunga e più sfumata
  const high = Math.min(30, tall)
  const d = (0.3 + 3.4 * amount) * k + high * 0.45 * amount
  return {
    dx: -Math.sin(a) * d,
    dy: Math.cos(a) * d,
    blur: (0.8 + 5.2 * amount) * k + high * 0.25 * amount,
    alpha: amount ? 0.2 + 0.5 * amount : 0
  }
}
