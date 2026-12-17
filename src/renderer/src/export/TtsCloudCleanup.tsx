import { useState } from 'react'
import type { TtsCloudFile } from '../../../shared/export'
import { messageFromError, type Message } from '../../../shared/messages'
import { useI18n } from '../i18n/context'

/**
 * "Pulisci file non più usati": elenca i file della cartella del progetto su Steam Cloud che
 * nessun oggetto esportato usa più e li cancella solo dopo una seconda conferma
 */
export default function TtsCloudCleanup({ project }: { project: string }): React.JSX.Element {
  const { t } = useI18n()
  const [files, setFiles] = useState<TtsCloudFile[] | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<Message | null>(null)
  const [done, setDone] = useState<number | null>(null)

  const look = async (): Promise<void> => {
    setBusy(true)
    setError(null)
    setDone(null)
    try {
      setFiles(await window.api.ttsCloudUnused(project))
    } catch (e) {
      setError(messageFromError(e))
    } finally {
      setBusy(false)
    }
  }
  const remove = async (): Promise<void> => {
    if (!files?.length) return
    setBusy(true)
    setError(null)
    try {
      setDone(await window.api.ttsCloudDelete(project, files))
      setFiles(null)
    } catch (e) {
      setError(messageFromError(e))
    } finally {
      setBusy(false)
    }
  }
  const mb = (bytes: number): string => (bytes / 1024 / 1024).toFixed(1)

  return (
    <div className="tts-cloud-cleanup">
      {files === null ? (
        <button type="button" disabled={busy} onClick={() => void look()}>
          {busy ? t('export.cloud.looking') : t('export.cloud.cleanup')}
        </button>
      ) : files.length === 0 ? (
        <p className="export-hint">{t('export.cloud.nothingUnused')}</p>
      ) : (
        <>
          <p className="export-hint">
            {t('export.cloud.unusedList', {
              n: files.length,
              mb: mb(files.reduce((s, f) => s + f.size, 0))
            })}
          </p>
          <ul className="tts-cloud-files">
            {files.map((f) => (
              <li key={f.id}>
                {f.name} <span className="muted">({mb(f.size)} MB)</span>
              </li>
            ))}
          </ul>
          <button type="button" className="danger" disabled={busy} onClick={() => void remove()}>
            {t('export.cloud.deleteN', { n: files.length })}
          </button>{' '}
          <button type="button" disabled={busy} onClick={() => setFiles(null)}>
            {t('dialog.cancel')}
          </button>
        </>
      )}
      {done !== null && <p className="export-hint">{t('export.cloud.deleted', { n: done })}</p>}
      {error && <p className="field-error">{t(error)}</p>}
    </div>
  )
}
