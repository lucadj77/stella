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
import { APP_ROOT, DATA_ROOT } from '../fs/roots'
import { closeDb } from '../fs/idb'
import { Capacitor } from '@capacitor/core'
import { WebLocalFs, readWebManifest } from './localFs'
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

// StellaSync nell'app per tablet e telefono e nella versione web: le stesse funzioni dell'app per
// computer (src/main/sync), con il disco dell'app (o lo spazio del sito) e l'accesso a Google
// del dispositivo (o del browser, senza token salvati).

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
const remote = (): DriveRemote =>
  (drive ??= new DriveRemote({ token: accessToken, invalidate: forgetAccessToken }))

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
    download: async (id, name, parent) => {
      keepSpace()
      return service.download(id, name, parent || APP_ROOT, progress)
    },
    backups: () => service.backups(projectFolder()),
    restore: async (id, name, parent) => {
      keepSpace()
      return service.restore(id, name, parent || APP_ROOT, progress)
    },
    onProgress: (cb) => {
      listeners.add(cb)
      return () => listeners.delete(cb)
    },
    ...(Capacitor.isNativePlatform() ? {} : { unsyncedInBrowser, wipe })
  }
}

/** Chiede al browser di non svuotare da solo lo spazio del sito quando il disco si riempie */
function keepSpace(): void {
  void navigator.storage?.persist?.().catch(() => undefined)
}

/** Progetti nello spazio del sito che non sono collegati a StellaSync */
async function unsyncedInBrowser(): Promise<string[]> {
  let names: string[]
  try {
    names = (await readdir(APP_ROOT)) as string[]
  } catch {
    return []
  }
  const out: string[] = []
  for (const n of names) {
    if (n.startsWith('.')) continue
    if (!(await readWebManifest(`${APP_ROOT}/${n}`).catch(() => null))) out.push(n)
  }
  return out
}

/**
 * «Esci e cancella tutto»: ritira il permesso di Google e cancella lo spazio del sito, il database
 * (cartelle autorizzate, recenti, miniature) e le impostazioni salvate. Le cartelle del computer
 * scelte in Chrome non si toccano: il sito perde solo il permesso di aprirle.
 */
async function wipe(): Promise<void> {
  drive = null
  await signOut().catch((e) => console.error(e))
  try {
    const space = await navigator.storage.getDirectory()
    const names: string[] = []
    for await (const name of (space as unknown as { keys(): AsyncIterable<string> }).keys())
      names.push(name)
    for (const name of names) await space.removeEntry(name, { recursive: true })
  } catch (e) {
    console.error(e)
  }
  await closeDb()
  const dbs = (await indexedDB.databases?.().catch(() => null)) ?? [{ name: 'stella' }]
  await Promise.all(
    dbs.map(
      ({ name }) =>
        new Promise<void>((resolve) => {
          if (!name) return resolve()
          const req = indexedDB.deleteDatabase(name)
          req.onsuccess = req.onerror = req.onblocked = () => resolve()
        })
    )
  )
  try {
    localStorage.clear()
    sessionStorage.clear()
  } catch {
    // archivi non disponibili
  }
  if ('caches' in window)
    for (const k of await caches.keys().catch(() => [])) await caches.delete(k).catch(() => false)
}
