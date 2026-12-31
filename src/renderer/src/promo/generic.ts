// I pezzi generici del tavolo (pedine, meeple, cubetti, dischetti, dadi con i numeri) disegnati su
// un canvas per l'immagine di presentazione: le stesse sagome del tavolo (table/GenericFace), con
// in più un po' di luce e ombra perché pedine e meeple, visti in piedi, sembrino avere un volume.
import { genericOf, type TableCard } from '../../../shared/table'
import { inkOn } from '../table/ink'

const MEEPLE =
  'M50 4 C61 4 68 12 68 22 C68 28 65 32 62 35 L90 44 C97 46 99 54 94 59 C90 63 84 62 78 60 L70 58 L80 92 C81 96 78 98 74 98 L58 98 L50 78 L42 98 L26 98 C22 98 19 96 20 92 L30 58 L22 60 C16 62 10 63 6 59 C1 54 3 46 10 44 L38 35 C35 32 32 28 32 22 C32 12 39 4 50 4 Z'

const DIE_POINTS: Record<number, [number, number][]> = {
  4: [
    [0.5, 0.04],
    [0.97, 0.93],
    [0.03, 0.93]
  ],
  8: [
    [0.5, 0.02],
    [0.98, 0.5],
    [0.5, 0.98],
    [0.02, 0.5]
  ],
  10: [
    [0.5, 0.02],
    [0.97, 0.45],
    [0.5, 0.98],
    [0.03, 0.45]
  ],
  12: [
    [0.5, 0.03],
    [0.97, 0.37],
    [0.79, 0.95],
    [0.21, 0.95],
    [0.03, 0.37]
  ],
  20: [
    [0.5, 0.02],
    [0.93, 0.26],
    [0.93, 0.74],
    [0.5, 0.98],
    [0.07, 0.74],
    [0.07, 0.26]
  ]
}

/** Il colore di un pezzo generico (grigio chiaro se non ne ha) */
export const genericColor = (card: TableCard): string => genericOf(card)?.color || '#d9d9d9'

/** La sagoma del pezzo, in un riquadro w × h con l'angolo in 0,0 */
function outline(shape: string, w: number, h: number): Path2D {
  const p = new Path2D()
  const die = /^d(\d+)$/.exec(shape)
  if (die && DIE_POINTS[Number(die[1])]) {
    DIE_POINTS[Number(die[1])].forEach(([x, y], i) =>
      i ? p.lineTo(x * w, y * h) : p.moveTo(x * w, y * h)
    )
    p.closePath()
  } else if (die) p.roundRect(0.4, 0.4, w - 0.8, h - 0.8, w * 0.18)
  else if (shape === 'disc') p.ellipse(w / 2, h / 2, w / 2 - 0.3, h / 2 - 0.3, 0, 0, Math.PI * 2)
  else if (shape === 'cube') p.roundRect(0.3, 0.3, w - 0.6, h - 0.6, 1.2)
  else if (shape === 'pawn') {
    p.moveTo(w * 0.08, h - 0.4)
    p.lineTo(w * 0.92, h - 0.4)
    p.lineTo(w * 0.66, h * 0.42)
    p.lineTo(w * 0.34, h * 0.42)
    p.closePath()
    p.moveTo(w * 0.76, h * 0.26)
    p.arc(w / 2, h * 0.26, w * 0.26, 0, Math.PI * 2)
  } else if (shape === 'meeple')
    p.addPath(new Path2D(MEEPLE), new DOMMatrix().scale(w / 100, h / 100))
  else p.roundRect(0.3, 0.3, w - 0.6, h - 0.6, 2)
  return p
}

/**
 * Disegna il pezzo nel riquadro w × h (unità del contesto: mm), angolo in 0,0. `solid` aggiunge
 * luce da un lato e ombra dall'altro, per i pezzi visti in piedi
 */
export function drawGeneric(
  ctx: CanvasRenderingContext2D,
  card: TableCard,
  w: number,
  h: number,
  solid = false
): void {
  const g = genericOf(card)
  if (!g) return
  const color = genericColor(card)
  const path = outline(g.shape, w, h)
  ctx.save()
  ctx.fillStyle = color
  ctx.fill(path)
  if (solid) {
    ctx.save()
    ctx.clip(path)
    const shade = ctx.createLinearGradient(0, 0, w, 0)
    shade.addColorStop(0, 'rgba(255,255,255,0.3)')
    shade.addColorStop(0.45, 'rgba(255,255,255,0)')
    shade.addColorStop(1, 'rgba(0,0,0,0.32)')
    ctx.fillStyle = shade
    ctx.fillRect(0, 0, w, h)
    ctx.restore()
  }
  // il contorno sta sotto il colore: di una sagoma fatta di più parti (la pedina) resta solo
  // quello esterno
  ctx.globalCompositeOperation = 'destination-over'
  ctx.strokeStyle = 'rgba(0,0,0,0.45)'
  ctx.lineWidth = 0.7
  ctx.stroke(path)
  ctx.globalCompositeOperation = 'source-over'
  if (/^d\d+$/.test(g.shape)) {
    const four = g.shape === 'd4'
    ctx.fillStyle = inkOn(color)
    ctx.font = `700 ${four ? h * 0.36 : h * 0.48}px sans-serif`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(String(card.row), w / 2, four ? h * 0.72 : h / 2)
  }
  ctx.restore()
}
