// I lati della scatola come piccoli template di Stella: una scritta o un'immagine grandi quanto
// il lato, disegnate come una carta e poi messe sulla fustella. Così le scritte prendono i
// caratteri del progetto, gli stili e le icone nel testo, come su ogni componente.
import { normalizeTemplate, type RawLayer } from './normalize'
import type { Template } from './template'

/** Come si scrive un testo sulla scatola */
export interface BoxText {
  text: string
  /** Famiglia del carattere; vuoto = quello dei testi nuovi */
  font: string
  /** Corpo in punti; 0 = il più grande che entra nel lato */
  size: number
  bold: boolean
  italic: boolean
  color: string
  /** Il colore del contorno delle lettere; vuoto o assente = senza contorno */
  outline?: string
}

/** Il contorno delle lettere: sottile, in proporzione al corpo */
const outlineOf = (t: BoxText): { stroke?: { color: string; width: string } } =>
  t.outline ? { stroke: { color: t.outline, width: '7%' } } : {}

/** Un lato largo `w` e alto `h` mm (letto dritto) con una scritta al centro */
export function textFace(w: number, h: number, t: BoxText): Template {
  const pad = Math.min(2.5, h * 0.12)
  // il corpo più grande che ha senso: due terzi dell'altezza del lato, mai oltre 28 punti
  const max = Math.min(28, Math.max(6, Math.round(((h - 2 * pad) * 0.66 * 72) / 25.4)))
  return normalizeTemplate({
    name: 'box text',
    kind: 'card',
    width: w,
    height: h,
    bleed: 0,
    cornerRadius: 0,
    front: [
      {
        type: 'text',
        name: 'text',
        text: t.text,
        x: 0,
        y: 0,
        w,
        h,
        padding: pad,
        ...(t.font ? { font: t.font } : {}),
        weight: t.bold ? 700 : 400,
        italic: t.italic,
        color: t.color,
        ...outlineOf(t),
        align: 'center',
        valign: 'middle',
        wrap: true,
        balance: true,
        ...(t.size > 0
          ? { size: t.size, fit: 'shrink', minSize: 4 }
          : { size: Math.min(max, 14), fit: 'grow', minSize: 4, maxSize: max })
      }
    ],
    back: []
  })
}

/** Un lato largo `w` e alto `h` mm con un'immagine del progetto, intera o a riempire */
export function imageFace(w: number, h: number, src: string, cover: boolean): Template {
  return normalizeTemplate({
    name: 'box image',
    kind: 'card',
    width: w,
    height: h,
    bleed: 0,
    cornerRadius: 0,
    front: [
      { type: 'image', name: 'image', src, fit: cover ? 'cover' : 'contain', x: 0, y: 0, w, h }
    ],
    back: []
  })
}

/**
 * Un lato largo `w` e alto `h` mm con un titolo e, sotto, un sottotitolo: con tutti e due il
 * titolo prende la parte alta e il sottotitolo, più piccolo, quella bassa
 */
export function textsFace(
  w: number,
  h: number,
  title: BoxText | null,
  sub: BoxText | null
): Template {
  if (!title || !sub) return textFace(w, h, (title ?? sub)!)
  const pad = Math.min(2.5, h * 0.1)
  const cut = h * 0.58
  const max = (room: number, top: number): number =>
    Math.min(top, Math.max(5, Math.round((room * 0.7 * 72) / 25.4)))
  const layer = (
    t: BoxText,
    name: string,
    y: number,
    hh: number,
    top: number,
    valign: 'top' | 'bottom'
  ): RawLayer => ({
    type: 'text' as const,
    name,
    text: t.text,
    x: 0,
    y,
    w,
    h: hh,
    padding: pad,
    ...(t.font ? { font: t.font } : {}),
    weight: t.bold ? 700 : 400,
    italic: t.italic,
    color: t.color,
    ...outlineOf(t),
    align: 'center',
    valign,
    wrap: true,
    balance: true,
    ...(t.size > 0
      ? { size: t.size, fit: 'shrink', minSize: 4 }
      : { size: Math.min(max(hh, top), 12), fit: 'grow', minSize: 4, maxSize: max(hh, top) })
  })
  return normalizeTemplate({
    name: 'box texts',
    kind: 'card',
    width: w,
    height: h,
    bleed: 0,
    cornerRadius: 0,
    front: [
      layer(title, 'title', 0, cut, 28, 'bottom'),
      layer(sub, 'subtitle', cut, h - cut, 16, 'top')
    ],
    back: []
  })
}
