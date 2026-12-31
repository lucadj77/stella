import type { LoadedProject, LoadedSet, ProjectFile } from '../../../shared/project'
import { type Message } from '../../../shared/messages'
import { rediffDerived } from '../../../shared/model/inherit'
import type { Template } from '../../../shared/model/template'
import {
  renameInDefinitions,
  renameInSheet,
  renameInTemplate,
  type RenameKind
} from '../../../shared/model/rename'
import { type FindScope } from '../../../shared/model/projectFind'
import { assetUrl } from '../render/assets'
import { imageSize } from '../render/imageSize'
import { resolveAsset } from '../../../shared/model/assets'
import { type Variables } from '../../../shared/model/variables'
import { thumbnailTemplate } from '../../../shared/model/thumbnail'
import type { HistoryEntry, Place } from '../history'

// Costanti, tipi e piccole funzioni di App e dei suoi pezzi (app/*.tsx), senza stato.

/** Errori di apertura per cui si propone di ripristinare il file di progetto o un backup */
export const RESCUE_ERRORS = ['load.emptyProjectFile', 'load.unreadableProjectFile']

export const NO_SOURCES = {}
export const NO_ASSETS: NonNullable<LoadedProject['assets']> = []
export const NO_STYLES: Record<string, string> = {}
/** Da quante voci stili e variabili hanno il campo per filtrarle */
export const FILTER_FROM = 12
export const NO_VARIABLES: Variables = {}
export const UI_ZOOM_KEY = 'uiZoom'
export const UI_ZOOMS = [0.8, 0.9, 1, 1.1, 1.25, 1.4, 1.6]
export const WEBSITE = 'https://github.com/lucadj77/stella'

/** Copia delle modifiche non salvate, per recuperarle dopo una chiusura sbagliata */
export interface RecoverySnapshot {
  version: 1
  file: ProjectFile
  sets: LoadedSet[]
  templates: Template[]
  dirty: string[]
  dirtySheets: string[]
  trashedSheets: string[]
  /** File dei template eliminati da spostare in deleted/ al salvataggio (manca nei recuperi vecchi) */
  trashedTemplates?: string[]
  fileDirty: boolean
}

/** Template eliminato, da spostare nel cestino al salvataggio; tpl null se viene da un recupero */
export interface TrashedTemplate {
  file: string
  tpl: Template | null
}

/** Il file del template sul disco (templates/<file>.json), anche se è stato rinominato */
export function diskFile(x: Template): string {
  return x.origin ?? x.file ?? x.name
}

/** Attesa dopo l'ultima modifica prima di scrivere il recupero (ms) */
export const RECOVERY_DELAY = 3000

/** Ultima scelta di Dati nell'editor, per progetto e template; null: nessun dato */
export type EditorData = { set: string; row: number } | null
export const EDITOR_DATA_KEY = 'editorData:'

export function readEditorData(folder: string): Record<string, EditorData> {
  try {
    return JSON.parse(localStorage.getItem(EDITOR_DATA_KEY + folder) ?? '{}')
  } catch {
    return {}
  }
}

export function editorDataFor(folder: string | undefined, template: string): EditorData {
  return folder ? (readEditorData(folder)[template] ?? null) : null
}

export function rememberEditorData(folder: string, template: string, data: EditorData): void {
  try {
    const all = readEditorData(folder)
    if (JSON.stringify(all[template] ?? null) === JSON.stringify(data)) return
    if (data) all[template] = data
    else delete all[template]
    localStorage.setItem(EDITOR_DATA_KEY + folder, JSON.stringify(all))
  } catch {
    // preferenza non essenziale
  }
}

export function loadUiZoom(): number {
  try {
    const z = Number(localStorage.getItem(UI_ZOOM_KEY))
    return UI_ZOOMS.includes(z) ? z : 1
  } catch {
    return 1
  }
}

/** Stato dei dati per annulla/ripristina */
/** Stato del progetto per ⌘Z: vedi history.ts */
export type DataSnapshot = HistoryEntry
export const COALESCE_MS = 1200
export type Selected = Place
export interface UndoStack {
  past: DataSnapshot[]
  future: DataSnapshot[]
  /** Chiave dell'ultimo passo: le modifiche ravvicinate con la stessa chiave si uniscono */
  key?: string
  at: number
}

/** Ridisegna la miniatura per la schermata di ingresso; un errore non disturba il lavoro */
export async function updateThumbnail(project: LoadedProject, onlyIfStale: boolean): Promise<void> {
  const cover = project.file.cover
  const image = cover && 'image' in cover ? resolveAsset(cover.image, project.assets) : null
  const size = image?.ok ? await imageSize(assetUrl(image.path)) : null
  const tpl = thumbnailTemplate(project, size ? size.w / size.h : undefined)
  if (!tpl) return
  const context = {
    assets: project.assets,
    fonts: project.fonts,
    styles: project.file.styles ?? {},
    variables: project.file.variables ?? {}
  }
  window.api.saveThumbnail(project.folder, tpl, context, onlyIfStale).catch((e) => console.error(e))
}

/** Il progetto con i riferimenti a una variabile o a uno stile rinominati ovunque */
/** Dove cerca il cerca e sostituisci nel progetto */
export function findScope(p: LoadedProject): FindScope {
  return {
    documents: p.documents ?? [],
    notes: p.notes ?? [],
    sets: p.sets,
    templates: p.templates,
    variables: p.file.variables ?? {}
  }
}

export function renameReferences(
  p: LoadedProject,
  kind: RenameKind,
  from: string,
  to: string
): LoadedProject {
  const renamed = p.templates.map((t) => renameInTemplate(t, kind, from, to))
  // i derivati ricalcolano le differenze; quelli che la rinomina non tocca restano come sono
  const templates = rediffDerived(renamed).map((t, i) =>
    renamed[i] === p.templates[i] ? p.templates[i] : t
  )
  const sets = p.sets.map((x) => {
    if (!x.data) return x
    const tpl = p.templates.find((t) => t.name === x.template) ?? null
    const data = renameInSheet(x.data, tpl, kind, from, to)
    return data === x.data ? x : { ...x, data }
  })
  const defs = renameInDefinitions(p.file.variables ?? {}, p.file.styles ?? {}, kind, from, to)
  return { ...p, templates, sets, file: { ...p.file, ...defs } }
}

/** La schermata aperta: cambiandola, una schermata che aveva avuto un errore riparte */
export function screenKey(s: Selected, doc: string | null): string {
  if (doc) return `doc:${doc}`
  return s.kind === 'set' ? `set:${s.index}` : `${s.kind}:${s.name}`
}

/** Dopo aver aperto una finestra sopra un'altra: il fuoco va a quella nuova, così Esc la chiude */
export function focusTopDialog(): void {
  requestAnimationFrame(() => {
    const all = document.querySelectorAll<HTMLElement>('.dialog-backdrop')
    all[all.length - 1]
      ?.querySelector<HTMLElement>('input, select, textarea, button:not(.dialog-close)')
      ?.focus()
  })
}

/**
 * Un avviso del caricamento che nel frattempo non vale più: il template che mancava è stato
 * creato, il set senza foglio ora ha i dati. Senza questo l'avviso restava fino alla ×.
 */
export function warningSolved(w: Message, project: LoadedProject): boolean {
  const p = w.params ?? {}
  if (w.key === 'load.missingTemplate') return project.templates.some((t) => t.name === p.template)
  if (w.key === 'load.missingSheet')
    return project.sets.some((s) => s.name === p.set && s.data !== null)
  return false
}
