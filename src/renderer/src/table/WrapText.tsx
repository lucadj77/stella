// Un testo che va a capo tra le parole e si stringe per stare in un riquadro: segnalini di testo e
// caselle scritte sul tavolo.

/** Larghezza media di un carattere, in multipli della dimensione del testo */
const CHAR_W = 0.56

/** Le righe di un testo che va a capo tra le parole */
function wrap(text: string, max: number): string[] {
  const out: string[] = []
  for (const para of text.split('\n')) {
    let line = ''
    for (const word of para.split(/\s+/).filter(Boolean)) {
      // una parola troppo lunga si spezza
      let rest = word
      while (rest.length > max) {
        if (line) out.push(line)
        line = ''
        out.push(rest.slice(0, max))
        rest = rest.slice(max)
      }
      if (!line) line = rest
      else if (line.length + 1 + rest.length <= max) line += ' ' + rest
      else {
        out.push(line)
        line = rest
      }
    }
    out.push(line)
  }
  return out
}

/**
 * Il testo di un segnalino di testo nella misura w × h (mm): va a capo e si stringe finché ci sta,
 * con un testo al massimo di 6 mm
 */
function fitText(text: string, w: number, h: number): { size: number; lines: string[] } {
  let lines = [text]
  for (let size = Math.min(6, h * 0.6); size > 1; size *= 0.92) {
    lines = wrap(text, Math.max(1, Math.floor(w / (size * CHAR_W))))
    if (lines.length * size * 1.15 <= h) return { size, lines }
  }
  return { size: 1, lines }
}

/** Il testo centrato in cx, cy, dentro w × h (mm), a capo e stretto quanto serve */
export function WrapText({
  text,
  cx,
  cy,
  w,
  h,
  className,
  fill,
  opacity
}: {
  text: string
  cx: number
  cy: number
  w: number
  h: number
  className?: string
  fill?: string
  opacity?: number
}): React.JSX.Element {
  const fit = fitText(text, w, h)
  const lh = fit.size * 1.15
  const top = cy - ((fit.lines.length - 1) * lh) / 2
  return (
    <text
      className={className}
      x={cx}
      textAnchor="middle"
      dominantBaseline="central"
      fontSize={fit.size}
      fill={fill}
      opacity={opacity}
    >
      {fit.lines.map((l, k) => (
        <tspan key={k} x={cx} y={top + k * lh}>
          {l}
        </tspan>
      ))}
    </text>
  )
}
