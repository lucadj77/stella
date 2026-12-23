// Documento avanzato esportato: ogni pagina è una carta del set di pagine, disegnata come
// nell'anteprima e convertita in SVG autonomo (testi, immagini e font dentro). Il PDF è una
// pagina HTML con un foglio per pagina, della misura del template e senza margini.

const escapeHtml = (s: string): string => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)

/** Pagina HTML autonoma con le pagine del documento, `width` × `height` mm ciascuna */
export function pagesHtml(pages: string[], width: number, height: number, title: string): string {
  return `<!doctype html>
<html>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(title)}</title>
<style>
@page { size: ${width}mm ${height}mm; margin: 0 }
html { background: #e8e8e4 }
body { margin: 0; padding: 10mm 0 }
* { print-color-adjust: exact; -webkit-print-color-adjust: exact }
.page { width: ${width}mm; height: ${height}mm; margin: 0 auto 10mm; overflow: hidden; background: #fff; box-shadow: 0 1px 4px rgba(0, 0, 0, 0.25) }
.page > svg { display: block; width: 100%; height: 100% }
@media print {
  html { background: none }
  body { padding: 0 }
  .page { margin: 0; box-shadow: none; break-after: page }
  .page:last-child { break-after: auto }
}
</style>
</head>
<body>
${pages.map((p) => `<div class="page">${p.replace(/^<\?xml[^>]*>\s*/, '')}</div>`).join('\n')}
</body>
</html>
`
}

/** Nomi dei PNG: il nome del documento e il numero della pagina, con gli zeri davanti */
export function pagePngNames(name: string, n: number): string[] {
  const digits = String(n).length < 2 ? 2 : String(n).length
  return Array.from(
    { length: n },
    (_, i) => `${name}/${name}-${String(i + 1).padStart(digits, '0')}.png`
  )
}

/**
 * Le pagine di un documento avanzato con un testo che non entra nel suo riquadro, lette dagli SVG
 * delle pagine (attributi data-overflow e data-flow-more del disegno): numero della pagina, da 1,
 * livelli e, per un testo che continua, quante pagine mancano
 */
export function pageOverflows(
  svgs: string[]
): { page: number; layers: string[]; missing: number }[] {
  const out: { page: number; layers: string[]; missing: number }[] = []
  svgs.forEach((svg, i) => {
    const layers = [...new Set([...svg.matchAll(/data-overflow="([^"]*)"/g)].map((m) => m[1]))]
    if (!layers.length) return
    const missing = Math.max(0, ...[...svg.matchAll(/data-flow-more="(\d+)"/g)].map((m) => +m[1]))
    out.push({ page: i + 1, layers, missing })
  })
  return out
}
