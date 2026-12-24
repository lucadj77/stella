import { createHash } from 'crypto'
import type { LocalFile, LocalFs, Remote, RemoteFile, RemoteFolder, SyncManifest } from '../types'

// Disco e Drive finti, in memoria, per provare il motore senza rete

export const md5 = (d: Uint8Array): string => createHash('md5').update(d).digest('hex')
export const bytes = (s: string): Uint8Array => new TextEncoder().encode(s)
export const text = (d: Uint8Array): string => new TextDecoder().decode(d)

export class MemLocal implements LocalFs {
  files = new Map<string, { data: Uint8Array; mtime: number }>()
  manifest: SyncManifest | null = null
  clock = 1000
  removed: string[] = []
  put(path: string, s: string): void {
    this.files.set(path, { data: bytes(s), mtime: ++this.clock })
  }
  get(path: string): string | undefined {
    const f = this.files.get(path)
    return f && text(f.data)
  }
  async list(): Promise<Map<string, LocalFile>> {
    return new Map([...this.files].map(([p, f]) => [p, { size: f.data.length, mtime: f.mtime }]))
  }
  hashes = 0
  async hash(path: string): Promise<string> {
    this.hashes++
    return md5(this.files.get(path)!.data)
  }
  async read(path: string): Promise<Uint8Array> {
    return this.files.get(path)!.data
  }
  async write(path: string, data: Uint8Array): Promise<LocalFile> {
    const f = { data, mtime: ++this.clock }
    this.files.set(path, f)
    return { size: data.length, mtime: f.mtime }
  }
  async remove(path: string): Promise<void> {
    this.files.delete(path)
    this.removed.push(path)
  }
  async readManifest(): Promise<SyncManifest | null> {
    return this.manifest && structuredClone(this.manifest)
  }
  async writeManifest(m: SyncManifest): Promise<void> {
    this.manifest = structuredClone(m)
  }
}

interface Node {
  id: string
  name: string
  parent: string
  folder: boolean
  data?: Uint8Array
  props: Record<string, string>
  modified: string
  trashed: boolean
}

export class MemDrive implements Remote {
  nodes = new Map<string, Node>()
  seq = 0
  calls: string[] = []
  failOn?: string
  private add(n: Omit<Node, 'id' | 'modified' | 'trashed'>): Node {
    const node = {
      ...n,
      id: `id${++this.seq}`,
      modified: new Date(2026, 11, 15, 10, this.seq).toISOString(),
      trashed: false
    }
    this.nodes.set(node.id, node)
    return node
  }
  private kids(parent: string): Node[] {
    return [...this.nodes.values()].filter((n) => n.parent === parent && !n.trashed)
  }
  async root(): Promise<string> {
    const r = this.kids('drive').find((n) => n.props.stella === 'root')
    return r
      ? r.id
      : this.add({ name: 'StellaSync', parent: 'drive', folder: true, props: { stella: 'root' } })
          .id
  }
  async folders(parent: string): Promise<RemoteFolder[]> {
    return this.kids(parent)
      .filter((n) => n.folder)
      .map((n) => ({ id: n.id, name: n.name, modified: n.modified, props: n.props }))
  }
  async createFolder(
    parent: string,
    name: string,
    props: Record<string, string> = {}
  ): Promise<string> {
    this.calls.push(`mkdir ${name}`)
    return this.add({ name, parent, folder: true, props }).id
  }
  async tree(folder: string): Promise<{ files: RemoteFile[]; folders: Record<string, string> }> {
    const files: RemoteFile[] = []
    const folders: Record<string, string> = {}
    const walk = (id: string, prefix: string): void => {
      for (const n of this.kids(id)) {
        const path = prefix + n.name
        if (n.folder) {
          folders[path] = n.id
          walk(n.id, path + '/')
        } else
          files.push({
            id: n.id,
            path,
            md5: md5(n.data!),
            size: n.data!.length,
            modified: n.modified
          })
      }
    }
    walk(folder, '')
    return { files, folders }
  }
  async upload(
    parent: string,
    name: string,
    data: Uint8Array,
    existing?: string
  ): Promise<RemoteFile> {
    if (this.failOn === name) throw new Error('rete')
    this.calls.push(`up ${name}`)
    let n = existing ? this.nodes.get(existing) : undefined
    if (n) {
      n.data = data
      n.modified = new Date(2026, 11, 15, 11, ++this.seq).toISOString()
    } else n = this.add({ name, parent, folder: false, data, props: {} })
    return { id: n.id, path: name, md5: md5(data), size: data.length, modified: n.modified }
  }
  async download(id: string): Promise<Uint8Array> {
    this.calls.push(`down ${this.nodes.get(id)!.name}`)
    return this.nodes.get(id)!.data!
  }
  async trash(id: string): Promise<void> {
    this.calls.push(`trash ${this.nodes.get(id)!.name}`)
    this.nodes.get(id)!.trashed = true
  }
  async setProps(id: string, props: Record<string, string>): Promise<void> {
    const n = this.nodes.get(id)!
    n.props = { ...n.props, ...props }
  }
  async copy(id: string, parent: string, name: string): Promise<void> {
    if (this.failOn === name) throw new Error('rete')
    this.calls.push(`copy ${name}`)
    this.add({ name, parent, folder: false, data: this.nodes.get(id)!.data, props: {} })
  }
  /** modifica fatta da un altro dispositivo */
  edit(folder: string, path: string, s: string): void {
    const parts = path.split('/')
    let parent = folder
    for (const dir of parts.slice(0, -1)) {
      const f = this.kids(parent).find((n) => n.folder && n.name === dir)
      parent = f ? f.id : this.add({ name: dir, parent, folder: true, props: {} }).id
    }
    const name = parts[parts.length - 1]
    const f = this.kids(parent).find((n) => !n.folder && n.name === name)
    if (f) {
      f.data = bytes(s)
      f.modified = new Date(2026, 11, 15, 12, ++this.seq).toISOString()
    } else this.add({ name, parent, folder: false, data: bytes(s), props: {} })
  }
  read(folder: string, path: string): string | undefined {
    let parent = folder
    const parts = path.split('/')
    for (const dir of parts.slice(0, -1)) {
      const f = this.kids(parent).find((n) => n.folder && n.name === dir)
      if (!f) return undefined
      parent = f.id
    }
    const f = this.kids(parent).find((n) => !n.folder && n.name === parts[parts.length - 1])
    return f && text(f.data!)
  }
}
