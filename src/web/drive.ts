import { CapacitorHttp } from '@capacitor/core'
import { Folders, NativeFolder, fromBase64, toBase64 } from './fs/native'

// Prova di sincronizzazione con Google Drive (tappa M1, solo nella «Prova accesso»).
// Permesso drive.file: Stella vede solo i file che ha creato lei. Per questo i progetti stanno
// in una cartella «Stella» creata dall'app, e da lì si caricano e si scaricano.
// Accesso: OAuth con PKCE nel browser di sistema (iOS: ASWebAuthenticationSession nel plugin).

/** ID client OAuth (pubblici: finiscono comunque dentro l'app) */
const CLIENT_IDS = {
  ios: '84144842847-2es75nhg5kaca4pevv3vshmvrs39ss4t.apps.googleusercontent.com'
}

const SCOPE = 'https://www.googleapis.com/auth/drive.file'
const API = 'https://www.googleapis.com/drive/v3'
const UPLOAD = 'https://www.googleapis.com/upload/drive/v3'
const FOLDER = 'application/vnd.google-apps.folder'
const ROOT_NAME = 'Stella'
const STORE = 'stella.drive.prova'

interface Tokens {
  access: string
  refresh?: string
  expires: number
}

let tokens: Tokens | null = (() => {
  try {
    return JSON.parse(localStorage.getItem(STORE) ?? 'null') as Tokens | null
  } catch {
    return null
  }
})()

function keep(t: Tokens | null): void {
  tokens = t
  if (t) localStorage.setItem(STORE, JSON.stringify(t))
  else localStorage.removeItem(STORE)
}

const clientId = (): string => CLIENT_IDS.ios
/** Lo schema di ritorno di un client iOS: l'ID client rovesciato */
const scheme = (): string => clientId().split('.').reverse().join('.')
const redirect = (): string => `${scheme()}:/oauth2redirect`

export const driveReady = (): boolean => !!clientId()
export const driveSignedIn = (): boolean => !!tokens

function b64url(bytes: Uint8Array): string {
  return toBase64(bytes).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

async function tokenRequest(params: Record<string, string>): Promise<void> {
  // con CapacitorHttp la richiesta parte dal codice nativo: niente CORS
  const res = await CapacitorHttp.post({
    url: 'https://oauth2.googleapis.com/token',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    // per questo tipo di contenuto CapacitorHttp vuole un oggetto semplice, non una stringa
    data: { client_id: clientId(), ...params }
  })
  const d = (typeof res.data === 'string' ? JSON.parse(res.data) : res.data) as {
    access_token?: string
    refresh_token?: string
    expires_in?: number
    error?: string
    error_description?: string
  }
  if (res.status !== 200 || !d.access_token)
    throw new Error(`token ${res.status}: ${d.error ?? ''} ${d.error_description ?? ''}`.trim())
  keep({
    access: d.access_token,
    refresh: d.refresh_token ?? tokens?.refresh,
    expires: Date.now() + (d.expires_in ?? 3600) * 1000 - 60_000
  })
}

/** Accesso a Google nel browser di sistema */
export async function driveSignIn(): Promise<void> {
  if (!driveReady()) throw new Error('manca l’ID client Google')
  const verifier = b64url(crypto.getRandomValues(new Uint8Array(32)))
  const challenge = b64url(
    new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier)))
  )
  const url =
    'https://accounts.google.com/o/oauth2/v2/auth?' +
    new URLSearchParams({
      client_id: clientId(),
      redirect_uri: redirect(),
      response_type: 'code',
      scope: SCOPE,
      code_challenge: challenge,
      code_challenge_method: 'S256',
      prompt: 'consent'
    }).toString()
  const back = new URL((await Folders.authenticate({ url, scheme: scheme() })).url)
  const code = back.searchParams.get('code')
  if (!code) throw new Error(`accesso negato: ${back.searchParams.get('error') ?? back.href}`)
  await tokenRequest({
    code,
    code_verifier: verifier,
    grant_type: 'authorization_code',
    redirect_uri: redirect()
  })
}

export function driveSignOut(): void {
  keep(null)
}

async function access(): Promise<string> {
  if (!tokens) throw new Error('non hai fatto l’accesso a Google')
  if (Date.now() > tokens.expires) {
    if (!tokens.refresh) throw new Error('accesso scaduto: rifallo')
    await tokenRequest({ refresh_token: tokens.refresh, grant_type: 'refresh_token' })
  }
  return tokens!.access
}

async function api(url: string, init: RequestInit = {}): Promise<Response> {
  const res = await fetch(url, {
    ...init,
    headers: {
      ...(init.headers as Record<string, string>),
      Authorization: `Bearer ${await access()}`
    }
  })
  if (!res.ok) throw new Error(`Drive ${res.status}: ${(await res.text()).slice(0, 300)}`)
  return res
}

export interface DriveItem {
  id: string
  name: string
  mimeType: string
  size?: string
}

const q = (s: string): string => s.replace(/\\/g, '\\\\').replace(/'/g, "\\'")

/** Le voci di una cartella di Drive che Stella può vedere */
export async function driveList(parent: string): Promise<DriveItem[]> {
  const out: DriveItem[] = []
  let page = ''
  do {
    const p = new URLSearchParams({
      q: `'${q(parent)}' in parents and trashed = false`,
      fields: 'nextPageToken, files(id, name, mimeType, size)',
      pageSize: '1000',
      ...(page ? { pageToken: page } : {})
    })
    const d = (await (await api(`${API}/files?${p}`)).json()) as {
      files: DriveItem[]
      nextPageToken?: string
    }
    out.push(...d.files)
    page = d.nextPageToken ?? ''
  } while (page)
  return out
}

async function mkFolder(name: string, parent?: string): Promise<string> {
  const res = await api(`${API}/files?fields=id`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, mimeType: FOLDER, ...(parent ? { parents: [parent] } : {}) })
  })
  return ((await res.json()) as { id: string }).id
}

/** La cartella «Stella» creata dall'app (la prima volta la crea) */
export async function driveRoot(): Promise<string> {
  const p = new URLSearchParams({
    q: `name = '${ROOT_NAME}' and mimeType = '${FOLDER}' and 'root' in parents and trashed = false`,
    fields: 'files(id)'
  })
  const d = (await (await api(`${API}/files?${p}`)).json()) as { files: { id: string }[] }
  return d.files[0]?.id ?? (await mkFolder(ROOT_NAME))
}

async function upload(name: string, parent: string, bytes: Uint8Array): Promise<void> {
  const boundary = 'stella' + Math.random().toString(36).slice(2)
  const head = new TextEncoder().encode(
    `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n` +
      JSON.stringify({ name, parents: [parent] }) +
      `\r\n--${boundary}\r\nContent-Type: application/octet-stream\r\n\r\n`
  )
  const tail = new TextEncoder().encode(`\r\n--${boundary}--`)
  const body = new Uint8Array(head.length + bytes.length + tail.length)
  body.set(head, 0)
  body.set(bytes, head.length)
  body.set(tail, head.length + bytes.length)
  await api(`${UPLOAD}/files?uploadType=multipart&fields=id`, {
    method: 'POST',
    headers: { 'Content-Type': `multipart/related; boundary=${boundary}` },
    body
  })
}

export interface Progress {
  files: number
  bytes: number
  errors: string[]
}

/** Carica una cartella del dispositivo in Stella/<nome> su Drive (sostituisce una copia vecchia) */
export async function driveUpload(
  folder: NativeFolder,
  name: string,
  tick: (p: Progress) => void
): Promise<Progress> {
  const root = await driveRoot()
  for (const old of (await driveList(root)).filter((f) => f.name === name))
    await api(`${API}/files/${old.id}`, { method: 'DELETE' })
  const p: Progress = { files: 0, bytes: 0, errors: [] }
  const walk = async (dir: NativeFolder, parent: string): Promise<void> => {
    for (const e of await dir.list()) {
      if (e.name.startsWith('.')) continue
      const path = dir.path ? `${dir.path}/${e.name}` : e.name
      try {
        if (e.dir) {
          await walk(new NativeFolder(dir.root, path, e.name), await mkFolder(e.name, parent))
        } else {
          const { data } = await Folders.read({ root: dir.root, path })
          const bytes = fromBase64(data)
          await upload(e.name, parent, bytes)
          p.files++
          p.bytes += bytes.length
          tick(p)
        }
      } catch (err) {
        p.errors.push(`${path}: ${(err as Error).message}`)
      }
    }
  }
  await walk(folder, await mkFolder(name, root))
  return p
}

/** Scarica Stella/<nome> da Drive nella cartella dell'app, in «Da Drive/<nome>» */
export async function driveDownload(
  remote: DriveItem,
  tick: (p: Progress) => void
): Promise<{ progress: Progress; folder: NativeFolder }> {
  const base = `Da Drive/${remote.name}`
  try {
    await Folders.remove({ root: 'app', path: base, recursive: true })
  } catch {
    // non c'era
  }
  await Folders.mkdir({ root: 'app', path: 'Da Drive' })
  await Folders.mkdir({ root: 'app', path: base })
  const p: Progress = { files: 0, bytes: 0, errors: [] }
  const walk = async (id: string, path: string): Promise<void> => {
    for (const f of await driveList(id)) {
      const sub = `${path}/${f.name}`
      try {
        if (f.mimeType === FOLDER) {
          await Folders.mkdir({ root: 'app', path: sub })
          await walk(f.id, sub)
        } else {
          const bytes = new Uint8Array(
            await (await api(`${API}/files/${f.id}?alt=media`)).arrayBuffer()
          )
          await Folders.write({ root: 'app', path: sub, data: toBase64(bytes) })
          p.files++
          p.bytes += bytes.length
          tick(p)
        }
      } catch (err) {
        p.errors.push(`${sub}: ${(err as Error).message}`)
      }
    }
  }
  await walk(remote.id, base)
  return { progress: p, folder: new NativeFolder('app', base, remote.name) }
}
