import { Fragment, useState } from 'react'
import { messageFromError, type Message } from '../../../shared/messages'
import { browserViewable } from '../../../shared/viewable'
import { Dialog } from '../editor/dialogs'
import { useI18n } from '../i18n/context'
import {
  BOOKLET_SHEETS,
  bookletSteps,
  DEFAULT_SHEET,
  docFileName,
  isBookletSheet,
  type BookletResult,
  type BookletSheet
} from '../../../shared/booklet'
import Segmented from './Segmented'

// Esportazione di un documento: PDF da stampare, HTML in un solo file, Word da modificare,
// Markdown con le immagini in una cartella accanto. I file vanno in export/docs/ del progetto.

export type DocExportKind = 'pdf' | 'html' | 'md' | 'docx' | 'png'

/** Scelte che valgono per un formato: il PDF può uscire a libretto, sul foglio scelto */
export interface DocExportOptions {
  booklet: BookletSheet | null
}

/** Com'è uscito il libretto, per spiegare come stamparlo e piegarlo */
export type BookletInfo = Omit<BookletResult, 'data'>

/** La cartella dei file e, per il libretto, come stamparlo */
export interface DocExportResult {
  folder: string
  booklet?: BookletInfo
  /** Il PDF ha dissolvenze: su Mac si avvisa che Anteprima non le disegna */
  fades?: boolean
}

/** Sul Mac Anteprima apre i PDF di base e non disegna le dissolvenze */
const IS_MAC = typeof navigator !== 'undefined' && navigator.userAgent.includes('Mac')

/** L'ultimo foglio scelto per il libretto */
const SHEET_KEY = 'stella.bookletSheet'

function savedSheet(): BookletSheet {
  try {
    const s = localStorage.getItem(SHEET_KEY)
    return isBookletSheet(s) ? s : DEFAULT_SHEET
  } catch {
    return DEFAULT_SHEET
  }
}

/** Percorso di un file nella cartella, con il separatore che la cartella usa già */
function inFolder(folder: string, file: string): string {
  const sep = folder.includes('\\') && !folder.includes('/') ? '\\' : '/'
  return folder.replace(/[\\/]+$/, '') + sep + file
}

/** Come stampare, piegare e rifilare il libretto appena fatto */
function BookletSteps({ info }: { info: BookletInfo }): React.JSX.Element {
  const { t } = useI18n()
  return (
    <ul className="booklet-steps small">
      {bookletSteps(info).map((m) => (
        <li key={m.key}>{t(m)}</li>
      ))}
    </ul>
  )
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
  /** Esporta e restituisce la cartella dei file (e, per il libretto, come stamparlo) */
  onExport(kind: DocExportKind, options: DocExportOptions): Promise<DocExportResult>
  onClose(): void
}): React.JSX.Element {
  const { t } = useI18n()
  const [busy, setBusy] = useState<DocExportKind | null>(null)
  const [done, setDone] = useState<{
    kind: DocExportKind
    folder: string
    booklet: boolean
    info?: BookletInfo
    fades?: boolean
  } | null>(null)
  const [error, setError] = useState<Message | null>(null)
  // il libretto chiede prima il foglio: il pulsante apre la scelta, poi si esporta
  const [asking, setAsking] = useState(false)
  const [sheet, setSheet] = useState<BookletSheet>(savedSheet)
  const run = (kind: DocExportKind, booklet: BookletSheet | null): void => {
    setBusy(kind)
    setDone(null)
    setError(null)
    if (booklet)
      try {
        localStorage.setItem(SHEET_KEY, booklet)
      } catch {
        // senza memoria del browser si riparte dall'A4
      }
    onExport(kind, { booklet })
      .then((r) =>
        setDone({
          kind,
          folder: r.folder,
          booklet: !!booklet,
          info: r.booklet,
          fades: r.fades || r.booklet?.fades
        })
      )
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
            <Fragment key={k}>
              <button
                disabled={busy !== null}
                onClick={() => {
                  setAsking(false)
                  run(k, null)
                }}
              >
                <strong>{t(`documents.export.${k}`)}</strong>
                <span className="muted small">
                  {printed(k)
                    ? t('documents.export.pdfWebHint')
                    : (hints[k] ?? t(`documents.export.${k}Hint`))}
                </span>
              </button>
              {/* PDF a libretto: pagine a due a due su fogli da piegare (solo desktop) */}
              {k === 'pdf' && !window.api.isWeb && (
                <button
                  disabled={busy !== null}
                  className={asking ? 'active' : ''}
                  aria-expanded={asking}
                  onClick={() => {
                    setDone(null)
                    setError(null)
                    setAsking(!asking)
                  }}
                >
                  <strong>{t('documents.export.booklet')}</strong>
                  <span className="muted small">{t('documents.export.bookletHint')}</span>
                </button>
              )}
            </Fragment>
          ))}
        </div>
        {asking && (
          <div className="booklet-sheet">
            <span>{t('documents.booklet.sheet')}</span>
            <Segmented<BookletSheet>
              value={sheet}
              disabled={busy !== null}
              options={(Object.keys(BOOKLET_SHEETS) as BookletSheet[]).map(
                (s): [BookletSheet, string] => [s, s]
              )}
              onChange={setSheet}
            />
            <button className="primary" disabled={busy !== null} onClick={() => run('pdf', sheet)}>
              {t('documents.booklet.export')}
            </button>
            <p className="muted small">{t('documents.booklet.sheetHint')}</p>
          </div>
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
        {done?.info && <BookletSteps info={done.info} />}
        {done?.fades && IS_MAC && !window.api.isWeb && (
          <p className="muted small">{t('export.previewFades')}</p>
        )}
        {error && <p className="field-error">{t(error)}</p>}
        <div className="dialog-buttons">
          <button onClick={onClose}>{t('dialog.close')}</button>
        </div>
      </div>
    </Dialog>
  )
}
