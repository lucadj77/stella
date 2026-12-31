import { useEffect, useState } from 'react'
import {
  versionChangeSections,
  versionChangeText,
  versionChanges,
  type ChangeSection
} from '../../../shared/model/versionChanges'
import type { BackupItem } from '../../../shared/api'
import { messageFromError, type Message } from '../../../shared/messages'
import type { LoadedProject, PrintedState } from '../../../shared/project'
import { readCompareBase, readCompareSources, type CompareBase } from './compareBase'

export type { CompareBase }
import { Dialog } from '../editor/dialogs'
import { useI18n } from '../i18n/context'

/**
 * Sceglie la versione con cui confrontare il progetto: l'ultima esportazione o un backup. Le
 * carte cambiate da allora si segnano nei set e si possono esportare da sole.
 */
export default function CompareDialog({
  project,
  onCompare,
  onClose
}: {
  project: LoadedProject
  onCompare(base: CompareBase): void
  onClose(): void
}): React.JSX.Element {
  const { t, lang } = useI18n()
  const [printed, setPrinted] = useState<PrintedState | null>(null)
  const [backups, setBackups] = useState<BackupItem[] | null>(null)
  const [choice, setChoice] = useState<string>('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<Message | null>(null)

  useEffect(() => {
    void readCompareSources().then(({ printed: p, backups: b }) => {
      setPrinted(p)
      setBackups(b)
      setChoice(p ? 'printed' : (b[0]?.file ?? ''))
    })
  }, [])

  const when = (ms: number): string =>
    new Date(ms).toLocaleString(lang, { dateStyle: 'medium', timeStyle: 'short' })

  /** L'elenco dei cambi dal backup scelto: le sezioni, il testo da copiare e chi l'ha fatto */
  const [list, setList] = useState<{
    title: string
    by: string
    sections: ChangeSection[]
    text: string
  } | null>(null)
  const [copied, setCopied] = useState(false)

  const listChanges = async (): Promise<void> => {
    const item = backups?.find((b) => b.file === choice)
    if (!item) return
    setBusy(true)
    setError(null)
    try {
      const version = await window.api.backupVersion(item.file)
      const name = `${when(item.date)}${item.label ? ` · ${item.label}` : ''}`
      const title = t('changes.since', { version: name })
      const l = lang === 'it' ? 'it' : 'en'
      const changes = versionChanges(version, project, name)
      setList({
        title,
        by: [version.by?.user, version.by?.host].filter(Boolean).join(' · '),
        sections: versionChangeSections(changes, l),
        text: versionChangeText(changes, l, title)
      })
      setCopied(false)
    } catch (e) {
      setError(messageFromError(e))
    } finally {
      setBusy(false)
    }
  }

  if (list)
    return (
      <Dialog title={list.title} onClose={onClose} className="changes-backdrop">
        <div className="dialog-form changes-dialog">
          {list.by && <p className="muted small">{t('changes.by', { who: list.by })}</p>}
          {!list.sections.length && <p>{t('changes.none')}</p>}
          <div className="changes-list">
            {list.sections.map((s) => (
              <section key={s.title}>
                <h4>
                  {s.title} <span className="muted">({s.lines.length})</span>
                </h4>
                <ul>
                  {s.lines.map((line, i) => (
                    <li key={i}>{line}</li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
          <div className="dialog-buttons">
            <button onClick={() => setList(null)}>{t('changes.back')}</button>
            <button
              className="primary"
              onClick={() => {
                void navigator.clipboard.writeText(list.text).then(() => setCopied(true))
              }}
            >
              {copied ? t('changes.copied') : t('changes.copy')}
            </button>
          </div>
        </div>
      </Dialog>
    )

  const compare = async (): Promise<void> => {
    setBusy(true)
    setError(null)
    try {
      const base = await readCompareBase(
        choice,
        { printed, backups: backups ?? [] },
        project,
        t,
        when
      )
      if (base) onCompare(base)
    } catch (e) {
      setError(messageFromError(e))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Dialog title={t('compare.title')} onClose={onClose}>
      <div className="dialog-form compare-dialog">
        <p className="muted small">{t('compare.hint')}</p>
        {backups === null ? (
          <p className="muted">{t('compare.loading')}</p>
        ) : !printed && !backups.length ? (
          <p>{t('compare.nothing')}</p>
        ) : (
          <div className="compare-choices">
            {printed && (
              <label className="compare-choice">
                <input
                  type="radio"
                  checked={choice === 'printed'}
                  onChange={() => setChoice('printed')}
                />
                {t('compare.printed', { date: when(printed.date) })}
              </label>
            )}
            {backups.map((b) => (
              <label key={b.file} className="compare-choice">
                <input
                  type="radio"
                  checked={choice === b.file}
                  onChange={() => setChoice(b.file)}
                />
                {t(b.auto ? 'compare.autoBackup' : 'compare.backup', { date: when(b.date) })}
                {b.label ? ` · ${b.label}` : ''}
              </label>
            ))}
          </div>
        )}
        {error && <p className="field-error">{t(error)}</p>}
        <div className="dialog-buttons">
          <button onClick={onClose}>{t('dialog.cancel')}</button>
          <button
            disabled={!choice || choice === 'printed' || busy}
            title={t('changes.listHint')}
            onClick={listChanges}
          >
            {t('changes.list')}
          </button>
          <button className="primary" disabled={!choice || busy} onClick={compare}>
            {busy ? t('compare.running') : t('compare.run')}
          </button>
        </div>
      </div>
    </Dialog>
  )
}
