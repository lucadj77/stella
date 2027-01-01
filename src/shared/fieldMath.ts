// Conti semplici scritti in un campo numerico: «60*3», «210/2 - 5», «(63+3)*3». Solo numeri, le
// quattro operazioni e le parentesi; la virgola vale come punto decimale, × e : come * e /.

/** Il risultato del conto, o null se il testo non è un conto finito e valido */
export function fieldMath(text: string): number | null {
  const s = text.replace(/\s+/g, '').replace(/,/g, '.').replace(/[×x]/gi, '*').replace(/[÷:]/g, '/')
  if (!s || !/^[\d.+\-*/()]+$/.test(s)) return null
  let i = 0
  const number = (): number | null => {
    const m = /^(\d+\.?\d*|\.\d+)/.exec(s.slice(i))
    if (!m) return null
    i += m[0].length
    return Number(m[0])
  }
  const factor = (): number | null => {
    if (s[i] === '-' || s[i] === '+') {
      const sign = s[i++] === '-' ? -1 : 1
      const v = factor()
      return v === null ? null : sign * v
    }
    if (s[i] === '(') {
      i++
      const v = sum()
      if (v === null || s[i] !== ')') return null
      i++
      return v
    }
    return number()
  }
  const term = (): number | null => {
    let v = factor()
    while (v !== null && (s[i] === '*' || s[i] === '/')) {
      const op = s[i++]
      const r = factor()
      if (r === null) return null
      v = op === '*' ? v * r : v / r
    }
    return v
  }
  function sum(): number | null {
    let v = term()
    while (v !== null && (s[i] === '+' || s[i] === '-')) {
      const op = s[i++]
      const r = term()
      if (r === null) return null
      v = op === '+' ? v + r : v - r
    }
    return v
  }
  const v = sum()
  return v !== null && i === s.length && Number.isFinite(v) ? v : null
}
