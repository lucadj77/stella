// Un PDF fatto di immagini JPEG, una per pagina, a tutta pagina. Serve all'app per tablet e
// telefono, dove non c'è un modo di stampare in PDF la pagina dell'esportazione: le pagine si
// disegnano su un canvas e si mettono qui. Le misure delle pagine sono in millimetri.

export interface PdfImagePage {
  /** JPEG */
  jpeg: Uint8Array
  /** pixel dell'immagine */
  px: number
  py: number
  /** misure della pagina in mm */
  width: number
  height: number
}

const MM = 72 / 25.4

export function pdfFromImages(pages: PdfImagePage[], title = ''): Uint8Array {
  const enc = new TextEncoder()
  const chunks: Uint8Array[] = []
  const offsets: number[] = []
  let size = 0
  const push = (b: Uint8Array | string): void => {
    const bytes = typeof b === 'string' ? enc.encode(b) : b
    chunks.push(bytes)
    size += bytes.length
  }
  // oggetti: 1 catalogo, 2 pagine, 3 informazioni, poi per ogni pagina: pagina, contenuto, immagine
  const n = pages.length
  const pageId = (i: number): number => 4 + i * 3
  const total = 3 + n * 3
  const obj = (id: number, body: string | (() => void)): void => {
    offsets[id] = size
    push(`${id} 0 obj\n`)
    if (typeof body === 'string') push(body)
    else body()
    push('\nendobj\n')
  }
  push('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n')
  obj(1, '<< /Type /Catalog /Pages 2 0 R >>')
  obj(
    2,
    `<< /Type /Pages /Count ${n} /Kids [${pages.map((_, i) => `${pageId(i)} 0 R`).join(' ')}] >>`
  )
  const esc = (s: string): string =>
    [...s].map((c) => (c.charCodeAt(0) < 128 ? c.replace(/[()\\]/g, '\\$&') : '?')).join('')
  obj(3, `<< /Title (${esc(title)}) /Producer (Stella) >>`)
  pages.forEach((p, i) => {
    const w = (p.width * MM).toFixed(3)
    const h = (p.height * MM).toFixed(3)
    const id = pageId(i)
    obj(
      id,
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${w} ${h}] /Contents ${id + 1} 0 R ` +
        `/Resources << /XObject << /Im ${id + 2} 0 R >> >> >>`
    )
    const content = `q ${w} 0 0 ${h} 0 0 cm /Im Do Q`
    obj(id + 1, `<< /Length ${content.length} >>\nstream\n${content}\nendstream`)
    obj(id + 2, () => {
      push(
        `<< /Type /XObject /Subtype /Image /Width ${p.px} /Height ${p.py} /ColorSpace /DeviceRGB ` +
          `/BitsPerComponent 8 /Filter /DCTDecode /Length ${p.jpeg.length} >>\nstream\n`
      )
      push(p.jpeg)
      push('\nendstream')
    })
  })
  const xref = size
  let table = `xref\n0 ${total + 1}\n0000000000 65535 f \n`
  for (let id = 1; id <= total; id++) table += `${String(offsets[id]).padStart(10, '0')} 00000 n \n`
  push(table)
  push(`trailer\n<< /Size ${total + 1} /Root 1 0 R /Info 3 0 R >>\nstartxref\n${xref}\n%%EOF\n`)
  const out = new Uint8Array(size)
  let at = 0
  for (const c of chunks) {
    out.set(c, at)
    at += c.length
  }
  return out
}
