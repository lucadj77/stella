import {
  PDFContentStream,
  PDFDict,
  PDFDocument,
  PDFRawStream,
  PDFRef,
  PDFStream,
  decodePDFRawStream,
  type PDFEmbeddedPage,
  type PDFName,
  type PDFObject,
  type PDFPage
} from 'pdf-lib'
import { bookletSides } from '../../shared/booklet'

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
  return join(parts)
}

function join(parts: Uint8Array[]): Uint8Array {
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
 * Il PDF del documento come libretto: ogni foglio è largo due pagine e alto una (A5 su A4
 * orizzontale, A4 su A3), con le pagine nell'ordine di shared/booklet.ts. Le pagine restano
 * vettoriali: il loro disegno si copia direttamente nel foglio, spostato, senza passare da
 * moduli (form XObject), che in Anteprima del Mac perdono o spostano le dissolvenze.
 */
export async function toBooklet(pdf: Uint8Array): Promise<Uint8Array> {
  const src = await PDFDocument.load(pdf)
  const out = await PDFDocument.create()
  const count = src.getPageCount()
  if (!count) return pdf
  const { width, height } = src.getPage(0).getSize()
  const copied = await out.copyPages(src, src.getPageIndices())
  const pages = copied.map((p) => ({
    content: pageContent(p),
    resources: p.node.Resources(),
    box: p.getMediaBox()
  }))
  // una pagina che non si può copiare nel foglio (nomi delle risorse in conflitto) va come modulo
  const embedded = new Map<number, PDFEmbeddedPage>()
  for (const side of bookletSides(count)) {
    const sheet = out.addPage([width * 2, height])
    const drawn: Uint8Array[] = []
    for (const [k, i] of side.entries()) {
      if (i === null) continue
      const p = pages[i]
      // una pagina di misura diversa dalla prima si rimpicciolisce se serve e sta al centro
      // della sua metà
      const f = Math.min(1, width / p.box.width, height / p.box.height)
      const x = k * width + (width - p.box.width * f) / 2
      const y = (height - p.box.height * f) / 2
      if (!mergeResources(out, sheet.node.Resources()!, p.resources)) {
        let e = embedded.get(i)
        if (!e) {
          e = await out.embedPage(src.getPage(i))
          embedded.set(i, e)
        }
        sheet.drawPage(e, { x, y, xScale: f, yScale: f })
        continue
      }
      const { x: bx, y: by, width: bw, height: bh } = p.box
      const m = [f, 0, 0, f, x - f * bx, y - f * by]
      drawn.push(
        new TextEncoder().encode(
          `q ${m.map(num).join(' ')} cm ${num(bx)} ${num(by)} ${num(bw)} ${num(bh)} re W n\n`
        ),
        p.content,
        new TextEncoder().encode('\nQ\n')
      )
    }
    if (drawn.length)
      sheet.node.addContentStream(out.context.register(out.context.flateStream(join(drawn))))
  }
  const title = src.getTitle()
  if (title) out.setTitle(title)
  return out.save()
}
