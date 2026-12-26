// Come un testo va a capo tra le parole e si stringe per stare in un riquadro del tavolo

/** Larghezza media di un carattere, in multipli della dimensione del testo */
export const CHAR_W = 0.56

/** Le righe di un testo che va a capo tra le parole */
export function wrap(text: string, max: number): string[] {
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
export function fitText(text: string, w: number, h: number): { size: number; lines: string[] } {
  // prima si stringe il testo pur di non spezzare le parole; solo se non basta si spezzano
  const longest = Math.max(1, ...text.split(/\s+/).map((x) => x.length))
  let lines = [text]
  for (const whole of [true, false])
    for (let size = Math.min(6, h * 0.6); size > 1; size *= 0.92) {
      const max = Math.max(1, Math.floor(w / (size * CHAR_W)))
      if (whole && max < longest) continue
      lines = wrap(text, max)
      if (lines.length * size * 1.15 <= h) return { size, lines }
    }
  return { size: 1, lines }
}
