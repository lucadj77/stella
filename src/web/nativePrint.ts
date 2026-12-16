import { Folders } from './fs/native'

// Nell'app per tablet e telefono la stampa del browser non c'è: le pagine della cornice nascosta
// (export o documento) si copiano nella pagina dell'app, visibili solo in stampa, e si apre la
// stampa del sistema, che stampa la pagina dell'app. Da lì si sceglie una stampante o si salva
// il PDF (Condividi › Salva in File su iPad e iPhone).

const ROOT_ID = 'stella-print'

/** Stampa il contenuto di `doc` con la stampa del sistema; vero se la stampa è andata */
export async function printNative(doc: Document, title: string): Promise<boolean> {
  document.getElementById(ROOT_ID)?.remove()
  document.getElementById(`${ROOT_ID}-css`)?.remove()
  // gli stili della cornice valgono solo in stampa, dove il resto dell'app è nascosto
  const css = [...doc.querySelectorAll('style')].map((s) => s.textContent ?? '').join('\n')
  const style = document.createElement('style')
  style.id = `${ROOT_ID}-css`
  style.textContent = `
@media screen { #${ROOT_ID} { display: none !important } }
@media print {
${css}
  html, body { height: auto !important; overflow: visible !important; margin: 0 !important;
    padding: 0 !important; background: #fff !important }
  body > *:not(#${ROOT_ID}) { display: none !important }
  #${ROOT_ID} { display: block !important }
}`
  const root = document.createElement('div')
  root.id = ROOT_ID
  for (const node of [...doc.body.childNodes]) {
    const copy = document.importNode(node, true)
    if (copy instanceof Element) copy.querySelectorAll('style, script').forEach((e) => e.remove())
    if (copy instanceof HTMLStyleElement || copy instanceof HTMLScriptElement) continue
    root.appendChild(copy)
  }
  document.head.appendChild(style)
  document.body.appendChild(root)
  try {
    await document.fonts.ready
    // le immagini copiate devono essere pronte prima che la stampa disegni la pagina
    await Promise.all(
      [...root.querySelectorAll('img')].map((img) => img.decode().catch(() => undefined))
    )
    const r = await Folders.print({ title })
    return r.done
  } finally {
    root.remove()
    style.remove()
  }
}
