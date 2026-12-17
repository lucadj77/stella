import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import NumInput from './NumInput'
import { MIN_CROP, cropRect } from '../../../shared/model/crop'
import type { Crop } from '../../../shared/model/template'
import { Dialog } from '../editor/dialogs'
import { useI18n } from '../i18n/context'
import { useImageSize } from '../render/imageSize'

// Ritaglio di un'immagine: l'immagine intera con il rettangolo da trascinare e ridimensionare,
// proporzioni libere o quelle del riquadro del livello, e i campi in percentuale.
// L'immagine si ingrandisce (pulsanti, cursore, ⌘/Ctrl + rotella, pizzico del trackpad) e ci si
// sposta trascinandola fuori dal rettangolo: serve per ritagliare un pezzetto di un'immagine grande.

/** Spazio per l'immagine: grande quanto la finestra lo permette */
function boxSize(): { w: number; h: number } {
  return {
    w: Math.max(320, Math.min(1000, window.innerWidth * 0.94 - 48)),
    h: Math.max(240, Math.min(640, window.innerHeight - 330))
  }
}

/** Ingrandimento massimo: 8 pixel dello schermo per pixel dell'immagine, al massimo 40 volte */
const MAX_PIXEL = 8
const MAX_ZOOM = 40
const ZOOM_STEP = 1.25

type Handle = 'move' | 'n' | 's' | 'e' | 'w' | 'ne' | 'nw' | 'se' | 'sw'
const HANDLES: Handle[] = ['n', 's', 'e', 'w', 'ne', 'nw', 'se', 'sw']

/** Il rettangolo più grande con le proporzioni date (larghezza/altezza in frazioni), al centro */
function centered(k: number): Crop {
  const w = k >= 1 ? 1 : k
  const h = k >= 1 ? 1 / k : 1
  return { x: (1 - w) / 2, y: (1 - h) / 2, w, h }
}

export default function CropDialog({
  url,
  value,
  frame,
  onApply,
  onClose
}: {
  /** Indirizzo dell'immagine */
  url: string
  value: Crop | null
  /** Larghezza e altezza del riquadro del livello in mm, per le proporzioni bloccate */
  frame: { w: number; h: number }
  onApply(crop: Crop | null): void
  onClose(): void
}): React.JSX.Element {
  const { t } = useI18n()
  const size = useImageSize(url)
  const [drag, setDrag] = useState<{ handle: Handle; x: number; y: number; start: Crop } | null>(
    null
  )
  // proporzioni del riquadro espresse nelle frazioni dell'immagine: w/h del ritaglio
  const ratio = size ? (frame.w / frame.h) * (size.h / size.w) : 1
  const [lock, setLock] = useState<boolean | null>(null)
  const [crop, setCrop] = useState<Crop | null>(value)
  const locked =
    lock ?? (value ? Math.abs(value.w / value.h / ratio - 1) < 0.01 : frame.w > 0 && frame.h > 0)
  const current = crop ?? (locked && size ? centered(ratio) : { x: 0, y: 0, w: 1, h: 1 })

  const [box] = useState(boxSize)
  const fit = size ? Math.min(box.w / size.w, box.h / size.h) : 1
  // dimensioni dell'immagine adattata allo spazio (ingrandimento 1)
  const fw = size ? size.w * fit : box.w
  const fh = size ? size.h * fit : box.h
  const maxZoom = size ? Math.max(1, Math.min(MAX_ZOOM, MAX_PIXEL / fit)) : 1
  const [zoom, setZoomState] = useState(1)
  const dw = fw * zoom
  const dh = fh * zoom
  const view = useRef<HTMLDivElement>(null)
  /** Scorrimento da applicare dopo il cambio di ingrandimento, per tenere fermo un punto */
  const pendingScroll = useRef<{ left: number; top: number } | null>(null)
  const [pan, setPan] = useState<{ x: number; y: number; left: number; top: number } | null>(null)
  // con la barra spaziatrice premuta (o il tasto centrale) si sposta la vista anche sopra il
  // rettangolo, quando il ritaglio ingrandito copre tutta la vista
  const [space, setSpace] = useState(false)

  /** Cambia l'ingrandimento tenendo fermo il punto (ax, ay) della vista, il centro se manca */
  const setZoom = (next: number, ax?: number, ay?: number): void => {
    const v = view.current
    const z = Math.min(maxZoom, Math.max(1, next))
    if (!v || z === zoom) return
    const x = ax ?? v.clientWidth / 2
    const y = ay ?? v.clientHeight / 2
    pendingScroll.current = {
      left: ((v.scrollLeft + x) * z) / zoom - x,
      top: ((v.scrollTop + y) * z) / zoom - y
    }
    setZoomState(z)
  }

  /** Ingrandisce fino a far stare il rettangolo nella vista, con un po' di margine */
  const zoomTo = (c: Crop): void => {
    const v = view.current
    if (!v) return
    const z = Math.min(maxZoom, Math.max(1, 0.8 * Math.min(1 / c.w, 1 / c.h)))
    pendingScroll.current = {
      left: (c.x + c.w / 2) * fw * z - v.clientWidth / 2,
      top: (c.y + c.h / 2) * fh * z - v.clientHeight / 2
    }
    setZoomState(z)
  }

  useLayoutEffect(() => {
    const v = view.current
    const p = pendingScroll.current
    if (!v || !p) return
    pendingScroll.current = null
    v.scrollLeft = p.left
    v.scrollTop = p.top
  }, [zoom])

  // all'apertura con un ritaglio piccolo, la vista parte già ingrandita sul ritaglio
  const opened = useRef(false)
  useLayoutEffect(() => {
    if (opened.current || !size) return
    opened.current = true
    if (value && Math.max(value.w, value.h) < 0.5) zoomTo(value)
  })

  // ⌘/Ctrl + rotella (e il pizzico del trackpad) ingrandisce sotto il puntatore; la rotella da
  // sola scorre. Serve un ascoltatore non passivo per fermare lo zoom della pagina.
  const wheel = useRef<(e: WheelEvent) => void>(() => {})
  useLayoutEffect(() => {
    wheel.current = (e: WheelEvent): void => {
      if (!e.ctrlKey && !e.metaKey) return
      e.preventDefault()
      const v = view.current
      if (!v) return
      const r = v.getBoundingClientRect()
      setZoom(zoom * Math.exp(-e.deltaY * 0.003), e.clientX - r.left, e.clientY - r.top)
    }
  })
  // tasti: + e - ingrandiscono, 0 adatta, la barra spaziatrice tenuta premuta sposta la vista.
  // Non mentre si scrive in un campo o si preme un pulsante con il fuoco.
  const keys = useRef<(e: KeyboardEvent) => void>(() => {})
  useLayoutEffect(() => {
    keys.current = (e: KeyboardEvent): void => {
      const el = e.target as HTMLElement | null
      if (el?.closest('input, textarea, select, button')) return
      if (e.type === 'keyup') {
        if (e.key === ' ') setSpace(false)
        return
      }
      if (e.key === ' ') setSpace(true)
      else if (e.key === '+' || e.key === '=') setZoom(zoom * ZOOM_STEP)
      else if (e.key === '-') setZoom(zoom / ZOOM_STEP)
      else if (e.key === '0') setZoom(1)
      else return
      e.preventDefault()
    }
  })
  useEffect(() => {
    const h = (e: KeyboardEvent): void => keys.current(e)
    const off = (): void => setSpace(false)
    window.addEventListener('keydown', h)
    window.addEventListener('keyup', h)
    window.addEventListener('blur', off)
    return () => {
      window.removeEventListener('keydown', h)
      window.removeEventListener('keyup', h)
      window.removeEventListener('blur', off)
    }
  }, [])

  useEffect(() => {
    const v = view.current
    if (!v) return
    const h = (e: WheelEvent): void => wheel.current(e)
    v.addEventListener('wheel', h, { passive: false })
    return () => v.removeEventListener('wheel', h)
  }, [])

  /** Applica le proporzioni bloccate tenendo fermo il lato o l'angolo opposto alla maniglia */
  const constrain = (c: Crop, handle: Handle): Crop => {
    if (!locked || handle === 'move') return c
    const vertical = handle === 'n' || handle === 's'
    const horizontal = handle === 'e' || handle === 'w'
    let w = vertical ? c.h * ratio : c.w
    let h = vertical ? c.h : c.w / ratio
    const right = c.x + c.w
    const bottom = c.y + c.h
    const cx = c.x + c.w / 2
    const cy = c.y + c.h / 2
    // il ritaglio non esce dall'immagine: si riduce mantenendo le proporzioni
    const maxW = handle.includes('w') ? right : vertical ? 2 * Math.min(cx, 1 - cx) : 1 - c.x
    const maxH = handle.includes('n') ? bottom : horizontal ? 2 * Math.min(cy, 1 - cy) : 1 - c.y
    const k = Math.min(1, maxW / w, maxH / h)
    w *= k
    h *= k
    return {
      x: handle.includes('w') ? right - w : vertical ? cx - w / 2 : c.x,
      y: handle.includes('n') ? bottom - h : horizontal ? cy - h / 2 : c.y,
      w,
      h
    }
  }

  const onMove = (e: React.PointerEvent): void => {
    const d = drag
    if (!d) return
    const dx = (e.clientX - d.x) / dw
    const dy = (e.clientY - d.y) / dh
    const s = d.start
    let { x, y, w, h } = s
    if (d.handle === 'move') {
      x = Math.min(Math.max(0, s.x + dx), 1 - s.w)
      y = Math.min(Math.max(0, s.y + dy), 1 - s.h)
    } else {
      if (d.handle.includes('e')) w = Math.min(1 - s.x, Math.max(MIN_CROP, s.w + dx))
      if (d.handle.includes('s')) h = Math.min(1 - s.y, Math.max(MIN_CROP, s.h + dy))
      if (d.handle.includes('w')) {
        x = Math.min(s.x + s.w - MIN_CROP, Math.max(0, s.x + dx))
        w = s.x + s.w - x
      }
      if (d.handle.includes('n')) {
        y = Math.min(s.y + s.h - MIN_CROP, Math.max(0, s.y + dy))
        h = s.y + s.h - y
      }
    }
    setCrop(constrain({ x, y, w, h }, d.handle))
  }

  const startPan = (e: React.PointerEvent): void => {
    const v = view.current
    if (!v || zoom <= 1) return
    e.currentTarget.setPointerCapture(e.pointerId)
    setPan({ x: e.clientX, y: e.clientY, left: v.scrollLeft, top: v.scrollTop })
  }

  const start = (handle: Handle, e: React.PointerEvent): void => {
    e.stopPropagation()
    if (space || e.button === 1) {
      startPan(e)
      return
    }
    // la cattura resta all'elemento premuto; i movimenti risalgono fino all'area
    e.currentTarget.setPointerCapture(e.pointerId)
    setDrag({ handle, x: e.clientX, y: e.clientY, start: current })
  }

  const setLocked = (v: boolean): void => {
    setLock(v)
    if (v && size) {
      // dentro il ritaglio attuale, il rettangolo più grande con le proporzioni del riquadro
      const c = current
      const w = Math.min(c.w, c.h * ratio)
      const h = w / ratio
      setCrop({ x: c.x + (c.w - w) / 2, y: c.y + (c.h - h) / 2, w, h })
    }
  }

  const field = (key: keyof Crop, label: string): React.JSX.Element => (
    <label className="crop-num">
      <span>{label}</span>
      <NumInput
        step={1}
        min={0}
        max={100}
        value={Math.round(current[key] * 1000) / 10}
        onChange={(e) => {
          const n = Number(e.target.value)
          if (!Number.isFinite(n)) return
          const next = { ...current, [key]: n / 100 }
          const fixed = cropRect(next) ?? { x: 0, y: 0, w: 1, h: 1 }
          setCrop(constrain(fixed, key === 'h' ? 's' : key === 'w' ? 'e' : 'move'))
        }}
      />
      <span className="unit">%</span>
    </label>
  )

  return (
    <Dialog title={t('crop.title')} onClose={onClose} videos="crop">
      <div className="crop-dialog">
        <div
          ref={view}
          className={
            'crop-view' +
            (zoom > 1 ? ' zoomed' : '') +
            (space ? ' space' : '') +
            (pan ? ' panning' : '') +
            // molto ingrandita si vedono i pixel veri, per tagliare con precisione
            (fit * zoom > 3 ? ' pixels' : '')
          }
          style={{ width: fw, height: fh }}
        >
          <div
            className="crop-area"
            style={{ width: dw, height: dh }}
            // fuori dal rettangolo, trascinare sposta la vista ingrandita
            onPointerDown={startPan}
            onPointerMove={(e) => {
              const v = view.current
              if (pan && v) {
                v.scrollLeft = pan.left - (e.clientX - pan.x)
                v.scrollTop = pan.top - (e.clientY - pan.y)
              } else onMove(e)
            }}
            onPointerUp={() => {
              setDrag(null)
              setPan(null)
            }}
            onPointerCancel={() => {
              setDrag(null)
              setPan(null)
            }}
          >
            <img src={url} alt="" width={dw} height={dh} draggable={false} />
            {size && (
              <div
                className="crop-rect"
                style={{
                  left: current.x * dw,
                  top: current.y * dh,
                  width: current.w * dw,
                  height: current.h * dh,
                  // fuori dal ritaglio l'immagine si scurisce, anche molto ingrandita
                  boxShadow: `0 0 0 ${Math.ceil(Math.max(dw, dh))}px rgb(0 0 0 / 50%)`
                }}
                onPointerDown={(e) => start('move', e)}
              >
                {HANDLES.map((h) => (
                  <span
                    key={h}
                    className={`crop-handle crop-${h}`}
                    onPointerDown={(e) => start(h, e)}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
        <div className="crop-zoom">
          <button
            className="crop-zoom-btn"
            title={t('crop.zoomOut')}
            aria-label={t('crop.zoomOut')}
            disabled={!size || zoom <= 1}
            onClick={() => setZoom(zoom / ZOOM_STEP)}
          >
            −
          </button>
          <input
            type="range"
            aria-label={t('crop.zoom')}
            min={0}
            max={1000}
            disabled={!size || maxZoom <= 1}
            // scala logaritmica: ogni tratto del cursore raddoppia allo stesso modo
            value={maxZoom > 1 ? Math.round((Math.log(zoom) / Math.log(maxZoom)) * 1000) : 0}
            onChange={(e) => setZoom(Math.exp((Number(e.target.value) / 1000) * Math.log(maxZoom)))}
          />
          <button
            className="crop-zoom-btn"
            title={t('crop.zoomIn')}
            aria-label={t('crop.zoomIn')}
            disabled={!size || zoom >= maxZoom}
            onClick={() => setZoom(zoom * ZOOM_STEP)}
          >
            +
          </button>
          <span className="crop-zoom-value">{Math.round(zoom * 100)}%</span>
          <button disabled={!size || zoom <= 1} onClick={() => setZoom(1)}>
            {t('crop.fit')}
          </button>
          <button disabled={!size} onClick={() => zoomTo(current)}>
            {t('crop.zoomCrop')}
          </button>
        </div>
        <div className="crop-fields">
          {field('x', 'X')}
          {field('y', 'Y')}
          {field('w', t('crop.width'))}
          {field('h', t('crop.height'))}
          <label className="crop-lock">
            <input type="checkbox" checked={locked} onChange={(e) => setLocked(e.target.checked)} />
            {t('crop.lock')}
          </label>
        </div>
        <p className="muted small">{t('crop.hint')}</p>
        <div className="dialog-buttons">
          <button className="spacer-right" onClick={() => onApply(null)} disabled={!value}>
            {t('crop.remove')}
          </button>
          <button onClick={onClose}>{t('dialog.cancel')}</button>
          <button className="primary" disabled={!size} onClick={() => onApply(cropRect(current))}>
            {t('crop.apply')}
          </button>
        </div>
      </div>
    </Dialog>
  )
}
