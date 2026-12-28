import type { CSSProperties } from 'react'
import { featureStyle } from '../../../shared/model/fontFeatures'
import type { Attrs } from '../../../shared/model/markup'
import { resolveColor, resolveFont, type Variables } from '../../../shared/model/variables'

// Lo stile CSS degli attributi del markup (docs/specifica.md, 2.1), per i testi dei livelli e per
// i titoli dei documenti.

const PT_TO_MM = 25.4 / 72

export interface Scale {
  /** Pixel per millimetro */
  unit: number
  /** Riduzione applicata da "riduci per stare nel riquadro", per le dimensioni assolute */
  ratio: number
  /** Colori con nome del progetto */
  pal: Record<string, string>
  /** Variabili del progetto, per i font scritti come {variabile} negli stili */
  vars?: Variables
}

/**
 * Lo stile CSS di un titolo dei documenti con uno stile del progetto (heading1…): le dimensioni in
 * percentuale sono del corpo del testo, quelle in punti come nel resto del documento
 */
export function headingTextStyle(
  a: Attrs,
  unit: number,
  pal: Record<string, string>,
  vars?: Variables
): CSSProperties {
  const s = textStyle(a, { unit, ratio: 1, pal, vars })
  if (a.align) s.textAlign = a.align
  return s
}

export function textStyle(a: Attrs, k: Scale): CSSProperties {
  const pt = PT_TO_MM * k.unit
  const s: CSSProperties = {}
  if (a.color) {
    s.color = resolveColor(a.color, k.pal)
    // dentro un testo sfumato le lettere sono trasparenti: un colore scelto le ridipinge
    s.WebkitTextFillColor = s.color
  }
  if (a.highlight) {
    s.backgroundColor = resolveColor(a.highlight, k.pal)
    s.boxDecorationBreak = 'clone'
    s.WebkitBoxDecorationBreak = 'clone'
  }
  if (a.size) {
    const v = parseFloat(a.size)
    s.fontSize = a.size.endsWith('%')
      ? `${v / 100}em`
      : /^[+-]/.test(a.size)
        ? `calc(1em + ${v * pt * k.ratio}px)`
        : `${v * pt * k.ratio}px`
  }
  if (a.font) s.fontFamily = `'${resolveFont(a.font, k.vars)}', sans-serif`
  if (a.weight) s.fontWeight = a.weight
  if (a.italic) s.fontStyle = 'italic'
  const deco = [a.underline && 'underline', a.strike && 'line-through'].filter(Boolean)
  if (deco.length) s.textDecorationLine = deco.join(' ')
  if (a.script) {
    s.verticalAlign = a.script === 'sup' ? 'super' : 'sub'
    if (!a.size) s.fontSize = '0.7em'
    s.lineHeight = 0
  }
  if (a.stroke) {
    const w =
      typeof a.stroke.width === 'string'
        ? `${(parseFloat(a.stroke.width) / 100) * 2}em`
        : `${a.stroke.width * 2 * k.unit}px`
    s.WebkitTextStroke = `${w} ${resolveColor(a.stroke.color, k.pal)}`
    s.paintOrder = 'stroke fill'
  }
  if (a.spacing !== undefined) {
    s.letterSpacing = `${a.spacing / 1000}em`
    ;(s as Record<string, string>)['--gc-ls'] = `${a.spacing / 1000}em`
  }
  if (a.features) Object.assign(s, featureStyle(a.features))
  if (a.raise) {
    // spostare la linea di base e non la posizione: WebKit disegna fuori posto gli elementi in
    // posizione relativa dentro un foreignObject. Con l'altezza di riga 0 la riga non cambia.
    if (a.script) {
      s.position = 'relative'
      s.top = `${-a.raise * pt}px`
    } else {
      s.verticalAlign = `${a.raise * pt}px`
      s.lineHeight = 0
    }
  }
  if (a.transform === 'upper') s.textTransform = 'uppercase'
  if (a.transform === 'lower') s.textTransform = 'lowercase'
  if (a.transform === 'smallcaps') s.fontVariant = 'small-caps'
  if (a.nowrap) s.whiteSpace = 'nowrap'
  return s
}
