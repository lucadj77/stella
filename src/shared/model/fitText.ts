import type { FitText, Layer, TextLayer } from './template'

// Riquadro che segue il testo: una cornice (immagine, anche a 9 sezioni) o una forma si allunga e
// si accorcia perché il testo che contiene ci stia, con lo spazio dato intorno. Il testo prende il
// riquadro meno lo spazio. L'altezza del testo la misura il disegno (render/CardSvg.tsx), che la
// passa qui: finché non c'è, il riquadro resta quello salvato.

interface Box {
  x: number
  y: number
  w: number
  h: number
}

/** Altezza minima di base: alto + basso della cornice a 9 sezioni, perché gli angoli non si schiaccino */
export function fitTextMin(l: Layer): number {
  if (l.type === 'image' && l.slice) return Math.max(0, l.slice.border[0] + l.slice.border[2])
  return 0
}

/** Il riquadro del livello per un testo alto `content` mm (null: non ancora misurato) */
export function fitFrame(l: Layer & { fitText?: FitText | null }, content: number | null): Box {
  const f = l.fitText
  if (!f || content === null) return { x: l.x, y: l.y, w: l.w, h: l.h }
  const [pt, , pb] = f.pad
  const min = Math.max(0, f.min ?? fitTextMin(l))
  let h = Math.max(min, content + pt + pb)
  if (f.max !== null && f.max > 0) h = Math.min(h, Math.max(min, f.max))
  const y = f.grow === 'down' ? l.y : f.grow === 'both' ? l.y + (l.h - h) / 2 : l.y + l.h - h
  return { x: l.x, y, w: l.w, h }
}

/** Il riquadro del testo dentro quello del livello, meno lo spazio intorno */
export function textBox(frame: Box, pad: FitText['pad']): Box {
  const [pt, pr, pb, pl] = pad
  return {
    x: frame.x + pl,
    y: frame.y + pt,
    w: Math.max(0.1, frame.w - pl - pr),
    h: Math.max(0.1, frame.h - pt - pb)
  }
}

/** Il livello segue un testo che c'è, nella stessa lista */
const followed = (l: Layer, layers: Layer[]): TextLayer | null => {
  if ((l.type !== 'image' && l.type !== 'shape') || !l.fitText) return null
  const name = l.fitText.textLayer
  const t = layers.find((x) => x.type === 'text' && x.name === name) as TextLayer | undefined
  // il testo curvo e quello del documento non hanno un'altezza da seguire
  return t && t.id !== l.id && !t.curve && !t.blocks ? t : null
}

/**
 * I livelli di una lista con i riquadri che seguono i testi: `heights` dà, per id del testo,
 * l'altezza del suo contenuto in mm (con i margini interni). `measure` sono i testi da misurare.
 * Se più livelli seguono lo stesso testo, il testo sta nel primo dall'alto.
 */
export function applyFitText(
  layers: Layer[],
  heights: Record<string, number>
): { layers: Layer[]; measure: Set<string> } {
  const measure = new Set<string>()
  if (!layers.some((l) => (l.type === 'image' || l.type === 'shape') && l.fitText))
    return { layers, measure }
  const boxes = new Map<string, Box>()
  const frames = new Map<string, Box>()
  for (const l of layers) {
    const t = followed(l, layers)
    if (!t || (l.type !== 'image' && l.type !== 'shape') || !l.fitText) continue
    measure.add(t.id)
    const frame = fitFrame(l, heights[t.id] ?? null)
    frames.set(l.id, frame)
    if (!boxes.has(t.id)) boxes.set(t.id, textBox(frame, l.fitText.pad))
  }
  if (!frames.size) return { layers, measure }
  const out = layers.map((l): Layer => {
    const f = frames.get(l.id)
    if (f) return { ...l, ...f }
    const b = boxes.get(l.id)
    // «riempi» cambierebbe il corpo a ogni altezza: il testo tiene il suo e si riduce solo oltre
    // l'altezza massima
    if (b && l.type === 'text') return { ...l, ...b, fit: l.fit === 'grow' ? 'shrink' : l.fit }
    return l
  })
  return { layers: out, measure }
}

/** Spazio fra un livello e il testo che contiene, preso da come stanno ora (mm, mai negativo) */
export function padFromLayout(frame: Box, text: Box): FitText['pad'] {
  const r = (n: number): number => Math.max(0, Math.round(n * 10) / 10)
  return [
    r(text.y - frame.y),
    r(frame.x + frame.w - (text.x + text.w)),
    r(frame.y + frame.h - (text.y + text.h)),
    r(text.x - frame.x)
  ]
}
