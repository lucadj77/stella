import { useEffect, useRef, useState } from 'react'
import { useI18n } from '../i18n/context'
import type { MessageKey } from '../i18n/en'
import type { GuidedPath, PathGo } from './guidedPaths'

// Un percorso guidato: come il giro, una nuvoletta alla volta accanto alla parte da usare, ma
// qui si lavora davvero. Niente blocca la schermata: si clicca, si scrive, si aprono finestre, e
// il passo va avanti da solo quando succede quello che chiede (una finestra che si apre o si
// chiude, una schermata che compare). «Avanti» c'è sempre, per chi l'ha già fatto a modo suo.

interface Rect {
  x: number
  y: number
  w: number
  h: number
}

/** Il primo elemento visibile fra quelli dei selettori */
function visible(selectors: string[] | undefined): HTMLElement | null {
  for (const sel of selectors ?? []) {
    for (const el of document.querySelectorAll<HTMLElement>(sel)) {
      const r = el.getBoundingClientRect()
      if (r.width > 0 && r.height > 0) return el
    }
  }
  return null
}

const BUBBLE_W = 360
const PAD = 6

/** Accanto alla parte, senza coprirla: sotto, sopra, a destra o a sinistra; sempre nella finestra */
function bubbleAt(r: Rect | null): { left: number; top: number } {
  const vw = window.innerWidth
  const vh = window.innerHeight
  if (!r) return { left: vw - BUBBLE_W - 24, top: vh - 260 }
  const left = Math.max(8, Math.min(r.x + r.w / 2 - BUBBLE_W / 2, vw - BUBBLE_W - 8))
  if (r.y + r.h + 230 < vh) return { left, top: r.y + r.h + PAD + 8 }
  if (r.y > 250) return { left, top: Math.max(8, r.y - PAD - 8 - 220) }
  const side = r.x + r.w + BUBBLE_W + 24 < vw ? r.x + r.w + PAD + 8 : r.x - BUBBLE_W - PAD - 8
  return { left: Math.max(8, side), top: Math.max(8, Math.min(r.y + 40, vh - 250)) }
}

export default function GuidedPathView({
  path,
  onGo,
  onEnd
}: {
  path: GuidedPath
  /** Porta alla schermata che il passo chiede, prima di mostrarlo */
  onGo(go: PathGo): void
  /** completed: arrivato in fondo; false: lasciato prima */
  onEnd(completed: boolean): void
}): React.JSX.Element | null {
  const { t } = useI18n()
  const [i, setI] = useState(0)
  const [rect, setRect] = useState<Rect | null>(null)
  const step = path.steps[i]
  const goRef = useRef(onGo)
  useEffect(() => {
    goRef.current = onGo
  })

  // la schermata del passo, una volta sola quando ci si arriva
  useEffect(() => {
    if (step?.go) goRef.current(step.go)
  }, [step])

  // misura la parte e guarda se il passo è fatto, a ogni fotogramma
  useEffect(() => {
    if (!step) return
    let frame = 0
    let last = ''
    // quello che c'era all'inizio del passo non conta: «fatto» è quando compare o sparisce dopo
    const doneAtStart = !!visible(step.done)
    let goneSeen = !!visible(step.gone)
    const started = performance.now()
    const tick = (): void => {
      const el = visible(step.target)
      const b = el?.getBoundingClientRect()
      const key = b ? `${b.left},${b.top},${b.width},${b.height}` : ''
      if (key !== last) {
        last = key
        setRect(b ? { x: b.left, y: b.top, w: b.width, h: b.height } : null)
      }
      // un attimo di respiro, perché il passo si legga anche quando l'azione è immediata
      if (performance.now() - started > 400) {
        const isDone = step.done && !doneAtStart && !!visible(step.done)
        if (step.gone && visible(step.gone)) goneSeen = true
        const isGone = step.gone && goneSeen && !visible(step.gone)
        if (isDone || isGone) {
          setI((n) => (n === i ? n + 1 : n))
          return
        }
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [step, i])

  // finito l'ultimo passo, il percorso si chiude con la sua nuvoletta finale
  const finished = i >= path.steps.length
  const base = `path.${path.id}`
  if (finished)
    return (
      <div
        className="tour guided-path"
        role="dialog"
        aria-modal="false"
        aria-labelledby="path-title"
      >
        <div className="tour-bubble" style={{ ...bubbleAt(null), width: BUBBLE_W }}>
          <span className="guided-path-name">{t(`${base}.title` as MessageKey)}</span>
          <h3 id="path-title">{t('path.doneTitle')}</h3>
          <p>{t(`${base}.done` as MessageKey)}</p>
          <div className="tour-buttons">
            <button className="primary" autoFocus onClick={() => onEnd(true)}>
              {t('path.close')}
            </button>
          </div>
        </div>
      </div>
    )

  const pos = bubbleAt(rect)
  return (
    <div className="tour guided-path" role="dialog" aria-modal="false" aria-labelledby="path-title">
      {rect && (
        <div
          className="tour-spot guided-path-spot"
          style={{
            left: rect.x - PAD,
            top: rect.y - PAD,
            width: rect.w + PAD * 2,
            height: rect.h + PAD * 2
          }}
        />
      )}
      <div className="tour-bubble" style={{ left: pos.left, top: pos.top, width: BUBBLE_W }}>
        <span className="guided-path-name">{t(`${base}.title` as MessageKey)}</span>
        <h3 id="path-title">{t(`${base}.${step.key}.title` as MessageKey)}</h3>
        <p>{t(`${base}.${step.key}.text` as MessageKey)}</p>
        <div className="tour-buttons">
          <button className="link-button" onClick={() => onEnd(false)}>
            {t('path.quit')}
          </button>
          <span className="spacer" />
          <span className="muted small">
            {t('tour.count', { n: i + 1, total: path.steps.length })}
          </span>
          {i > 0 && <button onClick={() => setI(i - 1)}>{t('tour.back')}</button>}
          <button className={step.done || step.gone ? '' : 'primary'} onClick={() => setI(i + 1)}>
            {t('tour.next')}
          </button>
        </div>
        {(step.done || step.gone) && (
          <p className="muted small guided-path-wait">{t('path.wait')}</p>
        )}
      </div>
    </div>
  )
}
