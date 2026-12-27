import { PDFDict, PDFDocument, PDFName, degrees, rgb, type PDFRef } from 'pdf-lib'
import {
  bookletBlankLeaves,
  bookletFaces,
  bookletPlan,
  smallestSheet,
  type BookletPlan,
  type BookletResult,
  type BookletSheet
} from '../../shared/booklet'
import { MessageError, msg } from '../../shared/messages'

/** I segni di taglio e di piega, fuori dalla griglia, se c'è margine: 1 mm di stacco, al più 5 */
function drawMarks(
  page: ReturnType<PDFDocument['addPage']>,
  plan: BookletPlan,
  w: number,
  h: number
): void {
  const gap = 2.83
  const line = (x1: number, y1: number, x2: number, y2: number): void =>
    page.drawLine({
      start: { x: x1, y: y1 },
      end: { x: x2, y: y2 },
      thickness: 0.25,
      color: rgb(0, 0, 0)
    })
  const gw = 2 * w
  const gh = plan.rows * h
  const top = plan.y + gh
  const right = plan.x + gw
  if (plan.y > gap * 2) {
    const len = Math.min(14.17, plan.y - gap)
    for (const x of [plan.x, plan.x + w, right]) {
      line(x, plan.y - gap, x, plan.y - gap - len)
      line(x, top + gap, x, top + gap + len)
    }
  }
  if (plan.x > gap * 2) {
    const len = Math.min(14.17, plan.x - gap)
    const ys = plan.rows === 2 ? [plan.y, plan.y + h, top] : [plan.y, top]
    for (const y of ys) {
      line(plan.x - gap, y, plan.x - gap - len, y)
      line(right + gap, y, right + gap + len, y)
    }
  }
}

/**
 * Il PDF del documento come libretto sul foglio scelto, con le pagine nell'ordine di
 * shared/booklet.ts. Le pagine restano vettoriali: si copiano, non si ridisegnano. Se le pagine
 * non ci stanno si ferma e dice il foglio più piccolo che va bene.
 */
export async function toBooklet(pdf: Uint8Array, sheet: BookletSheet): Promise<BookletResult> {
  const src = await PDFDocument.load(pdf)
  const count = src.getPageCount()
  if (!count) throw new MessageError(msg('documents.booklet.empty'))
  const { width, height } = src.getPage(0).getSize()
  const plan = bookletPlan(width, height, sheet)
  if (!plan) {
    const smallest = smallestSheet(width, height)
    throw new MessageError(
      smallest
        ? msg('documents.booklet.tooBig', { sheet, smallest })
        : msg('documents.booklet.noSheet', { sheet })
    )
  }
  const out = await PDFDocument.create()
  const pages = await out.embedPages(src.getPages())
  const faces = bookletFaces(count, plan.rows)
  faces.forEach((face, n) => {
    const sheetPage = out.addPage([plan.width, plan.height])
    sheetPage.node.set(PDFName.of('Group'), transparencyGroup(out))
    // i segni sul fronte bastano: il retro è specchiato sulla stessa griglia centrata
    if (n % 2 === 0) drawMarks(sheetPage, plan, width, height)
    for (const c of face) {
      if (c.page === null) continue
      const p = pages[c.page]
      // una pagina di misura diversa dalla prima si rimpicciolisce se serve e sta al centro
      // del suo posto
      const f = Math.min(1, width / p.width, height / p.height)
      const pw = p.width * f
      const ph = p.height * f
      const x = plan.x + c.col * width + (width - pw) / 2
      const y = plan.y + (plan.rows - 1 - c.row) * height + (height - ph) / 2
      sheetPage.drawPage(p, {
        // capovolta: si gira intorno all'angolo in basso a sinistra, quindi parte dall'opposto
        x: c.upsideDown ? x + pw : x,
        y: c.upsideDown ? y + ph : y,
        xScale: f,
        yScale: f,
        ...(c.upsideDown ? { rotate: degrees(180) } : {})
      })
    }
  })
  const title = src.getTitle()
  if (title) out.setTitle(title)
  // le pagine copiate si scrivono nel documento solo qui: poi si aggiunge il gruppo
  await out.flush()
  transparencyGroups(out, pages)
  return {
    data: await out.save(),
    plan,
    sheets: faces.length / 2,
    blankLeaves: bookletBlankLeaves(count, plan.rows)
  }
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
