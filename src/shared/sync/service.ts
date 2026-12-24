import type { SyncLocalCopy, SyncReport, SyncRemoteItem, SyncSettings } from '../api'
import type { DriveRemote } from './drive'
import {
  attachProject,
  compareProject,
  listProjects,
  manifestForDownload,
  syncProject
} from './engine'
import { backupDue, listBackups, makeBackup } from './backups'
import type { LocalFs } from './types'
import { MessageError, msg } from '../messages'

// StellaSync uguale su ogni dispositivo: sincronizzare, scaricare, fare e ripristinare le copie.
// Chi lo usa (computer, tablet, telefono) dà il disco, Google e dove tenere le impostazioni.

export const DEFAULT_SYNC_SETTINGS: SyncSettings = {
  onOpen: true,
  afterSave: true,
  everyMinutes: 0,
  onClose: true,
  backups: 'day',
  keep: 5,
  allFolders: false
}

export type SyncPhaseCallback = (phase: 'sync' | 'backup', done: number, total: number) => void

export interface SyncHost {
  remote(): DriveRemote
  local(folder: string): LocalFs
  settings(): Promise<SyncSettings>
  account(): Promise<string | undefined>
  /** crea una cartella vuota con un nome libero dentro parent e la restituisce */
  emptyFolder(parent: string, name: string): Promise<string>
  /** toglie il registro della sincronizzazione dalla cartella */
  dropManifest(folder: string): Promise<void>
  /**
   * Blocco fra processi (app e comando stella sync sullo stesso computer): aspetta chi sta
   * sincronizzando il progetto e restituisce la funzione che lascia il blocco
   */
  lock?(folder: string): Promise<() => Promise<void>>
}

export interface SyncRunOptions {
  /** niente copia di sicurezza questa volta, anche se è ora (stella sync --no-backup) */
  skipBackup?: boolean
}

export class SyncService {
  // una sola sincronizzazione per volta su ogni progetto
  private readonly running = new Map<string, Promise<SyncReport>>()
  constructor(private readonly host: SyncHost) {}

  run(folder: string, progress?: SyncPhaseCallback, options?: SyncRunOptions): Promise<SyncReport> {
    const current = this.running.get(folder)
    if (current) return current
    const job = this.job(folder, progress, options)
    this.running.set(folder, job)
    return job.finally(() => this.running.delete(folder))
  }

  private async job(
    folder: string,
    send?: SyncPhaseCallback,
    options?: SyncRunOptions
  ): Promise<SyncReport> {
    const unlock = await this.host.lock?.(folder)
    try {
      return await this.locked(folder, send, options)
    } finally {
      await unlock?.().catch(() => undefined)
    }
  }

  private async locked(
    folder: string,
    send?: SyncPhaseCallback,
    options?: SyncRunOptions
  ): Promise<SyncReport> {
    const { host } = this
    const local = host.local(folder)
    const manifest = await local.readManifest()
    if (!manifest) throw new MessageError(msg('sync.notSynced'))
    const settings = await host.settings()
    const r = await syncProject(local, host.remote(), manifest, {
      onProgress: (p) => send?.('sync', p.done, p.total),
      allFolders: settings.allFolders
    })
    const report: SyncReport = {
      uploaded: r.uploaded.length,
      downloaded: r.downloaded.length,
      removed: r.removedLocal.length,
      conflicts: r.conflicts,
      errors: r.errors,
      changedLocal: r.downloaded.length + r.removedLocal.length + r.conflicts.length > 0
    }
    const now = new Date()
    if (
      !r.errors.length &&
      !options?.skipBackup &&
      backupDue(manifest.lastBackup, settings.backups, now)
    ) {
      try {
        send?.('backup', 0, 1)
        const b = await makeBackup(
          host.remote(),
          manifest.folderId,
          manifest.name,
          settings.keep,
          now,
          (done, total) => send?.('backup', done, total),
          settings.allFolders
        )
        manifest.lastBackup = now.toISOString()
        await local.writeManifest(manifest)
        report.backup = b.name
      } catch (e) {
        report.errors.push(['backup', e instanceof Error ? e.message : String(e)])
      }
    }
    return report
  }

  /** Il progetto comincia a sincronizzarsi: cartella nuova in StellaSync e primo invio */
  async attach(folder: string, name: string, progress?: SyncPhaseCallback): Promise<SyncReport> {
    const local = this.host.local(folder)
    if (!(await local.readManifest()))
      await attachProject(local, this.host.remote(), name, await this.host.account())
    return this.run(folder, progress)
  }

  projects(): Promise<SyncRemoteItem[]> {
    return listProjects(this.host.remote())
  }

  /** Le cartelle che sono progetti di StellaSync, con il confronto con Drive */
  async copies(folders: string[]): Promise<SyncLocalCopy[]> {
    const out: SyncLocalCopy[] = []
    const { allFolders } = await this.host.settings()
    for (const folder of folders) {
      const local = this.host.local(folder)
      const m = await local.readManifest().catch(() => null)
      if (!m) continue
      let state: SyncLocalCopy['state'] = null
      try {
        state = await compareProject(local, this.host.remote(), m, allFolders)
      } catch {
        // senza rete o cartella cancellata su Drive: si sa solo che il progetto c'è
      }
      out.push({ id: m.folderId, folder, state })
    }
    return out
  }

  /** Scarica un progetto di StellaSync in una cartella nuova; restituisce la cartella */
  async download(
    id: string,
    name: string,
    parent: string,
    progress?: (folder: string) => SyncPhaseCallback
  ): Promise<string> {
    const folder = await this.host.emptyFolder(parent, name)
    const local = this.host.local(folder)
    await local.writeManifest(manifestForDownload(id, name, await this.host.account()))
    const r = await this.run(folder, progress?.(folder))
    if (r.errors.length) throw new Error(r.errors.map((e) => `${e[0]}: ${e[1]}`).join('\n'))
    return folder
  }

  async backups(folder: string | null): Promise<SyncRemoteItem[]> {
    const m = folder ? await this.host.local(folder).readManifest() : null
    return m ? listBackups(this.host.remote(), m.folderId) : []
  }

  /** Scarica una copia di sicurezza come progetto nuovo, non sincronizzato */
  async restore(
    id: string,
    name: string,
    parent: string,
    progress?: (folder: string) => SyncPhaseCallback
  ): Promise<string> {
    const folder = await this.host.emptyFolder(parent, name)
    const send = progress?.(folder)
    const r = await syncProject(
      this.host.local(folder),
      this.host.remote(),
      manifestForDownload(id, name),
      {
        onProgress: (p) => send?.('sync', p.done, p.total),
        // una copia fatta con «Anche le altre cartelle» torna intera
        allFolders: true
      }
    )
    await this.host.dropManifest(folder)
    if (r.errors.length) throw new Error(r.errors.map((e) => `${e[0]}: ${e[1]}`).join('\n'))
    return folder
  }
}
