import { shell } from 'electron'
import { createHash } from 'crypto'
import { createReadStream } from 'fs'
import { mkdir, readFile, readdir, rm, stat } from 'fs/promises'
import { dirname, join } from 'path'
import { writeFileSafe } from '../fs'
import type { LocalFile, LocalFs, SyncManifest } from '../../shared/sync/types'
import { MANIFEST_FILE } from '../../shared/sync/types'

// Cartella del progetto sul computer, vista dal motore di StellaSync

/** Cartelle che non fanno parte del progetto */
const SKIP_DIRS = new Set(['.git', 'node_modules', '.stella-update'])

export class NodeLocalFs implements LocalFs {
  constructor(readonly folder: string) {}

  private full(path: string): string {
    const parts = path.split('/')
    if (parts.some((p) => p === '..' || p === '' || p === '.')) throw new Error(`bad path: ${path}`)
    return join(this.folder, ...parts)
  }

  async list(): Promise<Map<string, LocalFile>> {
    const out = new Map<string, LocalFile>()
    const walk = async (dir: string, prefix: string): Promise<void> => {
      for (const e of await readdir(dir, { withFileTypes: true })) {
        const path = prefix + e.name
        if (e.isDirectory()) {
          if (!SKIP_DIRS.has(e.name)) await walk(join(dir, e.name), path + '/')
        } else if (e.isFile()) {
          const s = await stat(join(dir, e.name))
          out.set(path, { size: s.size, mtime: Math.round(s.mtimeMs) })
        }
      }
    }
    await walk(this.folder, '')
    return out
  }

  hash(path: string): Promise<string> {
    return new Promise((resolve, reject) => {
      const h = createHash('md5')
      createReadStream(this.full(path))
        .on('data', (d) => h.update(d))
        .on('end', () => resolve(h.digest('hex')))
        .on('error', reject)
    })
  }

  async read(path: string): Promise<Uint8Array> {
    return new Uint8Array(await readFile(this.full(path)))
  }

  async write(path: string, data: Uint8Array): Promise<LocalFile> {
    const file = this.full(path)
    await mkdir(dirname(file), { recursive: true })
    await writeFileSafe(file, data)
    const s = await stat(file)
    return { size: s.size, mtime: Math.round(s.mtimeMs) }
  }

  async remove(path: string): Promise<void> {
    const file = this.full(path)
    // nel cestino del sistema, così un errore si recupera; se non si può, si cancella
    await shell.trashItem(file).catch(() => rm(file, { force: true }))
  }

  async readManifest(): Promise<SyncManifest | null> {
    return readManifest(this.folder)
  }

  async writeManifest(m: SyncManifest): Promise<void> {
    await writeFileSafe(join(this.folder, MANIFEST_FILE), JSON.stringify(m, null, 1))
  }
}

export async function readManifest(folder: string): Promise<SyncManifest | null> {
  try {
    const m = JSON.parse(await readFile(join(folder, MANIFEST_FILE), 'utf8')) as SyncManifest
    return m.version === 1 && m.folderId ? m : null
  } catch {
    return null
  }
}
