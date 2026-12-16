import { Capacitor, registerPlugin } from '@capacitor/core'
import { typeOf } from './memory'

// Le cartelle dell'app per tablet e telefono (Capacitor, mobile/): il plugin StellaFolders
// (mobile/plugins/folders) le legge e le scrive, e qui prendono la stessa forma delle cartelle
// del browser (File System Access API) che usa shims/fs.ts. Così il resto della versione web
// non cambia. I dati viaggiano in base64: semplice, da misurare con la prova di accesso.

interface Entry {
  name: string
  dir: boolean
  size: number
  mtime: number
  /** iOS: file di iCloud non ancora scaricato */
  cloud?: boolean
}

interface Target {
  root: string
  path?: string
}

export interface FoldersPlugin {
  /** La cartella dell'app (percorso vero, per i messaggi) e le cartelle scelte in passato */
  roots(): Promise<{ app: string; saved: { id: string; name: string }[] }>
  /** Il selettore di cartelle del sistema; AbortError se l'utente annulla */
  pick(): Promise<{ id: string; name: string }>
  forget(t: Target): Promise<void>
  stat(t: Target): Promise<Entry>
  list(t: Target): Promise<{ entries: Entry[] }>
  read(t: Target): Promise<{ data: string }>
  write(t: Target & { data: string }): Promise<void>
  mkdir(t: Target): Promise<void>
  remove(t: Target & { recursive?: boolean }): Promise<void>
  /** iOS: accesso OAuth nel browser di sistema; risponde con l'indirizzo di ritorno */
  authenticate(o: { url: string; scheme: string }): Promise<{ url: string }>
  /** Segreti dell'app: Portachiavi su iOS, preferenze private su Android */
  secretGet(o: { key: string }): Promise<{ value: string | null }>
  secretSet(o: { key: string; value: string | null }): Promise<void>
  /** Foglio «Condividi» del sistema per un file */
  share(t: Target): Promise<{ done: boolean }>
  /** Stampa del sistema con la pagina dell'app (da lì anche il PDF) */
  print(o: { title: string }): Promise<{ done: boolean }>
}

export const Folders = registerPlugin<FoldersPlugin>('StellaFolders')

/** L'app per tablet e telefono, non il browser */
export const isNativeApp = (): boolean => Capacitor.isNativePlatform()

/** Gli errori del plugin hanno come codice il nome dell'errore del browser */
function domError(e: unknown, fallback: string): DOMException {
  const code = (e as { code?: string })?.code
  const message = (e as Error)?.message ?? fallback
  return new DOMException(message, code && code !== 'UNIMPLEMENTED' ? code : 'UnknownError')
}

async function call<T>(job: () => Promise<T>, what: string): Promise<T> {
  try {
    return await job()
  } catch (e) {
    throw domError(e, what)
  }
}

const join = (a: string, b: string): string => (a ? `${a}/${b}` : b)

export function toBase64(bytes: Uint8Array): string {
  let s = ''
  for (let i = 0; i < bytes.length; i += 0x8000)
    s += String.fromCharCode(...bytes.subarray(i, i + 0x8000))
  return btoa(s)
}

export function fromBase64(data: string): Uint8Array {
  const s = atob(data)
  const out = new Uint8Array(s.length)
  for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i)
  return out
}

/** Quanto tempo e quanti byte passano dal plugin: per la prova di accesso */
export const nativeStats = { reads: 0, readBytes: 0, readMs: 0, writes: 0, writeBytes: 0 }

export class NativeFile {
  readonly kind = 'file'
  constructor(
    readonly root: string,
    readonly path: string,
    readonly name: string
  ) {}
  async getFile(): Promise<File> {
    const t0 = performance.now()
    const [{ data }, info] = await Promise.all([
      call(() => Folders.read({ root: this.root, path: this.path }), this.path),
      call(() => Folders.stat({ root: this.root, path: this.path }), this.path)
    ])
    const bytes = fromBase64(data)
    nativeStats.reads++
    nativeStats.readBytes += bytes.length
    nativeStats.readMs += performance.now() - t0
    return new File([bytes as BlobPart], this.name, {
      lastModified: info.mtime || Date.now(),
      type: typeOf(this.name)
    })
  }
  /** Dimensione e data senza leggere il file */
  async info(): Promise<{ size: number; mtime: number }> {
    const e = await call(() => Folders.stat({ root: this.root, path: this.path }), this.path)
    return { size: e.size, mtime: e.mtime || Date.now() }
  }
  async createWritable(): Promise<{
    write(d: unknown): Promise<void>
    close(): Promise<void>
    abort(): Promise<void>
  }> {
    const parts: Uint8Array[] = []
    return {
      write: async (d) => {
        if (typeof d === 'string') parts.push(new TextEncoder().encode(d))
        else if (d instanceof ArrayBuffer) parts.push(new Uint8Array(d))
        else if (ArrayBuffer.isView(d))
          parts.push(new Uint8Array(d.buffer, d.byteOffset, d.byteLength))
        else if (d instanceof Blob) parts.push(new Uint8Array(await d.arrayBuffer()))
      },
      close: async () => {
        const size = parts.reduce((n, p) => n + p.length, 0)
        const out = new Uint8Array(size)
        let at = 0
        for (const p of parts) {
          out.set(p, at)
          at += p.length
        }
        nativeStats.writes++
        nativeStats.writeBytes += size
        await call(
          () => Folders.write({ root: this.root, path: this.path, data: toBase64(out) }),
          this.path
        )
      },
      abort: async () => undefined
    }
  }
  async isSameEntry(other: unknown): Promise<boolean> {
    return other instanceof NativeFile && other.root === this.root && other.path === this.path
  }
}

export class NativeFolder {
  readonly kind = 'directory'
  /** Riconosce una cartella salvata in IndexedDB (che perde la classe): vedi revive() */
  readonly native = true
  constructor(
    readonly root: string,
    readonly path: string,
    readonly name: string
  ) {}

  /** Una cartella letta da IndexedDB torna con i suoi metodi */
  static revive(v: unknown): NativeFolder | null {
    const o = v as { native?: boolean; root?: string; path?: string; name?: string }
    return o?.native && typeof o.root === 'string'
      ? new NativeFolder(o.root, o.path ?? '', o.name ?? '')
      : null
  }

  async getDirectoryHandle(name: string, opts?: { create?: boolean }): Promise<NativeFolder> {
    const path = join(this.path, name)
    try {
      const e = await call(() => Folders.stat({ root: this.root, path }), path)
      if (!e.dir) throw new DOMException(path, 'TypeMismatchError')
    } catch (e) {
      if ((e as DOMException).name !== 'NotFoundError' || !opts?.create) throw e
      await call(() => Folders.mkdir({ root: this.root, path }), path)
    }
    return new NativeFolder(this.root, path, name)
  }

  async getFileHandle(name: string, opts?: { create?: boolean }): Promise<NativeFile> {
    const path = join(this.path, name)
    try {
      const e = await call(() => Folders.stat({ root: this.root, path }), path)
      if (e.dir) throw new DOMException(path, 'TypeMismatchError')
    } catch (e) {
      if ((e as DOMException).name !== 'NotFoundError' || !opts?.create) throw e
      await call(() => Folders.write({ root: this.root, path, data: '' }), path)
    }
    return new NativeFile(this.root, path, name)
  }

  async removeEntry(name: string, opts?: { recursive?: boolean }): Promise<void> {
    const path = join(this.path, name)
    await call(() => Folders.remove({ root: this.root, path, recursive: !!opts?.recursive }), path)
  }

  async *entries(): AsyncGenerator<[string, NativeFolder | NativeFile]> {
    const { entries } = await call(
      () => Folders.list({ root: this.root, path: this.path }),
      this.path
    )
    for (const e of entries) {
      const path = join(this.path, e.name)
      yield [
        e.name,
        e.dir ? new NativeFolder(this.root, path, e.name) : new NativeFile(this.root, path, e.name)
      ]
    }
  }

  /** Le voci con dimensione, data e stato di iCloud: per la prova di accesso */
  async list(): Promise<Entry[]> {
    return (await call(() => Folders.list({ root: this.root, path: this.path }), this.path)).entries
  }

  async isSameEntry(other: unknown): Promise<boolean> {
    return other instanceof NativeFolder && other.root === this.root && other.path === this.path
  }

  // l'accesso lo dà il sistema quando si sceglie la cartella: qui c'è sempre
  async queryPermission(): Promise<'granted'> {
    return 'granted'
  }
  async requestPermission(): Promise<'granted'> {
    return 'granted'
  }
}

/** La cartella scelta con il selettore del sistema; null se l'utente annulla */
export async function pickNativeFolder(): Promise<NativeFolder | null> {
  try {
    const { id, name } = await call(() => Folders.pick(), 'pick')
    return new NativeFolder(id, '', name)
  } catch (e) {
    if ((e as DOMException).name === 'AbortError') return null
    throw e
  }
}

/**
 * iCloud: scarica i file della cartella che non sono ancora sul dispositivo (leggerli li fa
 * scaricare), quattro per volta, con l'avanzamento; null alla fine. Nelle altre cartelle non fa nulla.
 */
export async function downloadFromCloud(
  path: string,
  progress: (p: { done: number; total: number } | null) => void
): Promise<void> {
  const { rootOf } = await import('./roots')
  let handle: unknown
  try {
    const { handle: root, parts } = rootOf(path)
    handle = root
    for (const p of parts) handle = await (handle as NativeFolder).getDirectoryHandle(p)
  } catch {
    return
  }
  if (!(handle instanceof NativeFolder)) return
  const missing: string[] = []
  const walk = async (dir: NativeFolder): Promise<void> => {
    for (const e of await dir.list()) {
      if (e.dir) await walk(new NativeFolder(dir.root, join(dir.path, e.name), e.name))
      else if (e.cloud) missing.push(join(dir.path, e.name))
    }
  }
  await walk(handle)
  if (!missing.length) return
  const root = handle.root
  let done = 0
  progress({ done, total: missing.length })
  try {
    let next = 0
    const worker = async (): Promise<void> => {
      while (next < missing.length) {
        const p = missing[next++]
        await call(() => Folders.read({ root, path: p }), p)
        progress({ done: ++done, total: missing.length })
      }
    }
    await Promise.all([worker(), worker(), worker(), worker()])
  } finally {
    progress(null)
  }
}

/** Foglio «Condividi» per un file (percorso come in shims/fs.ts); falso se non si può */
export async function shareFile(path: string): Promise<boolean> {
  const { rootOf } = await import('./roots')
  const { handle, parts } = rootOf(path)
  if (!(handle instanceof NativeFolder)) return false
  await call(
    () => Folders.share({ root: handle.root, path: join(handle.path, parts.join('/')) }),
    path
  )
  return true
}
