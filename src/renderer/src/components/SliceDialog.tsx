import { useState } from 'react'
import NumInput from './NumInput'
import { sliceCells } from '../../../shared/model/slice'
import type { Crop, Slice } from '../../../shared/model/template'
import { Dialog } from '../editor/dialogs'
import { useI18n } from '../i18n/context'
import { useImageSize } from '../render/imageSize'

// Bordi della cornice a 9 sezioni: l'immagine (ritagliata, se il livello la ritaglia) con quattro
// linee rosse da trascinare intorno agli angoli, i campi in percentuale e due prove della cornice
// allungata, più alta e più larga, per vedere subito se gli angoli restano interi.

type Edge = 0 | 1 | 2 | 3
const EDGES: Edge[] = [0, 1, 2, 3]
/** Le linee non si incrociano: fra due linee opposte resta almeno questo, in frazione */
const GAP = 0.02

/** Spazio per l'immagine: grande quanto la finestra lo permette */
function boxSize(): { w: number; h: number } {
  return {
    w: Math.max(260, Math.min(560, window.innerWidth * 0.6)),
    h: Math.max(200, Math.min(420, window.innerHeight - 380))
  }
}

export default function SliceDialog({
  url,
  crop,
  value,
  onApply,
  onClose
}: {
  /** Indirizzo dell'immagine */
  url: string
  crop: Crop | null
  value: Slice
  onApply(src: Slice['src']): void
  onClose(): void
}): React.JSX.Element {
  const { t } = useI18n()
  const size = useImageSize(url)
  const [src, setSrc] = useState<Slice['src']>(value.src)
  const [drag, setDrag] = useState<{ edge: Edge; x: number; y: number; start: number } | null>(null)
  const [box] = useState(boxSize)
  // la parte dell'immagine che il livello usa, in pixel del file
  const part = size
    ? crop
      ? { x: crop.x * size.w, y: crop.y * size.h, w: crop.w * size.w, h: crop.h * size.h }
      : { x: 0, y: 0, w: size.w, h: size.h }
    : null
  const k = part ? Math.min(box.w / part.w, box.h / part.h, 4) : 1
  const dw = part ? part.w * k : box.w
  const dh = part ? part.h * k : box.h

  /** Il valore di un bordo, tenuto fra 0 e metà e lontano da quello opposto */
  const clamp = (edge: Edge, v: number, from = src): number => {
    const other = from[(edge + 2) % 4]
    return Math.max(0, Math.min(0.5, 1 - other - GAP, v))
  }
  const setEdge = (edge: Edge, v: number): void => {
    const next = [...src] as Slice['src']
    next[edge] = clamp(edge, v)
    setSrc(next)
  }

  const onMove = (e: React.PointerEvent): void => {
    if (!drag) return
    // alto e sinistra crescono andando verso il centro, basso e destra andando indietro
    const d =
      drag.edge === 0
        ? (e.clientY - drag.y) / dh
        : drag.edge === 2
          ? (drag.y - e.clientY) / dh
          : drag.edge === 3
            ? (e.clientX - drag.x) / dw
            : (drag.x - e.clientX) / dw
    setEdge(drag.edge, drag.start + d)
  }

  const start = (edge: Edge, e: React.PointerEvent): void => {
    e.stopPropagation()
    e.currentTarget.setPointerCapture(e.pointerId)
    setDrag({ edge, x: e.clientX, y: e.clientY, start: src[edge] })
  }

  const linePos = (edge: Edge): React.CSSProperties =>
    edge === 0
      ? { top: src[0] * dh, left: 0, width: dw }
      : edge === 2
        ? { top: (1 - src[2]) * dh, left: 0, width: dw }
        : edge === 3
          ? { left: src[3] * dw, top: 0, height: dh }
          : { left: (1 - src[1]) * dw, top: 0, height: dh }

  /** Una prova della cornice allungata, con gli angoli grandi come nell'immagine qui sopra */
  const sample = (fw: number, fh: number): React.JSX.Element | null => {
    if (!part || !size) return null
    const s = Math.min(150 / Math.max(fw, fh), 1)
    const w = fw * s
    const h = fh * s
    const ps = s * k
    const border: Slice['border'] = [
      src[0] * part.h * ps,
      src[1] * part.w * ps,
      src[2] * part.h * ps,
      src[3] * part.w * ps
    ]
    return (
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="slice-sample">
        {sliceCells({ x: 0, y: 0, w, h }, part, { src, border }).map((c, i) => (
          <svg
            key={i}
            x={c.dst.x}
            y={c.dst.y}
            width={c.dst.w + 0.3}
            height={c.dst.h + 0.3}
            viewBox={`${c.src.x} ${c.src.y} ${c.src.w} ${c.src.h}`}
            preserveAspectRatio="none"
          >
            <image href={url} width={size.w} height={size.h} preserveAspectRatio="none" />
          </svg>
        ))}
      </svg>
    )
  }

  const names = [t('side.top'), t('side.right'), t('side.bottom'), t('side.left')]
  return (
    <Dialog title={t('sliceGuides.title')} onClose={onClose}>
      <div className="slice-dialog">
        <div
          className="slice-view"
          style={{ width: dw, height: dh }}
          onPointerMove={onMove}
          onPointerUp={() => setDrag(null)}
          onPointerCancel={() => setDrag(null)}
        >
          {part && size && (
            <svg width={dw} height={dh} viewBox={`${part.x} ${part.y} ${part.w} ${part.h}`}>
              <image href={url} width={size.w} height={size.h} preserveAspectRatio="none" />
            </svg>
          )}
          {part &&
            EDGES.map((edge) => (
              <span
                key={edge}
                className={`slice-guide ${edge % 2 ? 'vertical' : 'horizontal'}${drag?.edge === edge ? ' active' : ''}`}
                style={linePos(edge)}
                title={names[edge]}
                onPointerDown={(e) => start(edge, e)}
              />
            ))}
        </div>
        <div className="crop-fields">
          {EDGES.map((edge) => (
            <label key={edge} className="crop-num">
              <span>{names[edge]}</span>
              <NumInput
                step={1}
                min={0}
                max={50}
                value={Math.round(src[edge] * 1000) / 10}
                onChange={(e) => {
                  const n = Number(e.target.value)
                  if (Number.isFinite(n)) setEdge(edge, n / 100)
                }}
              />
              <span className="unit">%</span>
            </label>
          ))}
        </div>
        {part && (
          <div className="slice-samples">
            <span className="muted small">{t('sliceGuides.preview')}</span>
            {sample(dw * 0.7, dh * 1.6)}
            {sample(dw * 1.6, dh * 0.7)}
          </div>
        )}
        <p className="muted small">{t('sliceGuides.hint')}</p>
        <div className="dialog-buttons">
          <button onClick={onClose}>{t('dialog.cancel')}</button>
          <button
            className="primary"
            disabled={!size}
            onClick={() => onApply(src.map((v) => Math.round(v * 1000) / 1000) as Slice['src'])}
          >
            {t('sliceGuides.apply')}
          </button>
        </div>
      </div>
    </Dialog>
  )
}
