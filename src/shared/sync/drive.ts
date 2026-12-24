import type { Remote, RemoteFile, RemoteFolder, RemoteTree } from './types'
import { ROOT_NAME } from './types'

// Google Drive con l'API REST v3 e il permesso drive.file: Stella vede solo ciò che ha creato lei.
// Il token d'accesso lo dà chi crea il client (computer, tablet, telefono), qui si usa e basta.

const API = 'https://www.googleapis.com/drive/v3'
const UPLOAD = 'https://www.googleapis.com/upload/drive/v3'
const FOLDER = 'application/vnd.google-apps.folder'
/** oltre questa dimensione il caricamento passa da una sessione a parte */
const SIMPLE_LIMIT = 5 * 1024 * 1024
const FILE_FIELDS = 'id,name,mimeType,md5Checksum,size,modifiedTime,appProperties'
/**
 * Tempo massimo per la risposta a una richiesta: una connessione che non risponde più non deve
 * tenere ferma la sincronizzazione per sempre. Chi manda un file ha più tempo, perché su una
 * connessione lenta mandarlo può durare molto
 */
const REQUEST_TIMEOUT = 60_000
const SEND_TIMEOUT = 10 * 60_000

export class DriveError extends Error {
  constructor(
    readonly status: number,
    message: string
  ) {
    super(message)
  }
}

export interface DriveOptions {
  /** token d'accesso valido (rinnovato da chi lo fornisce) */
  token: () => Promise<string>
  /**
   * Dimentica il token d'accesso in memoria: Google l'ha rifiutato (401), per esempio perché il
   * permesso è stato ritirato o rinnovato altrove; il prossimo token() ne chiede uno nuovo
   */
  invalidate?: () => void
  fetch?: typeof fetch
  /** attesa fra un tentativo e l'altro, sostituibile nei test */
  sleep?: (ms: number) => Promise<void>
}

interface DriveFile {
  id: string
  name: string
  mimeType: string
  md5Checksum?: string
  size?: string
  modifiedTime: string
  appProperties?: Record<string, string>
}

const q = (s: string): string => s.replace(/\\/g, '\\\\').replace(/'/g, "\\'")

export class DriveRemote implements Remote {
  private rootId?: string
  private readonly f: typeof fetch
  private readonly sleep: (ms: number) => Promise<void>
  constructor(private readonly opts: DriveOptions) {
    // fetch va chiamato sulla finestra: Safari rifiuta fetch staccato da window
    this.f = opts.fetch ?? ((input, init) => fetch(input, init))
    this.sleep = opts.sleep ?? ((ms) => new Promise((r) => setTimeout(r, ms)))
  }

  /** Richiesta con ripetizione e attesa crescente sui limiti di Google e sugli errori del server */
  async request(url: string, init: RequestInit = {}): Promise<Response> {
    let renewed = false
    for (let attempt = 0; ; attempt++) {
      const token = await this.opts.token()
      const headers = new Headers(init.headers)
      headers.set('Authorization', `Bearer ${token}`)
      let res: Response
      try {
        // il tempo conta fino alla risposta di Google: lo scaricamento di un file grande dopo può
        // durare di più
        const stop = new AbortController()
        const timer = setTimeout(
          () => stop.abort(new DOMException('Google did not answer in time', 'TimeoutError')),
          init.body ? SEND_TIMEOUT : REQUEST_TIMEOUT
        )
        try {
          res = await this.f(url, { ...init, headers, signal: stop.signal })
        } finally {
          clearTimeout(timer)
        }
      } catch (e) {
        if (attempt >= 4) throw e
        await this.sleep(500 * 2 ** attempt)
        continue
      }
      if (res.ok) return res
      const body = await res.text()
      if (res.status === 401 && !renewed && this.opts.invalidate) {
        renewed = true
        this.opts.invalidate()
        continue
      }
      const limited =
        res.status === 429 ||
        res.status >= 500 ||
        (res.status === 403 && /rateLimitExceeded|userRateLimitExceeded/.test(body))
      if (limited && attempt < 5) {
        await this.sleep(500 * 2 ** attempt + Math.random() * 300)
        continue
      }
      let message = body
      try {
        message = (JSON.parse(body) as { error?: { message?: string } }).error?.message ?? body
      } catch {
        // risposta non JSON: si tiene il testo
      }
      throw new DriveError(res.status, `Google Drive ${res.status}: ${message}`)
    }
  }

  private async json<T>(url: string, init?: RequestInit): Promise<T> {
    return (await (await this.request(url, init)).json()) as T
  }

  private async list(query: string): Promise<DriveFile[]> {
    const out: DriveFile[] = []
    let page: string | undefined
    do {
      const p = new URLSearchParams({
        q: query,
        fields: `nextPageToken,files(${FILE_FIELDS})`,
        pageSize: '1000',
        spaces: 'drive'
      })
      if (page) p.set('pageToken', page)
      const r = await this.json<{ files: DriveFile[]; nextPageToken?: string }>(`${API}/files?${p}`)
      out.push(...r.files)
      page = r.nextPageToken
    } while (page)
    return out
  }

  /** Account collegato */
  async about(): Promise<{ email: string; name: string }> {
    const r = await this.json<{ user: { emailAddress: string; displayName: string } }>(
      `${API}/about?fields=user(emailAddress,displayName)`
    )
    return { email: r.user.emailAddress, name: r.user.displayName }
  }

  async root(): Promise<string> {
    if (this.rootId) return this.rootId
    const found = await this.list(
      `name='${ROOT_NAME}' and mimeType='${FOLDER}' and 'root' in parents and trashed=false and appProperties has { key='stella' and value='root' }`
    )
    found.sort((a, b) => a.modifiedTime.localeCompare(b.modifiedTime))
    this.rootId = found[0]?.id ?? (await this.createFolder('root', ROOT_NAME, { stella: 'root' }))
    return this.rootId
  }

  async folders(parent: string): Promise<RemoteFolder[]> {
    const all = await this.list(
      `'${q(parent)}' in parents and mimeType='${FOLDER}' and trashed=false`
    )
    return all.map((f) => ({
      id: f.id,
      name: f.name,
      modified: f.modifiedTime,
      props: f.appProperties ?? {}
    }))
  }

  async createFolder(
    parent: string,
    name: string,
    props?: Record<string, string>
  ): Promise<string> {
    const r = await this.json<{ id: string }>(`${API}/files?fields=id`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, mimeType: FOLDER, parents: [parent], appProperties: props })
    })
    return r.id
  }

  async tree(folder: string): Promise<RemoteTree> {
    const files: RemoteFile[] = []
    const folders: Record<string, string> = {}
    let level: Array<[string, string]> = [[folder, '']]
    while (level.length) {
      const next: Array<[string, string]> = []
      // una richiesta per cartella, poche alla volta
      for (let i = 0; i < level.length; i += 4) {
        const lists = await Promise.all(
          level.slice(i, i + 4).map(([id]) => this.list(`'${q(id)}' in parents and trashed=false`))
        )
        lists.forEach((items, j) => {
          const prefix = level[i + j][1]
          for (const f of items) {
            const path = prefix + f.name
            if (f.mimeType === FOLDER) {
              folders[path] = f.id
              next.push([f.id, path + '/'])
            } else if (f.md5Checksum) {
              // i documenti Google (senza impronta) non fanno parte dei progetti
              files.push({
                id: f.id,
                path,
                md5: f.md5Checksum,
                size: Number(f.size ?? 0),
                modified: f.modifiedTime
              })
            }
          }
        })
      }
      level = next
    }
    return { files, folders }
  }

  async upload(
    parent: string,
    name: string,
    data: Uint8Array,
    existing?: string
  ): Promise<RemoteFile> {
    const meta = existing ? {} : { name, parents: [parent] }
    const target = existing ? `${UPLOAD}/files/${existing}` : `${UPLOAD}/files`
    const method = existing ? 'PATCH' : 'POST'
    const fields = `fields=${FILE_FIELDS}`
    let f: DriveFile
    if (data.length <= SIMPLE_LIMIT) {
      const boundary = `stella${Math.random().toString(36).slice(2)}`
      const head = new TextEncoder().encode(
        `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(meta)}\r\n` +
          `--${boundary}\r\nContent-Type: application/octet-stream\r\n\r\n`
      )
      const tail = new TextEncoder().encode(`\r\n--${boundary}--\r\n`)
      const body = new Uint8Array(head.length + data.length + tail.length)
      body.set(head)
      body.set(data, head.length)
      body.set(tail, head.length + data.length)
      f = await this.json<DriveFile>(`${target}?uploadType=multipart&${fields}`, {
        method,
        headers: { 'Content-Type': `multipart/related; boundary=${boundary}` },
        body
      })
    } else {
      const start = await this.request(`${target}?uploadType=resumable&${fields}`, {
        method,
        headers: {
          'Content-Type': 'application/json; charset=UTF-8',
          'X-Upload-Content-Length': String(data.length)
        },
        body: JSON.stringify(meta)
      })
      const session = start.headers.get('Location')
      if (!session) throw new DriveError(0, 'Google Drive: sessione di caricamento mancante')
      f = await this.json<DriveFile>(session, {
        method: 'PUT',
        body: data as Uint8Array<ArrayBuffer>
      })
    }
    return {
      id: f.id,
      path: f.name,
      md5: f.md5Checksum ?? '',
      size: Number(f.size ?? data.length),
      modified: f.modifiedTime
    }
  }

  async download(id: string): Promise<Uint8Array> {
    const res = await this.request(`${API}/files/${id}?alt=media`)
    return new Uint8Array(await res.arrayBuffer())
  }

  async trash(id: string): Promise<void> {
    await this.request(`${API}/files/${id}?fields=id`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ trashed: true })
    })
  }

  async setProps(id: string, props: Record<string, string>): Promise<void> {
    await this.request(`${API}/files/${id}?fields=id`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ appProperties: props })
    })
  }

  async copy(id: string, parent: string, name: string): Promise<void> {
    await this.request(`${API}/files/${id}/copy?fields=id`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, parents: [parent] })
    })
  }
}
