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
  if (!page) keepFocusedFieldVisible()
}

/**
 * Tablet e telefono (app e browser): la tastiera a schermo copre la parte bassa della pagina, ma
 * le finestre e i pannelli fissi restano alti quanto lo schermo e i campi in basso non si
 * raggiungono più. Si scrive l'altezza della tastiera in --kb (lo spazio in fondo che il CSS
 * lascia libero) e si riporta in vista il campo in cui si scrive.
 */
function keepFocusedFieldVisible(): void {
  const vv = window.visualViewport
  if (!vv || !window.matchMedia?.('(pointer: coarse)').matches) return
  const root = document.documentElement
  const isField = (el: Element | null): el is HTMLElement =>
    el instanceof HTMLElement && el.matches('input, textarea, select, [contenteditable]')
  const reveal = (): void => {
    const el = document.activeElement
    if (!isField(el)) return
    const r = el.getBoundingClientRect()
    if (r.bottom > vv.offsetTop + vv.height - 8 || r.top < vv.offsetTop)
      el.scrollIntoView({ block: 'center', behavior: 'smooth' })
  }
  const update = (): void => {
    const kb = Math.max(0, Math.round(window.innerHeight - vv.height - vv.offsetTop))
    // sotto i 80 px è la barra del browser che cambia, non la tastiera
    root.style.setProperty('--kb', kb > 80 ? `${kb}px` : '0px')
    // Chrome su Android può restringere tutta la pagina invece di coprirla con la tastiera: allora
    // kb resta 0, ma con un campo attivo la finestra è molto più bassa dello schermo
    const shrunk =
      isField(document.activeElement) &&
      vv.height < Math.min(screen.height, screen.width * 3) * 0.62
    root.classList.toggle('keyboard-open', kb > 80 || shrunk)
    reveal()
  }
  vv.addEventListener('resize', update)
  vv.addEventListener('scroll', update)
  // la tastiera si apre dopo il tocco: si ricontrolla quando ha finito di salire
  document.addEventListener('focusin', () => window.setTimeout(update, 350))
  document.addEventListener('focusout', () => window.setTimeout(update, 350))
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
