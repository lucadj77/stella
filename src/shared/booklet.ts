// Libretto: le pagine di un documento disposte a due a due sui fogli, da stampare fronte-retro,
// piegare a metà e infilare uno nell'altro. Le pagine bianche che servono per arrivare a un
// multiplo di quattro vanno tutte in fondo.

/** Una facciata del foglio: la pagina a sinistra e quella a destra (indici da 0), null = bianca */
export type BookletSide = [number | null, number | null]

/**
 * Le facciate dei fogli in ordine di stampa: fronte e retro del primo foglio (quello esterno),
 * poi del secondo, e così via. Il documento ha `pages` pagine.
 */
export function bookletSides(pages: number): BookletSide[] {
  if (pages <= 0) return []
  const total = Math.ceil(pages / 4) * 4
  const at = (i: number): number | null => (i < pages ? i : null)
  const out: BookletSide[] = []
  for (let s = 0; s < total / 4; s++) {
    out.push([at(total - 1 - 2 * s), at(2 * s)])
    out.push([at(2 * s + 1), at(total - 2 - 2 * s)])
  }
  return out
}

/** Il nome del file esportato: il libretto ha «-booklet» dopo il nome del documento */
export function docFileName(name: string, kind: string, booklet = false): string {
  return `${name}${booklet && kind === 'pdf' ? '-booklet' : ''}.${kind}`
}
