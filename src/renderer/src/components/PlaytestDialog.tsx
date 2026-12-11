import { useCallback, useEffect, useMemo, useState } from 'react'
import type { PlaytestCheck } from '../../../shared/api'
import { messageFromError, type Message } from '../../../shared/messages'
import type { LoadedProject } from '../../../shared/project'
import { playtestCatalog } from '../../../shared/playtestCatalog'
import { Dialog } from '../editor/dialogs'
import { useI18n } from '../i18n/context'

const check_ = (
  catalog: ReturnType<typeof playtestCatalog>,
  ttsFolder: string
): Promise<{ check: PlaytestCheck } | { error: Message }> =>
  window.api.playtestCheck(catalog, ttsFolder).then(
    (check) => ({ check }),
    (e) => ({ error: messageFromError(e) })
  )

/**
 * Prima di registrare un playtest: controlla che Tabletop Simulator risponda, che il progetto
 * sia stato esportato per TTS e che il tavolo aperto ne contenga i componenti; poi avvia
 */
export default function PlaytestDialog({
  project,
  onClose
}: {
  project: LoadedProject
  onClose(): void
}): React.JSX.Element {
  const { t, lang } = useI18n()
  const catalog = useMemo(() => playtestCatalog(project), [project])
  const ttsFolder = project.file.export?.tts?.ttsFolder ?? ''
  const [check, setCheck] = useState<PlaytestCheck | null>(null)
  const [error, setError] = useState<Message | null>(null)
  const [busy, setBusy] = useState(true)

  /** Controlla di nuovo; il primo controllo parte all'apertura */
  const run = useCallback((): void => {
    setBusy(true)
    setError(null)
    setCheck(null)
    void check_(catalog, ttsFolder).then((r) => {
      if ('error' in r) setError(r.error)
      else setCheck(r.check)
      setBusy(false)
    })
  }, [catalog, ttsFolder])
  useEffect(() => {
    let live = true
    void check_(catalog, ttsFolder).then((r) => {
      if (!live) return
      if ('error' in r) setError(r.error)
      else setCheck(r.check)
      setBusy(false)
    })
    return () => {
      live = false
    }
  }, [catalog, ttsFolder])

  const start = (): void => {
    setBusy(true)
    window.api.playtestStart(catalog, ttsFolder, lang === 'it' ? 'it' : 'en').then(onClose, (e) => {
      setError(messageFromError(e))
      setBusy(false)
    })
  }

  const found = check?.sets.reduce((n, s) => n + s.count, 0) ?? 0
  return (
    <Dialog title={t('playtest.title')} onClose={onClose} videos="playtest">
      <div className="playtest-check">
        {busy && !check && !error && <p className="muted">{t('playtest.checking')}</p>}
        {error && <p className="playtest-bad">✗ {t(error)}</p>}
        {check && (
          <ul>
            <li className="playtest-ok">✓ {t('playtest.checkTts')}</li>
            <li className={check.exported ? 'playtest-ok' : 'playtest-warn'}>
              {check.exported ? '✓' : '⚠'} {t('playtest.checkExport')}
              {!check.exported && (
                <div className="muted small">
                  {t('playtest.checkExportMissing', { folder: check.exportFolder })}
                </div>
              )}
            </li>
            <li className={found ? 'playtest-ok' : 'playtest-warn'}>
              {found ? '✓' : '⚠'} {t('playtest.checkTable', { project: catalog.project })}
              <div className="muted small">
                {found
                  ? t('playtest.checkTableCounts', {
                      list: check.sets.map((s) => `${s.name} ${s.count}`).join(', ')
                    })
                  : t('playtest.checkTableNone', {
                      project: catalog.project,
                      objects: check.objects
                    })}
              </div>
            </li>
          </ul>
        )}
        <p className="muted small">{t('playtest.howTo')}</p>
      </div>
      <div className="dialog-buttons">
        <button onClick={run} disabled={busy}>
          {t('playtest.retry')}
        </button>
        <span className="spacer" />
        <button onClick={onClose}>{t('dialog.cancel')}</button>
        <button className="primary" disabled={busy || !check} onClick={start}>
          {found ? t('playtest.start') : t('playtest.startAnyway')}
        </button>
      </div>
    </Dialog>
  )
}
