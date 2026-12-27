import { PDFDict, PDFDocument, PDFName, type PDFRef } from 'pdf-lib'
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
    sheet.node.set(PDFName.of('Group'), transparencyGroup(out))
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
  // le pagine copiate si scrivono nel documento solo qui: poi si aggiunge il gruppo
  await out.flush()
  transparencyGroups(out, pages)
  return out.save()
}

/** Un gruppo di trasparenza: senza, Anteprima del Mac perde le dissolvenze (maschere morbide) */
function transparencyGroup(doc: PDFDocument): PDFDict {
  return doc.context.obj({ Type: 'Group', S: 'Transparency', CS: 'DeviceRGB' })
}

/**
 * Le pagine copiate diventano moduli (form XObject): con il gruppo di trasparenza le maschere
 * morbide dentro (la dissolvenza delle immagini) si disegnano anche in Anteprima e in PDFKit, come
 * nel PDF di partenza
 */
function transparencyGroups(doc: PDFDocument, pages: { ref: PDFRef }[]): void {
  for (const p of pages) {
    const form = doc.context.lookup(p.ref)
    const dict = form && 'dict' in form ? (form as { dict: PDFDict }).dict : undefined
    dict?.set(PDFName.of('Group'), transparencyGroup(doc))
  }
}
