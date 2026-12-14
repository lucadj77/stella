// La pressione lunga apre i menu del tasto destro anche dove il sistema non lo fa da solo.
// Android manda già `contextmenu` dopo una pressione lunga; iOS e iPadOS no. Qui un solo
// ascoltatore sul documento: se il dito resta fermo per LONG_PRESS_MS e il sistema non ha mandato
// il suo evento, se ne manda uno uguale sullo stesso elemento, così ogni `onContextMenu` dell'app
// funziona senza modifiche.

export const LONG_PRESS_MS = 550
/** Oltre questi punti di spostamento il gesto è uno scorrimento, non una pressione */
export const LONG_PRESS_SLOP = 10

/** Vero se il dito si è spostato troppo per essere una pressione lunga */
export function movedTooFar(x0: number, y0: number, x1: number, y1: number): boolean {
  return Math.hypot(x1 - x0, y1 - y0) > LONG_PRESS_SLOP
}

/** Attiva la pressione lunga sul documento; la funzione restituita la toglie */
export function installLongPress(doc: Document = document): () => void {
  let timer: ReturnType<typeof setTimeout> | null = null
  let start: { x: number; y: number; target: EventTarget | null } | null = null
  let swallowClick = false
  const cancel = (): void => {
    if (timer) clearTimeout(timer)
    timer = null
    start = null
  }
  const down = (e: PointerEvent): void => {
    cancel()
    swallowClick = false
    if (e.pointerType !== 'touch' || !e.isPrimary) return
    start = { x: e.clientX, y: e.clientY, target: e.target }
    timer = setTimeout(() => {
      const s = start
      cancel()
      if (!s || !(s.target instanceof Element) || !s.target.isConnected) return
      // nei campi di testo la pressione lunga serve a selezionare
      if (s.target.closest('input, textarea, select, [contenteditable="true"]')) return
      swallowClick = true
      s.target.dispatchEvent(
        new MouseEvent('contextmenu', {
          bubbles: true,
          cancelable: true,
          clientX: s.x,
          clientY: s.y,
          button: 2
        })
      )
    }, LONG_PRESS_MS)
  }
  const move = (e: PointerEvent): void => {
    if (start && movedTooFar(start.x, start.y, e.clientX, e.clientY)) cancel()
  }
  // il sistema ha già aperto il suo: non serve il nostro
  const native = (e: MouseEvent): void => {
    if (e.isTrusted) cancel()
  }
  // sollevando il dito dopo il menu arriverebbe un clic che lo chiude o preme ciò che sta sotto
  const click = (e: MouseEvent): void => {
    if (!swallowClick) return
    swallowClick = false
    e.stopPropagation()
    e.preventDefault()
  }
  doc.addEventListener('pointerdown', down, true)
  doc.addEventListener('pointermove', move, true)
  doc.addEventListener('pointerup', cancel, true)
  doc.addEventListener('pointercancel', cancel, true)
  doc.addEventListener('contextmenu', native, true)
  doc.addEventListener('click', click, true)
  return () => {
    cancel()
    doc.removeEventListener('pointerdown', down, true)
    doc.removeEventListener('pointermove', move, true)
    doc.removeEventListener('pointerup', cancel, true)
    doc.removeEventListener('pointercancel', cancel, true)
    doc.removeEventListener('contextmenu', native, true)
    doc.removeEventListener('click', click, true)
  }
}
