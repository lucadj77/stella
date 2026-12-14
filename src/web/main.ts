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
  // prototipo per tablet e telefono (tappa M1): la prova di accesso alle cartelle
  if (!page && isNativeApp()) (await import('./probe')).installProbe()
}

start()
