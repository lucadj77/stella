// Il testo curvo dei livelli testo (curve, da -100 a 100): l'arco su cui corre la riga, dentro il
// riquadro. 100 = mezzo cerchio a ponte, -100 = mezzo cerchio a coppa, 0 = dritto.

export interface CurveArc {
  /** Il tracciato dell'arco, da sinistra a destra, in mm */
  d: string
  /** Lunghezza dell'arco, in mm */
  length: number
  /** Altezza della corda (le due estremità dell'arco) e freccia, positiva a ponte */
  base: number
  sag: number
}

/** Parte del corpo sopra la linea di base (maiuscole e ascendenti) e sotto (discendenti) */
const ASCENT = 0.75
const DESCENT = 0.2

export function curveArc(o: {
  x: number
  y: number
  w: number
  h: number
  curve: number
  /** Corpo del testo, in mm */
  size: number
  valign: 'top' | 'middle' | 'bottom'
}): CurveArc {
  const c = Math.max(-100, Math.min(100, o.curve || 0))
  const r2 = (n: number): string => String(Math.round(n * 1000) / 1000)
  const sag = (c / 100) * (o.w / 2)
  // quanto spazio occupa in altezza la scritta sull'arco: la freccia più il corpo
  const tall = Math.abs(sag) + (ASCENT + DESCENT) * o.size
  const top =
    o.valign === 'top' ? o.y : o.valign === 'bottom' ? o.y + o.h - tall : o.y + (o.h - tall) / 2
  const base = top + ASCENT * o.size + (sag > 0 ? sag : 0)
  if (Math.abs(sag) < 1e-6)
    return {
      d: `M ${r2(o.x)} ${r2(base)} L ${r2(o.x + o.w)} ${r2(base)}`,
      length: o.w,
      base,
      sag: 0
    }
  const half = o.w / 2
  const r = (half * half + sag * sag) / (2 * Math.abs(sag))
  const length = 2 * r * Math.asin(Math.min(1, half / r))
  return {
    d: `M ${r2(o.x)} ${r2(base)} A ${r2(r)} ${r2(r)} 0 0 ${sag > 0 ? 1 : 0} ${r2(o.x + o.w)} ${r2(base)}`,
    length,
    base,
    sag
  }
}
