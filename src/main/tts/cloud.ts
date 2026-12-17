// Caricamento su Steam Cloud delle immagini e dei modelli esportati per Tabletop Simulator,
// attraverso il gioco aperto (TTS 2). Dopo l'esportazione normale: si leggono i JSON scritti, si
// caricano i file a cui puntano (file:///…) e si riscrivono i JSON con gli indirizzi online, così
// gli oggetti funzionano in multigiocatore e su un altro computer.
//
// Nel progetto, export/tts-cloud.json ricorda impronta (SHA-1) → indirizzo e percorso → impronta:
// alla riesportazione si carica solo ciò che è cambiato; con "sostituisci" la versione vecchia di
// un file cambiato si cancella dal cloud. Stella lavora solo nella cartella Stella/<progetto>.

import { createHash } from 'crypto'
import { mkdir, readFile, writeFile } from 'fs/promises'
import { dirname, join } from 'path'
import type { TtsCloudFile } from '../../shared/export'
import { TtsClient, TtsError } from './automation'

export const CLOUD_ROOT = 'Stella'
/** Limite del gioco per un file */
const MAX_BYTES = 100 * 1024 * 1024
/** Il gioco dà fino a 10 minuti a un caricamento */
const UPLOAD_TIMEOUT = 11 * 60 * 1000

export type CloudFile = TtsCloudFile

interface CloudList {
  files: CloudFile[]
  total: number
  nextOffset?: number | null
  folders: string[]
}

interface Manifest {
  version: 1
  folder: string
  /** Impronta del file → indirizzo online */
  files: Record<string, { url: string; name: string }>
  /** Percorso locale → impronta dell'ultima versione caricata */
  paths: Record<string, string>
}

/**
 * Nome di cartella accettato dal Cloud Manager: lettere, cifre e spazi (un trattino è rifiutato),
 * niente spazi doppi né ai lati
 */
export function cloudFolderName(project: string): string {
  const name = project
    .replace(/[^\p{L}\p{N} _]+/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  return name || 'Progetto'
}

export function cloudFolder(project: string): string {
  return `${CLOUD_ROOT}/${cloudFolderName(project)}`
}

export function manifestFile(projectFolder: string): string {
  return join(projectFolder, 'export', 'tts-cloud.json')
}

async function readManifest(file: string, folder: string): Promise<Manifest> {
  try {
    const m = JSON.parse(await readFile(file, 'utf8')) as Manifest
    if (m.version === 1 && m.folder === folder && m.files && m.paths) return m
  } catch {
    // nuovo
  }
  return { version: 1, folder, files: {}, paths: {} }
}

/** Tutti i file di una cartella del cloud (le pagine arrivano 200 alla volta) */
export async function listFolder(client: TtsClient, folder: string): Promise<CloudList> {
  const files: CloudFile[] = []
  let offset = 0
  let folders: string[] = []
  for (;;) {
    const page = await client.run<CloudList>('cloud.list', { folder, offset, limit: 200 })
    folders = page.folders ?? folders
    files.push(...(page.files ?? []).filter((f) => f.folder === folder))
    if (page.nextOffset == null || page.nextOffset <= offset || !page.files?.length) break
    offset = page.nextOffset
  }
  return { files, total: files.length, folders }
}

/** Crea Stella e Stella/<progetto> se mancano */
async function ensureFolder(client: TtsClient, folder: string): Promise<void> {
  const root = await client.run<CloudList>('cloud.list', { limit: 1 })
  const folders = new Set(root.folders ?? [])
  const [parent, name] = [CLOUD_ROOT, folder.slice(CLOUD_ROOT.length + 1)]
  if (!folders.has(parent)) await client.run('cloud.folder-create', { name: parent })
  if (!folders.has(folder)) await client.run('cloud.folder-create', { parent, name })
}

/** Percorso locale di un indirizzo file:/// scritto dall'esportazione (ttsImageUrl) */
export function localPath(url: string): string | null {
  return url.startsWith('file:///') ? url.slice('file:///'.length) : null
}

/** Tutte le stringhe file:/// di un oggetto JSON, sostituite con map (se c'è) */
function walk(value: unknown, found: Set<string>, map?: Map<string, string>): unknown {
  if (typeof value === 'string') {
    if (!value.startsWith('file:///')) return value
    found.add(value)
    return map?.get(value) ?? value
  }
  if (Array.isArray(value)) return value.map((v) => walk(v, found, map))
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {}
    for (const [k, v] of Object.entries(value)) out[k] = walk(v, found, map)
    return out
  }
  return value
}

export interface CloudUploadOptions {
  home: string
  projectFolder: string
  project: string
  /** JSON scritti dall'esportazione, da riscrivere con gli indirizzi online */
  jsonFiles: string[]
  /** Cancella dal cloud la versione vecchia dei file cambiati */
  replace: boolean
  /** Quanti caricamenti ci saranno, per la barra di avanzamento */
  onTotal(n: number): void
  /** Un caricamento finito; lancia un'eccezione se l'esportazione è stata annullata */
  onStep(): void
}

export interface CloudUploadResult {
  uploaded: number
  reused: number
  deleted: number
  warnings: string[]
  /**
   * Indirizzo vecchio → nuovo per aggiornare il tavolo aperto: l'indirizzo sul computer di ogni
   * file e l'indirizzo online della versione precedente di un file cambiato
   */
  urlMap: Record<string, string>
}

const sha1 = (data: Buffer): string => createHash('sha1').update(data).digest('hex')

export async function uploadToCloud(o: CloudUploadOptions): Promise<CloudUploadResult> {
  const client = await TtsClient.open(o.home)
  const folder = cloudFolder(o.project)
  const result: CloudUploadResult = {
    uploaded: 0,
    reused: 0,
    deleted: 0,
    warnings: [],
    urlMap: {}
  }

  const jsons = new Map<string, unknown>()
  const urls = new Set<string>()
  for (const file of o.jsonFiles) {
    const data = JSON.parse(await readFile(file, 'utf8')) as unknown
    jsons.set(file, data)
    walk(data, urls)
  }

  const shaOf = new Map<string, string>()
  const bytesOf = new Map<string, number>()
  for (const url of urls) {
    const path = localPath(url) as string
    const data = await readFile(path)
    if (data.length > MAX_BYTES) throw new TtsError('too_large', path)
    shaOf.set(path, sha1(data))
    bytesOf.set(path, data.length)
  }

  await ensureFolder(client, folder)
  const mFile = manifestFile(o.projectFolder)
  const manifest = await readManifest(mFile, folder)
  // un file cancellato a mano dal Cloud Manager si ricarica
  const online = await listFolder(client, folder)
  const onlineUrls = new Set(online.files.map((f) => f.url))
  for (const [sha, f] of Object.entries(manifest.files))
    if (!onlineUrls.has(f.url)) delete manifest.files[sha]

  const toUpload = new Map<string, string>()
  for (const [path, sha] of shaOf)
    if (!manifest.files[sha] && !toUpload.has(sha)) toUpload.set(sha, path)
  o.onTotal(toUpload.size)
  result.reused = new Set(shaOf.values()).size - toUpload.size

  const save = async (): Promise<void> => {
    await mkdir(dirname(mFile), { recursive: true })
    await writeFile(mFile, JSON.stringify(manifest, null, 2) + '\n')
  }
  try {
    for (const [sha, path] of toUpload) {
      const r = await client.run<{ url: string; name: string }>(
        'cloud.upload',
        { path, folder },
        UPLOAD_TIMEOUT
      )
      manifest.files[sha] = { url: r.url, name: r.name }
      result.uploaded += 1
      o.onStep()
    }
  } catch (e) {
    // annullata o interrotta: i file già caricati restano ricordati, la prossima volta non si
    // ricaricano; i JSON restano con gli indirizzi del computer
    await save()
    throw e
  }

  // versioni vecchie dei percorsi cambiati, se nessun altro percorso le usa più
  const before = { ...manifest.paths }
  for (const [path, sha] of shaOf) manifest.paths[path] = sha
  const used = new Set(Object.values(manifest.paths))
  const stale = new Set<string>()
  for (const [path, sha] of shaOf) {
    const old = before[path]
    if (old && old !== sha && !used.has(old)) stale.add(old)
  }

  const map = new Map<string, string>()
  for (const url of urls) {
    const sha = shaOf.get(localPath(url) as string) as string
    map.set(url, manifest.files[sha].url)
  }
  for (const [file, data] of jsons)
    await writeFile(file, JSON.stringify(walk(data, new Set(), map), null, 2) + '\n')
  for (const [from, to] of map) result.urlMap[from] = to
  for (const [path, sha] of shaOf) {
    const old = before[path] && before[path] !== sha ? manifest.files[before[path]] : undefined
    if (old && old.url !== manifest.files[sha].url) result.urlMap[old.url] = manifest.files[sha].url
  }

  if (o.replace && stale.size) {
    const byUrl = new Map(online.files.map((f) => [f.url, f]))
    for (const sha of stale) {
      const entry = manifest.files[sha]
      const f = entry && byUrl.get(entry.url)
      if (f) {
        try {
          await client.run('cloud.delete', { id: f.id, revision: f.revision, confirm: true })
          result.deleted += 1
        } catch (e) {
          result.warnings.push(`${f.name}: ${(e as Error).message}`)
          continue
        }
      }
      delete manifest.files[sha]
    }
  }

  await save()
  return result
}

/** File della cartella del progetto sul cloud che nessun oggetto esportato usa più */
export async function unusedCloudFiles(
  home: string,
  projectFolder: string,
  project: string
): Promise<CloudFile[]> {
  const client = await TtsClient.open(home)
  const folder = cloudFolder(project)
  const manifest = await readManifest(manifestFile(projectFolder), folder)
  const inUse = new Set(Object.values(manifest.paths).map((sha) => manifest.files[sha]?.url))
  const online = await listFolder(client, folder)
  return online.files.filter((f) => !inUse.has(f.url))
}

/** Cancella i file scelti (solo della cartella del progetto); restituisce quanti */
export async function deleteCloudFiles(
  home: string,
  project: string,
  files: { id: string; revision: string; folder: string }[]
): Promise<number> {
  const client = await TtsClient.open(home)
  const folder = cloudFolder(project)
  let n = 0
  for (const f of files) {
    if (f.folder !== folder) continue
    await client.run('cloud.delete', { id: f.id, revision: f.revision, confirm: true })
    n += 1
  }
  return n
}
