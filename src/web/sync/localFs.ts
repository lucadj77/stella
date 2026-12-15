import { mkdir, readFile, readdir, rm, stat, writeFile } from '../shims/fs'
import { rootOf } from '../fs/roots'
import { NativeFolder } from '../fs/native'
import { md5Hex } from '../../shared/sync/md5'
import type { LocalFile, LocalFs, SyncManifest } from '../../shared/sync/types'
import { MANIFEST_FILE } from '../../shared/sync/types'

// Cartella del progetto nell'app per tablet e telefono (e nel browser), vista dal motore di
// StellaSync. Passa da shims/fs.ts come il resto del codice del progetto.

const SKIP_DIRS = new Set(['.git', 'node_modules'])

export class WebLocalFs implements LocalFs {
  constructor(readonly folder: string) {}

  private full(path: string): string {
    const parts = path.split('/')
    if (parts.some((p) => p === '..' || p === '' || p === '.')) throw new Error(`bad path: ${path}`)
    return `${this.folder}/${path}`
  }

  async list(): Promise<Map<string, LocalFile>> {
    const out = new Map<string, LocalFile>()
    const walk = async (dir: string, prefix: string): Promise<void> => {
      // nell'app la cartella dà dimensione e data di ogni voce senza leggere i file
      let handle: unknown
      try {
        const { handle: root, parts } = rootOf(dir)
        handle = root
        for (const p of parts) handle = await (handle as NativeFolder).getDirectoryHandle(p)
      } catch {
        handle = null
      }
      if (handle instanceof NativeFolder) {
        for (const e of await handle.list()) {
          const path = prefix + e.name
          if (e.dir) {
            if (!SKIP_DIRS.has(e.name)) await walk(`${dir}/${e.name}`, path + '/')
          } else out.set(path, { size: e.size, mtime: Math.round(e.mtime) })
        }
        return
      }
      const entries = (await readdir(dir, { withFileTypes: true })) as {
        name: string
        isDirectory(): boolean
        isFile(): boolean
      }[]
      for (const e of entries) {
        const path = prefix + e.name
        if (e.isDirectory()) {
          if (!SKIP_DIRS.has(e.name)) await walk(`${dir}/${e.name}`, path + '/')
        } else if (e.isFile()) {
          const s = await stat(`${dir}/${e.name}`)
          out.set(path, { size: s.size, mtime: Math.round(s.mtimeMs) })
        }
      }
    }
    await walk(this.folder, '')
    return out
  }

  async hash(path: string): Promise<string> {
    return md5Hex(await this.read(path))
  }

  async read(path: string): Promise<Uint8Array> {
    return new Uint8Array((await readFile(this.full(path))) as Uint8Array)
  }

  async write(path: string, data: Uint8Array): Promise<LocalFile> {
    const file = this.full(path)
    const i = file.lastIndexOf('/')
    await mkdir(file.slice(0, i), { recursive: true })
    await writeFile(file, data)
    const s = await stat(file)
    return { size: s.size, mtime: Math.round(s.mtimeMs) }
  }

  async remove(path: string): Promise<void> {
    await rm(this.full(path), { force: true })
  }

  async readManifest(): Promise<SyncManifest | null> {
    return readWebManifest(this.folder)
  }

  async writeManifest(m: SyncManifest): Promise<void> {
    await writeFile(`${this.folder}/${MANIFEST_FILE}`, JSON.stringify(m, null, 1))
  }
}

export async function readWebManifest(folder: string): Promise<SyncManifest | null> {
  try {
    const text = (await readFile(`${folder}/${MANIFEST_FILE}`, 'utf8')) as string
    const m = JSON.parse(text) as SyncManifest
    return m.version === 1 && m.folderId ? m : null
  } catch {
    return null
  }
}
