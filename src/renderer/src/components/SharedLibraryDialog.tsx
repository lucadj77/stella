import { useEffect, useMemo, useState } from 'react'
import { messageFromError, type Message } from '../../../shared/messages'
import {
  definitionPrint,
  libraryEntries,
  projectImagesOf,
  linkTemplate,
  sendToLibrary,
  takeFromLibrary,
  templateEntries,
  templatePrint,
  type LibraryKind,
  type LibraryPick,
  type LibraryState,
  type SharedLibrary
} from '../../../shared/model/sharedLibrary'
import type { LoadedProject, ProjectFile } from '../../../shared/project'
import { Dialog } from '../editor/dialogs'
import { useI18n } from '../i18n/context'
import type { MessageKey } from '../i18n/en'
import { collectPackage } from '../../../shared/model/package'
import { buildPackage } from '../package/packageZip'
import { publishAssetsUpdate } from '../render/assets'

const key = (p: LibraryPick): string => `${p.kind}:${p.name}`

/** Lo stato di una voce del progetto rispetto alla libreria, nella scheda «Manda» */
type SendState = 'absent' | 'same' | 'different'

/**
 * La libreria di stili e variabili di una cartella condivisa (docs/specifica.md, 3.5): si prendono
 * nel progetto le voci della libreria, o si mandano alla libreria quelle del progetto. Il progetto
 * tiene sempre la sua copia.
 */
export default function SharedLibraryDialog({
  project,
  folder: initialFolder,
  onApply,
  onTakeTemplate,
  onClose
}: {
  project: LoadedProject
  /** La cartella da cui partire (quella dell'avviso), se no la prima del progetto */
  folder?: string
  /** Il file di progetto cambiato: un passo che ⌘Z annulla */
  onApply(file: ProjectFile): void
  /** Importa nel progetto il template `name` della libreria di `folder` (con la sua impronta) */
  onTakeTemplate(folder: string, name: string, print: string): void
  onClose(): void
}): React.JSX.Element {
  const { t } = useI18n()
  const folders = useMemo(() => project.file.sharedFolders ?? [], [project.file.sharedFolders])
  const [folder, setFolder] = useState(
    initialFolder && folders.includes(initialFolder) ? initialFolder : (folders[0] ?? '')
  )
  const [mode, setMode] = useState<'take' | 'send'>('take')
  const [read, setRead] = useState<{ library: SharedLibrary; writable: boolean } | null>(null)
  /** La cartella di cui si è finito di leggere la libreria */
  const [loadedFor, setLoadedFor] = useState('')
  const loading = !!folder && loadedFor !== folder
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<Message | null>(null)
  const [done, setDone] = useState('')
  /** Le voci spuntate, per scheda; null = quelle proposte */
  const [picked, setPicked] = useState<Set<string> | null>(null)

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

  const entries = useMemo(
    () => (read ? libraryEntries(project.file, folder, read.library) : []),
    [read, project.file, folder]
  )
  const own = useMemo(() => {
    const out: (LibraryPick & { state: SendState })[] = []
    for (const kind of ['styles', 'variables'] as const) {
      const mine: Record<string, unknown> =
        (kind === 'styles' ? project.file.styles : project.file.variables) ?? {}
      const theirs: Record<string, unknown> = read?.library[kind] ?? {}
      for (const name of Object.keys(mine).sort((a, b) => a.localeCompare(b)))
        out.push({
          kind,
          name,
          state: !(name in theirs)
            ? 'absent'
            : definitionPrint(theirs[name]) === definitionPrint(mine[name])
              ? 'same'
              : 'different'
        })
    }
    return out
  }, [read, project.file])

  // l'impronta dei template del progetto, calcolata come quella dei pacchetti della libreria
  const ownTemplates = useMemo(() => {
    const out: Record<string, string> = {}
    for (const tpl of project.templates) {
      if (tpl.variant) continue
      out[tpl.name] = templatePrint(
        collectPackage(
          {
            templates: project.templates,
            sets: project.sets,
            assets: project.assets,
            fonts: project.fonts,
            sources: project.sources,
            variables: project.file.variables ?? {},
            styles: project.file.styles ?? {},
            order: project.file.order
          },
          { kind: 'template', name: tpl.name }
        )
      )
    }
    return out
  }, [project])
  const templateRows: { name: string; state: LibraryState | SendState }[] = !read
    ? []
    : mode === 'take'
      ? templateEntries(project.file, folder, read.library, ownTemplates)
      : Object.keys(ownTemplates)
          .sort((a, b) => a.localeCompare(b))
          .map((name) => ({
            name,
            state: !read.library.templates[name]
              ? 'absent'
              : read.library.templates[name].print === ownTemplates[name]
                ? 'same'
                : 'different'
          }))
  const sendTemplate = async (name: string): Promise<void> => {
    setBusy(true)
    setError(null)
    try {
      const pack = await buildPackage(project, { kind: 'template', name })
      const print = templatePrint(pack.manifest)
      const library = await window.api.sendLibraryTemplate(folder, name, pack.data, print)
      onApply(linkTemplate(project.file, folder, name, print))
      setRead({ library, writable: true })
      setDone(t('sharedLibrary.templateSent', { name, folder }))
    } catch (e) {
      setError(messageFromError(e))
    } finally {
      setBusy(false)
    }
  }

  // proposte: da prendere le voci che la libreria ha aggiornato; da mandare nessuna
  const proposed = useMemo(
    () => new Set(mode === 'take' ? entries.filter((e) => e.state === 'updated').map(key) : []),
    [mode, entries]
  )
  const chosen = picked ?? proposed
  const rows: (LibraryPick & { state: LibraryState | SendState })[] =
    mode === 'take' ? entries : own
  const picks = rows.filter((r) => chosen.has(key(r)) && r.state !== 'same')
  const toggle = (k: string): void => {
    const next = new Set(chosen)
    if (next.has(k)) next.delete(k)
    else next.add(k)
    setPicked(next)
    setDone('')
  }
  const images =
    mode === 'send' ? projectImagesOf(project.file, picks, project.assets) : ([] as string[])

  const run = async (): Promise<void> => {
    if (!read || !picks.length) return
    setBusy(true)
    setError(null)
    try {
      if (mode === 'take') {
        onApply(takeFromLibrary(project.file, folder, read.library, picks))
        setDone(t('sharedLibrary.taken', { n: picks.length }))
      } else {
        const sent = sendToLibrary(project.file, folder, read.library, picks)
        const r = await window.api.writeSharedLibrary(folder, sent.library, images)
        publishAssetsUpdate(r.update)
        onApply(sent.file)
        setRead({ library: sent.library, writable: true })
        setDone(t('sharedLibrary.sent', { n: picks.length, folder }))
      }
      setPicked(new Set())
    } catch (e) {
      setError(messageFromError(e))
    } finally {
      setBusy(false)
    }
  }

  const kindLabel = (k: LibraryKind): string =>
    t(k === 'styles' ? 'sharedLibrary.style' : 'sharedLibrary.variable')
  const list = (kind: LibraryKind): React.JSX.Element | null => {
    const shown = rows.filter((r) => r.kind === kind)
    if (!shown.length) return null
    return (
      <section key={kind}>
        <h4>
          {t(kind === 'styles' ? 'manage.tab.styles' : 'manage.tab.variables')}{' '}
          <span className="muted">({shown.length})</span>
        </h4>
        {shown.map((r) => (
          <label key={key(r)} className={'library-row state-' + r.state}>
            <input
              type="checkbox"
              disabled={r.state === 'same'}
              checked={r.state !== 'same' && chosen.has(key(r))}
              onChange={() => toggle(key(r))}
              aria-label={`${kindLabel(r.kind)} ${r.name}`}
            />
            <span className="library-name">{r.name}</span>
            <span className="library-state">
              {t(`sharedLibrary.state.${mode}.${r.state}` as MessageKey)}
            </span>
          </label>
        ))}
      </section>
    )
  }

  return (
    <Dialog title={t('sharedLibrary.title')} onClose={onClose} className="library-backdrop">
      <div className="dialog-form library-dialog">
        <p className="muted small">{t('sharedLibrary.hint')}</p>
        {!folders.length ? (
          <p>{t('sharedLibrary.noFolders')}</p>
        ) : (
          <>
            <div className="library-top">
              <label>
                {t('sharedLibrary.folder')}{' '}
                <select
                  value={folder}
                  onChange={(e) => {
                    setFolder(e.target.value)
                    setError(null)
                    setPicked(null)
                    setDone('')
                  }}
                >
                  {folders.map((f) => (
                    <option key={f}>{f}</option>
                  ))}
                </select>
              </label>
              <span className="segmented" role="tablist">
                {(['take', 'send'] as const).map((m) => (
                  <button
                    key={m}
                    role="tab"
                    aria-selected={mode === m}
                    className={mode === m ? 'active' : undefined}
                    onClick={() => {
                      setMode(m)
                      setPicked(null)
                      setDone('')
                    }}
                  >
                    {t(`sharedLibrary.${m}`)}
                  </button>
                ))}
              </span>
            </div>
            {loading ? (
              <p className="muted">{t('sharedLibrary.loading')}</p>
            ) : !read ? (
              !error && <p>{t('sharedLibrary.missing', { folder })}</p>
            ) : (
              <>
                {mode === 'send' && !read.writable && (
                  <p className="field-error">{t('sharedLibrary.notHere', { name: folder })}</p>
                )}
                <div className="library-list">
                  {!rows.length && !templateRows.length && (
                    <p className="muted">
                      {t(mode === 'take' ? 'sharedLibrary.empty' : 'sharedLibrary.nothingOwn')}
                    </p>
                  )}
                  {list('styles')}
                  {list('variables')}
                  {templateRows.length > 0 && (
                    <section>
                      <h4>
                        {t('manage.tab.templates')}{' '}
                        <span className="muted">({templateRows.length})</span>
                      </h4>
                      {templateRows.map((r) => (
                        <div key={r.name} className={'library-row state-' + r.state}>
                          <span className="library-name">{r.name}</span>
                          <span className="library-state">
                            {t(`sharedLibrary.state.${mode}.${r.state}` as MessageKey)}
                          </span>
                          <button
                            className="library-template-action"
                            disabled={
                              busy || r.state === 'same' || (mode === 'send' && !read.writable)
                            }
                            aria-label={`${t(
                              mode === 'take'
                                ? 'sharedLibrary.takeTemplate'
                                : 'sharedLibrary.sendTemplate'
                            )} ${r.name}`}
                            onClick={() =>
                              mode === 'take'
                                ? onTakeTemplate(
                                    folder,
                                    r.name,
                                    read.library.templates[r.name].print
                                  )
                                : void sendTemplate(r.name)
                            }
                          >
                            {t(
                              mode === 'take'
                                ? 'sharedLibrary.takeTemplate'
                                : 'sharedLibrary.sendTemplate'
                            )}
                          </button>
                        </div>
                      ))}
                    </section>
                  )}
                </div>
                {mode === 'send' && images.length > 0 && (
                  <p className="muted small">
                    {t('sharedLibrary.images', { n: images.length, folder })}
                  </p>
                )}
              </>
            )}
          </>
        )}
        {error && <p className="field-error">{t(error)}</p>}
        {done && <p className="library-done">{done}</p>}
        <div className="dialog-buttons">
          <button onClick={onClose}>{t('dialog.close')}</button>
          {folders.length > 0 && (
            <button
              className="primary"
              disabled={busy || !picks.length || (mode === 'send' && !read?.writable)}
              onClick={() => void run()}
            >
              {t(mode === 'take' ? 'sharedLibrary.takeN' : 'sharedLibrary.sendN', {
                n: picks.length
              })}
            </button>
          )}
        </div>
      </div>
    </Dialog>
  )
}
