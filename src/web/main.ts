// Avvio della versione web: prima window.api, poi la stessa interfaccia dell'app desktop
import './polyfills'
import { webApi } from './api'
import { exportPageApi } from './exportFrame'
import { addMemoryRoot, loadRoots } from './fs/roots'
import { MemoryFolder } from './fs/memory'
import { showUnsupported, showWiped } from './unsupported'
import { isNativeApp } from './fs/native'

async function start(): Promise<void> {
  // la pagina delle esportazioni (iframe) usa i file del progetto aperto nella pagina principale
  const page = exportPageApi()
  if (page) {
    const host = window.parent as Window & { api: typeof webApi }
    window.api = { ...host.api, exportPage: page }
  } else {
    // l'ospite di un tavolo in rete apre il progetto dell'host in memoria: va in ogni browser
    const query = new URLSearchParams(location.search)
    // dopo «Esci e cancella tutto»: niente che ricrei i dati del sito
    if (query.has('wiped')) return showWiped()
    const guest = query.has('join')
    if (!guest && !isNativeApp() && !canSaveProjects()) return showUnsupported()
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

/**
 * Il browser può tenere i progetti: aprendo le cartelle del computer (Chrome, Edge, Opera) o,
 * dove non si può (Safari, Firefox), nel suo spazio privato, se sa scriverci i file.
 */
function canSaveProjects(): boolean {
  if ('showDirectoryPicker' in window) return true
  return (
    typeof navigator.storage?.getDirectory === 'function' &&
    typeof FileSystemFileHandle !== 'undefined' &&
    'createWritable' in FileSystemFileHandle.prototype
  )
}

start()
