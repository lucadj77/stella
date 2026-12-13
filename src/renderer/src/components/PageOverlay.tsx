import { useEffect, useLayoutEffect, useState } from 'react'
import { documentSlots, type DocItem } from '../../../shared/model/docBlocks'
import { DOC_UNIT } from '../render/DocumentPreview'
import { useI18n } from '../i18n/context'

// Sopra la pagina dell'anteprima: il contorno del blocco sotto il mouse e di quello scelto, la
// maniglia ⠿ per trascinarlo, il + per aggiungere un blocco sotto, la linea che mostra dove andrà
// il blocco trascinato e le maniglie per allargare un'immagine o un componente. Non sta dentro la
// pagina: l'esportazione la legge così com'è, senza questi segni.

/** Il blocco scelto sulla pagina; `image` è l'immagine scelta in una riga di immagini */
export interface PageSelection {
  from: number
  box: boolean
  image?: number
}

interface Rect {
  left: number
  top: number
  width: number
  height: number
}

interface Props {
  container: React.RefObject<HTMLDivElement | null>
  text: string
  items: DocItem[]
  selected: PageSelection | null
  /** Il blocco che si sta scrivendo: la sua maniglia resta visibile */
  editing: number | null
  zoom: number
  onSelect(sel: PageSelection | null): void
  /** Il + accanto alla maniglia: aggiunge un blocco sotto questo */
  onAdd(item: DocItem, at: { x: number; y: number }): void
  onMove(item: DocItem, at: number): void
  /** Nuova larghezza in mm di un'immagine o di un componente di una riga */
  onResize(item: DocItem, image: number, width: number): void
  /** Nuova larghezza in percentuale della riga di un riquadro, una tabella, un'anatomia o uno schema */
  onResizeBlock(item: DocItem, percent: number): void
}

/** Gli elementi che si allargano trascinando il bordo destro */
const WIDE = new Set<DocItem['kind']>(['box', 'table', 'anatomy', 'setup'])

/** Il disegno di un blocco che si allarga, dentro il suo contenitore nell'anteprima */
function wideShape(el: HTMLElement, it: DocItem): HTMLElement {
  if (it.kind === 'table') return el.querySelector<HTMLElement>('table') ?? el
  if (it.kind === 'anatomy' || it.kind === 'setup') {
    const fig = el.querySelector<HTMLElement>('figure')
    return fig?.querySelector<HTMLElement>('svg') ?? fig ?? el
  }
  return el
}

/** Larghezza della riga (lo spazio per il testo della pagina o del riquadro), in pixel sullo schermo */
function rowWidth(row: HTMLElement): number {
  const css = getComputedStyle(row)
  const scale = row.offsetWidth ? row.getBoundingClientRect().width / row.offsetWidth : 1
  const pad =
    parseFloat(css.paddingLeft) +
    parseFloat(css.paddingRight) +
    parseFloat(css.borderLeftWidth) +
    parseFloat(css.borderRightWidth)
  return (row.offsetWidth - pad) * scale
}

const key = (it: Pick<DocItem, 'from' | 'kind'>): string =>
  `${it.kind === 'box' ? 'b' : 'k'}${it.from}`

/** L'elemento dell'anteprima che disegna l'elemento */
function element(page: ParentNode, it: DocItem): HTMLElement | null {
  return it.kind === 'box'
    ? page.querySelector<HTMLElement>(`.doc-box[data-box-from="${it.from}"]`)
    : page.querySelector<HTMLElement>(`.doc-block[data-from="${it.from}"]`)
}

export default function PageOverlay({
  container,
  text,
  items,
  selected,
  editing,
  zoom,
  onSelect,
  onAdd,
  onMove,
  onResize,
  onResizeBlock
}: Props): React.JSX.Element | null {
  const { t } = useI18n()
  const [rects, setRects] = useState<Map<string, Rect>>(new Map())
  const [page, setPage] = useState<Rect | null>(null)
  const [hover, setHover] = useState<string | null>(null)
  const [drag, setDrag] = useState<{ item: DocItem; y: number; slot: number } | null>(null)
  const [resize, setResize] = useState<{ width: number; start: Rect; side: 1 | -1 } | null>(null)
  const [imageRect, setImageRect] = useState<Rect | null>(null)
  const [wide, setWide] = useState<{ rect: Rect; row: number } | null>(null)
  const [widen, setWiden] = useState<{ pct: number; side: 1 | -1 } | null>(null)
  const [tick, setTick] = useState(0)

  const relative = (r: DOMRect): Rect => {
    const box = container.current!
    const c = box.getBoundingClientRect()
    return {
      left: r.left - c.left + box.scrollLeft,
      top: r.top - c.top + box.scrollTop,
      width: r.width,
      height: r.height
    }
  }

  // si rimisura quando cambia il testo, lo zoom o la pagina (una carta che finisce di disegnarsi)
  const measure = (): void => {
    const box = container.current
    const sheet = box?.querySelector<HTMLElement>('.doc-page')
    if (!box || !sheet) return
    const next = new Map<string, Rect>()
    for (const it of items) {
      const el = element(sheet, it)
      if (el) next.set(key(it), relative(el.getBoundingClientRect()))
    }
    setRects(next)
    setPage(relative(sheet.getBoundingClientRect()))
    const sel =
      selected &&
      items.find((it) => it.from === selected.from && (it.kind === 'box') === selected.box)
    const fig =
      sel && selected.image !== undefined
        ? element(sheet, sel)?.querySelectorAll<HTMLElement>('figure[data-from]')[selected.image]
        : undefined
    setImageRect(fig ? relative((fig.firstElementChild ?? fig).getBoundingClientRect()) : null)
    const el =
      sel && selected.image === undefined && WIDE.has(sel.kind) ? element(sheet, sel) : null
    const row = el && (sel!.kind === 'box' ? el.parentElement : el.closest<HTMLElement>('.doc-box'))
    setWide(
      el
        ? {
            rect: relative(wideShape(el, sel!).getBoundingClientRect()),
            row: rowWidth(row ?? sheet)
          }
        : null
    )
  }
  useLayoutEffect(() => {
    const frame = requestAnimationFrame(measure)
    return () => cancelAnimationFrame(frame)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items, zoom, tick, selected])

  useEffect(() => {
    const box = container.current
    const sheet = box?.querySelector<HTMLElement>('.doc-page')
    if (!box || !sheet) return undefined
    let frame = 0
    const later = (): void => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => setTick((n) => n + 1))
    }
    const observer = new ResizeObserver(later)
    observer.observe(sheet)
    observer.observe(box)
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
    }
  }, [container, text])

  // il blocco sotto il mouse: il più piccolo che lo contiene, allargato a sinistra fino alla maniglia
  useEffect(() => {
    const box = container.current
    if (!box) return undefined
    const onMove = (e: MouseEvent): void => {
      if (drag || resize) return
      const c = box.getBoundingClientRect()
      const x = e.clientX - c.left + box.scrollLeft
      const y = e.clientY - c.top + box.scrollTop
      let best: string | null = null
      let area = Infinity
      for (const [k, r] of rects) {
        if (y < r.top || y > r.top + r.height || x < r.left - 56 || x > r.left + r.width + 8)
          continue
        const a = r.width * r.height
        if (a < area) {
          area = a
          best = k
        }
      }
      setHover(best)
    }
    const onLeave = (): void => setHover(null)
    box.addEventListener('mousemove', onMove)
    box.addEventListener('mouseleave', onLeave)
    return () => {
      box.removeEventListener('mousemove', onMove)
      box.removeEventListener('mouseleave', onLeave)
    }
  }, [container, rects, drag, resize])

  if (!page) return null
  const selKey = selected ? (selected.box ? 'b' : 'k') + selected.from : null
  const editKey = editing === null ? null : `k${editing}`
  const shown = [...new Set([hover, selKey, editKey].filter((k): k is string => !!k))]
  const byKey = new Map(items.map((it) => [key(it), it]))

  /** I punti in cui lasciare il blocco, con la loro altezza sulla pagina */
  const slotLines = (item: DocItem): { at: number; y: number; left: number; width: number }[] => {
    const out: { at: number; y: number; left: number; width: number }[] = []
    const pad = 3 * DOC_UNIT * zoom
    for (const s of documentSlots(text, items)) {
      if (s.at > item.from && s.at <= item.to) continue
      if (s.before) {
        const r = rects.get(key(s.before))
        if (r) out.push({ at: s.at, y: r.top - 3, left: r.left, width: r.width })
      } else if (s.boxEnd) {
        const r = rects.get(`b${s.boxEnd.from}`)
        if (r)
          out.push({
            at: s.at,
            y: r.top + r.height - pad / 2,
            left: r.left + pad,
            width: r.width - 2 * pad
          })
      } else {
        const last = [...rects.values()].reduce((m, r) => Math.max(m, r.top + r.height), page.top)
        out.push({
          at: s.at,
          y: last + 4,
          left: page.left + page.width * 0.08,
          width: page.width * 0.84
        })
      }
    }
    return out
  }

  const startDrag = (e: React.PointerEvent, item: DocItem): void => {
    e.preventDefault()
    e.stopPropagation()
    const box = container.current!
    const lines = slotLines(item)
    const handle = e.currentTarget as HTMLElement
    handle.setPointerCapture(e.pointerId)
    let moved = false
    let current: { item: DocItem; y: number; slot: number } | null = null
    const nearest = (clientY: number): { y: number; slot: number } => {
      const y = clientY - box.getBoundingClientRect().top + box.scrollTop
      let slot = -1
      let d = Infinity
      lines.forEach((l, k) => {
        if (Math.abs(l.y - y) < d) {
          d = Math.abs(l.y - y)
          slot = k
        }
      })
      return { y, slot }
    }
    const startY = e.clientY
    const onMovePtr = (ev: PointerEvent): void => {
      if (!moved && Math.abs(ev.clientY - startY) < 4) return
      moved = true
      current = { item, ...nearest(ev.clientY) }
      setDrag(current)
      // vicino ai bordi l'anteprima scorre
      const c = box.getBoundingClientRect()
      if (ev.clientY < c.top + 30) box.scrollTop -= 12
      else if (ev.clientY > c.bottom - 30) box.scrollTop += 12
    }
    const onUp = (): void => {
      handle.removeEventListener('pointermove', onMovePtr)
      handle.removeEventListener('pointerup', onUp)
      handle.removeEventListener('pointercancel', onUp)
      setDrag(null)
      if (!moved) {
        onSelect({ from: item.from, box: item.kind === 'box' })
        return
      }
      const line = current && lines[current.slot]
      if (line) onMove(item, line.at)
    }
    handle.addEventListener('pointermove', onMovePtr)
    handle.addEventListener('pointerup', onUp)
    handle.addEventListener('pointercancel', onUp)
  }

  const startResize = (
    e: React.PointerEvent,
    item: DocItem,
    image: number,
    r: Rect,
    side: 1 | -1
  ): void => {
    e.preventDefault()
    e.stopPropagation()
    const handle = e.currentTarget as HTMLElement
    handle.setPointerCapture(e.pointerId)
    const x0 = e.clientX
    let width = r.width
    const onMovePtr = (ev: PointerEvent): void => {
      width = Math.max(8 * DOC_UNIT * zoom, r.width + side * (ev.clientX - x0))
      setResize({ width, start: r, side })
    }
    const onUp = (): void => {
      handle.removeEventListener('pointermove', onMovePtr)
      handle.removeEventListener('pointerup', onUp)
      setResize(null)
      if (Math.abs(width - r.width) > 1)
        onResize(item, image, Math.round(width / (DOC_UNIT * zoom)))
    }
    handle.addEventListener('pointermove', onMovePtr)
    handle.addEventListener('pointerup', onUp)
  }

  const startWiden = (
    e: React.PointerEvent,
    item: DocItem,
    r: Rect,
    row: number,
    side: 1 | -1
  ): void => {
    e.preventDefault()
    e.stopPropagation()
    const handle = e.currentTarget as HTMLElement
    handle.setPointerCapture(e.pointerId)
    const x0 = e.clientX
    let pct = Math.round((r.width / row) * 100)
    const onMovePtr = (ev: PointerEvent): void => {
      const w = r.width + side * (ev.clientX - x0)
      pct = Math.max(10, Math.min(100, Math.round((w / row) * 100)))
      setWiden({ pct, side })
    }
    const onUp = (): void => {
      handle.removeEventListener('pointermove', onMovePtr)
      handle.removeEventListener('pointerup', onUp)
      setWiden(null)
      if (Math.abs(pct - (r.width / row) * 100) >= 1) onResizeBlock(item, pct)
    }
    handle.addEventListener('pointermove', onMovePtr)
    handle.addEventListener('pointerup', onUp)
  }

  const lines = drag ? slotLines(drag.item) : []
  const line = drag ? lines[drag.slot] : undefined

  return (
    <div className="page-overlay" aria-hidden={false}>
      {shown.map((k) => {
        const r = rects.get(k)
        const item = byKey.get(k)
        if (!r || !item) return null
        const isSel = k === selKey
        return (
          <div key={k}>
            <div
              className={`page-outline${isSel ? ' selected' : ''}${item.kind === 'box' ? ' box' : ''}`}
              style={{ left: r.left - 3, top: r.top - 3, width: r.width + 6, height: r.height + 6 }}
            />
            <div
              className="page-handles"
              style={{ left: Math.max(2, r.left - 54), top: r.top - 2 }}
            >
              <button
                type="button"
                className="page-add"
                title={t('page.addBelow')}
                onMouseDown={(e) => e.preventDefault()}
                onClick={(e) => {
                  e.stopPropagation()
                  const b = (e.currentTarget as HTMLElement).getBoundingClientRect()
                  onAdd(item, { x: b.left, y: b.bottom + 4 })
                }}
              >
                +
              </button>
              <button
                type="button"
                className="page-grip"
                title={t(item.kind === 'box' ? 'page.gripBox' : 'page.grip')}
                onPointerDown={(e) => startDrag(e, item)}
                onClick={(e) => e.stopPropagation()}
              >
                ⠿
              </button>
            </div>
          </div>
        )
      })}
      {imageRect &&
        selected?.image !== undefined &&
        (() => {
          const item = selKey ? byKey.get(selKey) : undefined
          if (!item) return null
          const r = resize?.start ?? imageRect
          const w = resize?.width ?? r.width
          const h = resize ? (r.height * w) / r.width : r.height
          // trascinando la maniglia sinistra il disegno cresce verso sinistra
          const x = resize?.side === -1 ? r.left + r.width - w : r.left
          return (
            <>
              <div
                className="page-image-outline"
                style={{ left: x - 2, top: r.top - 2, width: w + 4, height: h + 4 }}
              />
              {resize && (
                <div className="page-size-label" style={{ left: x, top: r.top + h + 6 }}>
                  {Math.round(w / (DOC_UNIT * zoom))} mm
                </div>
              )}
              <div
                className="page-resize"
                title={t('page.resize')}
                style={{ left: x + w - 7, top: r.top + h - 7 }}
                onPointerDown={(e) => startResize(e, item, selected.image!, imageRect, 1)}
              />
              <div
                className="page-resize page-resize-left"
                title={t('page.resize')}
                style={{ left: x - 7, top: r.top + h - 7 }}
                onPointerDown={(e) => startResize(e, item, selected.image!, imageRect, -1)}
              />
            </>
          )
        })()}
      {wide &&
        (() => {
          const item = selKey ? byKey.get(selKey) : undefined
          if (!item) return null
          const r = wide.rect
          const w = widen === null ? r.width : (wide.row * widen.pct) / 100
          const x = widen?.side === -1 ? r.left + r.width - w : r.left
          const handle = (side: 1 | -1): React.JSX.Element => (
            <div
              className="page-resize page-resize-side"
              title={t('page.resizeBlock')}
              style={{ left: side === 1 ? x + w - 5 : x - 5, top: r.top + r.height / 2 - 14 }}
              onPointerDown={(e) => startWiden(e, item, r, wide.row, side)}
            />
          )
          return (
            <>
              {widen !== null && (
                <>
                  <div
                    className="page-image-outline"
                    style={{ left: x - 2, top: r.top - 2, width: w + 4, height: r.height + 4 }}
                  />
                  <div className="page-size-label" style={{ left: x, top: r.top + r.height + 6 }}>
                    {widen.pct}%
                  </div>
                </>
              )}
              {handle(-1)}
              {handle(1)}
            </>
          )
        })()}
      {line && (
        <div
          className="page-drop-line"
          style={{ left: line.left, top: line.y - 2, width: line.width }}
        />
      )}
    </div>
  )
}
