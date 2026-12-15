// Avvio della versione web: prima window.api, poi la stessa interfaccia dell'app desktop
import './polyfills'
import { webApi } from './api'
import { exportPageApi } from './exportFrame'
import { addMemoryRoot, loadRoots } from './fs/roots'
import { MemoryFolder } from './fs/memory'
import { showUnsupported } from './unsupported'
import { isNativeApp } from './fs/native'

async function start(): Promise<void> {
  // la pagina delle esportazioni (iframe) usa i file del progetto aperto nella pagina principale
  const page = exportPageApi()
  if (page) {
    const host = window.parent as Window & { api: typeof webApi }
    window.api = { ...host.api, exportPage: page }
  } else {
    // l'ospite di un tavolo in rete apre il progetto dell'host in memoria: va in ogni browser
    const guest = new URLSearchParams(location.search).has('join')
    if (!guest && !isNativeApp() && !('showDirectoryPicker' in window)) return showUnsupported()
    await loadRoots()
    if (guest)
      addMemoryRoot('.guest', new MemoryFolder('.guest') as unknown as FileSystemDirectoryHandle)
    window.api = webApi
  }
  await import('../renderer/src/main')
  if (!page && isNativeApp()) keepFocusedFieldVisible()
}

/**
 * App per tablet e telefono: quando la tastiera a schermo si apre e copre il campo in cui si
 * scrive (per esempio in una finestra in basso), lo si riporta in vista.
 */
function keepFocusedFieldVisible(): void {
  const vv = window.visualViewport
  if (!vv) return
  vv.addEventListener('resize', () => {
    const el = document.activeElement
    if (!(el instanceof HTMLElement) || !el.matches('input, textarea, select, [contenteditable]'))
      return
    const r = el.getBoundingClientRect()
    if (r.bottom > vv.offsetTop + vv.height || r.top < vv.offsetTop)
      el.scrollIntoView({ block: 'center', behavior: 'smooth' })
  })
}

start()
