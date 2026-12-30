// Dissolvenze nel PDF già applicate ai pixel. Una dissolvenza è una maschera SVG sul livello, che
// Chromium scrive nel PDF come maschera morbida (/SMask /Type /Mask): Anteprima e la stampa del
// Mac non la applicano e mostrano il livello intero. Per il PDF il livello sfumato diventa una
// PNG con la trasparenza dentro, come una normale immagine trasparente, che tutti disegnano.
// I livelli con testo restano vettoriali, con la maschera: in un'immagine il testo non si
// potrebbe più selezionare.

const SVG_NS = 'http://www.w3.org/2000/svg'

/** Punti per pollice della PNG, rispetto alla misura del livello sulla pagina */
const DPI = 300
/** Punti per pollice minimi: sotto, anche il bordo della sfumatura si vedrebbe a gradini */
const MIN_DPI = 96
/** Lato massimo della PNG in pixel */
const MAX_PX = 8000
/** mm intorno al contenuto, per contorni e bordi che escono dalla sua geometria */
const MARGIN = 1

/** Elementi che definiscono qualcosa (gradienti, ritagli, filtri…): restano nella copia. Gli
 * stili no: dentro ci sono i font, che senza testo non servono */
const DEFINITIONS = new Set([
  'defs',
  'mask',
  'clipPath',
  'linearGradient',
  'radialGradient',
  'pattern',
  'filter',
  'symbol',
  'marker'
])

/** I gruppi con la dissolvenza (FadeMask in CardSvg) che si possono fare immagine */
function fadedGroups(svg: SVGSVGElement): SVGGElement[] {
  return [...svg.querySelectorAll<SVGGElement>('g[mask$="-fade)"]')].filter(
    (g) =>
      !g.querySelector('text, foreignObject') &&
      // dentro un altro gruppo sfumato: lo prende quello esterno
      !g.parentElement?.closest('g[mask$="-fade)"]')
  )
}

interface Box {
  x: number
  y: number
  w: number
  h: number
}

/** Il riquadro del gruppo nelle coordinate della carta, dentro la carta */
function boxInCard(card: SVGSVGElement, g: SVGGElement, toCard: DOMMatrix): Box | null {
  const b = g.getBBox()
  if (!b.width || !b.height) return null
  const pts = [
    new DOMPoint(b.x, b.y),
    new DOMPoint(b.x + b.width, b.y),
    new DOMPoint(b.x, b.y + b.height),
    new DOMPoint(b.x + b.width, b.y + b.height)
  ].map((p) => p.matrixTransform(toCard))
  const vb = card.viewBox.baseVal
  const x0 = Math.max(vb.x, Math.min(...pts.map((p) => p.x)) - MARGIN)
  const y0 = Math.max(vb.y, Math.min(...pts.map((p) => p.y)) - MARGIN)
  const x1 = Math.min(vb.x + vb.width, Math.max(...pts.map((p) => p.x)) + MARGIN)
  const y1 = Math.min(vb.y + vb.height, Math.max(...pts.map((p) => p.y)) + MARGIN)
  if (x1 <= x0 || y1 <= y0) return null
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 }
}

/**
 * Copia della carta con solo il gruppo sfumato: i contenitori tengono le loro trasformazioni ma
 * non effetti, opacità e ritagli, che restano sul livello e valgono per l'immagine.
 */
function isolate(
  source: SVGSVGElement,
  mask: string,
  box: Box,
  px: { w: number; h: number }
): SVGSVGElement | null {
  const copy = source.cloneNode(true) as SVGSVGElement
  const g = copy.querySelector(`g[mask="${CSS.escape(mask)}"]`)
  if (!g) return null
  for (let el: Element = g; el !== copy; el = el.parentNode as Element) {
    const parent = el.parentNode as Element
    for (const sibling of [...parent.children])
      if (sibling !== el && !DEFINITIONS.has(sibling.localName)) sibling.remove()
    if (parent !== copy)
      for (const a of ['filter', 'opacity', 'style', 'mask', 'clip-path']) parent.removeAttribute(a)
  }
  copy.setAttribute('viewBox', `${box.x} ${box.y} ${box.w} ${box.h}`)
  copy.setAttribute('width', String(px.w))
  copy.setAttribute('height', String(px.h))
  copy.setAttribute('preserveAspectRatio', 'none')
  copy.removeAttribute('style')
  return copy
}

/** Dimensioni in pixel di un'immagine; null per gli SVG, che non ne hanno */
async function naturalWidth(href: string): Promise<number | null> {
  if (/^data:image\/svg|\.svg([?#]|$)/i.test(href)) return null
  const img = new Image()
  img.src = href
  try {
    await img.decode()
  } catch {
    return null
  }
  return img.naturalWidth || null
}

/**
 * Pixel per mm che bastano al gruppo: quelli delle sue immagini come sono sulla carta, così una
 * foto piccola non diventa una PNG enorme; DPI se c'è altro (forme, SVG)
 */
async function density(g: SVGGElement, cardCtm: DOMMatrix): Promise<number> {
  const max = DPI / 25.4
  const images = [...g.querySelectorAll('image')]
  // forme, bordi e sfondi senza immagini: alla definizione piena
  const drawn = [...g.querySelectorAll('path, rect, circle, ellipse, polygon, line, polyline')]
  if (!images.length || drawn.some((el) => !el.closest('defs, clipPath, mask, pattern, filter')))
    return max
  let k = MIN_DPI / 25.4
  for (const el of images) {
    const href = el.getAttribute('href') ?? el.getAttribute('xlink:href')
    const ctm = el.getScreenCTM()
    const natural = href ? await naturalWidth(href) : null
    if (!natural || !ctm) return max
    const m = cardCtm.inverse().multiply(ctm)
    // mm della carta per unità dell'immagine, anche ruotata
    const scale = Math.hypot(m.a, m.b)
    const shown = el.width.baseVal.value * scale
    if (shown > 0) k = Math.max(k, natural / shown)
  }
  return Math.min(max, k)
}

async function png(svg: SVGSVGElement, w: number, h: number): Promise<string | null> {
  const img = new Image()
  // un data: URL, perché la pagina dell'app non carica immagini blob:
  img.src =
    'data:image/svg+xml;charset=utf-8,' +
    encodeURIComponent(new XMLSerializer().serializeToString(svg))
  try {
    await img.decode()
  } catch {
    return null
  }
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const c = canvas.getContext('2d')
  if (!c) return null
  c.drawImage(img, 0, 0, w, h)
  return canvas.toDataURL('image/png')
}

/**
 * I gruppi sfumati di una carta disegnata (`live`) come immagini. `source` è la sua copia
 * autonoma, con le immagini già dentro come data URI; `place` riceve, per ogni gruppo, l'immagine
 * da mettere al suo posto, già nelle coordinate del gruppo.
 */
export async function flattenFades(
  live: SVGSVGElement,
  source: SVGSVGElement,
  place: (mask: string, image: SVGElement) => void
): Promise<void> {
  const cardCtm = live.getScreenCTM()
  if (!cardCtm) return
  for (const g of fadedGroups(live)) {
    const mask = g.getAttribute('mask')!
    const ctm = g.getScreenCTM()
    if (!ctm) continue
    // dal gruppo alla carta e ritorno
    const toCard = cardCtm.inverse().multiply(ctm)
    const box = boxInCard(live, g, toCard)
    if (!box) continue
    const k = Math.min(await density(g, cardCtm), MAX_PX / Math.max(box.w, box.h))
    const px = { w: Math.max(1, Math.round(box.w * k)), h: Math.max(1, Math.round(box.h * k)) }
    const copy = isolate(source, mask, box, px)
    if (!copy) continue
    const href = await png(copy, px.w, px.h)
    if (!href) continue
    const image = document.createElementNS(SVG_NS, 'image')
    image.setAttribute('href', href)
    image.setAttribute('x', String(box.x))
    image.setAttribute('y', String(box.y))
    image.setAttribute('width', String(box.w))
    image.setAttribute('height', String(box.h))
    image.setAttribute('preserveAspectRatio', 'none')
    const m = toCard.inverse()
    if (!m.isIdentity)
      image.setAttribute('transform', `matrix(${m.a} ${m.b} ${m.c} ${m.d} ${m.e} ${m.f})`)
    place(mask, image)
  }
}

/** La carta ha livelli sfumati che flattenFades farebbe immagine */
export function hasFlattenableFades(svg: SVGSVGElement): boolean {
  return fadedGroups(svg).length > 0
}
