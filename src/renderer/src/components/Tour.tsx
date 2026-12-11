import { useEffect, useState } from 'react'
import { useI18n } from '../i18n/context'
import type { MessageKey } from '../i18n/en'
import type { TourStep } from './tourSteps'

// Il giro guidato: una nuvoletta alla volta accanto a una parte della schermata, con il resto in
// ombra. Avanti passa alla successiva, Esc o «Salta il giro» lo chiudono. I passi la cui parte non
// c'è (una barra nascosta, un pannello chiuso) si saltano da soli.

interface Rect {
  x: number
  y: number
  w: number
  h: number
}

function find(step: TourStep): HTMLElement | null {
  for (const sel of step.target) {
    for (const el of document.querySelectorAll<HTMLElement>(sel)) {
      const r = el.getBoundingClientRect()
      if (r.width > 0 && r.height > 0) return el
    }
  }
  return null
}

const BUBBLE_W = 340
const PAD = 6

/** Dove mettere la nuvoletta: sotto la parte, se no sopra, se no accanto; sempre dentro la finestra */
function bubbleAt(r: Rect): { left: number; top: number } {
  const vw = window.innerWidth
  const vh = window.innerHeight
  const left = Math.max(8, Math.min(r.x + r.w / 2 - BUBBLE_W / 2, vw - BUBBLE_W - 8))
  if (r.y + r.h + 200 < vh) return { left, top: r.y + r.h + PAD + 8 }
  if (r.y > 220) return { left, top: Math.max(8, r.y - PAD - 8 - 190) }
  // una parte alta quanto la finestra (la barra laterale): accanto
  const side = r.x + r.w + BUBBLE_W + 24 < vw ? r.x + r.w + PAD + 8 : r.x - BUBBLE_W - PAD - 8
  return { left: Math.max(8, side), top: Math.max(8, Math.min(r.y + 40, vh - 220)) }
}

export default function Tour({
  steps,
  onEnd
}: {
  steps: TourStep[]
  /** completed: arrivato in fondo; false: saltato */
  onEnd(completed: boolean): void
}): React.JSX.Element | null {
  const { t } = useI18n()
  // solo i passi che hanno qualcosa da indicare in questa schermata
  const [shown] = useState(() => steps.filter((s) => find(s)))
  const [i, setI] = useState(0)
  const [rect, setRect] = useState<Rect | null>(null)
  const step = shown[i]

  // la parte indicata si misura a ogni fotogramma: la finestra può cambiare misura, un pannello scorrere
  useEffect(() => {
    if (!step) return
    let frame = 0
    let last = ''
    const measure = (): void => {
      const el = find(step)
      if (el) {
        const b = el.getBoundingClientRect()
        const r = { x: b.left, y: b.top, w: b.width, h: b.height }
        const key = `${r.x},${r.y},${r.w},${r.h}`
        if (key !== last) {
          last = key
          setRect(r)
        }
      }
      frame = requestAnimationFrame(measure)
    }
    frame = requestAnimationFrame(measure)
    return () => cancelAnimationFrame(frame)
  }, [step])

  const next = (): void => {
    if (i + 1 < shown.length) setI(i + 1)
    else onEnd(true)
  }
  const back = (): void => setI(Math.max(0, i - 1))

  useEffect(() => {
    const onKey = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        onEnd(false)
      } else if (e.key === 'ArrowRight' || e.key === 'Enter') {
        e.preventDefault()
        e.stopPropagation()
        if (i + 1 < shown.length) setI(i + 1)
        else onEnd(true)
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault()
        e.stopPropagation()
        setI((n) => Math.max(0, n - 1))
      }
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [i, shown.length, onEnd])

  // niente da mostrare: il giro finisce da solo
  useEffect(() => {
    if (!shown.length) onEnd(true)
  }, [shown.length, onEnd])

  if (!step || !rect) return null
  const pos = bubbleAt(rect)
  const last = i + 1 === shown.length
  return (
    <div className="tour" role="dialog" aria-modal="false" aria-labelledby="tour-title">
      <div
        className="tour-spot"
        style={{
          left: rect.x - PAD,
          top: rect.y - PAD,
          width: rect.w + PAD * 2,
          height: rect.h + PAD * 2
        }}
      />
      <div className="tour-bubble" style={{ left: pos.left, top: pos.top, width: BUBBLE_W }}>
        <h3 id="tour-title">{t(`${step.key}.title` as MessageKey)}</h3>
        <p>{t(`${step.key}.text` as MessageKey)}</p>
        <div className="tour-buttons">
          <button className="link-button" onClick={() => onEnd(false)}>
            {t('tour.skip')}
          </button>
          <span className="spacer" />
          <span className="muted small">{t('tour.count', { n: i + 1, total: shown.length })}</span>
          {i > 0 && <button onClick={back}>{t('tour.back')}</button>}
          <button className="primary" autoFocus onClick={next}>
            {t(last ? 'tour.done' : 'tour.next')}
          </button>
        </div>
      </div>
    </div>
  )
}

/** La proposta del giro al primo avvio, in basso a destra nella schermata d'ingresso */
export function TourOffer({
  onStart,
  onDecline
}: {
  onStart(): void
  onDecline(): void
}): React.JSX.Element {
  const { t } = useI18n()
  return (
    <div className="tour-offer" role="region" aria-label={t('tour.ask.title')}>
      <h3>{t('tour.ask.title')}</h3>
      <p>{t('tour.ask.text')}</p>
      <div className="tour-buttons">
        <button onClick={onDecline}>{t('tour.ask.no')}</button>
        <button className="primary" onClick={onStart}>
          {t('tour.ask.start')}
        </button>
      </div>
    </div>
  )
}
