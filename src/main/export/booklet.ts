import { PDFDocument } from 'pdf-lib'
import { bookletSides } from '../../shared/booklet'

/**
 * Il PDF del documento come libretto: ogni foglio è largo due pagine e alto una (A5 su A4
 * orizzontale, A4 su A3), con le pagine nell'ordine di shared/booklet.ts. Le pagine restano
 * vettoriali: si copiano, non si ridisegnano.
 */
export async function toBooklet(pdf: Uint8Array): Promise<Uint8Array> {
  const src = await PDFDocument.load(pdf)
  const out = await PDFDocument.create()
  const count = src.getPageCount()
  if (!count) return pdf
  const { width, height } = src.getPage(0).getSize()
  const pages = await out.embedPages(src.getPages())
  for (const side of bookletSides(count)) {
    const sheet = out.addPage([width * 2, height])
    side.forEach((i, k) => {
      if (i === null) return
      const p = pages[i]
      // una pagina di misura diversa dalla prima si rimpicciolisce se serve e sta al centro
      // della sua metà
      const f = Math.min(1, width / p.width, height / p.height)
      sheet.drawPage(p, {
        x: k * width + (width - p.width * f) / 2,
        y: (height - p.height * f) / 2,
        xScale: f,
        yScale: f
      })
    })
  }
  const title = src.getTitle()
  if (title) out.setTitle(title)
  return out.save()
}
