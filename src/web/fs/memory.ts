// Una cartella che vive solo in memoria, con la stessa forma delle cartelle del browser (File
// System Access API) che usa shims/fs.ts. Serve all'ospite di un tavolo in rete: il progetto
// dell'host arriva in ZIP e si apre da qui, senza chiedere cartelle e in qualsiasi browser.

/** Il tipo di un file dal nome, come lo darebbe il browser (le immagini SVG lo vogliono) */
const TYPES: Record<string, string> = {
  svg: 'image/svg+xml',
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  webp: 'image/webp',
  gif: 'image/gif',
  avif: 'image/avif',
  ttf: 'font/ttf',
  otf: 'font/otf',
  woff: 'font/woff',
  woff2: 'font/woff2',
  json: 'application/json',
  md: 'text/markdown',
  txt: 'text/plain'
}
export const typeOf = (name: string): string =>
  TYPES[name.split('.').pop()?.toLowerCase() ?? ''] ?? ''

const domError = (name: string, message: string): DOMException => new DOMException(message, name)

class MemoryFile {
  readonly kind = 'file'
  data: Uint8Array = new Uint8Array()
  lastModified = Date.now()
  constructor(readonly name: string) {}
  async getFile(): Promise<File> {
    return new File([this.data as BlobPart], this.name, {
      lastModified: this.lastModified,
      type: typeOf(this.name)
    })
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
        this.data = out
        this.lastModified = Date.now()
      },
      abort: async () => undefined
    }
  }
  async isSameEntry(other: unknown): Promise<boolean> {
    return other === this
  }
}

export class MemoryFolder {
  readonly kind = 'directory'
  private children = new Map<string, MemoryFolder | MemoryFile>()
  constructor(readonly name: string) {}
  async getDirectoryHandle(name: string, opts?: { create?: boolean }): Promise<MemoryFolder> {
    const c = this.children.get(name)
    if (c instanceof MemoryFolder) return c
    if (c) throw domError('TypeMismatchError', name)
    if (!opts?.create) throw domError('NotFoundError', name)
    const d = new MemoryFolder(name)
    this.children.set(name, d)
    return d
  }
  async getFileHandle(name: string, opts?: { create?: boolean }): Promise<MemoryFile> {
    const c = this.children.get(name)
    if (c instanceof MemoryFile) return c
    if (c) throw domError('TypeMismatchError', name)
    if (!opts?.create) throw domError('NotFoundError', name)
    const f = new MemoryFile(name)
    this.children.set(name, f)
    return f
  }
  async removeEntry(name: string, opts?: { recursive?: boolean }): Promise<void> {
    const c = this.children.get(name)
    if (!c) throw domError('NotFoundError', name)
    if (c instanceof MemoryFolder && c.children.size && !opts?.recursive)
      throw domError('InvalidModificationError', name)
    this.children.delete(name)
  }
  async *entries(): AsyncGenerator<[string, MemoryFolder | MemoryFile]> {
    for (const e of [...this.children.entries()]) yield e
  }
  async isSameEntry(other: unknown): Promise<boolean> {
    return other === this
  }
  async queryPermission(): Promise<'granted'> {
    return 'granted'
  }
  async requestPermission(): Promise<'granted'> {
    return 'granted'
  }
}
