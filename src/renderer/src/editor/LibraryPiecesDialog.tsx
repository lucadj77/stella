// I pezzi della libreria condivisa: gruppi di livelli da riusare in altri template e in altri
// progetti. Due finestre in una: «Aggiungi alla libreria» manda i livelli selezionati (si apre dal
// livello), «Dalla libreria» inserisce una copia di un pezzo che c'è già (si apre dagli strumenti
// che aggiungono livelli).
import { useContext, useEffect, useState } from 'react'
import {
  pieceClipboard,
  pieceImages,
  pieceOfClipboard,
  pieceSize,
  removePiece,
  sendPiece,
  type SharedLibrary
} from '../../../shared/model/sharedLibrary'
import { messageFromError, type Message } from '../../../shared/messages'
import { useI18n } from '../i18n/context'
import { AssetsContext, publishAssetsUpdate } from '../render/assets'
import { Dialog } from './dialogs'

export default function LibraryPiecesDialog({
  mode,
  folders,
  selection,
  suggested,
  onInsert,
  onClose
}: {
  /** Mandare i livelli selezionati, o inserire un pezzo pronto */
  mode: 'send' | 'insert'
  /** Le cartelle condivise del progetto */
  folders: string[]
  /** I livelli selezionati, come testo da appunti; null se non ce ne sono */
  selection: string | null
  /** Il nome proposto per il pezzo nuovo: quello del livello selezionato */
  suggested: string
  onInsert(text: string): void
  onClose(): void
}): React.JSX.Element {
  const { t } = useI18n()
  const assets = useContext(AssetsContext)
  const [folder, setFolder] = useState(folders[0] ?? '')
  const [read, setRead] = useState<{ library: SharedLibrary; writable: boolean } | null>(null)
  const [loadedFor, setLoadedFor] = useState('')
  const [name, setName] = useState(suggested)
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState('')
  const [error, setError] = useState<Message | null>(null)

  useEffect(() => {
    if (!folder) return
    let alive = true
    window.api
      .readSharedLibrary(folder)
      .then((r) => alive && setRead(r))
      .catch((e) => alive && (setRead(null), setError(messageFromError(e))))
      .finally(() => alive && setLoadedFor(folder))
    return () => {
      alive = false
    }
  }, [folder])

  const loading = !!folder && loadedFor !== folder
  const pieces = Object.entries(read?.library.pieces ?? {}).sort((a, b) => a[0].localeCompare(b[0]))
  const piece = pieceOfClipboard(selection)
  const clean = name.trim()
  const exists = !!clean && !!read?.library.pieces?.[clean]

  /** Rilegge la libreria dal disco prima di scriverla: un altro computer può averla cambiata */
  const write = async (
    change: (lib: SharedLibrary) => SharedLibrary,
    images: string[]
  ): Promise<void> => {
    setBusy(true)
    setError(null)
    try {
      const fresh = await window.api.readSharedLibrary(folder)
      if (!fresh) throw new Error(t('sharedLibrary.missing', { folder }))
      const library = change(fresh.library)
      const r = await window.api.writeSharedLibrary(folder, library, images)
      publishAssetsUpdate(r.update)
      setRead({ library, writable: fresh.writable })
    } catch (e) {
      setError(messageFromError(e))
    } finally {
      setBusy(false)
    }
  }

  const folderPick = folders.length > 1 && (
    <label className="pieces-folder">
      {t('sharedLibrary.folder')}
      <select value={folder} onChange={(e) => setFolder(e.target.value)}>
        {folders.map((f) => (
          <option key={f} value={f}>
            {f}
          </option>
        ))}
      </select>
    </label>
  )
  const body = (): React.ReactNode => {
    if (folders.length === 0) return <p className="playtest-bad">{t('pieces.noFolders')}</p>
    if (loading) return <p className="muted">{t('proto.loading')}</p>
    if (!read) return <p className="playtest-bad">{t('sharedLibrary.missing', { folder })}</p>
    if (mode === 'insert')
      return pieces.length === 0 ? (
        <p className="muted" data-pieces="empty">
          {t('pieces.none')}
        </p>
      ) : (
        <ul className="pieces-list">
          {pieces.map(([key, p]) => (
            <li key={key} data-piece-name={key}>
              <span className="pieces-name">{key}</span>
              <span className="muted">{t('pieces.layers', { n: pieceSize(p) })}</span>
              <button
                className="primary"
                data-pieces="insert"
                onClick={() => {
                  onInsert(pieceClipboard(p))
                  onClose()
                }}
              >
                {t('pieces.insert')}
              </button>
              {read.writable && (
                <button
                  className="link-button"
                  disabled={busy}
                  title={t('pieces.removeHint')}
                  onClick={() => void write((lib) => removePiece(lib, key), [])}
                >
                  {t('pieces.remove')}
                </button>
              )}
            </li>
          ))}
        </ul>
      )
    if (!piece) return <p className="muted">{t('pieces.sendNone')}</p>
    if (!read.writable) return <p className="muted">{t('pieces.readOnly')}</p>
    if (done && !error)
      return (
        <div className="pieces-done" data-pieces="sent">
          <strong>✓ {t('pieces.sent', { name: done, folder })}</strong>
          <p className="muted">{t('pieces.sentHow', { folder })}</p>
          <span className="pieces-row pieces-end">
            <button className="primary" onClick={onClose}>
              {t('pieces.close')}
            </button>
          </span>
        </div>
      )
    return (
      <>
        <label className="pieces-field">
          {t('pieces.name')}
          <input
            value={name}
            data-pieces="name"
            autoFocus
            onChange={(e) => setName(e.target.value)}
          />
        </label>
        {exists && <p className="muted">{t('pieces.exists', { name: clean })}</p>}
        <span className="pieces-row pieces-end">
          <button onClick={onClose}>{t('dialog.cancel')}</button>
          <button
            className="primary"
            data-pieces="send"
            disabled={busy || !clean}
            onClick={() =>
              void write((lib) => sendPiece(lib, clean, piece), pieceImages(piece, assets)).then(
                () => setDone(clean)
              )
            }
          >
            {exists ? t('pieces.replace') : t('pieces.sendButton', { n: pieceSize(piece) })}
          </button>
        </span>
      </>
    )
  }

  return (
    <Dialog title={t(mode === 'send' ? 'pieces.sendTitle' : 'pieces.title')} onClose={onClose}>
      <div className="pieces-dialog">
        <p className="muted pieces-intro">
          {t(mode === 'send' ? 'pieces.sendIntro' : 'pieces.intro')}
        </p>
        {folderPick}
        {body()}
        {error && <p className="playtest-bad">✗ {t(error)}</p>}
      </div>
    </Dialog>
  )
}
