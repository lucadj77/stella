import type { SheetColumn } from '../../../shared/model/columnTemplate'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useReturnFocus } from '../components/useReturnFocus'
import type { GuideSection } from '../../../shared/donate'
import { guideSectionLink } from '../guideLinks'
import VideoButton from '../components/VideoButton'
import type { VideoSpot } from '../../../shared/videoSpots'
import { useScreenVideos } from '../videoScreen'
import type { DieType } from '../../../shared/model/dice'
import type { CardShape, ComponentKind } from '../../../shared/model/template'
import { isValidTemplateName } from '../../../shared/model/normalize'
import { useI18n } from '../i18n/context'
import { useTemplateFields } from './templateFields'
import type { StarterKey } from '../../../shared/model/starters'
import ReadyTemplates, { ReadyModeTabs } from './ReadyTemplates'

export function Dialog({
  title,
  children,
  onClose,
  className,
  guide,
  videos,
  docked
}: {
  title: string
  children: React.ReactNode
  onClose(): void
  /** Classe in più per lo sfondo, per esempio per stare sopra le altre finestre */
  className?: string
  /** Sezione della guida aperta dal «?» accanto al titolo */
  guide?: GuideSection
  /** Schermate dei video tutorial aperti dall'icona play accanto al titolo */
  videos?: VideoSpot | readonly VideoSpot[]
  /** Attaccata al lato sinistro, alta quanto l'app: il resto (l'anteprima) resta visibile */
  docked?: boolean
}): React.JSX.Element {
  const { t, lang } = useI18n()
  // F1 dentro una finestra mostra prima i suoi video
  useScreenVideos(videos, 2)
  const ref = useRef<HTMLDivElement>(null)
  useReturnFocus()
  /** Spostata trascinando il titolo: quanto, in px, dal suo posto */
  const [at, setAt] = useState({ x: 0, y: 0 })
  /** Arrotolata: resta solo il titolo, e quello che c'è sotto si vede e si usa */
  const [rolled, setRolled] = useState(false)
  const drag = useRef<{ id: number; x: number; y: number; from: { x: number; y: number } } | null>(
    null
  )
  /**
   * Una pagina di lavoro: non una finestra ma tutto il corpo dell'app sotto la barra, come
   * l'editor dei template. Non si sposta e non si arrotola.
   */
  const page = !!className?.split(' ').includes('work-page')
  const [pageTop, setPageTop] = useState(0)
  useLayoutEffect(() => {
    if (!page) return
    const measure = (): void =>
      setPageTop(document.querySelector('.toolbar')?.getBoundingClientRect().bottom ?? 0)
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [page])
  const fixed = docked || page
  const moved = !page && (at.x !== 0 || at.y !== 0)
  /** Il bordo alto prima di arrotolare o srotolare: dopo resta lì, così il titolo non scappa */
  const topBefore = useRef<number | null>(null)
  const roll = (): void => {
    topBefore.current = ref.current?.getBoundingClientRect().top ?? null
    setRolled((r) => !r)
  }
  useLayoutEffect(() => {
    const box = ref.current?.getBoundingClientRect()
    const before = topBefore.current
    topBefore.current = null
    if (!box || before === null) return
    // il titolo resta dov'era; se srotolata esce in basso sale, ma mai sopra il bordo della finestra
    let top = before
    if (top + box.height > window.innerHeight - 8) top = window.innerHeight - 8 - box.height
    top = Math.max(8, top)
    const dy = top - box.top
    if (dy) setAt((a) => ({ x: a.x, y: a.y + dy }))
  }, [rolled])
  // Esc chiude anche quando nessun campo ha il fuoco: la finestra lo prende se nessuno lo ha
  useEffect(() => {
    const el = ref.current
    if (el && !el.contains(document.activeElement)) el.focus({ preventScroll: true })
  }, [])
  return (
    // niente chiusura con un clic fuori: un clic sbagliato farebbe perdere quello che si sta
    // scrivendo; si chiude con la X, con Esc o con i tasti
    <div
      className={
        'dialog-backdrop' +
        (fixed && !page ? ' docked' : '') +
        (rolled ? ' rolled' : '') +
        (className ? ' ' + className : '')
      }
      style={page ? { top: pageTop } : undefined}
      onKeyDown={(e) => {
        if (e.key !== 'Escape') return
        // una finestra aperta sopra un'altra si chiude da sola
        e.stopPropagation()
        onClose()
      }}
    >
      <div
        className={'dialog' + (rolled ? ' rolled' : '')}
        role="dialog"
        aria-label={title}
        tabIndex={-1}
        ref={ref}
        style={moved ? { transform: `translate(${at.x}px, ${at.y}px)` } : undefined}
      >
        <h2
          className={fixed ? undefined : 'dialog-grip'}
          title={fixed ? undefined : t('dialog.move')}
          onPointerDown={(e) => {
            if (fixed || e.button !== 0 || (e.target as Element).closest('button, a, input')) return
            drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, from: at }
            e.currentTarget.setPointerCapture(e.pointerId)
          }}
          onPointerMove={(e) => {
            const d = drag.current
            if (!d || d.id !== e.pointerId) return
            // il titolo non esce dalla finestra dell'app: la si riprende sempre
            const box = ref.current?.getBoundingClientRect()
            let dx = e.clientX - d.x
            let dy = e.clientY - d.y
            if (box) {
              const left = box.left - (at.x - d.from.x)
              const top = box.top - (at.y - d.from.y)
              dx = Math.min(Math.max(dx, 40 - left - box.width), window.innerWidth - 40 - left)
              dy = Math.min(Math.max(dy, -top), window.innerHeight - 40 - top)
            }
            setAt({ x: d.from.x + dx, y: d.from.y + dy })
          }}
          onPointerUp={() => (drag.current = null)}
          onPointerCancel={() => (drag.current = null)}
          onDoubleClick={(e) => {
            if (fixed || (e.target as Element).closest('button, a, input')) return
            roll()
          }}
        >
          <span className="dialog-title">{title}</span>
          {videos && <VideoButton spots={videos} />}
          {guide && (
            <a
              className="dialog-guide"
              href={guideSectionLink(guide, lang)}
              target="_blank"
              rel="noreferrer"
              title={t('dialog.guide')}
              aria-label={t('dialog.guide')}
            >
              ?
            </a>
          )}
          {!fixed && (
            <button
              type="button"
              className="dialog-roll"
              onClick={roll}
              title={t(rolled ? 'dialog.unroll' : 'dialog.roll')}
              aria-label={t(rolled ? 'dialog.unroll' : 'dialog.roll')}
              aria-expanded={!rolled}
            >
              {rolled ? '▾' : '▴'}
            </button>
          )}
          <button
            type="button"
            className="dialog-close"
            onClick={onClose}
            title={t('dialog.close')}
            aria-label={t('dialog.close')}
          >
            ✕
          </button>
        </h2>
        {/* arrotolata, il contenuto resta montato: quello che si stava scrivendo non si perde */}
        <div className="dialog-body" hidden={rolled}>
          {children}
        </div>
      </div>
    </div>
  )
}

export interface NewTemplate {
  name: string
  width: number
  height: number
  kind: ComponentKind
  shape?: CardShape
  /** Tipo di dado, per le facce di dado */
  die?: DieType
  /** Disposizione di partenza scelta dall'utente; senza, il template nasce vuoto */
  starter?: StarterKey
  /** Un livello per ogni colonna di un foglio che c'è già, al posto della disposizione */
  columns?: SheetColumn[]
}

export function NewTemplateDialog({
  existing,
  onCreate,
  onReady,
  onClose
}: {
  existing: string[]
  onCreate(t: NewTemplate): void
  /** Aggiunge un template pronto (shared/readyTemplates.ts); senza, la scheda non c'è */
  onReady?(id: string): void
  onClose(): void
}): React.JSX.Element {
  const { t } = useI18n()
  const [name, setName] = useState('')
  const [ready, setReady] = useState(false)
  const [picked, setPicked] = useState<string | null>(null)
  const fields = useTemplateFields()
  const error = !name
    ? null
    : !isValidTemplateName(name)
      ? t('newTemplate.invalidName')
      : existing.includes(name)
        ? t('newTemplate.exists')
        : null
  const valid = name && !error && fields.valid

  return (
    <Dialog
      title={t('newTemplate.title')}
      onClose={onClose}
      guide="template"
      videos="newTemplate"
      className={ready ? 'ready-dialog' : undefined}
    >
      <form
        className="dialog-form"
        onSubmit={(e) => {
          e.preventDefault()
          if (ready) {
            if (picked) onReady?.(picked)
          } else if (valid) onCreate(fields.value(name))
        }}
      >
        {onReady && <ReadyModeTabs ready={ready} onChange={setReady} />}
        {ready && onReady ? (
          <ReadyTemplates selected={picked} onSelect={setPicked} onPick={onReady} />
        ) : (
          <>
            <label>
              {t('prop.name')}
              <input autoFocus value={name} onChange={(e) => setName(e.target.value)} />
            </label>
            {error && <p className="field-error">{error}</p>}
            {fields.node}
          </>
        )}
        <div className="dialog-buttons">
          <button type="button" onClick={onClose}>
            {t('dialog.cancel')}
          </button>
          <button type="submit" className="primary" disabled={ready ? !picked : !valid}>
            {ready ? t('ready.add') : t('newTemplate.create')}
          </button>
        </div>
      </form>
    </Dialog>
  )
}

export function ResizeDialog({
  from,
  to,
  onChoose,
  onClose
}: {
  from: [number, number]
  to: [number, number]
  onChoose(mode: 'scale' | 'keep'): void
  onClose(): void
}): React.JSX.Element {
  const { t } = useI18n()
  return (
    <Dialog title={t('resize.title')} onClose={onClose} videos="resize">
      <p>
        {t('resize.question', {
          from: `${from[0]}×${from[1]}`,
          to: `${to[0]}×${to[1]}`
        })}
      </p>
      <div className="dialog-buttons">
        <button onClick={onClose}>{t('dialog.cancel')}</button>
        <button onClick={() => onChoose('keep')} title={t('tip.resizeKeep')}>
          {t('resize.keep')}
        </button>
        {/* niente autoFocus: l'Invio che ha confermato il campo premerebbe il pulsante */}
        <button className="primary" onClick={() => onChoose('scale')} title={t('tip.resizeScale')}>
          {t('resize.scale')}
        </button>
      </div>
    </Dialog>
  )
}
