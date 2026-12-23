import { useState } from 'react'
import { messageFromError, type Message } from '../../../shared/messages'
import { browserViewable } from '../../../shared/viewable'
import { Dialog } from '../editor/dialogs'
import { useI18n } from '../i18n/context'
import { docFileName } from '../../../shared/booklet'

// Esportazione di un documento: PDF da stampare, HTML in un solo file, Word da modificare,
// Markdown con le immagini in una cartella accanto. I file vanno in export/docs/ del progetto.

export type DocExportKind = 'pdf' | 'html' | 'md' | 'docx' | 'png'

/** Scelte che valgono per un formato: il PDF può uscire a libretto */
export interface DocExportOptions {
  booklet: boolean
}

/** Percorso di un file nella cartella, con il separatore che la cartella usa già */
function inFolder(folder: string, file: string): string {
  const sep = folder.includes('\\') && !folder.includes('/') ? '\\' : '/'
  return folder.replace(/[\\/]+$/, '') + sep + file
}

export default function DocumentExportDialog({
  name,
  problems,
  kinds = ['pdf', 'html', 'docx', 'md'],
  hints = {},
  onExport,
  onClose
}: {
  /** I formati proposti, nell'ordine; il documento avanzato non ha Word e Markdown */
  kinds?: DocExportKind[]
  /** Spiegazioni al posto di quelle di base, per formato */
  hints?: Partial<Record<DocExportKind, string>>
  name: string
  /** Problemi del documento: le carte e le immagini che non si trovano restano fuori */
  problems: number
  /** Esporta e restituisce la cartella dei file */
  onExport(kind: DocExportKind, options: DocExportOptions): Promise<string>
  onClose(): void
}): React.JSX.Element {
  const { t } = useI18n()
  const [busy, setBusy] = useState<DocExportKind | null>(null)
  const [done, setDone] = useState<{
    kind: DocExportKind
    folder: string
    booklet: boolean
  } | null>(null)
  const [error, setError] = useState<Message | null>(null)
  /** PDF a libretto: pagine a due a due su fogli da piegare (solo desktop) */
  const [booklet, setBooklet] = useState(false)
  const run = (kind: DocExportKind): void => {
    setBusy(kind)
    setDone(null)
    setError(null)
    onExport(kind, { booklet })
      .then((folder) => setDone({ kind, folder, booklet }))
      .catch((e) => setError(messageFromError(e)))
      .finally(() => setBusy(null))
  }
  /** Nel browser il PDF non è un file salvato: si apre la finestra di stampa */
  const printed = (kind: DocExportKind): boolean => window.api.isWeb && kind === 'pdf'
  // i PNG, uno per pagina, stanno in una cartella con il nome del documento
  const file = (kind: DocExportKind, asBooklet = false): string =>
    kind === 'png' ? name : docFileName(name, kind, asBooklet)
  return (
    <Dialog title={t('documents.export')} onClose={onClose} videos="docExport">
      <div className="dialog-form document-export">
        {problems > 0 && <p className="muted">{t('documents.exportProblems', { n: problems })}</p>}
        <div className="document-export-kinds">
          {kinds.map((k) => (
            <button key={k} disabled={busy !== null} onClick={() => run(k)}>
              <strong>{t(`documents.export.${k}`)}</strong>
              <span className="muted small">
                {printed(k)
                  ? t('documents.export.pdfWebHint')
                  : (hints[k] ?? t(`documents.export.${k}Hint`))}
              </span>
            </button>
          ))}
        </div>
        {kinds.includes('pdf') && !window.api.isWeb && (
          <label className="document-export-booklet">
            <input
              type="checkbox"
              checked={booklet}
              onChange={(e) => setBooklet(e.target.checked)}
            />
            <span>
              <strong>{t('documents.export.booklet')}</strong>
              <span className="muted small">{t('documents.export.bookletHint')}</span>
            </span>
          </label>
        )}
        {busy && <p className="muted">{t('documents.exporting')}</p>}
        {window.api.isWeb && <p className="muted small">{t('documents.printHint')}</p>}
        {done && !printed(done.kind) && (
          <p>
            {t('documents.exported', { file: `export/docs/${file(done.kind, done.booklet)}` })}{' '}
            {/* nel browser un file che non si può mostrare (Word) si scaricherebbe di nuovo */}
            {(!window.api.isWeb || browserViewable(file(done.kind, done.booklet))) && (
              <button
                className="link"
                onClick={() =>
                  void window.api.showFolder(inFolder(done.folder, file(done.kind, done.booklet)))
                }
              >
                {t('documents.openFile')}
              </button>
            )}{' '}
            {/* il browser non apre le cartelle */}
            {!window.api.isWeb && (
              <button className="link" onClick={() => void window.api.showFolder(done.folder)}>
                {t('documents.openFolder')}
              </button>
            )}
          </p>
        )}
        {error && <p className="field-error">{t(error)}</p>}
        <div className="dialog-buttons">
          <button onClick={onClose}>{t('dialog.close')}</button>
        </div>
      </div>
    </Dialog>
  )
}
