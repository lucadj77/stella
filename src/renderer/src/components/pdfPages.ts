// Le pagine di un PDF come immagini PNG, per farne carte o fogli da tagliare. Il lettore (pdf.js)
// si carica solo quando serve: pesa più di un megabyte e quasi nessuno apre un PDF.
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url'

/** Punti per pollice delle immagini: quelli di una stampa */
const DPI = 300
/** Lato lungo massimo in pixel: un A3 a 300 punti resta sotto */
const MAX_SIDE = 5000
/** Oltre queste pagine ci si ferma: un PDF di carte non ne ha di più */
export const MAX_PDF_PAGES = 300

export interface PdfPage {
  data: Uint8Array
  /** Misura della pagina in millimetri */
  w: number
  h: number
}

/** Ogni pagina del PDF in PNG a 300 punti per pollice, con la sua misura vera */
export async function pdfPages(
  file: Uint8Array,
  onPage?: (done: number, total: number) => void
): Promise<PdfPage[]> {
  const pdfjs = await import('pdfjs-dist')
  pdfjs.GlobalWorkerOptions.workerSrc = workerUrl
  // niente WebAssembly: la pagina dell'app non lo permette, e il lettore ne fa a meno
  const task = pdfjs.getDocument({ data: file, useWasm: false })
  const doc = await task.promise
  try {
    const total = Math.min(doc.numPages, MAX_PDF_PAGES)
    const out: PdfPage[] = []
    for (let n = 1; n <= total; n++) {
      const page = await doc.getPage(n)
      const size = page.getViewport({ scale: 1 })
      const scale = Math.min(DPI / 72, MAX_SIDE / Math.max(size.width, size.height))
      const viewport = page.getViewport({ scale })
      const canvas = document.createElement('canvas')
      canvas.width = Math.max(1, Math.round(viewport.width))
      canvas.height = Math.max(1, Math.round(viewport.height))
      // fondo bianco: un PDF non ne ha uno suo, e senza le carte uscirebbero trasparenti
      const g = canvas.getContext('2d')!
      g.fillStyle = '#ffffff'
      g.fillRect(0, 0, canvas.width, canvas.height)
      await page.render({ canvas, canvasContext: g, viewport }).promise
      const blob = await new Promise<Blob | null>((ok) => canvas.toBlob(ok, 'image/png'))
      if (!blob) throw new Error('PNG encoding failed')
      out.push({
        data: new Uint8Array(await blob.arrayBuffer()),
        w: (size.width / 72) * 25.4,
        h: (size.height / 72) * 25.4
      })
      page.cleanup()
      onPage?.(n, total)
    }
    return out
  } finally {
    await task.destroy()
  }
}
