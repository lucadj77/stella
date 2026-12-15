import { app, ipcMain, type WebContents } from 'electron'
import { mkdir, readFile, readdir, rm } from 'fs/promises'
import { join } from 'path'
import { exists, writeFileSafe } from '../fs'
import { MessageError, msg } from '../../shared/messages'
import type { SyncReport, SyncRemoteItem, SyncSettings, SyncStatus } from '../../shared/api'
import { DriveRemote } from '../../shared/sync/drive'
import {
  attachProject,
  freeName,
  listProjects,
  manifestForDownload,
  syncProject
} from '../../shared/sync/engine'
import { backupDue, listBackups, makeBackup } from '../../shared/sync/backups'
import { MANIFEST_FILE, MARKER_FILE } from '../../shared/sync/types'
import { NodeLocalFs, readManifest } from './localFs'
import {
  accessToken,
  accountEmail,
  rememberEmail,
  signIn,
  signOut,
  signedIn,
  syncAvailable
} from './auth'

// StellaSync sul computer: collega l'account, sincronizza i progetti scelti, scarica quelli che
// stanno su Drive, fa e ripristina le copie di sicurezza.

export const DEFAULT_SYNC_SETTINGS: SyncSettings = {
  onOpen: true,
  afterSave: true,
  everyMinutes: 0,
  onClose: true,
  backups: 'day',
  keep: 5
}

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
const remote = (): DriveRemote => (drive ??= new DriveRemote({ token: accessToken }))

/** La cartella è una copia tenuta da StellaSync (per esempio dentro Google Drive per computer) */
export async function insideStellaSync(folder: string): Promise<boolean> {
  return exists(join(folder, MARKER_FILE))
}

/** Rifiuta di aprire una copia di StellaSync: si lavora sul progetto originale */
export async function refuseStellaSyncCopy(folder: string): Promise<void> {
  if (await insideStellaSync(folder)) throw new MessageError(msg('sync.insideCopy'))
}

// una sola sincronizzazione per volta su ogni progetto
const running = new Map<string, Promise<SyncReport>>()

async function runSync(folder: string, sender?: WebContents): Promise<SyncReport> {
  const current = running.get(folder)
  if (current) return current
  const job = (async (): Promise<SyncReport> => {
    const local = new NodeLocalFs(folder)
    const manifest = await local.readManifest()
    if (!manifest) throw new MessageError(msg('sync.notSynced'))
    const send = (phase: 'sync' | 'backup', done: number, total: number): void => {
      if (sender && !sender.isDestroyed())
        sender.send('sync:progress', { folder, phase, done, total })
    }
    const r = await syncProject(local, remote(), manifest, {
      onProgress: (p) => send('sync', p.done, p.total)
    })
    const report: SyncReport = {
      uploaded: r.uploaded.length,
      downloaded: r.downloaded.length,
      removed: r.removedLocal.length,
      conflicts: r.conflicts,
      errors: r.errors,
      changedLocal: r.downloaded.length + r.removedLocal.length + r.conflicts.length > 0
    }
    const settings = await readSyncSettings()
    const now = new Date()
    if (!r.errors.length && backupDue(manifest.lastBackup, settings.backups, now)) {
      try {
        send('backup', 0, 1)
        const b = await makeBackup(remote(), manifest.folderId, manifest.name, settings.keep, now)
        manifest.lastBackup = now.toISOString()
        await local.writeManifest(manifest)
        report.backup = b.name
        send('backup', 1, 1)
      } catch (e) {
        report.errors.push(['backup', e instanceof Error ? e.message : String(e)])
      }
    }
    return report
  })()
  running.set(folder, job)
  try {
    return await job
  } finally {
    running.delete(folder)
  }
}

/** Sincronizza alla chiusura, se il progetto si sincronizza e l'impostazione lo chiede */
export async function syncOnClose(folder: string | null): Promise<void> {
  if (!folder || !(await readManifest(folder))) return
  if (!(await readSyncSettings()).onClose || !(await signedIn())) return
  await runSync(folder).catch((e) => console.error(e))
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
    const local = new NodeLocalFs(folder)
    if (!(await local.readManifest()))
      await attachProject(local, remote(), name, await accountEmail())
    return runSync(folder, event.sender)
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

  ipcMain.handle('sync:projects', async (): Promise<SyncRemoteItem[]> => listProjects(remote()))

  /** Scarica un progetto di StellaSync in una cartella nuova; restituisce la cartella */
  ipcMain.handle('sync:download', async (event, id: string, name: string, parent: string) => {
    const folder = await emptyFolder(parent, name)
    const local = new NodeLocalFs(folder)
    await local.writeManifest(manifestForDownload(id, name, await accountEmail()))
    const r = await runSync(folder, event.sender)
    if (r.errors.length) throw new Error(r.errors.map((e) => `${e[0]}: ${e[1]}`).join('\n'))
    return folder
  })

  ipcMain.handle('sync:backups', async (): Promise<SyncRemoteItem[]> => {
    const folder = projectFolder()
    const m = folder ? await readManifest(folder) : null
    return m ? listBackups(remote(), m.folderId) : []
  })

  /** Scarica una copia di sicurezza come progetto nuovo, non sincronizzato */
  ipcMain.handle('sync:restore', async (event, id: string, name: string, parent: string) => {
    const folder = await emptyFolder(parent, name)
    const local = new NodeLocalFs(folder)
    const m = manifestForDownload(id, name)
    const r = await syncProject(local, remote(), m, {
      onProgress: (p) => {
        if (!event.sender.isDestroyed())
          event.sender.send('sync:progress', {
            folder,
            phase: 'sync',
            done: p.done,
            total: p.total
          })
      }
    })
    await rm(join(folder, MANIFEST_FILE), { force: true })
    if (r.errors.length) throw new Error(r.errors.map((e) => `${e[0]}: ${e[1]}`).join('\n'))
    return folder
  })
}
