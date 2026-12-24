import { app, ipcMain, type WebContents } from 'electron'
import { mkdir, readFile, readdir, rm } from 'fs/promises'
import { join } from 'path'
import { exists, writeFileSafe } from '../fs'
import { MessageError, msg } from '../../shared/messages'
import type { SyncReport, SyncRemoteItem, SyncSettings, SyncStatus } from '../../shared/api'
import { DriveRemote } from '../../shared/sync/drive'
import { freeName } from '../../shared/sync/engine'
import {
  DEFAULT_SYNC_SETTINGS,
  SyncService,
  type SyncPhaseCallback,
  type SyncRunOptions
} from '../../shared/sync/service'
import { MANIFEST_FILE, MARKER_FILE } from '../../shared/sync/types'
import { NodeLocalFs, readManifest } from './localFs'
import { lockSync } from './lock'
import {
  accessToken,
  forgetAccessToken,
  accountEmail,
  rememberEmail,
  signIn,
  signOut,
  signedIn,
  syncAvailable
} from './auth'

// StellaSync sul computer: collega l'account, sincronizza i progetti scelti, scarica quelli che
// stanno su Drive, fa e ripristina le copie di sicurezza.

const settingsFile = (): string => join(app.getPath('userData'), 'stellasync-settings.json')

export async function readSyncSettings(): Promise<SyncSettings> {
  try {
    const s = JSON.parse(await readFile(settingsFile(), 'utf8')) as Partial<SyncSettings>
    return { ...DEFAULT_SYNC_SETTINGS, ...s }
  } catch {
    return { ...DEFAULT_SYNC_SETTINGS }
  }
}

let drive: DriveRemote | null = null
const remote = (): DriveRemote =>
  (drive ??= new DriveRemote({ token: accessToken, invalidate: forgetAccessToken }))

/** La cartella è una copia tenuta da StellaSync (per esempio dentro Google Drive per computer) */
export async function insideStellaSync(folder: string): Promise<boolean> {
  return exists(join(folder, MARKER_FILE))
}

/** Rifiuta di aprire una copia di StellaSync: si lavora sul progetto originale */
export async function refuseStellaSyncCopy(folder: string): Promise<void> {
  if (await insideStellaSync(folder)) throw new MessageError(msg('sync.insideCopy'))
}

const service = new SyncService({
  remote,
  local: (folder) => new NodeLocalFs(folder),
  settings: readSyncSettings,
  account: accountEmail,
  emptyFolder,
  dropManifest: (folder) => rm(join(folder, MANIFEST_FILE), { force: true }),
  lock: (folder) => lockSync(folder)
})

/** Avanzamento verso la finestra che ha chiesto */
function sendTo(sender?: WebContents): (folder: string) => SyncPhaseCallback {
  return (folder) => (phase, done, total) => {
    if (sender && !sender.isDestroyed())
      sender.send('sync:progress', { folder, phase, done, total })
  }
}

const runSync = (folder: string, sender?: WebContents): Promise<SyncReport> =>
  service.run(folder, sendTo(sender)(folder))

/** Sincronizza alla chiusura, se il progetto si sincronizza e l'impostazione lo chiede */
export async function syncOnClose(folder: string | null): Promise<void> {
  if (!folder || !(await readManifest(folder))) return
  if (!(await readSyncSettings()).onClose || !(await signedIn())) return
  await runSync(folder).catch((e) => console.error(e))
}

/**
 * Sincronizza senza finestra (comando stella sync): come Sincronizza ora, copia di sicurezza
 * compresa; gli errori arrivano a chi chiama
 */
export function syncFolder(
  folder: string,
  progress?: SyncPhaseCallback,
  options?: SyncRunOptions
): Promise<SyncReport> {
  return service.run(folder, progress, options)
}

async function emptyFolder(parent: string, name: string): Promise<string> {
  await mkdir(parent, { recursive: true })
  const used = await readdir(parent)
  const folder = join(parent, freeName(name, used))
  await mkdir(folder)
  return folder
}

export function registerSyncIpc(projectFolder: () => string | null): void {
  ipcMain.handle('sync:status', async (): Promise<SyncStatus> => {
    const folder = projectFolder()
    const m = folder ? await readManifest(folder) : null
    return {
      available: syncAvailable(),
      signedIn: await signedIn(),
      email: await accountEmail(),
      project: m ? { name: m.name, lastSync: m.lastSync, lastBackup: m.lastBackup } : undefined
    }
  })

  ipcMain.handle('sync:sign-in', async (_, page: { ok: string; fail: string }) => {
    await signIn(page)
    drive = null
    const me = await remote().about()
    await rememberEmail(me.email)
    return me.email
  })

  ipcMain.handle('sync:sign-out', async () => {
    drive = null
    await signOut()
  })

  ipcMain.handle('sync:settings', () => readSyncSettings())
  ipcMain.handle('sync:save-settings', async (_, s: SyncSettings) => {
    await writeFileSafe(settingsFile(), JSON.stringify({ ...DEFAULT_SYNC_SETTINGS, ...s }, null, 1))
  })

  /** Il progetto aperto comincia a sincronizzarsi: cartella nuova in StellaSync e primo invio */
  ipcMain.handle('sync:attach', async (event, name: string) => {
    const folder = projectFolder()
    if (!folder) throw new MessageError(msg('template.noProject'))
    return service.attach(folder, name, sendTo(event.sender)(folder))
  })

  ipcMain.handle('sync:run', (event) => {
    const folder = projectFolder()
    if (!folder) throw new MessageError(msg('template.noProject'))
    return runSync(folder, event.sender)
  })

  /** Smette di sincronizzare: la copia su Drive resta, il computer dimentica il collegamento */
  ipcMain.handle('sync:detach', async () => {
    const folder = projectFolder()
    if (folder) await rm(join(folder, MANIFEST_FILE), { force: true })
  })

  ipcMain.handle('sync:projects', (): Promise<SyncRemoteItem[]> => service.projects())

  ipcMain.handle('sync:copies', (_, folders: string[]) => service.copies(folders))

  ipcMain.handle('sync:download', (event, id: string, name: string, parent: string) =>
    service.download(id, name, parent, sendTo(event.sender))
  )

  ipcMain.handle('sync:backups', (): Promise<SyncRemoteItem[]> => service.backups(projectFolder()))

  ipcMain.handle('sync:restore', (event, id: string, name: string, parent: string) =>
    service.restore(id, name, parent, sendTo(event.sender))
  )
}
