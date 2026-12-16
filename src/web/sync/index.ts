import type { SyncApi, SyncProgress, SyncSettings } from '../../shared/api'
import { DriveRemote } from '../../shared/sync/drive'
import { freeName } from '../../shared/sync/engine'
import {
  DEFAULT_SYNC_SETTINGS,
  SyncService,
  type SyncPhaseCallback
} from '../../shared/sync/service'
import { MANIFEST_FILE } from '../../shared/sync/types'
import { MessageError, msg } from '../../shared/messages'
import { mkdir, readFile, readdir, rm, writeFile } from '../shims/fs'
import { DATA_ROOT } from '../fs/roots'
import { WebLocalFs, readWebManifest } from './localFs'
import {
  accessToken,
  accountEmail,
  rememberEmail,
  signIn,
  signOut,
  signedIn,
  syncAvailable
} from './auth'

// StellaSync nell'app per tablet e telefono: le stesse funzioni dell'app per computer
// (src/main/sync), con il disco dell'app e l'accesso a Google del dispositivo.

const settingsFile = `${DATA_ROOT}/stellasync-settings.json`

export async function readSyncSettings(): Promise<SyncSettings> {
  try {
    const s = JSON.parse((await readFile(settingsFile, 'utf8')) as string) as Partial<SyncSettings>
    return { ...DEFAULT_SYNC_SETTINGS, ...s }
  } catch {
    return { ...DEFAULT_SYNC_SETTINGS }
  }
}

let drive: DriveRemote | null = null
const remote = (): DriveRemote => (drive ??= new DriveRemote({ token: accessToken }))

async function emptyFolder(parent: string, name: string): Promise<string> {
  await mkdir(parent, { recursive: true })
  const used = (await readdir(parent)) as string[]
  const folder = `${parent}/${freeName(name, used)}`
  await mkdir(folder)
  return folder
}

const service = new SyncService({
  remote,
  local: (folder) => new WebLocalFs(folder),
  settings: readSyncSettings,
  account: accountEmail,
  emptyFolder,
  dropManifest: (folder) => rm(`${folder}/${MANIFEST_FILE}`, { force: true })
})

const listeners = new Set<(p: SyncProgress) => void>()
const progress =
  (folder: string): SyncPhaseCallback =>
  (phase, done, total) => {
    for (const l of listeners) l({ folder, phase, done, total })
  }

/** Sincronizza quando l'app va in secondo piano, se il progetto si sincronizza */
export async function syncInBackground(folder: string | null): Promise<void> {
  if (!folder || !syncAvailable() || !(await readWebManifest(folder))) return
  if (!(await readSyncSettings()).onClose || !(await signedIn())) return
  await service.run(folder, progress(folder)).catch((e) => console.error(e))
}

export function createSyncApi(projectFolder: () => string | null): SyncApi {
  const opened = (): string => {
    const folder = projectFolder()
    if (!folder) throw new MessageError(msg('template.noProject'))
    return folder
  }
  return {
    status: async () => {
      const folder = projectFolder()
      const m = folder ? await readWebManifest(folder) : null
      const isIn = await signedIn()
      let email = await accountEmail()
      // collegato ma senza indirizzo (la lettura era fallita dopo l'accesso): lo si chiede di nuovo
      if (isIn && !email) {
        try {
          email = (await remote().about()).email
          await rememberEmail(email)
        } catch {
          // senza rete resta il punto interrogativo
        }
      }
      return {
        available: syncAvailable(),
        signedIn: isIn,
        email,
        project: m ? { name: m.name, lastSync: m.lastSync, lastBackup: m.lastBackup } : undefined
      }
    },
    signIn: async () => {
      await signIn()
      drive = null
      const me = await remote().about()
      await rememberEmail(me.email)
      return me.email
    },
    signOut: async () => {
      drive = null
      await signOut()
    },
    settings: readSyncSettings,
    saveSettings: async (s) => {
      await writeFile(settingsFile, JSON.stringify({ ...DEFAULT_SYNC_SETTINGS, ...s }, null, 1))
    },
    attach: (name) => {
      const folder = opened()
      return service.attach(folder, name, progress(folder))
    },
    run: () => {
      const folder = opened()
      return service.run(folder, progress(folder))
    },
    detach: async () => {
      const folder = projectFolder()
      if (folder) await rm(`${folder}/${MANIFEST_FILE}`, { force: true })
    },
    projects: () => service.projects(),
    copies: (folders) => service.copies(folders),
    download: (id, name, parent) => service.download(id, name, parent, progress),
    backups: () => service.backups(projectFolder()),
    restore: (id, name, parent) => service.restore(id, name, parent, progress),
    onProgress: (cb) => {
      listeners.add(cb)
      return () => listeners.delete(cb)
    }
  }
}
