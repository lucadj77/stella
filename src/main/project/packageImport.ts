import JSZip from 'jszip'
import { readFile } from 'fs/promises'
import { join } from 'path'
import { MessageError, msg } from '../../shared/messages'
import {
  collectPackage,
  findConflicts,
  parseManifest,
  planImport,
  PACKAGE_MANIFEST,
  type ImportPlan,
  type PackageManifest
} from '../../shared/model/package'
import { normalizeTemplate } from '../../shared/model/normalize'
import { withGroups } from '../../shared/model/order'
import type { LoadedProject, ProjectFile } from '../../shared/project'
import { readyTemplate } from '../../shared/readyTemplates'
import { readNotes, saveNote } from './notes'
import { readAssetFiles, writeAssetFiles } from './packageFiles'
import { saveData } from './save'
import { saveTemplate } from './templates'

// Pacchetti di template e set dalla riga di comando (stella pack, stella add-template) e i
// template pronti inclusi nell'app (resources/ready-templates, vedi shared/readyTemplates.ts).
// Nell'app li importa il renderer (App.tsx, importPackage), con le scelte dell'utente; qui si
// prende sempre la scelta proposta: nome libero per template e set, i file del progetto restano.

/** Cartella dei template pronti inclusi nell'app: il main sta in out/main, resources/ è due livelli sopra */
export function readyRoot(): string {
  return join(__dirname, '..', '..', 'resources', 'ready-templates')
}

/** Lo ZIP di un template pronto nella lingua chiesta (italiano o inglese) */
export async function readReadyTemplate(
  id: string,
  lang: string,
  root = readyRoot()
): Promise<{ name: string; data: Uint8Array }> {
  const t = readyTemplate(id)
  if (!t) throw new MessageError(msg('ready.unknown', { id }))
  const l = lang === 'it' ? 'it' : 'en'
  const name = `${t.id}.zip`
  return { name, data: new Uint8Array(await readFile(join(root, l, name))) }
}

/** Lo ZIP di un pacchetto, come quello che scrive l'app (Esporta pacchetto) */
export async function packageZip(
  project: LoadedProject,
  what: { kind: 'template' | 'set'; name: string; everything?: boolean },
  notes: { name: string; text: string }[] = []
): Promise<{ data: Uint8Array; manifest: PackageManifest }> {
  const manifest: PackageManifest = {
    ...collectPackage(
      {
        templates: project.templates,
        sets: project.sets,
        assets: project.assets,
        fonts: project.fonts,
        sources: project.sources,
        variables: project.file.variables ?? {},
        styles: project.file.styles ?? {},
        order: project.file.order
      },
      what
    ),
    ...(notes.length ? { notes } : {})
  }
  const zip = new JSZip()
  zip.file(PACKAGE_MANIFEST, JSON.stringify(manifest, null, 2) + '\n')
  for (const f of await readAssetFiles(project.folder, manifest.assets))
    zip.file(`assets/${f.path}`, f.data)
  const data = await zip.generateAsync({ type: 'uint8array', compression: 'DEFLATE' })
  return { data, manifest }
}

/** Manifesto e file di uno ZIP di pacchetto */
export async function readPackageZip(picked: {
  name: string
  data: Uint8Array
}): Promise<{ manifest: PackageManifest; files: Map<string, Uint8Array> }> {
  let zip: JSZip
  try {
    zip = await JSZip.loadAsync(picked.data)
  } catch {
    throw new MessageError(msg('package.notZip', { file: picked.name }))
  }
  const entry = zip.file(PACKAGE_MANIFEST)
  const manifest = entry ? parseManifest(JSON.parse(await entry.async('string'))) : null
  if (!manifest) throw new MessageError(msg('package.notPackage', { file: picked.name }))
  const files = new Map<string, Uint8Array>()
  for (const a of manifest.assets) {
    const f = zip.file(`assets/${a}`)
    if (f) files.set(a, await f.async('uint8array'))
  }
  manifest.assets = manifest.assets.filter((a) => files.has(a))
  return { manifest, files }
}

const equal = (a: Uint8Array, b: Uint8Array): boolean =>
  a.length === b.length && a.every((x, i) => x === b[i])

/**
 * Mette un pacchetto nel progetto su disco, con le scelte proposte (nome libero per template e
 * set già presenti, i file e le variabili del progetto restano). Chi chiama fa prima il backup.
 */
export async function importPackageInto(
  project: LoadedProject,
  pkg: { manifest: PackageManifest; files: Map<string, Uint8Array> }
): Promise<ImportPlan> {
  const { manifest, files } = pkg
  const scope = {
    templates: project.templates,
    sets: project.sets,
    assets: project.assets,
    variables: project.file.variables ?? {},
    styles: project.file.styles ?? {}
  }
  const candidates = findConflicts(manifest, scope, () => false).filter((c) => c.existing)
  const mine = new Map(
    (await readAssetFiles(project.folder, [...new Set(candidates.map((c) => c.existing!))])).map(
      (f) => [f.path, f.data] as const
    )
  )
  const conflicts = findConflicts(manifest, scope, (a, b) => {
    const x = files.get(a)
    const y = mine.get(b)
    return !!x && !!y && equal(x, y)
  })
  const notes = await readNotes(project.folder)
  const plan = planImport(manifest, { ...scope, notes }, conflicts, {})
  if (plan.files.length)
    await writeAssetFiles(
      project.folder,
      plan.files.map((f) => ({ path: f.to, data: files.get(f.from)! })),
      plan.files.flatMap((f) => (f.replaces ? [f.replaces] : [])),
      plan.sources
    )
  for (const t of plan.templates) {
    const tpl = normalizeTemplate(t.raw)
    const old = project.templates.find((o) => o.name === tpl.name)
    await saveTemplate(project.folder, old?.file ? { ...tpl, file: old.file } : tpl)
  }
  let defs = project.file.sets
  for (const { set, replace } of plan.sets)
    defs = replace
      ? defs.map((x) => (x.name === set.definition.name ? set.definition : x))
      : [...defs, set.definition]
  const file: ProjectFile = {
    ...project.file,
    sets: defs,
    variables: { ...(project.file.variables ?? {}), ...plan.variables },
    styles: { ...(project.file.styles ?? {}), ...plan.styles }
  }
  const order = withGroups(project.file.order, plan.groups)
  if (order) file.order = order
  await saveData(project.folder, {
    file,
    sheets: plan.sets.map(({ set }) => ({
      name: set.definition.sheet ?? set.definition.name,
      headers: set.sheet.headers,
      rows: set.sheet.rows
    }))
  })
  for (const n of plan.notes) await saveNote(project.folder, n.name, n.text)
  return plan
}
