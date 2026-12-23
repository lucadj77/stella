import { diffTemplate, newDerived, TEMPLATE_COLUMN } from './inherit'
import { normalizeTemplate } from './normalize'
import type { Sheet } from '../project'
import type { Layer, Template } from './template'

// Documento avanzato: un set di pagine disegnate con l'editor dei template. Una riga del foglio è
// una pagina; la colonna `template` sceglie la variante (la copertina, una pagina con
// l'illustrazione) e le altre colonne riempiono i livelli. Nasce con un template di pagina, una
// variante copertina e due pagine di esempio, da cambiare.

/** I testi di partenza, nella lingua dell'interfaccia */
export interface PageDocumentTexts {
  /** Titolo della copertina: il nome del documento */
  title: string
  subtitle: string
  /** Titolo e testo della prima pagina interna */
  heading: string
  text: string
}

export interface PageDocument {
  /** Il template di pagina e la sua variante copertina */
  templates: [Template, Template]
  sheet: Sheet
}

const r2 = (v: number): number => Math.round(v * 100) / 100
/** Corpo in pt di un titolo alto h mm */
const pt = (h: number): number => Math.max(8, Math.round((h * 0.6) / 0.3528))

/**
 * Template di pagina, variante copertina e foglio con due pagine. `page` e `cover` sono i nomi
 * dei due template, `sheet` quello del foglio; le misure sono in mm
 */
export function pageDocument(
  names: { page: string; cover: string; sheet: string },
  width: number,
  height: number,
  texts: PageDocumentTexts
): PageDocument {
  // margini da libro: un quindicesimo del lato corto, mai sotto i 10 mm
  const m = r2(Math.max(10, Math.min(width, height) / 14))
  const inner = { x: m, w: r2(width - 2 * m) }
  const band = r2(Math.min(Math.max(height * 0.06, 10), 22))
  const gap = r2(band * 0.4)
  const base = normalizeTemplate({
    name: names.page,
    kind: 'page',
    width,
    height,
    bleed: 0,
    safeMargin: m,
    cornerRadius: 0,
    labelField: 'title',
    front: [
      {
        type: 'image',
        name: 'image',
        ...inner,
        y: r2(height - m - height * 0.3),
        h: r2(height * 0.3),
        fit: 'contain',
        missing: 'hide'
      },
      {
        type: 'text',
        name: 'text',
        text: texts.text,
        ...inner,
        y: r2(m + band + gap),
        h: r2(height - 2 * m - band - gap),
        size: 10,
        align: 'justify',
        valign: 'top',
        fit: 'none',
        paragraphSpacing: 6,
        // il testo della pagina accetta riquadri, tabelle, immagini, carte, anatomie e schemi
        blocks: true
      },
      {
        type: 'text',
        name: 'title',
        text: texts.heading,
        ...inner,
        y: m,
        h: band,
        size: pt(band),
        weight: 700,
        align: 'left',
        valign: 'middle',
        fit: 'shrink'
      },
      {
        type: 'shape',
        name: 'background',
        x: 0,
        y: 0,
        w: width,
        h: height,
        fill: '#FFFFFF',
        locked: true
      }
    ],
    back: []
  })

  // la copertina: il titolo grande a metà pagina, il sottotitolo sotto, l'illustrazione sopra
  const derived = newDerived(base, names.cover, true, 1)
  const big = r2(Math.min(height * 0.12, 40))
  const at = r2(height * 0.55)
  const edit = (l: Layer): Layer => {
    if (l.name === 'title') return { ...l, y: at, h: big, size: pt(big), align: 'center' } as Layer
    if (l.name === 'text')
      return {
        ...l,
        y: r2(at + big + gap),
        h: r2(height * 0.12),
        size: 14,
        align: 'center'
      } as Layer
    if (l.name === 'image')
      return { ...l, y: r2(m + height * 0.05), h: r2(at - m - height * 0.08) } as Layer
    return l
  }
  const edited = { ...derived, front: derived.front.map(edit) }
  const cover: Template = { ...edited, changes: diffTemplate(base, edited) }

  const headers = [TEMPLATE_COLUMN, 'title', 'text', 'image']
  return {
    templates: [base, cover],
    sheet: {
      name: names.sheet,
      headers,
      rows: [
        [names.cover, texts.title, texts.subtitle, ''],
        [names.page, texts.heading, texts.text, '']
      ]
    }
  }
}
