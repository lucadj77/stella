import { useEffect, useRef, useState } from 'react'
import { SyncIcon } from '../components/icons'
import { useI18n } from '../i18n/context'
import { useWipe } from './useWipe'
import type { StellaSync } from './useStellaSync'

/**
 * Tasto di StellaSync nella barra in alto, accanto al nome del progetto: si colora mentre
 * sincronizza (e se c'è un problema); un clic apre un piccolo menu con lo stato, Sincronizza ora,
 * la finestra delle impostazioni e, nel browser, Esci e cancella tutto.
 */
export default function SyncButton({
  sync,
  dirty,
  save,
  onOpen
}: {
  sync: StellaSync
  dirty: boolean
  save(): Promise<boolean>
  /** apre la finestra di StellaSync */
  onOpen(): void
}): React.JSX.Element | null {
  const { t, lang } = useI18n()
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const wipe = useWipe(sync, dirty, save)

  useEffect(() => {
    if (!open) return
    const away = (e: PointerEvent): void => {
      if (!box.current?.contains(e.target as Node)) setOpen(false)
    }
    const esc = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('pointerdown', away)
    document.addEventListener('keydown', esc)
    return () => {
      document.removeEventListener('pointerdown', away)
      document.removeEventListener('keydown', esc)
    }
  }, [open])

  const { status, busy, report, error, progress } = sync
  if (!status?.available) return null
  const synced = status.signedIn ? status.project : undefined
  const problems = (report?.conflicts.length ?? 0) + (report?.errors.length ?? 0)
  const when = synced?.lastSync
    ? new Date(synced.lastSync).toLocaleString(lang, { dateStyle: 'short', timeStyle: 'short' })
    : t('sync.never')
  const state = busy
    ? progress?.phase === 'backup'
      ? t('sync.backingUp')
      : t('sync.working', { done: progress?.done ?? 0, total: progress?.total ?? 0 })
    : synced
      ? t('sync.home.synced', { when })
      : t('sync.home.off')
  const cls =
    'tool sync-button' +
    (busy ? ' syncing' : '') +
    (!busy && (error || problems) ? ' problem' : '') +
    (synced ? ' on' : '')
  const openDialog = (): void => {
    setOpen(false)
    onOpen()
  }
  return (
    <div className="sync-button-box" ref={box}>
      <button
        className={cls}
        title={state}
        aria-label={t('sync.button')}
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        <SyncIcon />
      </button>
      {open && (
        <div className="sync-pop" role="dialog" aria-label="StellaSync">
          <div className="sync-pop-title">
            <SyncIcon /> StellaSync
          </div>
          <p className="sync-pop-state">{state}</p>
          {status.signedIn && status.email && (
            <p className="muted small">{t('sync.account', { email: status.email })}</p>
          )}
          {!busy && error && <p className="sync-line-problem small">{t(error)}</p>}
          {!busy && !error && problems > 0 && (
            <button className="link sync-line-problem" onClick={openDialog}>
              {t('sync.conflicts').replace(/:$/, '')}
            </button>
          )}
          <div className="sync-pop-actions">
            {synced ? (
              <button
                className="primary"
                disabled={busy}
                onClick={async () => {
                  if (dirty && !(await save())) return
                  await sync.run()
                }}
              >
                {dirty ? t('sync.saveAndSync') : t('sync.now')}
              </button>
            ) : (
              <button className="primary" onClick={openDialog}>
                {status.signedIn ? t('sync.attach') : t('sync.connect')}…
              </button>
            )}
            <button onClick={openDialog}>{t('sync.settingsMenu')}</button>
            {wipe && (
              <button
                className="danger"
                disabled={wipe.wiping || busy}
                title={t('sync.wipeHint')}
                onClick={() => {
                  setOpen(false)
                  void wipe.wipe()
                }}
              >
                {t('sync.wipe')}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
