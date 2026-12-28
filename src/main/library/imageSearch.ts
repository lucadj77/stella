import { app, net } from 'electron'
import { mkdir, readFile, rm, stat, writeFile } from 'fs/promises'
import { join } from 'path'
import {
  MET_API,
  OPENVERSE_API,
  POLYHAVEN_API,
  SEARCH_PAGE,
  filterPolyHaven,
  metQuery,
  openverseQuery,
  parseMetObject,
  parseMetSearch,
  parseOpenverse,
  parsePolyHavenList,
  polyHavenCategories,
  polyHavenDiffuse,
  polyHavenHit,
  sourceLabel,
  type ImageHit,
  type ImageSearchOptions,
  type ImageSearchResult,
  type ImageSource,
  type OpenverseKeyStatus,
  type PolyHavenSize,
  type PolyHavenTexture
} from '../../shared/imageSearch'
import { isValidAssetName, today, type AssetsUpdate } from '../../shared/library'
import { imagesTarget } from '../../shared/model/imageUsage'
import { MessageError, msg } from '../../shared/messages'
import { writeFileSafe } from '../fs'
import { fetchImage } from './urlImages'
import { assetsUpdate, readSources, updateSources } from './sources'

// Ricerca di immagini libere (docs/specifica.md, 10.1.4). Le richieste partono dal processo
// principale come per Iconify; nella versione web le stesse funzioni usano fetch.

/** Poly Haven chiede che ogni richiesta dica quale app la fa (nel browser si toglie) */
const USER_AGENT = 'Stella (board game prototyping app; https://stella.lucadj.eu)'
const TIMEOUT = 30_000

async function request(url: string, init: RequestInit = {}): Promise<Response> {
  try {
    return await net.fetch(url, {
      ...init,
      headers: { 'User-Agent': USER_AGENT, ...(init.headers as Record<string, string>) },
      signal: AbortSignal.timeout(TIMEOUT)
    })
  } catch (e) {
    throw new MessageError(
      msg('imageSearch.network', {
        site: new URL(url).hostname,
        error: e instanceof Error ? e.message : String(e)
      })
    )
  }
}

async function getJson(url: string, init?: RequestInit): Promise<unknown> {
  const res = await request(url, init)
  if (res.status === 429)
    throw new MessageError(
      msg(url.startsWith(OPENVERSE_API) ? 'imageSearch.openverseLimit' : 'imageSearch.limit')
    )
  if (!res.ok)
    throw new MessageError(
      msg('imageSearch.httpError', { site: new URL(url).hostname, status: res.status })
    )
  return res.json()
}

// ---- chiave di Openverse: una per utente, nei dati dell'app ----

interface OpenverseKey {
  name: string
  email: string
  clientId: string
  clientSecret: string
}

const keyFile = (): string => join(app.getPath('userData'), 'openverse.json')

async function readKey(): Promise<OpenverseKey | null> {
  try {
    const k = JSON.parse(await readFile(keyFile(), 'utf8'))
    return k && typeof k.clientId === 'string' && typeof k.clientSecret === 'string' ? k : null
  } catch {
    return null
  }
}

let token: { value: string; until: number } | null = null

async function accessToken(): Promise<string | null> {
  const key = await readKey()
  if (!key) return null
  if (token && token.until > Date.now()) return token.value
  const res = await request(`${OPENVERSE_API}/v1/auth_tokens/token/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: key.clientId,
      client_secret: key.clientSecret,
      grant_type: 'client_credentials'
    }).toString()
  })
  // chiave non più valida (cancellata o revocata): si cerca come senza chiave
  if (!res.ok) return null
  const d = (await res.json()) as { access_token?: string; expires_in?: number }
  if (!d.access_token) return null
  token = {
    value: d.access_token,
    until: Date.now() + Math.max(60, (Number(d.expires_in) || 3600) - 60) * 1000
  }
  return token.value
}

async function authHeaders(): Promise<Record<string, string>> {
  const t = await accessToken()
  return t ? { Authorization: `Bearer ${t}` } : {}
}

export async function openverseKeyStatus(): Promise<OpenverseKeyStatus> {
  const key = await readKey()
  if (!key) return { registered: false }
  let verified: boolean | undefined
  try {
    const d = (await getJson(`${OPENVERSE_API}/v1/rate_limit/`, {
      headers: await authHeaders()
    })) as { verified?: boolean }
    verified = d.verified === true
  } catch {
    // senza rete non si sa: resta indeterminato
  }
  return {
    registered: true,
    name: key.name,
    email: key.email,
    ...(verified !== undefined ? { verified } : {})
  }
}

/**
 * Registra una chiave di Openverse per questo utente: Openverse manda un'email con un collegamento
 * da aprire, e solo dopo i limiti salgono. Il nome dell'applicazione deve essere unico fra tutte
 * quelle registrate, per questo ha una parte casuale.
 */
export async function openverseRegister(email: string): Promise<OpenverseKeyStatus> {
  const address = email.trim()
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address))
    throw new MessageError(msg('imageSearch.badEmail'))
  const name = `Stella ${Math.random().toString(36).slice(2, 10)}`
  const res = await request(`${OPENVERSE_API}/v1/auth_tokens/register/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name,
      description:
        'Personal key of a user of Stella, a free open-source app for prototyping board games ' +
        '(https://stella.lucadj.eu). Used to search openly licensed images for game prototypes ' +
        'and to keep their authors and licenses for the credits.',
      email: address
    })
  })
  if (!res.ok) {
    let detail = ''
    try {
      detail = JSON.stringify(await res.json())
    } catch {
      // nessun dettaglio
    }
    throw new MessageError(msg('imageSearch.registerFailed', { status: res.status, detail }))
  }
  const d = (await res.json()) as { client_id?: string; client_secret?: string }
  if (!d.client_id || !d.client_secret)
    throw new MessageError(msg('imageSearch.registerFailed', { status: res.status, detail: '' }))
  const key: OpenverseKey = {
    name,
    email: address,
    clientId: d.client_id,
    clientSecret: d.client_secret
  }
  await mkdir(app.getPath('userData'), { recursive: true })
  await writeFileSafe(keyFile(), JSON.stringify(key, null, 2) + '\n')
  token = null
  return { registered: true, verified: false, name, email: address }
}

/** Dimentica la chiave su questo computer (Openverse la conserva) */
export async function openverseForget(): Promise<void> {
  token = null
  await rm(keyFile(), { force: true })
}

// ---- ricerca ----

let polyHaven: Promise<PolyHavenTexture[]> | null = null

function polyHavenList(): Promise<PolyHavenTexture[]> {
  polyHaven ??= getJson(`${POLYHAVEN_API}/assets?t=textures`).then(parsePolyHavenList)
  polyHaven.catch(() => (polyHaven = null))
  return polyHaven
}

/** Categorie delle texture di Poly Haven, con il numero di texture */
export async function polyHavenCategoryList(): Promise<[string, number][]> {
  return polyHavenCategories(await polyHavenList())
}

/** Al massimo n richieste insieme */
async function mapLimit<T, R>(items: T[], n: number, f: (x: T) => Promise<R>): Promise<R[]> {
  const out: R[] = new Array(items.length)
  let next = 0
  await Promise.all(
    Array.from({ length: Math.min(n, items.length) }, async () => {
      while (next < items.length) {
        const i = next++
        out[i] = await f(items[i])
      }
    })
  )
  return out
}

export async function searchImages(
  source: ImageSource,
  query: string,
  opts: ImageSearchOptions = {}
): Promise<ImageSearchResult> {
  const page = Math.max(1, opts.page ?? 1)
  const q = query.trim()
  if (source === 'openverse') {
    if (!q) return { hits: [], total: 0, more: false }
    const data = await getJson(openverseQuery(q, { ...opts, page }), {
      headers: await authHeaders()
    })
    return parseOpenverse(data, page)
  }
  if (source === 'polyhaven') {
    const found = filterPolyHaven(await polyHavenList(), q, opts.category || undefined)
    const size = SEARCH_PAGE * 2
    return {
      hits: found.slice((page - 1) * size, page * size).map(polyHavenHit),
      total: found.length,
      more: page * size < found.length
    }
  }
  if (!q) return { hits: [], total: 0, more: false }
  // il Met dà solo i numeri delle opere: libera e immagine si sanno aprendo ciascuna
  const limit = SEARCH_PAGE * 2
  const { total, ids } = parseMetSearch(await getJson(metQuery(q, page, limit)))
  const objects = await mapLimit(ids, 8, async (id) => {
    try {
      return parseMetObject(await getJson(`${MET_API}/v1/objects/${id}`))
    } catch {
      return null
    }
  })
  return {
    hits: objects.filter((o): o is ImageHit => !!o),
    total,
    more: page * limit < total
  }
}

/**
 * Anteprima come data URL: l'interfaccia non può caricare immagini da altri siti. Se Openverse
 * non sa fare l'anteprima (gli SVG di Wikimedia), si usa il file stesso quando è un SVG.
 */
export async function imageThumb(hit: ImageHit, flat = false): Promise<string | null> {
  const load = async (url: string): Promise<string | null> => {
    try {
      const res = await request(url)
      if (!res.ok) return null
      const type = (res.headers.get('content-type') ?? '').split(';')[0].trim()
      if (!type.startsWith('image/')) return null
      const bytes = new Uint8Array(await res.arrayBuffer())
      let bin = ''
      for (let i = 0; i < bytes.length; i += 0x8000)
        bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000))
      return `data:${type};base64,${btoa(bin)}`
    } catch {
      return null
    }
  }
  // le anteprime di Poly Haven sono sfere: per il dettaglio il file piatto più piccolo (1k)
  if (flat && hit.source === 'polyhaven') {
    const url = await fileUrl(hit, '1k').catch(() => null)
    const image = url ? await load(url) : null
    if (image) return image
  }
  return (
    (await load(hit.thumb)) ??
    (hit.full && /\.svg(\?|$)/i.test(hit.full) ? await load(hit.full) : null)
  )
}

/** Indirizzo del file da scaricare per un'immagine trovata */
async function fileUrl(hit: ImageHit, size: PolyHavenSize): Promise<string> {
  if (hit.source === 'polyhaven') {
    const file = polyHavenDiffuse(
      await getJson(`${POLYHAVEN_API}/files/${encodeURIComponent(hit.id)}`),
      size
    )
    if (!file) throw new MessageError(msg('imageSearch.noFile', { title: hit.title }))
    return file.url
  }
  if (!hit.full) throw new MessageError(msg('imageSearch.noFile', { title: hit.title }))
  return hit.full
}

async function exists(file: string): Promise<boolean> {
  try {
    await stat(file)
    return true
  } catch {
    return false
  }
}

/**
 * Scarica un'immagine trovata in assets/<cartella>/<name> e ne registra fonte, autore, licenza e
 * pagina d'origine in sources.json, così finisce nei crediti.
 */
export async function importSearchedImage(
  folder: string,
  hit: ImageHit,
  name: string,
  target?: string,
  size: PolyHavenSize = '2k'
): Promise<{ update: AssetsUpdate; path: string }> {
  if (!isValidAssetName(name)) throw new MessageError(msg('icons.invalidName', { name }))
  const sub = imagesTarget(target)
  const url = await fileUrl(hit, size)
  const { data, ext } = await fetchImage(url)
  const path = `${sub}/${name}${ext}`
  const file = join(folder, 'assets', path)
  const sources = await readSources(folder)
  // la stessa immagine si può riscaricare sopra sé stessa, un altro file no
  if ((await exists(file)) && sources[path]?.id !== `${hit.source}:${hit.id}`)
    throw new MessageError(msg('urlImage.exists', { name: path }))
  await mkdir(join(folder, 'assets', sub), { recursive: true })
  await writeFile(file, data)
  const entries = {
    [path]: {
      kind: 'image' as const,
      source: sourceLabel(hit),
      id: `${hit.source}:${hit.id}`,
      title: hit.title,
      ...(hit.author ? { author: hit.author } : {}),
      license: hit.license,
      // il file, per poterlo riscaricare; la pagina d'origine per i crediti
      url,
      ...(hit.page ? { page: hit.page } : {}),
      imported: today()
    }
  }
  return { update: await assetsUpdate(folder, await updateSources(folder, entries)), path }
}
