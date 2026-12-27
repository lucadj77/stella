import type { RecentProject } from '../shared/api'
import type { ExportContext, Scene } from '../shared/export'
import type { Template } from '../shared/model/template'
import { RECENT, del, get, getAll, put } from './fs/idb'
import { FrameWindow } from './exportFrame'
import { access, readdir } from './shims/fs'
import { LEGACY_PROJECT_FILES, PROJECT_FILE } from '../shared/project'
import { MANIFEST_FILE } from '../shared/sync/types'

// Progetti recenti della versione web, nel database del browser (vedi main/project/recent.ts)

const MAX_RECENT = 24
const THUMB_SIZE = 360

interface Entry {
  name: string
  openedAt: number
  thumbnail?: string
  /** Impronta di ciò che la miniatura disegna: se cambia, all'apertura si rifà */
  thumbnailKey?: string
}

export async function listRecent(): Promise<RecentProject[]> {
  const all = await getAll<Entry>(RECENT)
  // il permesso sulle cartelle si chiede all'apertura: qui non si sa se ci sono ancora
  return all
    .map(({ key, value }) => ({ folder: key, ...value, missing: false }))
    .sort((a, b) => b.openedAt - a.openedAt)
}

/**
 * App per tablet e telefono: anche i progetti nella cartella dell'app che non sono fra i recenti
 * (copiati con l'app File, o arrivati con una versione precedente); i recenti dentro la cartella
 * dell'app che non ci sono più risultano mancanti.
 */
export async function listDeviceProjects(appRoot: string): Promise<RecentProject[]> {
  const recent = await listRecent()
  let names: string[]
  try {
    names = (await readdir(appRoot)) as string[]
  } catch {
    return recent
  }
  const present = new Set<string>()
  for (const n of names) {
    if (n.startsWith('.')) continue
    const folder = `${appRoot}/${n}`
    for (const f of [PROJECT_FILE, ...LEGACY_PROJECT_FILES])
      if (
        await access(`${folder}/${f}`).then(
          () => true,
          () => false
        )
      ) {
        present.add(folder)
        break
      }
  }
  const known = new Set(recent.map((r) => r.folder))
  const marked = recent.map((r) =>
    r.folder.startsWith(appRoot + '/') && !present.has(r.folder) ? { ...r, missing: true } : r
  )
  const others = [...present]
    .filter((f) => !known.has(f))
    .map((folder) => ({
      folder,
      name: folder.slice(appRoot.length + 1),
      openedAt: 0,
      missing: false
    }))
  const has = (folder: string): Promise<boolean> =>
    access(`${folder}/${MANIFEST_FILE}`).then(
      () => true,
      () => false
    )
  return Promise.all(
    [...marked, ...others].map(async (r) => (r.missing ? r : { ...r, synced: await has(r.folder) }))
  )
}

export async function addRecent(folder: string, name: string): Promise<void> {
  const old = await get<Entry>(RECENT, folder)
  await put(RECENT, folder, { ...old, name, openedAt: Date.now() })
  const list = await listRecent()
  for (const e of list.slice(MAX_RECENT)) await del(RECENT, e.folder)
}

/** Nome con cui il progetto compare nei recenti, se c'è */
export async function recentName(folder: string): Promise<string | undefined> {
  return (await get<Entry>(RECENT, folder))?.name
}

export async function removeRecent(folder: string): Promise<void> {
  await del(RECENT, folder)
}

export async function thumbnailKey(template: Template, context: ExportContext): Promise<string> {
  const data = new TextEncoder().encode(JSON.stringify([THUMB_SIZE, template, context]))
  const hash = new Uint8Array(await crypto.subtle.digest('SHA-1', data))
  return [...hash].map((b) => b.toString(16).padStart(2, '0')).join('')
}

/** La miniatura c'è ed è stata disegnata da questo template con questo contesto */
export async function thumbnailUpToDate(folder: string, key: string): Promise<boolean> {
  const entry = await get<Entry>(RECENT, folder)
  return !!entry?.thumbnail && entry.thumbnailKey === key
}

export async function saveThumbnail(
  folder: string,
  template: Template,
  context: ExportContext,
  key?: string
): Promise<void> {
  const scale = THUMB_SIZE / Math.max(template.width, template.height)
  const w = Math.max(1, Math.round(template.width * scale))
  const h = Math.max(1, Math.round(template.height * scale))
  const scene: Scene = {
    pages: [
      {
        width: template.width,
        height: template.height,
        items: [{ x: 0, y: 0, template, side: 'front', mode: 'trim' }],
        lines: []
      }
    ],
    scale: w / template.width,
    background: null,
    lineColor: '#000',
    lineWidth: 0,
    linesOver: false
  }
  const win = await FrameWindow.open(context)
  try {
    await win.show(scene, w, h)
    const png = (await win.capture(w, h)).toPNG()
    const entry = await get<Entry>(RECENT, folder)
    if (entry)
      await put(RECENT, folder, {
        ...entry,
        thumbnail: 'data:image/png;base64,' + png.toString('base64'),
        thumbnailKey: key
      })
  } finally {
    win.close()
  }
}
