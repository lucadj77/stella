let next = 0

/**
 * Il disegno di un gettone fatto a parte (renderToStaticMarkup) ha sempre gli stessi id: due
 * icone nella stessa pagina userebbero la maschera o il filtro della prima. Qui ogni disegno
 * riceve id suoi.
 */
export function uniqueSvgIds(html: string): string {
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])
  if (!ids.length) return html
  const tag = `-s${++next}`
  const esc = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const re = new RegExp(`(id="|#)(${[...new Set(ids)].map(esc).join('|')})(?=[")])`, 'g')
  return html.replace(re, (_, pre: string, id: string) => pre + id + tag)
}
