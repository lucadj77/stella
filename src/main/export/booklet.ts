import {
  PDFContentStream,
  PDFDict,
  PDFDocument,
  PDFRawStream,
  PDFRef,
  PDFStream,
  decodePDFRawStream,
  degrees,
  rgb,
  type PDFEmbeddedPage,
  type PDFName,
  type PDFObject,
  type PDFPage
} from 'pdf-lib'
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

/** Una pagina del PDF di partenza, copiata nel libretto: il suo disegno e le sue risorse */
interface SourcePage {
  content: Uint8Array
  resources: PDFDict | undefined
  /** Il riquadro della pagina (MediaBox): origine e misure */
  x: number
  y: number
  width: number
  height: number
}

/** Il disegno di una pagina copiata, decompresso e in un solo pezzo */
function pageContent(page: PDFPage): Uint8Array {
  const contents = page.node.normalizedEntries().Contents
  const parts: Uint8Array[] = []
  for (let i = 0; i < (contents?.size() ?? 0); i++) {
    const stream = contents!.lookup(i, PDFStream)
    if (stream instanceof PDFRawStream) parts.push(decodePDFRawStream(stream).decode())
    else if (stream instanceof PDFContentStream) parts.push(stream.getUnencodedContents())
    parts.push(Uint8Array.of(10))
  }
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0))
  let at = 0
  for (const p of parts) {
    out.set(p, at)
    at += p.length
  }
  return out
}

/**
 * Aggiunge le risorse di una pagina (immagini, font, trasparenze…) a quelle del foglio. Chromium
 * dà nomi unici nel documento (/G3, /X16…), quindi più pagine sullo stesso foglio non si pestano;
 * se un nome è già usato per altro dà false e non tocca niente.
 */
function mergeResources(doc: PDFDocument, into: PDFDict, from: PDFDict | undefined): boolean {
  if (!from) return true
  const plan: [PDFName, PDFName, PDFObject][] = []
  for (const [kind, value] of from.entries()) {
    const group = doc.context.lookup(value)
    if (!(group instanceof PDFDict)) continue
    const have = into.lookup(kind)
    for (const [name, obj] of group.entries()) {
      const old = have instanceof PDFDict ? have.get(name) : undefined
      if (
        old &&
        old !== obj &&
        !(old instanceof PDFRef && obj instanceof PDFRef && old.toString() === obj.toString())
      )
        return false
      plan.push([kind, name, obj])
    }
  }
  for (const [kind, name, obj] of plan) {
    let group = into.lookup(kind)
    if (!(group instanceof PDFDict)) {
      group = doc.context.obj({})
      into.set(kind, group)
    }
    ;(group as PDFDict).set(name, obj)
  }
  return true
}

const num = (n: number): string => String(Math.round(n * 1000) / 1000)

/**
 * Il PDF del documento come libretto sul foglio scelto, con le pagine nell'ordine di
 * shared/booklet.ts. Le pagine restano vettoriali: il loro disegno si copia direttamente nel
 * foglio, spostato e girato, senza passare da moduli (form XObject), che in Anteprima del Mac
 * perdono o spostano le dissolvenze. Se le pagine non ci stanno si ferma e dice il foglio più
 * piccolo che va bene.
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
  const copied = await out.copyPages(src, src.getPageIndices())
  const pages: SourcePage[] = copied.map((p) => {
    const box = p.getMediaBox()
    const res = p.node.Resources()
    return {
      content: pageContent(p),
      resources: res,
      x: box.x,
      y: box.y,
      width: box.width,
      height: box.height
    }
  })
  // una pagina che non si può copiare nel foglio (nomi delle risorse in conflitto) va come modulo
  const embedded = new Map<number, PDFEmbeddedPage>()
  const faces = bookletFaces(count, plan.rows)
  for (const [n, face] of faces.entries()) {
    const sheetPage = out.addPage([plan.width, plan.height])
    const resources = sheetPage.node.Resources()!
    const parts: string[] = []
    const drawn: Uint8Array[] = []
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
      if (!mergeResources(out, resources, p.resources)) {
        let e = embedded.get(c.page)
        if (!e) {
          e = await out.embedPage(src.getPage(c.page))
          embedded.set(c.page, e)
        }
        sheetPage.drawPage(e, {
          x: c.upsideDown ? x + pw : x,
          y: c.upsideDown ? y + ph : y,
          xScale: f,
          yScale: f,
          ...(c.upsideDown ? { rotate: degrees(180) } : {})
        })
        continue
      }
      // capovolta: scala negativa, partendo dall'angolo opposto
      const m = c.upsideDown
        ? [-f, 0, 0, -f, x + pw + f * p.x, y + ph + f * p.y]
        : [f, 0, 0, f, x - f * p.x, y - f * p.y]
      parts.push(
        `q ${m.map(num).join(' ')} cm ${num(p.x)} ${num(p.y)} ${num(p.width)} ${num(p.height)} re W n\n`
      )
      drawn.push(
        new TextEncoder().encode(parts.join('')),
        p.content,
        new TextEncoder().encode('\nQ\n')
      )
      parts.length = 0
    }
    if (drawn.length) {
      const bytes = new Uint8Array(drawn.reduce((k, d) => k + d.length, 0))
      let at = 0
      for (const d of drawn) {
        bytes.set(d, at)
        at += d.length
      }
      sheetPage.node.addContentStream(out.context.register(out.context.flateStream(bytes)))
    }
    // i segni sul fronte bastano: il retro è specchiato sulla stessa griglia centrata
    if (n % 2 === 0) drawMarks(sheetPage, plan, width, height)
  }
  const title = src.getTitle()
  if (title) out.setTitle(title)
  return {
    data: await out.save(),
    plan,
    sheets: faces.length / 2,
    blankLeaves: bookletBlankLeaves(count, plan.rows)
  }
}
