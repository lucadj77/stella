import { useEffect, useState } from 'react'
import type { SyncRemoteItem, SyncLocalCopy, SyncSettings } from '../../../shared/api'
import { messageFromError, type Message } from '../../../shared/messages'
import { confirmKey } from '../components/confirm'
import NumInput from '../components/NumInput'
import { Dialog } from '../editor/dialogs'
import { SyncIcon } from '../components/icons'
import { useI18n } from '../i18n/context'
import type { StellaSync } from './useStellaSync'

// Finestra di StellaSync: account Google, questo progetto, quando sincronizzare, copie di sicurezza

const EVERY = [0, 5, 15, 30, 60]

export function SyncReportView({ sync }: { sync: StellaSync }): React.JSX.Element | null {
  const { t } = useI18n()
  const { busy, progress, report, error } = sync
  if (busy)
    return (
      <p className="muted sync-working">
        {progress?.phase === 'backup'
          ? t('sync.backingUp')
          : t('sync.working', { done: progress?.done ?? 0, total: progress?.total ?? 0 })}
      </p>
    )
  if (error) return <div className="banner error">{t(error)}</div>
  if (!report) return null
  const moved = report.uploaded + report.downloaded + report.removed
  return (
    <div className="sync-report">
      <p>
        {moved
          ? t('sync.done', { up: report.uploaded, down: report.downloaded + report.removed })
          : t('sync.upToDate')}
        {report.backup ? ` ${t('sync.backupMade', { name: report.backup })}` : ''}
      </p>
      {report.conflicts.length > 0 && (
        <div className="banner warning">
          {t('sync.conflicts')}
          <ul>
            {report.conflicts.map(([file, copy]) => (
              <li key={file}>
                {file} → {copy}
              </li>
            ))}
          </ul>
        </div>
      )}
      {report.errors.length > 0 && (
        <div className="banner error">
          {t('sync.errors')}
          <ul>
            {report.errors.map(([file, why]) => (
              <li key={file}>
                {file}: {why}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}

/** Collega l'account Google, con il messaggio della pagina che si apre nel browser */
function useSignIn(sync: StellaSync): {
  signingIn: boolean
  signInError: Message | null
  signIn(): Promise<void>
} {
  const { t } = useI18n()
  const [signingIn, setSigningIn] = useState(false)
  const [signInError, setError] = useState<Message | null>(null)
  const signIn = async (): Promise<void> => {
    setSigningIn(true)
    setError(null)
    try {
      await window.api.sync!.signIn({ ok: t('sync.browserOk'), fail: t('sync.browserFail') })
      await sync.refresh()
    } catch (e) {
      setError(messageFromError(e))
    } finally {
      setSigningIn(false)
    }
  }
  return { signingIn, signInError, signIn }
}

export function AccountBox({ sync }: { sync: StellaSync }): React.JSX.Element {
  const { t } = useI18n()
  const { signingIn, signInError, signIn } = useSignIn(sync)
  const status = sync.status
  if (status && !status.available) return <p className="muted">{t('sync.unavailable')}</p>
  return (
    <div className="sync-account">
      {status?.signedIn ? (
        <>
          <span>{t('sync.account', { email: status.email ?? '?' })}</span>
          <button
            disabled={sync.busy}
            onClick={async () => {
              if (!(await confirmKey(t, 'sync.disconnectConfirm'))) return
              await window.api.sync!.signOut()
              await sync.refresh()
            }}
          >
            {t('sync.disconnect')}
          </button>
        </>
      ) : (
        <>
          <button className="primary" disabled={signingIn || !status} onClick={signIn}>
            {t('sync.connect')}
          </button>
          {signingIn && <span className="muted">{t('sync.connecting')}</span>}
        </>
      )}
      {signInError && <div className="banner error">{t(signInError)}</div>}
      {/* sul Mac l'accesso a Google sta nel Portachiavi: macOS chiede la password del Mac
          la prima volta e dopo alcuni aggiornamenti di Stella, ed è meglio saperlo prima */}
      {KEYCHAIN_NOTE && <p className="muted small sync-keychain">{t('sync.keychainNote')}</p>}
    </div>
  )
}

// solo nell'app per Mac: nella versione web e su iPad l'accesso non passa dal Portachiavi di macOS
const KEYCHAIN_NOTE =
  !window.api.isWeb && typeof navigator !== 'undefined' && /Mac/.test(navigator.platform)

/** Versione web in un normale browser (non l'app per tablet e telefono) */
const BROWSER = window.api.isWeb && !window.api.mobileApp
/** Lo spazio privato del sito, dove il browser tiene i progetti scaricati (src/web/fs/roots.ts) */
const BROWSER_SPACE = '/Stella'
/** Il browser apre le cartelle del computer (Chrome, Edge, Opera) */
const FOLDERS = typeof window !== 'undefined' && 'showDirectoryPicker' in window

/**
 * «Esci e cancella tutto», solo nel browser: per chi usa Stella su un computer non suo. Prima
 * sincronizza il progetto aperto, se è collegato, poi scollega Google e cancella i dati del sito.
 */
function WipeBox({
  sync,
  dirty,
  save
}: {
  sync: StellaSync
  dirty: boolean
  save(): Promise<boolean>
}): React.JSX.Element | null {
  const { t } = useI18n()
  const [wiping, setWiping] = useState(false)
  const api = window.api.sync
  if (!api?.wipe) return null
  const go = async (): Promise<void> => {
    const lost = (await api.unsyncedInBrowser?.().catch(() => [])) ?? []
    const ok = await confirmKey(
      t,
      'sync.wipeConfirm',
      { lost: lost.length ? t('sync.wipeLost', { names: lost.join(', ') }) : '' },
      { danger: true }
    )
    if (!ok) return
    setWiping(true)
    try {
      if (sync.status?.signedIn && sync.status.project) {
        let synced = true
        try {
          if (dirty && !(await save())) synced = false
          else await api.run()
        } catch {
          synced = false
        }
        if (!synced && !(await confirmKey(t, 'sync.wipeSyncFailed', undefined, { danger: true })))
          return
      }
      await api.wipe!()
      // la pagina riparte vuota, senza ricreare nulla
      location.replace(location.pathname + '?wiped')
    } finally {
      setWiping(false)
    }
  }
  return (
    <div className="sync-wipe">
      <button
        className="danger"
        disabled={wiping || sync.busy}
        title={t('sync.wipeHint')}
        onClick={go}
      >
        {t('sync.wipe')}
      </button>
      {wiping && <span className="muted small">{t('sync.wiping')}</span>}
      <p className="muted small">{t('sync.wipeHint')}.</p>
    </div>
  )
}

/** Cartella dove scaricare un progetto, con il tasto per cambiarla */
function useParentFolder(): [string, React.JSX.Element] {
  const { t } = useI18n()
  const [parent, setParent] = useState('')
  useEffect(() => {
    // nel browser, senza una cartella scelta, si scarica nello spazio del sito
    void window.api
      .defaultProjectsFolder()
      .then((f) => setParent(f || (BROWSER ? BROWSER_SPACE : '')))
  }, [])
  return [
    parent,
    <div className="sync-parent" key="parent">
      <span className="muted small">
        {BROWSER && parent === BROWSER_SPACE ? t('sync.browserSpace') : parent}
      </span>
      {(!BROWSER || FOLDERS) && (
        <button
          className="small"
          onClick={async () => {
            const f = await window.api.chooseFolder(parent)
            if (f) setParent(f)
          }}
        >
          {t('sync.changeFolder')}
        </button>
      )}
    </div>
  ]
}

export default function SyncDialog({
  sync,
  projectName,
  dirty,
  save,
  onOpenProject,
  onDriveProjects,
  onClose
}: {
  sync: StellaSync
  /** apre l'elenco dei progetti su Drive */
  onDriveProjects(): void
  /** nome del progetto aperto, se ce n'è uno */
  projectName?: string
  dirty: boolean
  save(): Promise<boolean>
  onOpenProject(folder: string): void
  onClose(): void
}): React.JSX.Element {
  const { t, lang } = useI18n()
  const { status, settings } = sync
  const [backups, setBackups] = useState<SyncRemoteItem[] | null>(null)
  const [restoring, setRestoring] = useState(false)
  const [restoreError, setRestoreError] = useState<Message | null>(null)
  const [parent, parentBox] = useParentFolder()
  const synced = status?.project
  const when = (iso?: string): string =>
    iso ? new Date(iso).toLocaleString(lang) : t('sync.never')

  useEffect(() => {
    if (!synced || !status?.signedIn) return
    window.api.sync!.backups().then(setBackups, () => setBackups([]))
  }, [synced, status?.signedIn, sync.report])

  const set = (patch: Partial<SyncSettings>): void => {
    if (settings) void sync.saveSettings({ ...settings, ...patch })
  }
  const saveThen = async (work: () => Promise<void>): Promise<void> => {
    if (dirty && !(await save())) return
    await work()
  }
  const restore = async (b: SyncRemoteItem): Promise<void> => {
    setRestoring(true)
    setRestoreError(null)
    try {
      const name = t('sync.restoreName', { name: synced?.name ?? projectName ?? '', date: b.name })
      const folder = await window.api.sync!.restore(b.id, name, parent)
      onClose()
      onOpenProject(folder)
    } catch (e) {
      setRestoreError(messageFromError(e))
    } finally {
      setRestoring(false)
    }
  }

  return (
    <Dialog title="StellaSync" onClose={onClose} guide="stellasync">
      <div className="sync-dialog">
        <p className="sync-intro">{t('sync.intro')}</p>
        <AccountBox sync={sync} />
        {status?.signedIn && (
          <div className="sync-actions">
            <button title={t('sync.driveProjectsHint')} onClick={onDriveProjects}>
              <SyncIcon /> {t('sync.driveProjects')}…
            </button>
          </div>
        )}
        {status?.signedIn && projectName && (
          <fieldset>
            <legend>{t('sync.project')}</legend>
            {synced ? (
              <>
                <p>
                  {t('sync.synced', { name: synced.name })}
                  <br />
                  <span className="muted small">
                    {t('sync.lastSync', { when: when(synced.lastSync) })}
                  </span>
                </p>
                <div className="sync-actions">
                  <button
                    className="primary"
                    disabled={sync.busy}
                    onClick={() => saveThen(sync.run)}
                  >
                    <SyncIcon /> {dirty ? t('sync.saveAndSync') : t('sync.now')}
                  </button>
                  <button
                    disabled={sync.busy}
                    onClick={async () => {
                      if (!(await confirmKey(t, 'sync.detachConfirm', { name: synced.name })))
                        return
                      await window.api.sync!.detach()
                      sync.clearReport()
                      await sync.refresh()
                    }}
                  >
                    {t('sync.detach')}
                  </button>
                </div>
              </>
            ) : (
              <>
                <p className="muted">{t('sync.attachHint')}</p>
                <div className="sync-actions">
                  <button
                    className="primary"
                    disabled={sync.busy}
                    onClick={() => saveThen(() => sync.attach(projectName))}
                  >
                    {dirty ? t('sync.saveAndAttach') : t('sync.attach')}
                  </button>
                </div>
              </>
            )}
            <SyncReportView sync={sync} />
          </fieldset>
        )}
        {status?.signedIn && settings && (
          <fieldset className="sync-settings">
            <legend>{t('sync.when')}</legend>
            <label className="check">
              <input
                type="checkbox"
                checked={settings.onOpen}
                onChange={(e) => set({ onOpen: e.target.checked })}
              />
              {t('sync.onOpen')}
            </label>
            <label className="check">
              <input
                type="checkbox"
                checked={settings.afterSave}
                onChange={(e) => set({ afterSave: e.target.checked })}
              />
              {t('sync.afterSave')}
            </label>
            <label className="check">
              <input
                type="checkbox"
                checked={settings.onClose}
                onChange={(e) => set({ onClose: e.target.checked })}
              />
              {t('sync.onClose')}
            </label>
            <label>
              {t('sync.every')}{' '}
              <select
                value={settings.everyMinutes}
                onChange={(e) => set({ everyMinutes: Number(e.target.value) })}
              >
                {EVERY.map((n) => (
                  <option key={n} value={n}>
                    {n ? t('sync.everyMinutes', { n }) : t('sync.everyNever')}
                  </option>
                ))}
              </select>
            </label>
            <p className="muted small">{t('sync.manualOnly')}</p>
          </fieldset>
        )}
        {status?.signedIn && settings && (
          <fieldset className="sync-settings">
            <legend>{t('sync.backups')}</legend>
            <label>
              {t('sync.backupsEvery')}{' '}
              <select
                value={settings.backups}
                onChange={(e) => set({ backups: e.target.value as SyncSettings['backups'] })}
              >
                <option value="day">{t('sync.backups.day')}</option>
                <option value="week">{t('sync.backups.week')}</option>
                <option value="off">{t('sync.backups.off')}</option>
              </select>
            </label>
            <label>
              {t('sync.backupsKeep')}{' '}
              <NumInput
                min={1}
                max={50}
                value={settings.keep}
                disabled={settings.backups === 'off'}
                onChange={(e) => {
                  const keep = Math.round(Number(e.target.value))
                  if (keep >= 1) set({ keep })
                }}
              />
            </label>
            {synced && (
              <>
                <h4>{t('sync.backupsList')}</h4>
                {backups === null ? (
                  <p className="muted">{t('app.loading')}</p>
                ) : backups.length ? (
                  <>
                    <ul className="sync-backups">
                      {backups.map((b) => (
                        <li key={b.id}>
                          <span>{b.name}</span>
                          <button disabled={restoring} onClick={() => restore(b)}>
                            {t('sync.restore')}
                          </button>
                        </li>
                      ))}
                    </ul>
                    {parentBox}
                  </>
                ) : (
                  <p className="muted">{t('sync.backupsNone')}</p>
                )}
                {restoring && <p className="muted">{t('sync.downloading')}</p>}
                {restoreError && <div className="banner error">{t(restoreError)}</div>}
              </>
            )}
          </fieldset>
        )}
        <WipeBox sync={sync} dirty={dirty} save={save} />
      </div>
    </Dialog>
  )
}

/** Progetti in StellaSync, da scaricare su questo computer */
export function DriveProjectsDialog({
  sync,
  onOpenProject,
  onClose
}: {
  sync: StellaSync
  onOpenProject(folder: string): void
  onClose(): void
}): React.JSX.Element {
  const { t, lang } = useI18n()
  const [items, setItems] = useState<SyncRemoteItem[] | null>(null)
  const [error, setError] = useState<Message | null>(null)
  const [working, setWorking] = useState<string | null>(null)
  const [parent, parentBox] = useParentFolder()
  const signedIn = !!sync.status?.signedIn

  // i progetti già su questo dispositivo: si aprono invece di scaricarli di nuovo
  const [copies, setCopies] = useState<Map<string, SyncLocalCopy> | null>(null)
  useEffect(() => {
    if (!signedIn) return
    window.api.sync!.projects().then(setItems, (e) => setError(messageFromError(e)))
    window.api
      .recentProjects()
      .then((r) => window.api.sync!.copies(r.filter((p) => !p.missing).map((p) => p.folder)))
      .then(
        (list) => {
          const m = new Map<string, SyncLocalCopy>()
          for (const c of list) if (!m.has(c.id)) m.set(c.id, c)
          setCopies(m)
        },
        () => setCopies(new Map())
      )
  }, [signedIn])

  const open = (c: SyncLocalCopy): void => {
    onClose()
    onOpenProject(c.folder)
  }

  const download = async (p: SyncRemoteItem): Promise<void> => {
    setWorking(p.id)
    setError(null)
    try {
      const folder = await window.api.sync!.download(p.id, p.name, parent)
      onClose()
      onOpenProject(folder)
    } catch (e) {
      setError(messageFromError(e))
    } finally {
      setWorking(null)
    }
  }

  return (
    <Dialog title={t('sync.driveProjects')} onClose={onClose} guide="stellasync">
      <div className="sync-dialog">
        <p className="sync-intro">{t('sync.driveProjectsIntro')}</p>
        <AccountBox sync={sync} />
        {error && <div className="banner error">{t(error)}</div>}
        {signedIn &&
          (items === null ? (
            <p className="muted">{t('app.loading')}</p>
          ) : items.length ? (
            <>
              <ul className="sync-backups">
                {items.map((p) => {
                  const c = copies?.get(p.id)
                  return (
                    <li key={p.id}>
                      <span>
                        {p.name}
                        <span className="muted small">
                          {' '}
                          · {new Date(p.modified).toLocaleDateString(lang)}
                        </span>
                        {copies === null ? (
                          <span className="muted small sync-copy">{t('sync.copyChecking')}</span>
                        ) : (
                          c && (
                            <span
                              className={'small sync-copy' + (c.state === 'same' ? ' muted' : '')}
                            >
                              {t(c.state ? `sync.copy.${c.state}` : 'sync.copy.unknown')}
                            </span>
                          )
                        )}
                      </span>
                      {c ? (
                        <span className="sync-copy-actions">
                          <button className="primary" disabled={!!working} onClick={() => open(c)}>
                            {t('sync.openCopy')}
                          </button>
                          <button
                            className="small"
                            title={t('sync.downloadAgainHint')}
                            disabled={!!working || !parent}
                            onClick={() => download(p)}
                          >
                            {t('sync.downloadAgain')}
                          </button>
                        </span>
                      ) : (
                        <button
                          className="primary"
                          disabled={!!working || !parent || copies === null}
                          onClick={() => download(p)}
                        >
                          {t('sync.download')}
                        </button>
                      )}
                    </li>
                  )
                })}
              </ul>
              <p className="muted small">{t('sync.downloadTo')}</p>
              {parentBox}
              {working && (
                <p className="muted">
                  {sync.progress
                    ? t('sync.working', { done: sync.progress.done, total: sync.progress.total })
                    : t('sync.downloading')}
                </p>
              )}
            </>
          ) : (
            <p className="muted">{t('sync.driveProjectsNone')}</p>
          ))}
      </div>
    </Dialog>
  )
}

/** Riga di StellaSync nella Panoramica: stato, Sincronizza ora, apertura della finestra */
export function SyncLine({
  sync,
  dirty,
  save,
  onOpen
}: {
  sync: StellaSync
  dirty: boolean
  save(): Promise<boolean>
  onOpen(): void
}): React.JSX.Element | null {
  const { t, lang } = useI18n()
  const { status, busy, report, error, progress } = sync
  if (!status?.available) return null
  const synced = status.signedIn ? status.project : undefined
  const when = synced?.lastSync
    ? new Date(synced.lastSync).toLocaleString(lang, { dateStyle: 'short', timeStyle: 'short' })
    : t('sync.never')
  const problems = (report?.conflicts.length ?? 0) + (report?.errors.length ?? 0)
  return (
    <div className={'sync-line' + (synced ? ' on' : '')}>
      <span className="sync-line-state">
        {synced ? t('sync.home.synced', { when }) : t('sync.home.off')}
      </span>
      {busy ? (
        <span className="muted small">
          {progress?.phase === 'backup'
            ? t('sync.backingUp')
            : t('sync.working', { done: progress?.done ?? 0, total: progress?.total ?? 0 })}
        </span>
      ) : error ? (
        <span className="sync-line-problem">{t(error)}</span>
      ) : problems ? (
        <button className="link sync-line-problem" onClick={onOpen}>
          {t('sync.conflicts').replace(/:$/, '')}
        </button>
      ) : report?.changedLocal ? (
        <span className="muted small">{t('sync.home.reloaded')}</span>
      ) : null}
      {synced && (
        <button
          className="small"
          disabled={busy}
          onClick={async () => {
            if (dirty && !(await save())) return
            await sync.run()
          }}
        >
          <SyncIcon /> {dirty ? t('sync.saveAndSync') : t('sync.now')}
        </button>
      )}
      <button className="small" onClick={onOpen} title={t('sync.menuHint')}>
        <SyncIcon /> {t('sync.menu')}
      </button>
    </div>
  )
}
