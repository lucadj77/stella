import { useEffect, useRef, useState } from 'react'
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
  // Esc chiude anche quando nessun campo ha il fuoco: la finestra lo prende se nessuno lo ha
  useEffect(() => {
    const el = ref.current
    if (el && !el.contains(document.activeElement)) el.focus({ preventScroll: true })
  }, [])
  return (
    // niente chiusura con un clic fuori: un clic sbagliato farebbe perdere quello che si sta
    // scrivendo; si chiude con la X, con Esc o con i tasti
    <div
      className={'dialog-backdrop' + (docked ? ' docked' : '') + (className ? ' ' + className : '')}
      onKeyDown={(e) => {
        if (e.key !== 'Escape') return
        // una finestra aperta sopra un'altra si chiude da sola
        e.stopPropagation()
        onClose()
      }}
    >
      <div className="dialog" role="dialog" aria-label={title} tabIndex={-1} ref={ref}>
        <h2>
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
        {children}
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
