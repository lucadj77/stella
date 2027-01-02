import { copiesColumn } from '../shared/model/copies'
import { fetchGoogleSheet } from './project/googleSheets'
import { matchTabs } from '../shared/model/googleSheets'
import { app } from 'electron'
import { mkdir, mkdtemp, readdir, readFile, rm, stat, writeFile } from 'fs/promises'
import { tmpdir } from 'os'
import { dirname, join, resolve } from 'path'
import Papa from 'papaparse'
import { messageFromError, type Message } from '../shared/messages'
import type { LoadedProject, Sheet } from '../shared/project'
import {
  CliError,
  messageText,
  parseArgs,
  parseCardList,
  parseRowsFile,
  type Parsed
} from './cliParse'
import { bindRow, projectCards, rowToCard } from '../shared/model/bind'
import { systemOfSet } from '../shared/model/system'
import { imageVariable } from '../shared/model/variables'
import { documentLocalization, documentProblems, isCardSource } from '../shared/model/document'
import { isGenericFont } from '../shared/model/fonts'
import { HEAVY_PNG_BYTES, megabytes, resolveAsset } from '../shared/model/assets'
import { innerLayers, isPageSet, type Layer, type Template } from '../shared/model/template'
import type { DocExportFile } from '../shared/api'
import {
  DEFAULT_IMAGE,
  DEFAULT_PDF,
  DEFAULT_TTS,
  DEFAULT_CUT,
  type CutOptions,
  type ExportJob,
  type ExportSet,
  type SidesChoice,
  type TtsTableMode
} from '../shared/export'
import { buildSets } from '../shared/exportJob'
import { cutInstructions, planCut, type Translate } from '../shared/cutPlan'
import { localizationOf, missingTranslations, projectLanguages } from '../shared/model/language'
import { numberFormatting } from '../shared/model/numberFormat'
import { runExport } from './export/run'
import { ttsCloudEnv } from './tts/env'
import { renderDocument } from './export/docWindow'
import { writeDocumentExport } from './project/docExport'
import { artName } from '../shared/model/boxArt'
import { boxArtwork, boxShape, boxSheets } from '../shared/model/boxBuild'
import { sheetsHtml, type BoxKind } from '../shared/model/boxNets'
import { newBoxSpec, type BoxArrange, type BoxSpec } from '../shared/model/boxSpec'
import type { BoxSheet } from '../shared/model/tuckBox'
import { keepNamed } from '../shared/materials'
import { htmlToPdf } from './export/docPdf'
import { toBooklet } from './export/booklet'
import {
  BOOKLET_SHEETS,
  DEFAULT_SHEET,
  bookletSteps,
  docFileName,
  isBookletSheet,
  type BookletResult,
  type BookletSheet
} from '../shared/booklet'
import { pageOverflows, pagePngNames, pagesHtml } from '../shared/pagesExport'
import { ExportWindow } from './export/window'
import { promoFaceKey, renderPromo, type PromoFaceRef } from './export/promoWindow'
import {
  DEFAULT_PROMO,
  PROMO_AS,
  PROMO_FORMATS,
  PROMO_LIGHTS,
  PROMO_SURFACES,
  SURFACE_COLOR,
  type PromoAs,
  type PromoFormat,
  type PromoLight,
  type PromoMode,
  type PromoOptions,
  type PromoSurface
} from '../shared/promo'
import { existsSync } from 'fs'
import { toCmyk } from './export/cmyk'
import { loadProject } from './project/load'
import {
  assetFilePath,
  computerFolderPaths,
  setComputerFolders,
  setProjectShared
} from './project/sharedFolders'
import { loadSharedSettings, parseSharedFlag } from './project/sharedSettings'
import { createProject } from './project/create'
import { saveData } from './project/save'
import { pageDocument } from '../shared/model/pageDocument'
import { freeTemplateName } from '../shared/model/names'
import { inspectDataFile } from './project/inspect'
import { checkDataFile } from '../shared/model/dataCheck'
import { saveTemplate } from './project/templates'
import { sharingSets } from '../shared/model/sharedSheets'
import { renameSet } from '../shared/model/renameSet'
import { renameTemplate } from '../shared/model/renameTemplate'
import { followInDocuments } from '../shared/model/docRefs'
import { readNotes, saveDocument } from './project/notes'
import {
  importPackageInto,
  packageZip,
  readPackageZip,
  readReadyTemplate
} from './project/packageImport'
import { READY_TEMPLATES, readyLanguage } from '../shared/readyTemplates'
import { isValidSheetName, setColumns } from '../shared/model/sheet'
import {
  atLeast,
  columnStats,
  drawnAfter,
  fieldValues,
  MEASURES,
  pivot,
  rowAmounts,
  type Measure
} from '../shared/model/stats'
import { isValidTemplateName, walkLayers } from '../shared/model/normalize'
import { setProjectFolder } from './protocol'
import { systemFonts } from './library/systemFonts'
import { createBackup, pruneBackups } from './project/backup'
import { tableCardProblems, tableProblems } from '../shared/tableCheck'
import { botProblems } from '../shared/botCheck'
import { backupDirFor } from './project/backupPaths'
import {
  beginAgent,
  endAgent,
  readAgentLock,
  readAppState,
  UnsavedChangesError
} from './project/agentLock'
import { spawn } from 'child_process'
import { readManifest } from './sync/localFs'
import { readSyncSettings, syncFolder } from './sync'
import type { SyncPhaseCallback } from '../shared/sync/service'
import {
  AccessRevokedError,
  accessToken,
  readStoredToken,
  syncAvailable,
  tokenSaved,
  setStoredToken,
  type Stored
} from './sync/auth'
import type { SyncReport } from '../shared/api'

// Il comando stella: lo stesso programma dell'app, avviato con --cli, senza finestre. Serve a chi
// lavora su un progetto da terminale, in particolare a un'IA: legge, controlla, scrive i dati e
// disegna le carte. Vedi docs/cli.md. Testi in inglese, come gli identificatori dei file.

const HELP = `Usage: stella <command> [options]

Commands:
  info <project>                       Summary: sets, templates, variables, styles, assets
  check <project> [--set S] [--lang L] Problems on every card (missing images, fonts, markup,
                                       formulas); exit code 1 if there are any. Also lists texts
                                       not translated (warnings only): in L, or without --lang in
                                       every language besides the main one; --lang L also checks
                                       the cards drawn in L. Without --set it also checks the
                                       documents and the game tables (lines not understood, sets
                                       not in the project)
  check-data <project>                 How the data file is read: for each sheet the sets that
                                       use it, the columns their templates read and the sheet
                                       lacks, and problems (title above the headings, empty rows,
                                       merged cells, errors, formulas without a result)
  template <project> <name>            Layers of a template, with their data source
  rows <project> <set> [--csv|--json]  Rows of a set's sheet (default: tab-separated)
  set-rows <project> <set> <file>      Replace a set's rows with a .csv or .json file
                                       (a backup of the project is made first)
  pull-sheets <project> [<link>]       Replace the data of the sets with the tabs of the same
                                       name in a Google sheet shared by link (default: the link
                                       saved in the project; a new link is saved; backup first)
  rename-set <project> <set> <name>    Rename a set, its sheet in the data file and the export
                                       profiles that pick it (backup first)
  rename-template <project> <template> <name>
                                       Rename a template and its file; sets, derived templates
                                       and the cards' template column follow (backup first)
  render <project> [--set S] [--card N[,M,A-B]] [--side front|back|both]
         [--dpi 150] [--out folder] [--lang L]
                                       Draw cards as PNG files (default folder: export/stella-render)
  promo <project> [NAME | --list] [--mode components|spread|table] [--sets A,B] [--table NAME]
        [--players 2] [--per-set 4] [--seed 1] [--format wide|square|tall]
        [--surface wood|felt|slate|marble|concrete|linen|cork|paper|plain] [--color #rrggbb]
        [--light day|warm|cool|spot|flat] [--light-from -45] [--shadow 0.6]
        [--tilt 0] [--turn 0] [--zoom 1] [--pan X,Y] [--width 2400] [--dpi 200] [--out file.png]
        [--as SET=pawn|meeple|cube|disc|stand[,SET=…]]
                                       Promotional image: the components on a surface, posed
                                       (components), laid out in aligned rows (spread) or as a
                                       game table at the start of a game (table); --tilt above 0
                                       gives a perspective shot (default: export/promo.png, then
                                       promo-2.png…); --as shows the pieces of a set, in a
                                       tilted shot, as pawns, meeples, cubes or thick discs of
                                       their color, or standing upright. NAME draws again an
                                       image saved in Materials, as posed there (export/NAME.png,
                                       written over); with it only surface, light, shot and
                                       width options apply. --list shows the saved ones
  box <project> [NAME] [--sets A,B] [--kind tuck|lid|hinged|band] [--count N]
      [--arrange stack|sets|piles] [--piles 2] [--thick 0.3] [--room W,H,D]
      [--books DOC[=flat|half|quarter][:PAGES],…] [--fold SET=half|quarter,…]
      [--sheet a4|letter|a3|fit] [--color #rrggbb]
      [--no-pdf] [--dry-run] [--out file.pdf] [--json]
                                       Boxes: without NAME lists the boxes of the project. With
                                       NAME creates the box, or updates it with the flags given:
                                       sizes it on the cards of the sets, writes its artwork as a
                                       template (templates/NAME.json, to edit like any template)
                                       and saves the PDF to print (export/NAME box.pdf);
                                       --no-pdf stops after the template, --dry-run writes nothing
  export <project> --profile NAME [--lang L|all]
         [--tts-cloud [--tts-cloud-keep] [--tts-table add|update]]
                                       Run a named export profile saved in the project;
                                       --tts-cloud uploads a Tabletop Simulator export to Steam
                                       Cloud through the open game (TTS 2), --tts-cloud-keep
                                       keeps the old versions of changed files online,
                                       --tts-table add puts the objects on the hosted table,
                                       update changes the images of Stella's objects on it
  new <name> <parent folder>           Create an empty project
  add-template <project> [<id>|<file.zip>] [--lang en|it]
                                       Add a ready template of the app (without id: the list),
                                       or a template or set package, with its variants,
                                       variables, images, fonts, sample set and note; names
                                       already in the project get a free one (backup first)
  pack <project> (--set S | --template T) [--notes] [--all-variables] --out <file.zip>
                                       Write the package of a set (with its templates) or of a
                                       template, as Export package in the app; --notes puts
                                       the project notes in it, --all-variables every variable,
                                       style and file (also those a formula names by pieces)
  stats <project> <set> [--column C]  How many cards have each value of every field (or one),
                                       with sum, average, median, mode, min, max and standard
                                       deviation of numbers; empty cells count with the
                                       template's value, formula layers count too
        [--pivot ROW[,COL] [--measure count|sum|mean|median|mode|min|max|sd] [--of F]]
                                       Cross table of one or two fields (default: count)
        [--draw F [--hand 5] [--per-turn 1] [--at-least 1] [--turns 3] [--with S2,S3]]
                                       Odds of having at least N cards of each value of F after
                                       each turn, without reshuffling; --with mixes other sets in
  notes <project> [<name>]             The project notes (notes/*.md), all or one: the user's
                                       reminders, also for you; write them as Markdown files there
  playtests <project> [<name>]         Playtests recorded on Tabletop Simulator, newest first:
                                       the summary (playtest/*.md), all or one; the full log is
                                       playtest/<name>.jsonl, one move per line (read-only)
  docs <project> [<name>]              The project documents (docs/*.md: rules, sell sheet,
                                       appendix), all or one, with their problems (cards or
                                       images not found); write them as Markdown files there
  new-doc <project> <name> [--advanced [--size A4|A5|Letter|A4-landscape|WxH]] [--lang en|it]
                                       Create a document: docs/<name>.md with the sections of a
                                       rulebook, or with --advanced an advanced document (a set
                                       of pages, one row per page) with its page template and
                                       the variants cover, text and picture, picture and back,
                                       as New advanced document in the app (backup first)
  export-doc <project> [<name>] [--format pdf|html|docx|md|png] [--booklet [--sheet A4]] [--out folder] [--lang L]
                                       Export the documents, all or one, as in the app: PDF
                                       (default), standalone HTML, Word (docx), or Markdown with
                                       the cards as PNG files (default folder: export/docs);
                                       --lang draws the cards in that language instead of the
                                       document's 'language' setting. An advanced document (a
                                       set whose template has kind "page", one row per page)
                                       exports as pdf, html or png (one image per page)
  begin <project> [--note TEXT]        Start working: fails (exit code 3) if the Stella app has
                                       unsaved changes in the project, otherwise the app locks
                                       itself until 'end'
  end <project>                        Finish working: the app unlocks and reloads the project
  sync <project> [--json] [--no-backup]
                                       Synchronize a project already linked to StellaSync with
                                       Google Drive, as Sync now in the app (backup on Drive
                                       included when due; it can take some minutes on a large
                                       project: --no-backup leaves it to the next sync). Progress
                                       goes to stderr. Exit code 1 if there are conflicts or
                                       files not synced, 2 if it could not start, 3 if the app
                                       has unsaved changes. It never links the account or the
                                       project: that is done in the app
  sync <project> --status [--json]     Account linked, project linked, last sync (changes nothing)
  version                              The version of this stella command (also --version)
  help                                 This text

<project> is the project folder (the one with stella.json).
Shared image folders (stella.json "sharedFolders") are found where the Stella app on this
computer says; --shared Name=<folder> (repeatable) overrides that for one command.
Add --json to info, check, check-data, template, stats, notes, playtests, docs and sync for machine-readable output.`

const print = (s = ''): void => {
  process.stdout.write(s + '\n')
}

async function open(folder: string | undefined): Promise<LoadedProject> {
  if (!folder) throw new CliError('missing project folder')
  const project = await loadProject(resolve(folder))
  setProjectFolder(project.folder)
  setProjectShared(project.folder, project.file.sharedFolders)
  return project
}

function findSet(project: LoadedProject, name: string | undefined): LoadedProject['sets'][number] {
  if (!name) throw new CliError('missing set name')
  const set = project.sets.find((s) => s.name === name)
  if (!set) {
    const names = project.sets.map((s) => s.name).join(', ')
    throw new CliError(`no set "${name}" (sets: ${names || 'none'})`)
  }
  return set
}

function cardCount(rows: string[][], headers: string[], copies?: string): number {
  return rows.reduce((sum, r) => sum + rowToCard(headers, r, copies).amount, 0)
}

function layerSummary(l: Layer): string {
  const src = l.source
  const from =
    src.kind === 'fixed'
      ? 'fixed'
      : src.kind === 'formula'
        ? `formula ${src.expr}`
        : src.options
          ? `list ${src.column || l.name} [${src.options.join(', ')}]`
          : `column ${src.column || l.name}`
  const main =
    l.type === 'text'
      ? ` text=${JSON.stringify(l.text)}`
      : l.type === 'image'
        ? ` src=${JSON.stringify(l.src)}`
        : l.type === 'shape'
          ? ` ${l.shape} fill=${l.fill ?? 'none'}`
          : l.type === 'grid'
            ? ` ${l.rows}×${l.columns} ${l.cell} fill=${l.fill ?? 'none'}`
            : l.type === 'value'
              ? ` value=${JSON.stringify(l.value)}`
              : ''
  const snap = l.snap
    ? ` · TTS snap point${l.snap.rotated ? ` rotated ${l.snap.angle ?? 'as layer'}` : ''}${l.snap.tags.trim() ? ` tags ${JSON.stringify(l.snap.tags)}` : ''}`
    : ''
  const box = l.type === 'value' ? '' : ` at ${l.x},${l.y} size ${l.w}×${l.h} mm`
  const tr = l.type === 'text' ? l.texts : l.type === 'value' ? l.values : undefined
  const langs = Object.entries(tr ?? {})
    .map(([k, v]) => ` ${k}=${JSON.stringify(v)}`)
    .join('')
  return `${l.name} (${l.type})${box}${main}${langs} · value from ${from}${snap}${l.visible ? '' : ' · hidden'}`
}

function templateOutline(t: Template): string[] {
  const out = [
    `${t.name}: ${t.width}×${t.height} mm, bleed ${t.bleed} mm, corner radius ${t.cornerRadius} mm${t.shape ? `, shape ${t.shape}` : ''}`
  ]
  if (t.extends)
    out.push(
      `${t.variant ? 'variant of' : 'extends'} ${t.extends}; changes: ${JSON.stringify({ ...t.changes, added: t.changes?.added?.map((a) => a.layer.name) })}`
    )
  const walk = (layers: Layer[], depth: number): void => {
    for (const l of layers) {
      out.push(`${'  '.repeat(depth)}- ${layerSummary(l)}`)
      if (l.type === 'group') walk(l.children, depth + 1)
      // i gruppi che la griglia ripete nelle caselle
      if (l.type === 'grid') walk(l.groups, depth + 1)
    }
  }
  for (const side of ['front', 'back'] as const) {
    out.push(`${side} (top layer first):`)
    if (!t[side].length) out.push('  (empty)')
    walk(t[side], 1)
  }
  return out
}

async function info(p: Parsed): Promise<number> {
  const project = await open(p.positional[0])
  const f = project.file
  const data = {
    name: f.name,
    folder: project.folder,
    dataFile: f.dataFile,
    dataReadOnly: !!f.dataReadOnly,
    languages: projectLanguages(f),
    ...(f.names ? { names: f.names } : {}),
    sets: project.sets.map((s) => ({
      name: s.name,
      ...(s.names ? { names: s.names } : {}),
      template: s.template,
      sheet: s.sheet ?? s.name,
      rows: s.data?.rows.length ?? 0,
      cards: s.data ? cardCount(s.data.rows, s.data.headers, copiesColumn(s)) : 0,
      columns: s.data?.headers ?? []
    })),
    templates: project.templates.map((t) => ({
      name: t.name,
      ...(t.extends ? { extends: t.extends } : {}),
      ...(t.variant ? { variant: true } : {}),
      width: t.width,
      height: t.height,
      front: walkLayers(t.front).map((l) => `${l.name}:${l.type}`),
      back: walkLayers(t.back).map((l) => `${l.name}:${l.type}`)
    })),
    variables: Object.entries(f.variables ?? {}).map(([name, v]) => ({ name, ...v })),
    styles: f.styles ?? {},
    exportProfiles: (f.export?.named ?? []).map((n) => `${n.name} (${n.kind})`),
    assets: project.assets,
    sharedFolders: (f.sharedFolders ?? []).map((name) => ({
      name,
      found: !project.sharedMissing?.includes(name)
    })),
    fonts: [...new Set(project.fonts.map((x) => x.family))],
    notes: (project.notes ?? []).map((n) => n.name),
    documents: (project.documents ?? []).map((n) => n.name),
    unusedSheets: project.unusedSheets,
    warnings: project.warnings.map(messageText)
  }
  if (p.flags.json) {
    print(JSON.stringify(data, null, 2))
    return 0
  }
  print(`Project: ${data.name}  (${data.folder})`)
  print(`Data file: ${data.dataFile}${data.dataReadOnly ? ' (read-only)' : ''}`)
  if (data.languages.length)
    print(`Languages: ${data.languages.join(', ')} (main: ${data.languages[0]})`)
  print('Sets:')
  for (const s of data.sets)
    print(
      `  ${s.name}: template ${s.template}, sheet ${s.sheet}, ${s.rows} rows, ${s.cards} cards; columns: ${s.columns.join(', ') || '(none)'}`
    )
  print('Templates:')
  for (const t of data.templates)
    print(
      `  ${t.name}${t.extends ? ` (${t.variant ? 'variant of' : 'extends'} ${t.extends})` : ''}: ${t.width}×${t.height} mm; front: ${t.front.join(', ') || '(empty)'}; back: ${t.back.join(', ') || '(empty)'}`
    )
  print('Variables:')
  for (const v of data.variables) {
    const { name, ...rest } = v
    print(`  {${name}} ${JSON.stringify(rest)}`)
  }
  print('Styles:')
  for (const [k, v] of Object.entries(data.styles)) print(`  .${k}: ${v}`)
  if (data.exportProfiles.length) print(`Export profiles: ${data.exportProfiles.join(', ')}`)
  print(
    `Assets: ${data.assets.length} files (${project.assets.filter((a) => /\.(svg|png|jpe?g|webp)$/i.test(a)).length} images); fonts: ${data.fonts.join(', ') || 'none'}`
  )
  if (data.sharedFolders.length)
    print(
      `Shared folders (files as @Name/...): ${data.sharedFolders.map((s) => (s.found ? s.name : `${s.name} (not found on this computer)`)).join(', ')}`
    )
  if (data.notes.length) print(`Notes (notes/*.md): ${data.notes.join(', ')}`)
  if (data.documents.length) print(`Documents (docs/*.md): ${data.documents.join(', ')}`)
  if (data.unusedSheets.length) print(`Sheets not linked to a set: ${data.unusedSheets.join(', ')}`)
  for (const w of data.warnings) print(`Warning: ${w}`)
  return 0
}

async function fontCheck(project: LoadedProject): Promise<(family: string) => boolean> {
  const own = new Set(['nunito', ...project.fonts.map((f) => f.family.toLowerCase())])
  const installed = new Set(
    (await systemFonts().catch(() => [])).map((f) => f.family.toLowerCase())
  )
  return (family) => {
    const f = family.trim().toLowerCase()
    return !f || isGenericFont(f) || own.has(f) || installed.has(f)
  }
}

async function check(p: Parsed): Promise<number> {
  const project = await open(p.positional[0])
  // peso delle PNG usate, letto una volta per file
  const pngSizes = new Map<string, Promise<number>>()
  const pngSize = (path: string): Promise<number> => {
    if (!pngSizes.has(path))
      pngSizes.set(
        path,
        assetFilePath(project.folder, path)
          .then((file) => (file ? stat(file) : { size: 0 }))
          .then(
            (st) => st.size,
            () => 0
          )
      )
    return pngSizes.get(path)!
  }
  const only = typeof p.flags.set === 'string' ? p.flags.set : null
  if (only) findSet(project, only)
  const ctx = {
    assets: project.assets,
    styles: project.file.styles,
    variables: project.file.variables,
    hasFont: await fontCheck(project),
    cards: projectCards(project)
  }
  // --lang L: le carte si controllano in quella lingua; le traduzioni mancanti si cercano in L,
  // o senza --lang in tutte le lingue oltre la principale
  const langs = projectLanguages(project.file)
  const [language] = cliLanguages(project, p)
  const localization = localizationOf(project.file, project.sets, language)
  const report: { set: string; card: number; label: string; problems: string[] }[] = []
  const general = project.warnings.map(messageText)
  for (const s of project.sets) {
    if (only && s.name !== only) continue
    const tpl = project.templates.find((t) => t.name === s.template)
    if (!tpl || !s.data) continue
    const info = systemOfSet(project.file, s)
    for (const [i, row] of s.data.rows.entries()) {
      const bound = bindRow(s.data!.headers, row, tpl, project.templates, {
        ...ctx,
        system: { ...info, number: i + 1 },
        localization,
        numbers: numberFormatting(project.file, language)
      })
      const problems = bound.problems.map(messageText)
      // le immagini dei livelli: l'app le segnala solo all'esportazione
      for (const side of ['front', 'back'] as const)
        for (const l of visibleLayers(bound.template[side]))
          if (
            l.type === 'image' &&
            l.visible &&
            l.missing !== 'hide' &&
            l.src.trim() &&
            // un componente del progetto (card:Set/3) non è un file: i suoi problemi sono già sopra
            !isCardSource(l.src) &&
            // un'icona composta richiamata con i parametri (medaglione:valore=3) non è un file
            !imageVariable(
              l.src.trim().replace(/^\{/, '').split(':')[0],
              project.file.variables ?? {}
            )?.layers
          ) {
            const r = resolveAsset(l.src, project.assets)
            if (r.ok && /\.png$/i.test(r.path)) {
              const bytes = await pngSize(r.path)
              if (bytes > HEAVY_PNG_BYTES)
                problems.push(
                  `Layer ${l.name} (${side}): image "${r.path}" is a PNG of ${megabytes(bytes)} MB, which may not be drawn: convert it to JPG if it has no transparent parts`
                )
            }
            if (!r.ok)
              problems.push(
                `Layer ${l.name} (${side}): image "${l.src.trim()}" ${r.reason === 'ambiguous' ? `is ambiguous (${r.candidates.join(', ')})` : project.sharedMissing?.length ? `not found in assets (shared folders not found on this computer: ${project.sharedMissing.join(', ')})` : 'not found in assets'}`
              )
          }
      if (problems.length)
        report.push({
          set: s.name,
          card: i + 1,
          label: bound.label,
          problems: [...new Set(problems)]
        })
    }
  }
  // i documenti richiamano le carte di tutti i set: si controllano solo senza --set
  const documents = only ? [] : documentReport(project)
  // i tavoli di gioco: righe che non si capiscono e set che non ci sono (anche loro solo senza --set)
  const setNames = project.sets.map((x) => x.name)
  const tables = only
    ? []
    : (project.tables ?? []).flatMap((tb) =>
        [
          ...tableProblems(tb.text, setNames),
          // le carte che il tavolo non riesce a mettere, o messe più volte delle copie
          ...tableCardProblems(tb.text, project.sets).map((pr) => ({
            line: pr.line,
            problem: `card "${pr.ref}": ${messageText(pr.message)}`
          }))
        ]
          .sort((x, y) => x.line - y.line)
          .map((pr) => ({ table: tb.name, ...pr }))
      )
  // i profili dei bot: righe, tavoli, passi, posti e pulsanti che non ci sono
  const bots = only
    ? []
    : (project.bots ?? []).flatMap((b) =>
        botProblems(b.text, b.name, project.tables ?? []).map((pr) => ({ bot: b.name, ...pr }))
      )
  // traduzioni mancanti: solo avvisi, non cambiano il codice di uscita
  const translations = (
    p.flags.lang === undefined ? langs.slice(1) : language ? [language] : []
  ).flatMap((l) =>
    missingTranslations(
      {
        templates: project.templates,
        variables: project.file.variables,
        sets: only ? project.sets.filter((s) => s.name === only) : project.sets
      },
      l
    ).map((m) => ({ language: l, ...m }))
  )
  const total = general.length + report.length + documents.length + tables.length + bots.length
  if (p.flags.json)
    print(
      JSON.stringify(
        {
          warnings: general,
          cards: report,
          documents,
          tables,
          bots,
          missingTranslations: translations
        },
        null,
        2
      )
    )
  else {
    for (const w of general) print(`Warning: ${w}`)
    for (const r of report)
      for (const pr of r.problems) print(`${r.set} #${r.card} (${r.label}): ${pr}`)
    for (const d of documents) print(`docs/${d.document}.md line ${d.line}: ${d.problem}`)
    for (const tb of tables) print(`tables/${tb.table}.table line ${tb.line}: ${tb.problem}`)
    for (const b of bots) print(`tables/bot/${b.bot}.bot line ${b.line}: ${b.problem}`)
    for (const m of translations)
      print(`Missing translation (${m.language}): ${m.where}: "${short(m.text)}"`)
    print(
      total
        ? `${report.length} cards, ${documents.length} document lines, ${tables.length} table lines and ${bots.length} bot lines with problems`
        : 'No problems found'
    )
    if (translations.length) print(`${translations.length} texts not translated (warnings only)`)
  }
  return total ? 1 : 0
}

/** Un testo lungo accorciato per una riga di avviso */
function short(text: string): string {
  const one = text.replace(/\s+/g, ' ').trim()
  return one.length > 60 ? one.slice(0, 57) + '...' : one
}

async function template(p: Parsed): Promise<number> {
  const project = await open(p.positional[0])
  const name = p.positional[1]
  const t = project.templates.find((x) => x.name === name)
  if (!t) {
    const names = project.templates.map((x) => x.name).join(', ')
    throw new CliError(`no template "${name ?? ''}" (templates: ${names || 'none'})`)
  }
  if (p.flags.json) print(JSON.stringify(t, null, 2))
  else templateOutline(t).forEach((l) => print(l))
  return 0
}

async function rows(p: Parsed): Promise<number> {
  const project = await open(p.positional[0])
  const set = findSet(project, p.positional[1])
  const sheet = set.data ?? { name: set.sheet ?? set.name, headers: [], rows: [] }
  if (p.flags.json)
    print(
      JSON.stringify(
        sheet.rows.map((r) => Object.fromEntries(sheet.headers.map((h, i) => [h, r[i] ?? '']))),
        null,
        2
      )
    )
  else if (p.flags.csv) print(Papa.unparse([sheet.headers, ...sheet.rows]))
  else {
    print(['#', ...sheet.headers].join('\t'))
    sheet.rows.forEach((r, i) =>
      print([i + 1, ...r.map((c) => c.replace(/\n/g, '\\n'))].join('\t'))
    )
  }
  return 0
}

const UNSAVED =
  'the Stella app has unsaved changes in this project: ask the user to save (or reload) in the app, then try again'
const NOT_BEGUN =
  'the Stella app is open on this project: run "begin" first, so that the app locks itself and reloads the project at "end"'

/**
 * Prima di scrivere nel progetto: con modifiche non salvate nell'app si rifiuta; con l'app
 * aperta serve `begin`, altrimenti il prossimo salvataggio dell'app cancellerebbe le modifiche
 */
async function checkWritable(folder: string): Promise<void> {
  const app = await readAppState(folder)
  if (app?.dirty) throw new CliError(UNSAVED)
  if (app && !(await readAgentLock(folder))) throw new CliError(NOT_BEGUN)
}

/** Con il file dati in sola lettura (dataReadOnly in stella.json) i dati si cambiano solo fuori */
function checkDataWritable(project: LoadedProject): void {
  if (project.file.dataReadOnly)
    throw new CliError(
      `the data file ${project.file.dataFile} is read-only (dataReadOnly in stella.json): change the data in the file itself`
    )
}

async function setRows(p: Parsed): Promise<number> {
  const project = await open(p.positional[0])
  await checkWritable(project.folder)
  checkDataWritable(project)
  const set = findSet(project, p.positional[1])
  const file = p.positional[2]
  if (!file) throw new CliError('missing .csv or .json file')
  const { headers, rows: data } = parseRowsFile(
    await readFile(resolve(file), 'utf8'),
    file.toLowerCase().endsWith('.json')
  )
  if (!headers.length) throw new CliError('the file has no columns')
  const done = await backup(project)
  await saveData(project.folder, {
    sheets: [{ name: set.sheet ?? set.name, headers, rows: data }]
  })
  print(`${set.name}: wrote ${data.length} rows, columns ${headers.join(', ')}`)
  done()
  return 0
}

/**
 * Copia del progetto prima di cambiarlo, nella stessa cartella dei backup dell'app e con le
 * sue regole di pulizia (conta come backup automatico); la funzione restituita dice dove è finita
 */
async function backup(project: LoadedProject): Promise<() => void> {
  const made = await (async () => {
    const { dir, settings } = await backupDirFor(project.folder, project.file.name)
    const item = await createBackup(project.folder, project.file.name, dir, true)
    await pruneBackups(dir, settings.keep)
    return item
  })().catch(() => null)
  return () => {
    if (made) print(`Backup of the previous state: ${made.file}`)
  }
}

async function pullSheets(p: Parsed): Promise<number> {
  const project = await open(p.positional[0])
  await checkWritable(project.folder)
  checkDataWritable(project)
  const link = p.positional[1]?.trim() || project.file.googleSheet
  if (!link) throw new CliError('no Google Sheets link: pass one, it is then saved in the project')
  const tabs = await fetchGoogleSheet(link)
  const targets = matchTabs(
    tabs.map((t) => t.name),
    project.sets
  )
  const sheets: Sheet[] = []
  for (const tab of tabs) {
    const set = project.sets.find((s) => s.name === targets[tab.name])
    if (!set) {
      print(`${tab.name}: no set with this name, skipped`)
      continue
    }
    const name = set.data?.name ?? set.sheet ?? set.name
    // due set con lo stesso foglio: vale la prima scheda
    if (sheets.some((x) => x.name === name)) {
      print(`${tab.name}: sheet "${name}" already filled by another tab, skipped`)
      continue
    }
    sheets.push({ ...tab, name })
    print(`${tab.name} → ${set.name}: ${tab.rows.length} rows, columns ${tab.headers.join(', ')}`)
  }
  const file =
    link === project.file.googleSheet ? undefined : { ...project.file, googleSheet: link }
  if (!sheets.length && !file) return 0
  const done = await backup(project)
  await saveData(project.folder, { file, sheets })
  done()
  return 0
}

async function renameSetCommand(p: Parsed): Promise<number> {
  const project = await open(p.positional[0])
  await checkWritable(project.folder)
  const set = findSet(project, p.positional[1])
  const to = p.positional[2]?.trim()
  if (!to) throw new CliError('missing new name')
  if (to === set.name) throw new CliError(`the set is already called "${to}"`)
  if (!isValidSheetName(to))
    throw new CliError('invalid name: at most 31 characters, none of : \\ / ? * [ ]')
  const taken = [
    ...project.sets.filter((s) => s !== set).flatMap((s) => [s.name, s.data?.name ?? s.name]),
    ...project.unusedSheets
  ]
  if (taken.includes(to)) throw new CliError(`a set or sheet called "${to}" already exists`)
  const index = project.sets.indexOf(set)
  const csv = project.file.dataFile.toLowerCase().endsWith('.csv')
  // un foglio usato anche da altri set tiene il suo nome
  const r = renameSet(
    project.file,
    project.sets,
    index,
    to,
    csv,
    sharingSets(project.sets, index).length > 0 || !!project.file.dataReadOnly
  )
  const done = await backup(project)
  const sheet = r.sets[index].data
  await saveData(project.folder, { file: r.file, sheets: sheet?.origin ? [sheet] : [] })
  // le carte richiamate nei documenti seguono il nome nuovo
  const docs = followInDocuments(
    project.documents ?? [],
    { sets: project.sets, templates: project.templates },
    { sets: r.sets, templates: project.templates }
  )
  for (const d of docs.changed) await saveDocument(project.folder, d.name, d.text)
  print(
    `Renamed set "${set.name}" to "${to}"` +
      (sheet?.origin ? ', with its sheet' : `; its sheet is still "${r.file.sets[index].sheet}"`) +
      (docs.count
        ? `; ${docs.count} reference(s) updated in ${docs.changed.map((d) => d.name).join(', ')}`
        : '')
  )
  done()
  return 0
}

async function renameTemplateCommand(p: Parsed): Promise<number> {
  const project = await open(p.positional[0])
  await checkWritable(project.folder)
  const from = p.positional[1]
  const tpl = project.templates.find((t) => t.name === from)
  if (!tpl) {
    const names = project.templates.map((t) => t.name).join(', ')
    throw new CliError(`no template "${from ?? ''}" (templates: ${names || 'none'})`)
  }
  const to = p.positional[2]?.trim()
  if (!to) throw new CliError('missing new name')
  if (to === tpl.name) throw new CliError(`the template is already called "${to}"`)
  if (!isValidTemplateName(to)) throw new CliError('invalid name: no / \\ : * ? " < > |')
  const taken = project.templates
    .filter((t) => t !== tpl)
    .flatMap((t) => [t.name, t.file ?? t.name])
  if (taken.includes(to)) throw new CliError(`a template called "${to}" already exists`)
  const r = renameTemplate(project, tpl.name, to)
  const done = await backup(project)
  // prima i template, così i set nuovi trovano già il file con il nome nuovo
  const changed = r.templates.filter((t, i) => t !== project.templates[i])
  for (const t of changed) await saveTemplate(project.folder, t)
  const sheets = r.sets.flatMap((s, i) =>
    s.data && s.data !== project.sets[i].data ? [s.data] : []
  )
  await saveData(project.folder, { file: r.file, sheets })
  const derived = changed.length - 1
  print(
    `Renamed template "${tpl.name}" to "${to}"` +
      (derived ? `; ${derived} derived template(s) updated` : '') +
      (sheets.length ? `; template column updated in ${sheets.map((s) => s.name).join(', ')}` : '')
  )
  done()
  return 0
}

function selectCards(sets: ExportSet[], spec: string | true | undefined): ExportSet[] {
  if (typeof spec !== 'string') return sets
  const wanted = new Set(parseCardList(spec))
  return sets.map((s) => ({ ...s, cards: s.cards.filter((c) => wanted.has(c.n)) }))
}

async function exportJob(
  project: LoadedProject,
  job: ExportJob,
  /** Senza il riepilogo: chi chiama scrive il suo */
  quiet = false
): Promise<number> {
  const r = await runExport(job, {
    openWindow: (context) => ExportWindow.open(context),
    toCmyk,
    projectFolder: project.folder,
    platform: process.platform,
    home: app.getPath('home'),
    documents: app.getPath('documents'),
    context: {
      assets: project.assets,
      fonts: project.fonts,
      styles: project.file.styles ?? {},
      variables: project.file.variables ?? {}
    },
    onProgress: () => undefined,
    isCancelled: () => false,
    ttsCloud: ttsCloudEnv(app.getPath('home'), project.folder)
  })
  if (!quiet) print(`${r.files} files in ${r.folders.join(', ') || '(nothing exported)'}`)
  if (r.cloud)
    print(
      `Steam Cloud: ${r.cloud.uploaded} uploaded, ${r.cloud.reused} already online, ${r.cloud.deleted} old versions deleted`
    )
  if (r.cloud?.added !== undefined) print(`Open table: ${r.cloud.added} objects added`)
  if (r.cloud?.table) {
    const u = r.cloud.table
    print(
      `Open table: ${u.updated} updated, ${u.recreated} recreated, ${u.added} new (beside the table)`
    )
    if (u.missing.length)
      print(`Not in the project any more (left on the table): ${u.missing.join(', ')}`)
  }
  for (const w of r.warnings) print(`Warning: ${messageText(w)}`)
  return 0
}

/**
 * Lingue scelte con --lang: un codice del progetto, o all per tutte. Senza --lang la principale;
 * null vale la principale, che resta nella cartella di sempre
 */
function cliLanguages(project: LoadedProject, p: Parsed, all = false): (string | undefined)[] {
  const flag = p.flags.lang
  if (flag === undefined) return [undefined]
  const langs = projectLanguages(project.file)
  if (!langs.length)
    throw new CliError('--lang: the project has only one language (languages in stella.json)')
  if (all && flag === 'all') return langs.map((l, i) => (i === 0 ? undefined : l))
  if (typeof flag !== 'string' || !langs.includes(flag))
    throw new CliError(`--lang: one of ${langs.join(', ')}${all ? ' or all' : ''}`)
  return [flag === langs[0] ? undefined : flag]
}

async function render(p: Parsed): Promise<number> {
  const project = await open(p.positional[0])
  const setName = typeof p.flags.set === 'string' ? p.flags.set : null
  if (setName) findSet(project, setName)
  const [language] = cliLanguages(project, p)
  const sets = selectCards(buildSets(project, setName ? [setName] : [], language), p.flags.card)
  if (!sets.some((s) => s.cards.length)) throw new CliError('no cards to draw')
  const side = (typeof p.flags.side === 'string' ? p.flags.side : 'front') as SidesChoice
  if (!['front', 'back', 'both'].includes(side)) throw new CliError('--side: front, back or both')
  const dpi = Number(p.flags.dpi ?? 150)
  if (!(dpi >= 30 && dpi <= 1200)) throw new CliError('--dpi: a number between 30 and 1200')
  const out =
    typeof p.flags.out === 'string'
      ? resolve(p.flags.out)
      : join(project.folder, 'export', 'stella-render')
  return exportJob(project, {
    kind: 'images',
    project: project.file.name,
    sets,
    ...(language ? { language } : {}),
    options: {
      ...DEFAULT_IMAGE,
      folder: out,
      dpi,
      sides: side,
      pattern: side === 'both' ? '%set/%n_%side' : '%set/%n'
    }
  })
}

/** Un numero dato con un flag, fra due limiti; senza il flag vale `base` */
function numberFlag(p: Parsed, name: string, base: number, min: number, max: number): number {
  const v = p.flags[name]
  if (v === undefined) return base
  const n = Number(v)
  if (typeof v !== 'string' || !Number.isFinite(n) || n < min || n > max)
    throw new CliError(`--${name}: a number between ${min} and ${max}`)
  return n
}

/** Una scelta data con un flag, fra quelle ammesse; senza il flag vale `base` */
function choiceFlag<T extends string>(p: Parsed, name: string, base: T, all: readonly T[]): T {
  const v = p.flags[name]
  if (v === undefined) return base
  if (typeof v !== 'string' || !all.includes(v as T))
    throw new CliError(`--${name}: ${all.join(', ')}`)
  return v as T
}

/**
 * L'immagine di presentazione: la compone e la disegna una finestra nascosta, con le facce dei
 * pezzi disegnate dall'esportazione delle carte
 */
async function promo(p: Parsed): Promise<number> {
  const project = await open(p.positional[0])
  // un'immagine tenuta in Materiali, per nome: si ridisegna com'è, e le opzioni date la ritoccano
  const kept = project.file.promos ?? []
  const keptName = p.positional[1]?.trim()
  if (p.flags.list) {
    if (p.flags.json)
      print(
        JSON.stringify(
          kept.map((x) => ({ name: x.name, mode: x.scene.mode, pieces: x.scene.items.length })),
          null,
          2
        )
      )
    else if (!kept.length) print('no saved promotional images')
    else for (const x of kept) print(`${x.name}: ${x.scene.mode}, ${x.scene.items.length} pieces`)
    return 0
  }
  const saved = keptName ? kept.find((x) => x.name === keptName) : undefined
  if (keptName && !saved)
    throw new CliError(
      `no saved promotional image named "${keptName}" (saved: ${kept.map((x) => x.name).join(', ') || 'none'})`
    )
  if (saved)
    for (const f of ['mode', 'sets', 'table', 'players', 'per-set', 'seed', 'format', 'as'])
      if (p.flags[f] !== undefined)
        throw new CliError(
          `--${f} composes a new image: with a saved one only the surface, the light, the shot and the width can change`
        )
  // di una tenuta valgono le sue scelte, dove l'opzione non è data
  const base: PromoOptions = saved ? { ...DEFAULT_PROMO, ...saved.scene } : DEFAULT_PROMO
  const given = (f: string): boolean => p.flags[f] !== undefined
  const tables = (project.tables ?? []).map((t) => t.name)
  const wantTable = typeof p.flags.table === 'string' ? p.flags.table : ''
  if (wantTable && !tables.includes(wantTable))
    throw new CliError(`no table named "${wantTable}" (tables: ${tables.join(', ') || 'none'})`)
  const mode = choiceFlag<PromoMode>(p, 'mode', wantTable ? 'table' : 'components', [
    'components',
    'spread',
    'table'
  ])
  if (mode === 'table' && !tables.length) throw new CliError('--mode table: no tables in tables/')
  const sets =
    typeof p.flags.sets === 'string'
      ? p.flags.sets
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
      : []
  for (const s of sets) findSet(project, s)
  const surface = choiceFlag<PromoSurface>(p, 'surface', base.surface, PROMO_SURFACES)
  const color =
    typeof p.flags.color === 'string'
      ? p.flags.color
      : saved && !given('surface')
        ? base.color
        : SURFACE_COLOR[surface]
  if (!/^#[0-9a-f]{6}$/i.test(color)) throw new CliError('--color: a color like #8a5a33')
  let panX = saved ? base.panX : 0
  let panY = saved ? base.panY : 0
  if (p.flags.pan !== undefined) {
    const m = /^(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)$/.exec(String(p.flags.pan))
    if (!m) throw new CliError('--pan: two numbers in mm, like 40,-20')
    panX = Number(m[1])
    panY = Number(m[2])
  }
  const options: PromoOptions = {
    ...base,
    mode: saved ? base.mode : mode,
    table: saved ? base.table : wantTable || tables[0] || '',
    sets: saved ? base.sets : sets,
    players: numberFlag(p, 'players', base.players, 1, 12),
    perSet: numberFlag(p, 'per-set', base.perSet, 1, 9),
    seed: numberFlag(p, 'seed', base.seed, 0, 1e9),
    format: choiceFlag<PromoFormat>(
      p,
      'format',
      base.format,
      Object.keys(PROMO_FORMATS) as PromoFormat[]
    ),
    surface,
    color,
    light: choiceFlag<PromoLight>(p, 'light', base.light, PROMO_LIGHTS),
    lightFrom: numberFlag(p, 'light-from', base.lightFrom, -180, 180),
    shadow: numberFlag(p, 'shadow', base.shadow, 0, 1),
    tilt: numberFlag(p, 'tilt', saved ? base.tilt : 0, 0, 60),
    turn: numberFlag(p, 'turn', saved ? base.turn : 0, -180, 180),
    zoom: numberFlag(p, 'zoom', saved ? base.zoom : 1, 0.6, 2),
    panX,
    panY,
    width: numberFlag(p, 'width', base.width, 400, 6000)
  }
  if (typeof p.flags.as === 'string') {
    const shapes: Record<string, PromoAs> = {}
    for (const part of p.flags.as.split(',')) {
      const m = /^(.+)=(\w+)$/.exec(part.trim())
      if (!m || !PROMO_AS.includes(m[2] as PromoAs))
        throw new CliError(`--as: SET=${PROMO_AS.join('|')}, separated by commas`)
      findSet(project, m[1].trim())
      shapes[m[1].trim()] = m[2] as PromoAs
    }
    options.shapes = shapes
  }
  const dpi = numberFlag(p, 'dpi', 200, 50, 600)
  const dir = await mkdtemp(join(tmpdir(), 'stella-promo-'))
  try {
    /** Le facce che servono, disegnate come PNG una cartella per set e lette come indirizzi data: */
    const faces = async (refs: PromoFaceRef[]): Promise<Record<string, string>> => {
      const out: Record<string, string> = {}
      const names = [...new Set(refs.map((r) => r.set))]
      for (const [i, name] of names.entries()) {
        const rows = new Set(refs.filter((r) => r.set === name).map((r) => r.row))
        const built = buildSets(project, [name]).map((s) => ({
          ...s,
          cards: s.cards.filter((c) => rows.has(c.n))
        }))
        if (!built.some((s) => s.cards.length)) continue
        const folder = join(dir, String(i))
        await exportJob(
          project,
          {
            kind: 'images',
            project: project.file.name,
            sets: built,
            options: { ...DEFAULT_IMAGE, folder, dpi, sides: 'both', pattern: '%n_%side' }
          },
          true
        )
        for (const f of await readdir(folder)) {
          const m = /^(\d+)_(front|back)\.png$/.exec(f)
          if (!m) continue
          const data = await readFile(join(folder, f))
          out[promoFaceKey({ set: name, row: Number(m[1]), faceUp: m[2] === 'front' })] =
            `data:image/png;base64,${data.toString('base64')}`
        }
      }
      return out
    }
    const { png, pieces } = await renderPromo(
      project,
      options,
      faces,
      saved && { size: saved.scene.size, items: saved.scene.items }
    )
    if (!pieces) throw new CliError('nothing to show: no components with data for these choices')
    let file: string
    if (typeof p.flags.out === 'string') file = resolve(p.flags.out)
    else if (saved)
      // di un'immagine tenuta, sempre lo stesso file: chi la rifà vuole quella aggiornata
      file = join(
        project.folder,
        'export',
        `${saved.name.replace(/[\\/:*?"<>|]/g, ' ').trim() || 'promo'}.png`
      )
    else {
      // un nome libero, come dall'app: le immagini fatte prima restano
      file = join(project.folder, 'export', 'promo.png')
      for (let n = 2; existsSync(file); n++) file = join(project.folder, 'export', `promo-${n}.png`)
    }
    await mkdir(dirname(file), { recursive: true })
    await writeFile(file, png)
    print(`${pieces} pieces, ${options.width} px wide: ${file}`)
    return 0
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
}

/**
 * Scatole: crea o aggiorna una scatola del progetto (Materiali), il template con la sua grafica
 * e il PDF da stampare. Senza nome mostra quelle che ci sono.
 */
async function boxCommand(p: Parsed): Promise<number> {
  const project = await open(p.positional[0])
  const boxes = project.file.boxes ?? []
  const name = p.positional[1]?.trim()
  if (!name) {
    if (p.flags.json) print(JSON.stringify(boxes, null, 2))
    else if (!boxes.length) print('no boxes in this project')
    else
      for (const b of boxes)
        print(
          `${b.name}: ${b.spec.kind}, sets ${b.spec.sets.join(', ') || 'none'}` +
            (b.spec.art ? `, artwork in template "${b.spec.art}"` : ', no artwork template yet')
        )
    return 0
  }
  const kept = boxes.find((b) => b.name.toLowerCase() === name.toLowerCase())
  const list = (flag: string): string[] | null =>
    typeof p.flags[flag] === 'string'
      ? (p.flags[flag] as string)
          .split(',')
          .map((x) => x.trim())
          .filter(Boolean)
      : null
  const sets = list('sets')
  for (const x of sets ?? []) findSet(project, x)
  if (!kept && !sets?.length)
    throw new CliError(`new box "${name}": --sets A,B says what goes in it`)
  let spec: BoxSpec = kept ? { ...kept.spec } : newBoxSpec(sets ?? [])
  if (sets) spec.sets = sets
  spec.kind = choiceFlag<BoxKind>(p, 'kind', spec.kind, ['tuck', 'lid', 'hinged', 'band'])
  spec.sheet = choiceFlag<BoxSheet>(p, 'sheet', spec.sheet, ['a4', 'letter', 'a3', 'fit'])
  spec.arrange = choiceFlag<BoxArrange>(p, 'arrange', spec.arrange ?? 'stack', [
    'stack',
    'sets',
    'piles'
  ])
  if (p.flags.piles !== undefined) spec.piles = numberFlag(p, 'piles', 2, 2, 12)
  if (p.flags.count !== undefined) spec.count = numberFlag(p, 'count', 1, 1, 5000)
  if (p.flags.thick !== undefined) spec.cardThick = numberFlag(p, 'thick', 0.3, 0.05, 5)
  if (p.flags.room !== undefined) {
    const m = /^(\d+(?:\.\d+)?),(\d+(?:\.\d+)?),(\d+(?:\.\d+)?)$/.exec(String(p.flags.room))
    if (!m)
      throw new CliError('--room: three numbers in mm for width, height and depth, like 1.5,1.5,2')
    spec = { ...spec, slackW: Number(m[1]), slackH: Number(m[2]), slackD: Number(m[3]) }
  }
  if (p.flags.color !== undefined) {
    if (!/^#[0-9a-f]{6}$/i.test(String(p.flags.color)))
      throw new CliError('--color: the color of the card stock, like #ffffff')
    spec.color = String(p.flags.color)
  }
  const books = list('books')
  if (books) {
    spec.books = books.map((b) => {
      const m = /^(.+?)(?:=(flat|half|quarter))?(?::(\d+))?$/.exec(b)!
      const name = m[1].trim()
      const fold = m[2] === 'quarter' ? 2 : m[2] === 'half' ? 1 : 0
      // un documento semplice (docs/*.md): le pagine si possono dire dopo i due punti
      const doc = (project.documents ?? []).find((d) => d.name === name)
      const paged = project.sets.find((s) => s.name === name && isPageSet(s, project.templates))
      if (!paged && doc) return { name, fold, ...(m[3] ? { pages: Number(m[3]) } : {}) }
      if (!paged)
        throw new CliError(
          `--books: "${name}" is neither an advanced document nor a document in docs/`
        )
      return { name: paged.name, fold }
    })
  }
  const setFolds = list('fold')
  if (setFolds) {
    const folds: Record<string, 1 | 2> = {}
    for (const part of setFolds) {
      const m = /^(.+)=(flat|half|quarter)$/.exec(part)
      if (!m) throw new CliError('--fold: SET=flat|half|quarter, separated by commas')
      const set = findSet(project, m[1].trim())
      if (m[2] !== 'flat') folds[set.name] = m[2] === 'quarter' ? 2 : 1
    }
    if (Object.keys(folds).length) spec.setFolds = folds
    else delete spec.setFolds
  }
  const shape = boxShape(spec, project.sets, project.templates, project.documents ?? [])
  if (!shape.inner)
    throw new CliError(
      `nothing to size the box on: the sets need rows and a template (sets: ${spec.sets.join(', ') || 'none'})`
    )
  const title = spec.title ?? project.file.name ?? spec.sets[0] ?? ''
  const cards = spec.count ?? (shape.cards || 1)
  const note = spec.note ?? messageText({ key: 'tuck.noteDefault', params: { n: cards } })
  const boxName = kept?.name ?? name
  const others = project.templates.map((t) => t.name)
  const artTpl = spec.art ?? artName(boxName, others)
  spec.art = artTpl
  const art = boxArtwork(spec, shape, project.templates, boxName, title, note)
  if (!art) throw new CliError('the box has no size')
  const named: Template = { ...art, name: artTpl, net: art.net && { ...art.net, box: boxName } }
  const mm = (v: number): number => Math.round(v * 10) / 10
  const { W, H, D } = shape.inner
  const flat = shape.pieces.map((q) => `${mm(q.width)} × ${mm(q.height)}`).join(' + ')
  if (!p.flags['dry-run']) {
    await checkWritable(project.folder)
    const done = await backup(project)
    await saveTemplate(project.folder, named)
    await saveData(project.folder, {
      file: {
        ...project.file,
        boxes: keepNamed(boxes, kept?.name ?? null, { name: boxName, spec })
      },
      sheets: []
    })
    done()
  }
  print(
    `${kept ? 'Box updated' : 'Box created'}: "${boxName}" (${spec.kind}), inside ${mm(W)} × ${mm(H)} × ${mm(D)} mm, flat ${flat} mm`
  )
  print(
    `Artwork: template "${artTpl}" (templates/${artTpl}.json), ${named.front.length} layers; sides: ` +
      (
        named.net?.pieces.flatMap((q) =>
          q.panels.map((x) => `${x.id} ${mm(x.w)}×${mm(x.h)} turn ${x.turn}`)
        ) ?? []
      ).join(', ')
  )
  if (p.flags['no-pdf'] || p.flags['dry-run']) return 0
  // la grafica disegnata come immagine: un set di una riga sola, fatto sul suo template
  const dir = await mkdtemp(join(tmpdir(), 'stella-box-'))
  try {
    const ART = '__stella box artwork__'
    const virtual: LoadedProject = {
      ...project,
      templates: [...project.templates.filter((t) => t.name !== artTpl), named],
      sets: [
        ...project.sets,
        { name: ART, template: artTpl, data: { name: ART, headers: ['name'], rows: [['box']] } }
      ]
    }
    await exportJob(
      virtual,
      {
        kind: 'images',
        project: project.file.name,
        sets: buildSets(virtual, [ART]),
        options: {
          ...DEFAULT_IMAGE,
          folder: dir,
          dpi: 300,
          sides: 'front',
          pattern: 'art',
          transparent: false
        }
      },
      true
    )
    const png = await readFile(join(dir, 'art.png'))
    const sheets = boxSheets(
      spec,
      shape,
      named,
      {
        href: `data:image/png;base64,${png.toString('base64')}`,
        w: named.width,
        h: named.height,
        cover: true
      },
      {
        glue: messageText({ key: 'tuck.mark.glue' }),
        glueEdge: messageText({ key: 'tuck.mark.glueEdge' }),
        join: messageText({ key: 'tuck.mark.join' }),
        joinEdge: messageText({ key: 'tuck.mark.joinEdge' }),
        tab: (id) => messageText({ key: 'tuck.mark.tab', params: { id } }),
        edge: (id) => messageText({ key: 'tuck.mark.edge', params: { id } }),
        piece: (piece) => messageText({ key: `tuck.piece.${piece}` })
      }
    )
    if (!sheets || !sheets.fits)
      throw new CliError('the box does not fit the sheet: use --sheet fit, or a larger sheet')
    let file: string
    if (typeof p.flags.out === 'string') file = resolve(p.flags.out)
    else {
      const base = `${boxName.replace(/[\\/:*?"<>|]/g, ' ').trim() || 'deck'} box`
      // sempre lo stesso file: chi rilancia il comando vuole il PDF aggiornato, non una copia
      file = join(project.folder, 'export', `${base}.pdf`)
    }
    await mkdir(dirname(file), { recursive: true })
    await writeFile(file, await htmlToPdf(sheetsHtml(sheets.pages, sheets.w, sheets.h, boxName)))
    print(
      `${sheets.pages.length} sheet(s) of ${mm(sheets.w)} × ${mm(sheets.h)} mm` +
        (sheets.tiles
          ? ', cut in strips to glue back together'
          : sheets.split
            ? ', in two pieces'
            : '') +
        `: ${file}`
    )
    return 0
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
}

/** Plotter da taglio: le istruzioni in inglese, come il resto della riga di comando */
function cutJob(base: Omit<ExportJob, 'kind' | 'options'>, options: CutOptions): ExportJob {
  const job: ExportJob = { ...base, kind: 'cut', options, locale: 'en' }
  const plan = planCut(
    options,
    base.sets.filter((s) => s.cards.length),
    base.project,
    'en'
  )
  const tr: Translate = (key, params) => messageText({ key, params } as Message)
  return { ...job, instructions: cutInstructions(options, plan, tr, 'en') }
}

async function exportProfile(p: Parsed): Promise<number> {
  const project = await open(p.positional[0])
  const name = p.flags.profile
  const named = project.file.export?.named ?? []
  const profile = named.find((n) => n.name === name)
  if (!profile)
    throw new CliError(
      `no export profile "${typeof name === 'string' ? name : ''}" (profiles: ${named.map((n) => n.name).join(', ') || 'none'})`
    )
  for (const language of cliLanguages(project, p, true)) {
    const sets = buildSets(project, profile.options.sets ?? [], language)
    const base = { project: project.file.name, sets, ...(language ? { language } : {}) }
    const table = p.flags['tts-table']
    if (table !== undefined && table !== 'add' && table !== 'update' && table !== 'saved')
      throw new CliError('--tts-table: add, update or saved')
    const ttsTable = table as TtsTableMode | undefined
    const job: ExportJob =
      profile.kind === 'images'
        ? { ...base, kind: 'images', options: { ...DEFAULT_IMAGE, ...profile.options } }
        : profile.kind === 'pdf'
          ? { ...base, kind: 'pdf', options: { ...DEFAULT_PDF, ...profile.options } }
          : profile.kind === 'cut'
            ? cutJob(base, { ...DEFAULT_CUT, ...profile.options })
            : {
                ...base,
                kind: 'tts',
                options: {
                  ...DEFAULT_TTS,
                  nickname: project.file.name,
                  ...profile.options,
                  ...(p.flags['tts-cloud'] ? { cloud: true } : {}),
                  ...(p.flags['tts-cloud-keep'] ? { cloudReplace: false } : {}),
                  ...(ttsTable ? { cloudTable: ttsTable } : {})
                }
              }
    const code = await exportJob(project, job)
    if (code) return code
  }
  return 0
}

async function create(p: Parsed): Promise<number> {
  const [name, parent] = p.positional
  if (!name || !parent) throw new CliError('usage: stella new <name> <parent folder>')
  const folder = await createProject(name, resolve(parent))
  print(`Created ${folder}`)
  return 0
}

/** Misure delle pagine di un documento nuovo, in mm */
const DOC_SIZES: Record<string, [number, number]> = {
  a4: [210, 297],
  a5: [148, 210],
  letter: [215.9, 279.4],
  'a4-landscape': [297, 210]
}

/**
 * Un documento nuovo: Markdown in docs/<nome>.md, o con --advanced un documento avanzato (set di
 * pagine) con il template di pagina e le sue varianti, come «Nuovo documento avanzato» nell'app
 */
async function newDoc(p: Parsed): Promise<number> {
  const project = await open(p.positional[0])
  const name = p.positional[1]?.trim()
  if (!name) throw new CliError('missing document name')
  await checkWritable(project.folder)
  const it = (typeof p.flags.lang === 'string' ? p.flags.lang : 'en').toLowerCase() === 'it'
  const taken = [
    ...project.sets.map((x) => x.name),
    ...(project.documents ?? []).map((d) => d.name)
  ]
  if (taken.some((x) => x.toLowerCase() === name.toLowerCase()))
    throw new CliError(`a document or set named "${name}" already exists`)
  if (!p.flags.advanced) {
    const text = it
      ? `# ${name}\n\n## Scopo del gioco\n\n## Componenti\n\n## Preparazione\n\n## Il turno\n\n## Fine della partita\n`
      : `# ${name}\n\n## Goal of the game\n\n## Components\n\n## Setup\n\n## The turn\n\n## End of the game\n`
    await saveDocument(project.folder, name, text)
    print(`Document: docs/${name}.md`)
    return 0
  }
  checkDataWritable(project)
  if (project.file.dataFile.toLowerCase().endsWith('.csv'))
    throw new CliError('an advanced document needs its own sheet: the data file is a CSV')
  const sizeFlag = typeof p.flags.size === 'string' ? p.flags.size.toLowerCase() : 'a4'
  const custom = /^(\d+(?:\.\d+)?)x(\d+(?:\.\d+)?)$/.exec(sizeFlag)
  const size = DOC_SIZES[sizeFlag] ?? (custom ? [+custom[1], +custom[2]] : undefined)
  if (!size || size[0] < 20 || size[1] < 20)
    throw new CliError('--size: A4, A5, Letter, A4-landscape or WxH in mm (e.g. 200x200)')
  const names = it
    ? ['pagina', 'copertina', 'testo e immagine', 'illustrazione', 'retro']
    : ['page', 'cover', 'text and picture', 'picture', 'back']
  const templateNames = project.templates.map((t) => t.name)
  const free: string[] = []
  for (const n of names) free.push(freeTemplateName(`${name} ${n}`, [...templateNames, ...free]))
  const [page, cover, side, picture, back] = free
  const doc = pageDocument({ page, cover, side, picture, back, sheet: name }, size[0], size[1], {
    title: name,
    subtitle: it ? 'Regole del gioco' : 'Rules of the game',
    heading: it ? 'Panoramica' : 'Overview',
    text: it
      ? 'Scrivi qui il testo della pagina. Ogni riga del foglio è una pagina: la colonna template sceglie la variante.'
      : 'Write the text of the page here. Each row of the sheet is a page: the template column chooses its layout.'
  })
  const done = await backup(project)
  for (const t of doc.templates) await saveTemplate(project.folder, t)
  await saveData(project.folder, {
    file: { ...project.file, sets: [...project.file.sets, { name, template: page }] },
    sheets: [doc.sheet]
  })
  print(`Advanced document: set "${name}" (one row per page), templates ${free.join(', ')}`)
  done()
  return 0
}

/** I template pronti, o un template pronto o un pacchetto aggiunto al progetto */
async function addTemplate(p: Parsed): Promise<number> {
  const lang = readyLanguage(typeof p.flags.lang === 'string' ? p.flags.lang : 'en')
  const what = p.positional[1]
  if (!what) {
    if (p.flags.json) print(JSON.stringify(READY_TEMPLATES, null, 2))
    else
      for (const t of READY_TEMPLATES)
        print(`${t.id.padEnd(16)} ${t.kind.padEnd(6)} ${t.name[lang]}: ${t.text[lang]}`)
    return 0
  }
  const project = await open(p.positional[0])
  await checkWritable(project.folder)
  checkDataWritable(project)
  const picked = what.toLowerCase().endsWith('.zip')
    ? { name: what, data: new Uint8Array(await readFile(resolve(what))) }
    : await readReadyTemplate(what, lang)
  const pkg = await readPackageZip(picked)
  const done = await backup(project)
  const plan = await importPackageInto(project, pkg)
  print(
    [
      `Templates: ${plan.templates.map((t) => t.raw.name).join(', ') || 'none'}`,
      `Sets: ${plan.sets.map((x) => x.set.definition.name).join(', ') || 'none'}`,
      `Variables: ${Object.keys(plan.variables).length}, styles: ${Object.keys(plan.styles).length}, files: ${plan.files.length}`,
      ...(plan.notes.length ? [`Notes: ${plan.notes.map((n) => n.name).join(', ')}`] : []),
      ...plan.renamed.map((r) => `Renamed ${r.kind} ${r.from} -> ${r.to} (already in the project)`)
    ].join('\n')
  )
  done()
  return 0
}

async function pack(p: Parsed): Promise<number> {
  const project = await open(p.positional[0])
  const out = p.flags.out
  if (typeof out !== 'string') throw new CliError('missing --out file.zip')
  const set = typeof p.flags.set === 'string' ? p.flags.set : undefined
  const template = typeof p.flags.template === 'string' ? p.flags.template : undefined
  if (!set === !template) throw new CliError('give --set or --template')
  if (set) findSet(project, set)
  if (template && !project.templates.some((t) => t.name === template))
    throw new CliError(`no template "${template}"`)
  const notes = p.flags.notes
    ? (await readNotes(project.folder)).map((n) => ({ name: n.name, text: n.text }))
    : []
  const { data, manifest } = await packageZip(
    project,
    {
      ...(set
        ? { kind: 'set' as const, name: set }
        : { kind: 'template' as const, name: template! }),
      everything: !!p.flags['all-variables']
    },
    notes
  )
  await mkdir(dirname(resolve(out)), { recursive: true })
  await writeFile(resolve(out), data)
  print(
    `${resolve(out)}: ${manifest.templates.length} templates, ${manifest.sets.length} sets, ${manifest.assets.length} files, ${notes.length} notes`
  )
  return 0
}

async function begin(p: Parsed): Promise<number> {
  const project = await open(p.positional[0])
  const note = typeof p.flags.note === 'string' ? p.flags.note : undefined
  try {
    await beginAgent(project.folder, note)
  } catch (e) {
    if (!(e instanceof UnsavedChangesError)) throw e
    process.stderr.write(`stella: ${UNSAVED}\n`)
    return 3
  }
  const app = await readAppState(project.folder)
  print(
    app
      ? 'The Stella app is now locked on this project. Run "end" when you have finished.'
      : 'Ready. Run "end" when you have finished.'
  )
  return 0
}

/** Controlla file dati: il file dati com'è scritto e cosa ne fanno i set (come nell'app) */
async function checkData(p: Parsed): Promise<number> {
  const project = await open(p.positional[0])
  const check = checkDataFile(
    project,
    await inspectDataFile(join(project.folder, project.file.dataFile))
  )
  if (p.flags.json) {
    print(JSON.stringify(check, null, 2))
    return 0
  }
  print(`Data file: ${project.file.dataFile}${project.file.dataReadOnly ? ' (read-only)' : ''}`)
  const losses = project.dataFileLosses ?? []
  if (losses.length)
    print(
      messageText({
        key: 'check.losses',
        params: { what: losses.map((x) => messageText({ key: `dataLoss.${x}` })).join(', ') }
      })
    )
  for (const m of check.missingSheets) print(messageText({ key: 'check.missingSheet', params: m }))
  for (const { sheet, sets, notes } of check.sheets) {
    const used = sets.length
      ? `used by ${sets.map((s) => s.name).join(', ')}`
      : 'not linked to a set'
    print(`\n=== ${sheet.name}: ${used}; ${sheet.dataRows} rows ===`)
    for (const s of sets.filter((x) => x.missing.length))
      print(
        `- ${messageText({ key: 'check.missingColumns', params: { set: s.name, template: s.template, columns: s.missing.join(', ') } })}`
      )
    for (const n of notes)
      print(`- ${n.level === 'warning' ? '[!] ' : ''}${messageText(n.message)}`)
    if (!notes.length && !sets.some((x) => x.missing.length)) print('- No problems found.')
  }
  return 0
}

/** Statistiche dei campi di un set: carte per valore e numeri; incrocio e probabilità di pesca */
async function stats(p: Parsed): Promise<number> {
  const project = await open(p.positional[0])
  const set = findSet(project, p.positional[1])
  const sheet = set.data ?? { name: set.sheet ?? set.name, headers: [], rows: [] }
  const tpl = project.templates.find((t) => t.name === set.template) ?? null
  const all = setColumns(sheet, tpl)
    .map((c) => c.header)
    .filter(
      (h, i, list) => h && h !== copiesColumn(set) && !h.includes('.') && list.indexOf(h) === i
    )
  const field = (name: string): string => {
    if (!all.includes(name))
      throw new CliError(`no field "${name}" (fields: ${all.join(', ') || 'none'})`)
    return name
  }
  const rows = sheet.rows.map((_, i) => i)
  const amounts = rowAmounts(sheet, rows, copiesColumn(set))
  const values = (name: string): ReturnType<typeof fieldValues> =>
    fieldValues(
      sheet,
      name,
      rows,
      tpl,
      project.templates,
      project.file.variables,
      undefined,
      systemOfSet(project.file, set)
    )
  const int = (flag: string, def: number): number => {
    const v = p.flags[flag]
    if (v === undefined) return def
    const n = Number(v)
    if (!Number.isInteger(n) || n < 0) throw new CliError(`--${flag} needs a whole number`)
    return n
  }
  const round = (n: number): number => Math.round(n * 100) / 100

  if (typeof p.flags.pivot === 'string') {
    const [r, c] = p.flags.pivot.split(',').map((x) => field(x.trim()))
    const kind = (typeof p.flags.measure === 'string' ? p.flags.measure : 'count') as Measure
    if (!MEASURES.includes(kind))
      throw new CliError(`--measure must be one of ${MEASURES.join(', ')}`)
    const of = typeof p.flags.of === 'string' ? field(p.flags.of) : null
    if (kind !== 'count' && !of) throw new CliError(`--measure ${kind} needs --of FIELD`)
    const pv = pivot(
      rows,
      values(r).values,
      c ? values(c).values : null,
      kind === 'count' ? null : values(of!).values,
      kind,
      amounts
    )
    const show = (v: number[] | null): string => (v ? v.map(round).join(', ') : '')
    if (p.flags.json) {
      print(
        JSON.stringify(
          {
            rows: pv.rowKeys,
            columns: pv.colKeys,
            measure: kind,
            of,
            cells: pv.cells.map((line) => line.map((x) => ({ value: x.value, cards: x.cards }))),
            rowTotals: pv.rowTotals.map((x) => x.value),
            columnTotals: pv.colTotals.map((x) => x.value),
            total: pv.total.value
          },
          null,
          2
        )
      )
      return 0
    }
    print(`=== ${kind}${of ? ` of ${of}` : ''}: ${r}${c ? ` × ${c}` : ''} ===`)
    print([`${r}${c ? `\\${c}` : ''}`, ...pv.colKeys, 'total'].join('\t'))
    pv.rowKeys.forEach((k, i) =>
      print(
        [
          k || '(empty)',
          ...pv.cells[i].map((x) => show(x.value)),
          show(pv.rowTotals[i].value)
        ].join('\t')
      )
    )
    print(['total', ...pv.colTotals.map((x) => show(x.value)), show(pv.total.value)].join('\t'))
    return 0
  }

  if (typeof p.flags.draw === 'string') {
    const f = field(p.flags.draw)
    const hand = int('hand', 5)
    const perTurn = int('per-turn', 1)
    const need = Math.max(1, int('at-least', 1))
    const turns = Math.max(1, int('turns', 3))
    const deck = new Map<string, number>()
    const add = (vs: string[], ns: number[]): void =>
      vs.forEach((v, k) => deck.set(v, (deck.get(v) ?? 0) + (ns[k] ?? 1)))
    add(values(f).values, amounts)
    const mixed = typeof p.flags.with === 'string' ? p.flags.with.split(',') : []
    for (const name of mixed) {
      const other = findSet(project, name.trim())
      if (!other.data) continue
      const t = project.templates.find((x) => x.name === other.template) ?? null
      const rs = other.data.rows.map((_, i) => i)
      add(
        fieldValues(
          other.data,
          f,
          rs,
          t,
          project.templates,
          project.file.variables,
          undefined,
          systemOfSet(project.file, other)
        ).values,
        rowAmounts(other.data, rs, copiesColumn(other))
      )
    }
    const N = [...deck.values()].reduce((a, b) => a + b, 0)
    const list = [...deck.entries()].map(([value, cards]) => ({
      value,
      cards,
      odds: Array.from({ length: turns }, (_, i) =>
        round(atLeast(N, cards, drawnAfter(i + 1, hand, perTurn), need))
      )
    }))
    if (p.flags.json) {
      print(JSON.stringify({ deck: N, hand, perTurn, atLeast: need, values: list }, null, 2))
      return 0
    }
    print(`=== ${f}: deck of ${N} cards, at least ${need}, hand ${hand}, +${perTurn} per turn ===`)
    print(
      ['value', 'cards', ...Array.from({ length: turns }, (_, i) => `turn ${i + 1}`)].join('\t')
    )
    for (const x of list)
      print(
        [x.value || '(empty)', x.cards, ...x.odds.map((o) => `${Math.round(o * 100)}%`)].join('\t')
      )
    return 0
  }

  const only = typeof p.flags.column === 'string' ? field(p.flags.column) : null
  const list = (only ? [only] : all).map((c) => {
    const v = values(c)
    return columnStats(c, v.values, amounts, v.fromTemplate)
  })
  if (p.flags.json) {
    print(JSON.stringify(list, null, 2))
    return 0
  }
  for (const s of list) {
    print(
      `=== ${s.column}: ${s.groups.filter((g) => g.value !== '').length} values, ${s.cards} cards ===`
    )
    const n = s.numeric
    if (n)
      print(
        `sum ${round(n.sum)}  average ${round(n.mean)}  median ${round(n.median)}  mode ${n.mode.map(round).join(', ')}  min ${n.min}  max ${n.max}  std dev ${round(n.sd)}`
      )
    if (s.gaps?.length) print(`missing: ${s.gaps.join(', ')}`)
    for (const g of s.groups)
      print(
        `${g.cards}\t${g.value === '' ? '(empty)' : g.value}${g.fromTemplate ? `\t(${g.fromTemplate} from the template)` : ''}`
      )
    print()
  }
  return 0
}

/** Problemi dei documenti (docs/*.md), con la riga in cui si trovano */
function documentReport(
  project: LoadedProject,
  only?: string
): { document: string; line: number; problem: string }[] {
  const ctx = {
    project: project.file.name,
    author: project.file.author,
    version: project.file.version,
    sets: project.sets,
    assets: project.assets,
    styles: project.file.styles,
    variables: project.file.variables,
    templates: project.templates,
    languages: projectLanguages(project.file)
  }
  return (project.documents ?? [])
    .filter((d) => !only || d.name === only)
    .flatMap((d) =>
      documentProblems(d.text, ctx).map((pr) => ({
        document: d.name,
        line: d.text.slice(0, pr.from).split('\n').length,
        problem: messageText(pr.message)
      }))
    )
}

/** Documenti del progetto (docs/*.md), tutti o uno, con i loro problemi */
async function docs(p: Parsed): Promise<number> {
  const project = await open(p.positional[0])
  const name = p.positional[1]
  const list = (project.documents ?? []).filter((n) => !name || n.name === name)
  if (name && !list.length) throw new CliError(`no document named "${name}"`)
  const problems = documentReport(project, name)
  if (p.flags.json) {
    print(
      JSON.stringify(
        list.map((d) => ({
          ...d,
          problems: problems
            .filter((x) => x.document === d.name)
            .map(({ line, problem }) => ({ line, problem }))
        })),
        null,
        2
      )
    )
    return 0
  }
  if (!list.length) print('No documents. Write them as Markdown files in docs/ (docs/<name>.md).')
  for (const d of list) {
    print(`=== ${d.name} (docs/${d.name}.md) ===`)
    print(d.text.trimEnd())
    print()
    for (const x of problems.filter((x) => x.document === d.name))
      print(`Problem, line ${x.line}: ${x.problem}`)
  }
  return 0
}

/** Esporta i documenti, tutti o uno, come il tasto Esporta documento dell'app */
async function exportDoc(p: Parsed): Promise<number> {
  const project = await open(p.positional[0])
  const name = p.positional[1]
  const list = (project.documents ?? []).filter((d) => !name || d.name === name)
  // i documenti avanzati: i set di pagine
  const pageSets = project.sets.filter(
    (s) => isPageSet(s, project.templates) && (!name || s.name === name)
  )
  if (name && !list.length && !pageSets.length) throw new CliError(`no document named "${name}"`)
  if (!list.length && !pageSets.length) throw new CliError('no documents in docs/')
  const kind = typeof p.flags.format === 'string' ? p.flags.format : 'pdf'
  if (kind !== 'pdf' && kind !== 'html' && kind !== 'md' && kind !== 'docx' && kind !== 'png')
    throw new CliError('--format: pdf, html, docx, md or png')
  if (kind === 'png' && list.length && !pageSets.length)
    throw new CliError('--format png: only for advanced documents (sets of pages)')
  const out = typeof p.flags.out === 'string' ? resolve(p.flags.out) : undefined
  // --booklet: il PDF a libretto sul foglio di --sheet (A4 se manca), da piegare
  const sheetFlag = p.flags.sheet
  if (sheetFlag !== undefined && !isBookletSheet(sheetFlag))
    throw new CliError(`--sheet: ${Object.keys(BOOKLET_SHEETS).join(', ')}`)
  const booklet: BookletSheet | null = p.flags.booklet
    ? isBookletSheet(sheetFlag)
      ? sheetFlag
      : DEFAULT_SHEET
    : null
  if (booklet && kind !== 'pdf') throw new CliError('--booklet: only with --format pdf')
  for (const s of pageSets) {
    if (kind === 'md' || kind === 'docx') {
      print(`${s.name}: an advanced document exports as pdf, html or png only`)
      continue
    }
    await exportPageDoc(project, s.name, kind, out, p, booklet)
  }
  if (kind === 'png') return 0
  // --lang vale al posto della lingua scritta nel documento (anche la principale)
  cliLanguages(project, p)
  const lang = typeof p.flags.lang === 'string' ? p.flags.lang : undefined
  const problems = documentReport(project, name)
  for (const d of list) {
    const localization = documentLocalization(project.file, project.sets, d.text, lang)
    let files = await renderDocument({
      project: localization?.project ?? project.file.name,
      author: project.file.author,
      version: project.file.version,
      ...(localization ? { localization } : {}),
      name: d.name,
      text: d.text,
      kind,
      sets: project.sets,
      templates: project.templates,
      assets: project.assets,
      fonts: project.fonts,
      styles: project.file.styles ?? {},
      variables: project.file.variables ?? {},
      numbers: {
        languages: project.file.languages,
        numberFormat: project.file.numberFormat,
        numberFormats: project.file.numberFormats
      }
    })
    let made: BookletResult | undefined
    if (booklet) {
      made = await toBooklet(files[0].data as Uint8Array, booklet)
      files = [{ path: docFileName(d.name, 'pdf', true), data: made.data }]
    }
    const dir = await writeDocumentExport(project.folder, files, out)
    print(`${d.name}: ${files.length} files in ${dir}`)
    if (made) printBookletSteps(made)
    for (const x of problems.filter((x) => x.document === d.name))
      print(`Warning, line ${x.line}: ${x.problem}`)
  }
  return 0
}

/**
 * Un documento avanzato (un set di pagine): le pagine disegnate come SVG autonomi dalla finestra
 * di esportazione, poi messe in un PDF o in una pagina HTML; o un PNG per pagina
 */
async function exportPageDoc(
  project: LoadedProject,
  name: string,
  kind: 'pdf' | 'html' | 'png',
  out: string | undefined,
  p: Parsed,
  booklet: BookletSheet | null = null
): Promise<void> {
  const [language] = cliLanguages(project, p)
  const sets = buildSets(project, [name], language)
  const tpl = sets[0]?.cards[0]?.template
  if (!tpl) {
    print(`${name}: no pages`)
    return
  }
  // nelle altre lingue il file ha il codice della lingua, come nell'app
  const base = language ? `${name}-${language}` : name
  const dir = await mkdtemp(join(tmpdir(), 'stella-pages-'))
  try {
    const job = (format: 'svg' | 'png', folder: string): ExportJob => ({
      kind: 'images',
      project: project.file.name,
      sets,
      ...(language ? { language } : {}),
      options: {
        ...DEFAULT_IMAGE,
        folder,
        format,
        dpi: 300,
        sides: 'front',
        pattern: '%n',
        flattenFades: kind === 'pdf'
      }
    })
    await exportJob(project, job(kind === 'png' ? 'png' : 'svg', dir), true)
    const order = (f: string): number => Number(/\d+/.exec(f)?.[0] ?? 0)
    // l'esportazione mette le altre lingue in una sottocartella con il loro codice
    const from = language ? join(dir, language) : dir
    const files = (await readdir(from))
      .filter((f) => f.endsWith(kind === 'png' ? '.png' : '.svg'))
      .sort((a, b) => order(a) - order(b))
    // un documento senza pagine disegnate non deve dare un file vuoto senza dire niente
    if (!files.length) throw new CliError(`${name}: no pages were drawn`)
    let written: DocExportFile[]
    let made: BookletResult | undefined
    if (kind === 'png') {
      const names = pagePngNames(base, files.length)
      written = await Promise.all(
        files.map(async (f, i) => ({ path: names[i], data: await readFile(join(from, f)) }))
      )
    } else {
      const svgs = await Promise.all(files.map((f) => readFile(join(from, f), 'utf8')))
      for (const o of pageOverflows(svgs))
        print(
          `Warning, page ${o.page}: the text of layer ${o.layers.map((l) => `"${l}"`).join(', ')} does not fit` +
            (o.missing
              ? ` (it continues: add ${o.missing} page${o.missing > 1 ? 's' : ''} with an empty cell after the last one)`
              : '')
        )
      const html = pagesHtml(svgs, tpl.width, tpl.height, name)
      if (kind === 'pdf' && booklet) made = await toBooklet(await htmlToPdf(html), booklet)
      written = [
        {
          path: docFileName(base, kind, !!made),
          data: made ? made.data : kind === 'pdf' ? await htmlToPdf(html) : html
        }
      ]
    }
    const at = await writeDocumentExport(project.folder, written, out)
    print(`${name}: ${written.length} files in ${at}`)
    if (made) printBookletSteps(made)
  } finally {
    await rm(dir, { recursive: true, force: true }).catch(() => undefined)
  }
}

/** Come stampare e piegare il libretto appena scritto */
function printBookletSteps(made: BookletResult): void {
  for (const m of bookletSteps(made)) print(`  ${messageText(m)}`)
  if (made.fades && process.platform === 'darwin')
    print(`Note: ${messageText({ key: 'export.previewFades' })}`)
}

/** Note del progetto (notes/*.md), tutte o una sola */
async function notes(p: Parsed): Promise<number> {
  const project = await open(p.positional[0])
  const name = p.positional[1]
  const list = (project.notes ?? []).filter((n) => !name || n.name === name)
  if (name && !list.length) throw new CliError(`no note named "${name}"`)
  if (p.flags.json) {
    print(JSON.stringify(list, null, 2))
    return 0
  }
  if (!list.length) print('No notes. Write them as Markdown files in notes/ (notes/<name>.md).')
  for (const n of list) {
    print(`=== ${n.name} (notes/${n.name}.md) ===`)
    print(n.text.trimEnd())
    print()
  }
  return 0
}

async function playtests(p: Parsed): Promise<number> {
  const project = await open(p.positional[0])
  const name = p.positional[1]
  const list = (project.playtests ?? []).filter((n) => !name || n.name === name)
  if (name && !list.length) throw new CliError(`no playtest named "${name}"`)
  if (p.flags.json) {
    print(
      JSON.stringify(
        list.map((x) => ({ ...x, log: `playtest/${x.name}.jsonl` })),
        null,
        2
      )
    )
    return 0
  }
  if (!list.length) print('No playtests. They are recorded from the Stella app (Playtest button).')
  for (const n of list) {
    print(`=== ${n.name} (playtest/${n.name}.md; full log playtest/${n.name}.jsonl) ===`)
    print(n.text.trimEnd())
    print()
  }
  return 0
}

async function end(p: Parsed): Promise<number> {
  const project = await open(p.positional[0])
  await endAgent(project.folder)
  print('Done: the Stella app, if open, reloads the project.')
  return 0
}

// --- StellaSync ---------------------------------------------------------------------------

const SYNC_IN_APP = 'in the Stella app, with ⚙ › StellaSync…'
const TOKEN_MARK = 'STELLA-SYNC-TOKEN '
/** Quanto si aspetta la lettura del token prima di pensare che il sistema chieda un permesso */
const TOKEN_TIMEOUT = 20_000

/**
 * Comando nascosto: legge il token di StellaSync e lo scrive su stdout per il processo che l'ha
 * lanciato (vedi storedToken)
 */
async function syncTokenProbe(): Promise<number> {
  try {
    process.stdout.write(TOKEN_MARK + JSON.stringify(await readStoredToken()) + '\n')
    return 0
  } catch (e) {
    process.stderr.write(`${e instanceof Error ? e.message : String(e)}\n`)
    return 4
  }
}

/**
 * Il token di StellaSync, cifrato con il portachiavi del sistema. Su Mac e Linux la lettura può
 * aprire una richiesta di permesso (Portachiavi dopo un aggiornamento dell'app, portachiavi del
 * desktop bloccato) che da remoto nessuno conferma: si legge in un processo a parte, che si chiude
 * se non risponde. Su Windows (DPAPI) non ci sono richieste.
 */
async function storedToken(): Promise<Stored | null> {
  if (process.platform === 'win32') return readStoredToken()
  const at = process.argv.indexOf('--cli')
  const [exe, ...pre] = process.argv.slice(0, at)
  return new Promise((resolvePromise, reject) => {
    const child = spawn(exe, [...pre, '--cli', '__sync-token'], {
      stdio: ['ignore', 'pipe', 'pipe'],
      env: { ...process.env, ELECTRON_ENABLE_LOGGING: '' }
    })
    let out = ''
    let err = ''
    child.stdout.on('data', (d: Buffer) => (out += d.toString('utf8')))
    child.stderr.on('data', (d: Buffer) => (err += d.toString('utf8')))
    const timer = setTimeout(() => {
      child.kill()
      reject(
        new CliError(
          process.platform === 'darwin'
            ? 'macOS did not let Stella read the saved Google account in time: it is probably asking, on the computer\'s screen, for access to the keychain item "Stella Safe Storage" (this happens after an update of the app). Someone at the computer must choose Always Allow (or open the Stella app once), then try again'
            : 'the system keyring did not answer in time (it may be locked and asking for its password on the screen): unlock it on the computer, then try again'
        )
      )
    }, TOKEN_TIMEOUT)
    child.on('error', (e) => {
      clearTimeout(timer)
      reject(e)
    })
    child.on('exit', (code) => {
      clearTimeout(timer)
      const line = out.split('\n').find((l) => l.startsWith(TOKEN_MARK))
      if (code === 0 && line) {
        resolvePromise(JSON.parse(line.slice(TOKEN_MARK.length)) as Stored | null)
        return
      }
      const why = err.trim().split('\n').pop() || `exit code ${code}`
      reject(
        new CliError(
          `the Google account is linked, but its saved key could not be read from the system keyring (${why}). If the computer asked for permission, allow it; otherwise disconnect and connect Google Drive again ${SYNC_IN_APP}`
        )
      )
    })
  })
}

function syncReportText(name: string, r: SyncReport): string[] {
  const lines = [`${name}: synchronized with Google Drive`]
  lines.push(`Sent: ${r.uploaded}`, `Received: ${r.downloaded}`, `Removed here: ${r.removed}`)
  if (r.conflicts.length) {
    lines.push(
      `Conflicts: ${r.conflicts.length} (this computer's version is kept, the Drive version is saved next to it)`
    )
    for (const [file, copy] of r.conflicts) lines.push(`  ${file}  ->  Drive version: ${copy}`)
  }
  if (r.errors.length) {
    lines.push(`Not synced: ${r.errors.length} (Stella tries again at the next sync)`)
    for (const [file, why] of r.errors) lines.push(`  ${file}: ${why}`)
  }
  lines.push(r.backup ? `Backup on Drive: ${r.backup}` : 'Backup on Drive: not due')
  if (!r.uploaded && !r.downloaded && !r.removed && !r.conflicts.length && !r.errors.length)
    lines.push('Everything was already up to date.')
  return lines
}

/**
 * Avanzamento della sincronizzazione su stderr: chi lancia il comando (uno script, un'IA con un
 * tempo massimo) vede che lavora. Una riga quando comincia una fase, poi al massimo ogni 5 secondi
 */
function syncProgress(): SyncPhaseCallback {
  let phase = ''
  let last = 0
  return (now, done, total) => {
    const t = Date.now()
    const first = now !== phase
    if (!first && t - last < 5000 && done < total) return
    if (now === 'backup' && first) {
      process.stderr.write('stella: making the daily backup on Google Drive…\n')
      phase = now
      last = t
      return
    }
    phase = now
    last = t
    if (!total) return
    process.stderr.write(
      now === 'backup'
        ? `stella: backup: ${done} of ${total} files copied\n`
        : `stella: sync: ${done} of ${total} files\n`
    )
  }
}

async function syncCommand(p: Parsed): Promise<number> {
  const project = await open(p.positional[0])
  const folder = project.folder
  const json = !!p.flags.json
  const manifest = await readManifest(folder)
  const appState = await readAppState(folder)
  const agentLock = await readAgentLock(folder)

  // l'account: prima se c'è il file, poi se si legge
  let account: { linked: boolean; email?: string; problem?: string }
  if (!(await tokenSaved())) account = { linked: false }
  else
    try {
      const s = await storedToken()
      setStoredToken(s)
      account = s ? { linked: true, email: s.email } : { linked: false }
    } catch (e) {
      account = { linked: true, problem: e instanceof Error ? e.message : String(e) }
    }

  if (p.flags.status) {
    const settings = await readSyncSettings()
    const status = {
      available: syncAvailable(),
      account,
      project: manifest
        ? {
            linked: true,
            name: manifest.name,
            account: manifest.account,
            lastSync: manifest.lastSync,
            lastBackup: manifest.lastBackup
          }
        : { linked: false },
      app: { open: !!appState, unsavedChanges: !!appState?.dirty, begun: !!agentLock },
      backups: { every: settings.backups, keep: settings.keep }
    }
    if (json) print(JSON.stringify(status, null, 2))
    else {
      if (!status.available) print('StellaSync: not available in this build of Stella')
      print(
        account.linked
          ? `Google account: linked${account.email ? ` (${account.email})` : ''}${account.problem ? `, but ${account.problem}` : ''}`
          : `Google account: not linked (link it in the Stella app: ⚙ › StellaSync… › Connect Google Drive)`
      )
      print(
        manifest
          ? `Project: linked to StellaSync as "${manifest.name}"${manifest.account ? ` (account ${manifest.account})` : ''}`
          : `Project: not linked to StellaSync (open it in the Stella app, then ⚙ › StellaSync… › Sync this project)`
      )
      if (manifest) {
        print(`Last sync: ${manifest.lastSync ?? 'never'}`)
        print(`Last backup on Drive: ${manifest.lastBackup ?? 'never'}`)
      }
      print(
        `Backups on Drive: ${settings.backups === 'off' ? 'off' : `every ${settings.backups}, keep ${settings.keep}`}`
      )
      print(
        `Stella app: ${!appState ? 'not open on this project' : appState.dirty ? 'open, with unsaved changes' : agentLock ? 'open, locked by "begin"' : 'open (run "begin" before syncing)'}`
      )
    }
    return 0
  }

  if (!syncAvailable())
    throw new CliError(
      'this build of Stella cannot connect to Google Drive (StellaSync not available)'
    )
  if (!manifest)
    throw new CliError(
      `this project is not linked to StellaSync: open it in the Stella app, then ⚙ › StellaSync… › Sync this project. This command does not link projects`
    )
  if (account.problem) throw new CliError(account.problem)
  if (!account.linked)
    throw new CliError(
      `no Google account is linked to Stella on this computer: link it in the Stella app: ⚙ › StellaSync… › Connect Google Drive. This command does not sign in`
    )
  // la sincronizzazione può scaricare file: valgono le regole delle altre scritture
  if (appState?.dirty) {
    process.stderr.write(`stella: ${UNSAVED}\n`)
    return 3
  }
  await checkWritable(folder)
  if (account.email && manifest.account && account.email !== manifest.account)
    process.stderr.write(
      `stella: warning: the project was linked with ${manifest.account}, Stella is now connected as ${account.email}\n`
    )

  // prima di toccare qualcosa: Google risponde e accetta ancora il collegamento
  try {
    await accessToken()
  } catch (e) {
    if (e instanceof AccessRevokedError)
      throw new CliError(
        `Google no longer accepts Stella's link to the account (revoked or expired): connect Google Drive again ${SYNC_IN_APP}`
      )
    // fetch senza risposta: niente rete, nome non risolto, tempo scaduto
    const network = e instanceof TypeError || (e instanceof Error && e.name === 'TimeoutError')
    const why =
      e instanceof Error ? (e.cause instanceof Error ? e.cause.message : e.message) : String(e)
    throw new CliError(
      network
        ? `cannot reach Google (${why}): check the internet connection and try again`
        : `Google refused the sync (${why})`
    )
  }

  process.stderr.write('stella: synchronizing with Google Drive…\n')
  const report = await syncFolder(folder, syncProgress(), { skipBackup: !!p.flags['no-backup'] })
  if (json) print(JSON.stringify(report, null, 2))
  else for (const line of syncReportText(manifest.name, report)) print(line)
  return report.conflicts.length || report.errors.length ? 1 : 0
}

const COMMANDS: Record<string, (p: Parsed) => Promise<number>> = {
  info,
  check,
  template,
  rows,
  'set-rows': setRows,
  'pull-sheets': pullSheets,
  'rename-set': renameSetCommand,
  'rename-template': renameTemplateCommand,
  render,
  promo,
  box: boxCommand,
  export: exportProfile,
  new: create,
  'add-template': addTemplate,
  pack,
  notes,
  playtests,
  docs,
  'export-doc': exportDoc,
  'new-doc': newDoc,
  stats,
  'check-data': checkData,
  begin,
  end,
  sync: syncCommand,
  '__sync-token': syncTokenProbe
}

/** Esegue il comando e restituisce il codice di uscita */
export async function runCli(args: string[]): Promise<number> {
  const [command, ...rest] = args
  if (!command || command === 'help' || command === '--help') {
    print(HELP)
    return command ? 0 : 2
  }
  if (command === 'version' || command === '--version') {
    print(app.getVersion())
    return 0
  }
  const fn = COMMANDS[command]
  if (!fn) {
    process.stderr.write(`stella: unknown command "${command}"\n\n${HELP}\n`)
    return 2
  }
  try {
    const parsed = parseArgs(rest)
    // cartelle condivise: quelle dell'app su questo computer, poi quelle date con --shared
    await loadSharedSettings()
    if (typeof parsed.flags.shared === 'string')
      setComputerFolders({ ...computerFolderPaths(), ...parseSharedFlag(parsed.flags.shared) })
    return await fn(parsed)
  } catch (e) {
    const m = messageFromError(e)
    const text = m.key === 'error.generic' ? String(m.params?.text ?? '') : messageText(m)
    process.stderr.write(`stella: ${text}\n`)
    return 2
  }
}

/** Livelli che si vedono sulla carta: i figli di un gruppo nascosto non contano */
function visibleLayers(layers: Layer[]): Layer[] {
  return layers.flatMap((l) => {
    if (!l.visible) return []
    // di una griglia legata contano le caselle, con i campi di ognuna, non i gruppi grezzi
    const inner = l.type === 'grid' && l.cells ? l.cells : innerLayers(l)
    return inner ? [l, ...visibleLayers(inner)] : [l]
  })
}
