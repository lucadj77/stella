import { writePoints } from '../main/project/points'
import { assetsUpdate } from '../main/library/sources'
import { downloadSkill } from '../shared/skill'
import { setProjectShared } from '../main/project/sharedFolders'
import { readLibraryTemplate, readSharedLibrary } from '../main/project/sharedLibrary'
import { copySharedToProject } from '../main/library/images'
import { mkdir, onFileChange, readFile, writeFile } from './shims/fs'
import { basename, dirname, join } from './shims/path'
import { projectFolderName, PROJECT_ZIP_EXT } from '../shared/model/projectName'
import type { Api, BackupSettings, BackupState } from '../shared/api'
import type { ExportProgress } from '../shared/export'
import { MessageError, msg } from '../shared/messages'
import { browserViewable } from '../shared/viewable'
import { loadProject } from '../main/project/load'
import { saveTemplate, trashTemplate } from '../main/project/templates'
import {
  saveDocument,
  saveNote,
  readBots,
  saveBot,
  saveTable,
  trashBot,
  trashDocument,
  trashNote,
  trashTable
} from '../main/project/notes'
import {
  readPlaytestLogs,
  renamePlaytest,
  trashPlaytest,
  writePlaytest
} from '../main/playtest/files'
import { listTableGames, readTableGame, saveTableGame } from '../main/project/tableGames'
import { writeDocumentExport } from '../main/project/docExport'
import { dropDeleted, listDeleted, readDeleted } from '../main/project/trash'
import { moveImages, restoreImages, trashImages } from '../main/project/imageFiles'
import { readAssetFiles, writeAssetFiles } from '../main/project/packageFiles'
import { readBackupVersion, readPrinted, savePrinted } from '../main/project/versions'
import { fetchGoogleSheet } from '../main/project/googleSheets'
import { createProject } from '../main/project/create'
import { saveData } from '../main/project/save'
import { inspectDataFile } from '../main/project/inspect'
import { saveExportProfiles } from '../main/project/exportProfiles'
import { runExport } from '../main/export/run'
import { fontCatalog, iconCatalog } from '../main/library/catalogs'
import { importIcons } from '../main/library/icons'
import { downloadImage, redownloadImage } from '../main/library/urlImages'
import {
  imageThumb,
  importSearchedImage,
  openverseForget,
  openverseKeyStatus,
  openverseRegister,
  polyHavenCategoryList,
  searchImages
} from '../main/library/imageSearch'
import {
  iconifyCollection,
  iconifyCollections,
  iconifySearch,
  iconifySvgs,
  importIconifyIcons
} from '../main/library/iconify'
import {
  autoBackup,
  backupsSize,
  createBackup,
  labelBackup,
  listBackups,
  readBackupSettings,
  restoreBackup,
  writeBackupSettings
} from '../main/project/backup'
import { backupDirFor, backupSettingsFile, defaultBackupRoot } from '../main/project/backupPaths'
import { projectRescue, restoreProjectBackup, restoreProjectFileCopy } from '../main/project/rescue'
import { defaultTarget, importTtc } from '../main/import/ttc'
import { defaultNandeckTarget, importNandeck, scanNandeck } from '../main/import/nandeck'
import { defaultDextrousTarget, importDextrous, scanDextrous } from '../main/import/dextrous'
import { readRealPath, realPathMatches, toRealPath, virtualRoot } from '../shared/realPath'
import {
  APP_ROOT,
  addRoot,
  ensurePermission,
  hasFolderAccess,
  hasPermission,
  pickFolder
} from './fs/roots'
import { createSyncApi } from './sync'
import { syncAvailable } from './sync/auth'
import { downloadFromCloud, isNativeApp, shareFile } from './fs/native'
import { inspectDropped } from '../main/project/launcher'
import { buildProjectZip, extractProjectZip, inspectProjectZip } from '../main/project/projectZip'
import { assetChanged, assetUrl, openAssets } from './assets'
import { readWebReadyTemplate } from './readyTemplates'
import {
  addImages,
  copySystemFont,
  downloadGoogleFont,
  dropImages,
  openPackage,
  openWordFile,
  savePackage,
  systemFonts
} from './library'
import {
  addRecent,
  listDeviceProjects,
  thumbnailKey,
  thumbnailUpToDate,
  recentName,
  removeRecent,
  saveThumbnail
} from './recent'
import { FrameWindow, exportPageApi } from './exportFrame'
import { prepareWebExample } from './example'

// window.api nella versione web: le stesse funzioni dell'app desktop (src/preload), fatte nel
// browser. Il codice dei progetti è quello di src/main/project, che qui legge e scrive i file
// attraverso shims/fs.ts. Ciò che il browser non può fare resta solo nell'app desktop.

let folder: string | null = null
let projectName = ''
/** Modifiche non salvate nel progetto aperto: il browser avvisa prima di chiudere la scheda */
let dirty = false
let cancelled = false
const progressListeners = new Set<(p: ExportProgress) => void>()
const loadListeners = new Set<(p: { done: number; total: number } | null) => void>()

addEventListener('beforeunload', (e) => {
  if (dirty) e.preventDefault()
})

function projectFolder(): string {
  if (!folder) throw new MessageError(msg('template.noProject'))
  return folder
}

// i file scritti sotto assets/ (icone, font, immagini) devono avere subito il loro URL
onFileChange(assetChanged)

/** Un backup alla volta, come nell'app desktop */
let backupQueue: Promise<unknown> = Promise.resolve()
function queued<T>(job: () => Promise<T>): Promise<T> {
  const p = backupQueue.then(job)
  backupQueue = p.catch(() => undefined)
  return p
}

/**
 * Cartella dei backup del progetto aperto. Senza una cartella scelta stanno nello spazio del sito
 * (DATA_ROOT), che il browser non mostra; una cartella scelta va autorizzata a ogni sessione.
 */
async function backupDir(settings?: BackupSettings, ask = true): Promise<string> {
  const s = settings ?? (await readBackupSettings(backupSettingsFile()))
  if (s.folder && !(await (ask ? ensurePermission(s.folder) : hasPermission(s.folder))))
    throw new MessageError(msg('web.permissionDenied'))
  return (await backupDirFor(projectFolder(), projectName, s)).dir
}

/** Cartella di base dei backup, per un progetto che non si apre; senza chiedere permessi */
async function rescueBackupRoot(): Promise<string> {
  const s = await readBackupSettings(backupSettingsFile())
  if (s.folder && (await hasPermission(s.folder))) return s.folder
  return defaultBackupRoot()
}

async function backupState(): Promise<BackupState> {
  const settings = await readBackupSettings(backupSettingsFile())
  const dir = await backupDir(settings)
  return {
    folder: dir,
    defaultFolder: '',
    settings,
    items: await listBackups(dir),
    totalSize: await backupsSize(dir)
  }
}

/** Il percorso vero di un file nella cartella di Tabletop Simulator, scritto dall'utente */
function ttsRealPath(file: string): { path: string; platform: string } {
  const real = readRealPath(file)
  if (!real) throw new MessageError(msg('web.ttsRealPathMissing'))
  return toRealPath(file, real)
}

const desktopOnly = (): Promise<never> => Promise.reject(new MessageError(msg('web.desktopOnly')))

export const webApi: Api = {
  isWeb: true,
  mobileApp: isNativeApp(),
  sync: syncAvailable() ? createSyncApi(() => folder) : undefined,
  assetUrl,
  // nel browser la guida si apre in un'altra finestra della stessa pagina
  openGuideWindow: isNativeApp()
    ? undefined
    : (anchor) =>
        void window.open(
          `${location.pathname}#guide${anchor ? '=' + encodeURIComponent(anchor) : ''}`,
          'stella-guide',
          'popup,width=1000,height=860'
        ),
  chooseProjectFolder: () => pickFolder('stella-project'),
  // nel browser le cartelle del progetto si gestiscono dal sistema: il menu non ha la voce
  relocateProject: async () => null,
  renameProjectFolder: async () => null,
  // anche i progetti nello spazio dell'app (tablet) o del sito (browser)
  recentProjects: () => listDeviceProjects(APP_ROOT),
  removeRecentProject: (f) => removeRecent(f),
  // l'esempio incluso nella build, copiato nello spazio del sito
  prepareExampleProject: (lang, kind) => prepareWebExample(lang, kind),
  saveThumbnail: async (f, template, context, onlyIfStale) => {
    if (!f || f !== folder) return
    const key = await thumbnailKey(template, context)
    if (onlyIfStale && (await thumbnailUpToDate(f, key))) return
    await saveThumbnail(f, template, context, key)
  },
  // nell'app per tablet e telefono: la cartella dell'app («Sul mio iPad › Stella»); nei browser
  // che non aprono cartelle (Safari, Firefox) lo spazio privato del sito
  defaultProjectsFolder: async () => (hasFolderAccess() && !isNativeApp() ? '' : APP_ROOT),
  // nel browser non c'è un percorso da copiare: il file dei dati si mette poi nella cartella
  chooseDataFile: async () => null,
  createProject: async (name, parent, data) => {
    if (!parent) throw new MessageError(msg('web.chooseParent'))
    if (!(await ensurePermission(parent))) throw new MessageError(msg('web.permissionDenied'))
    return createProject(name, parent, data)
  },
  // una cartella trascinata diventa una delle cartelle concesse, come se fosse stata scelta;
  // un file non dice in che cartella sta
  droppedPath: async ({ handle }) =>
    handle?.kind === 'directory' ? addRoot(handle as FileSystemDirectoryHandle) : null,
  inspectDropped: (path) => inspectDropped(path),
  // nel browser non ci sono file associati all'app
  launchProject: async () => null,
  onOpenProjectRequest: () => () => undefined,
  // come i pacchetti: nel browser lo ZIP va in export/ dentro la cartella del progetto
  exportProjectZip: async () => {
    const f = projectFolder()
    const dir = join(f, 'export')
    await mkdir(dir, { recursive: true })
    const target = join(dir, `${projectFolderName(projectName) || 'project'}${PROJECT_ZIP_EXT}`)
    await writeFile(target, await buildProjectZip(f))
    return target
  },
  inspectProjectZip: (data) => inspectProjectZip(data),
  extractProjectZip: async (data, parent, name) => {
    if (!(await ensurePermission(parent))) throw new MessageError(msg('web.permissionDenied'))
    return extractProjectZip(data, parent, name)
  },
  onLoadProgress: (cb) => {
    loadListeners.add(cb)
    return () => loadListeners.delete(cb)
  },
  loadProject: async (f) => {
    // il browser chiede il permesso sulla cartella a ogni sessione
    if (!(await ensurePermission(f))) throw new MessageError(msg('web.permissionDenied'))
    // iCloud: prima si scaricano i file che non sono ancora sul dispositivo, con l'avanzamento
    if (isNativeApp())
      await downloadFromCloud(f, (p) => loadListeners.forEach((l) => l(p))).catch((e) =>
        console.error(e)
      )
    const project = await loadProject(f)
    setProjectShared(f, project.file.sharedFolders)
    await openAssets(f)
    folder = f
    projectName = project.file.name || f
    // il backup automatico parte solo se la sua cartella è già autorizzata: chiederlo qui
    // farebbe apparire una seconda richiesta del browser all'apertura
    readBackupSettings(backupSettingsFile())
      .then(async (settings) => {
        const dir = await backupDir(settings, false)
        const name = projectName
        return queued(() => autoBackup(f, name, dir, settings))
      })
      .catch((e) => console.error(e))
    await addRecent(f, project.file.name).catch((e) => console.error(e))
    return project
  },
  saveTemplate: (template) => saveTemplate(projectFolder(), template),
  deleteTemplate: (file) => trashTemplate(projectFolder(), file),
  saveNote: (name, text, oldName) => saveNote(projectFolder(), name, text, oldName),
  deleteNote: (name) => trashNote(projectFolder(), name),
  saveDocument: (name, text, oldName) => saveDocument(projectFolder(), name, text, oldName),
  deleteDocument: (name) => trashDocument(projectFolder(), name),
  saveTable: (name, text, oldName) => saveTable(projectFolder(), name, text, oldName),
  saveBot: (name, text, oldName) => saveBot(projectFolder(), name, text, oldName),
  deleteBot: (name) => trashBot(projectFolder(), name),
  listBots: async () =>
    (await readBots(projectFolder())).map((b) => ({ name: b.name, text: b.text })),
  deleteTable: (name) => trashTable(projectFolder(), name),
  writePlaytest: (name, jsonl, md) => writePlaytest(projectFolder(), name, jsonl, md),
  renamePlaytest: (from, to) => renamePlaytest(projectFolder(), from, to),
  deletePlaytest: (name) => trashPlaytest(projectFolder(), name),
  readPlaytestLogs: () => readPlaytestLogs(projectFolder()),
  listTableGames: () => listTableGames(projectFolder()),
  readTableGame: (name) => readTableGame(projectFolder(), name),
  saveTableGame: (name, text) => saveTableGame(projectFolder(), name, text),
  exportDocumentFiles: (files) => writeDocumentExport(projectFolder(), files),
  documentPdf: desktopOnly,
  documentBooklet: desktopOnly,
  // Tabletop Simulator parla solo con un programma sul computer: niente registrazione nel web
  playtestCheck: desktopOnly,
  playtestStart: desktopOnly,
  playtestStop: async () => null,
  playtestStatus: async () => ({ recording: false }),
  playtestRegenerate: desktopOnly,
  tableNetStart: desktopOnly,
  tableNetTunnel: desktopOnly,
  tableNetHasTunnel: async () => false,
  tableNetTunnelCancel: async () => undefined,
  tableNetStop: async () => undefined,
  tableNetPublish: () => undefined,
  tableNetFace: () => undefined,
  tableNetFaceDone: () => undefined,
  tableNetPoint: () => undefined,
  tableNetNotice: () => undefined,
  tableNetAsk: () => undefined,
  tableNetChange: () => undefined,
  onTableNet: () => () => undefined,
  onPlaytestStatus: () => () => undefined,
  openPlaytestFile: async () => undefined,
  previewDocumentPdf: desktopOnly,
  listDeleted: () => listDeleted(projectFolder()),
  readDeleted: (file) => readDeleted(projectFolder(), file),
  dropDeleted: (files) => dropDeleted(projectFolder(), files),
  saveData: (changes) => saveData(projectFolder(), changes),
  reloadData: () => loadProject(projectFolder()),
  // nel browser l'importazione da un altro file non c'è ancora: il pulsante è nascosto
  chooseImportFile: async () => null,
  inspectData: async () => {
    const project = await loadProject(projectFolder())
    return inspectDataFile(join(projectFolder(), project.file.dataFile))
  },
  onDataFileChanged: () => () => undefined,
  onProjectFilesChanged: () => () => undefined,
  onOpenElsewhere: () => () => undefined,
  // l'ingrandimento è quello del browser (Ctrl + e Ctrl −)
  setUiZoom: () => undefined,
  setTheme: () => undefined,
  runExport: (job, context) => {
    cancelled = false
    if (job.kind === 'tts') {
      // vedi ExportDialog: nel web solo la cartella di Tabletop Simulator, scelta dall'utente
      if (!job.options.ttsFolder) throw new MessageError(msg('web.ttsChooseFolder'))
      const real = readRealPath(job.options.ttsFolder)
      if (!real) throw new MessageError(msg('web.ttsRealPathMissing'))
      if (!realPathMatches(job.options.ttsFolder, real))
        throw new MessageError(
          msg('web.ttsRealPathMismatch', { folder: virtualRoot(job.options.ttsFolder).slice(1) })
        )
      job = { ...job, options: { ...job.options, destination: 'tts' } }
    }
    return runExport(job, {
      realPath: ttsRealPath,
      openWindow: (c) => FrameWindow.open(c),
      projectFolder: projectFolder(),
      platform: 'web',
      home: '',
      documents: '',
      context,
      onProgress: (p) => progressListeners.forEach((l) => l(p)),
      isCancelled: () => cancelled
    })
  },
  cancelExport: () => {
    cancelled = true
  },
  // Steam Cloud passa dal gioco aperto sul computer: nel browser non c'è
  ttsCloudUnused: async () => [],
  ttsCloudDelete: async () => 0,
  onExportProgress: (cb) => {
    progressListeners.add(cb)
    return () => progressListeners.delete(cb)
  },
  chooseExportFolder: () => pickFolder('stella-export'),
  saveExportProfiles: async (profiles) => {
    if (folder) await saveExportProfiles(folder, profiles)
  },
  defaultExportFolders: async () => ({ export: folder ? join(folder, 'export') : '', tts: '' }),
  showFolder: (path) => openExportedFile(path),
  iconCatalog: (collection) => iconCatalog(collection),
  importIcons: (collection, items) => importIcons(projectFolder(), collection, items),
  // il catalogo è quello della versione pubblicata, che si aggiorna con il sito
  updateCatalog: desktopOnly,
  iconifyCollections: () => iconifyCollections(),
  iconifyCollection: (prefix) => iconifyCollection(prefix),
  iconifySearch: (query, prefix) => iconifySearch(query, prefix),
  iconifySvgs: (ids) => iconifySvgs(ids),
  importIconifyIcons: (items) => importIconifyIcons(projectFolder(), items),
  fontCatalog: () => fontCatalog(),
  downloadFont: (family, variants) => downloadGoogleFont(projectFolder(), family, variants),
  systemFonts: () => systemFonts(),
  copySystemFont: (family) => copySystemFont(projectFolder(), family),
  addImages: (to) => addImages(projectFolder(), to),
  trashImages: (paths) => trashImages(projectFolder(), paths),
  readAssetFiles: (paths) => readAssetFiles(projectFolder(), paths),
  writeAssetFiles: (files, replaced, sources) =>
    writeAssetFiles(projectFolder(), files, replaced, sources),
  savePackage: (kind, name, data) => savePackage(projectFolder(), kind, name, data),
  openPackage: () => openPackage(),
  readyTemplate: (id, lang) => readWebReadyTemplate(id, lang),
  openWordFile: () => openWordFile(),
  moveImages: (paths, folder) => moveImages(projectFolder(), paths, folder),
  restoreImages: (files) => restoreImages(projectFolder(), files),
  // nel browser l'immagine si scarica solo dai siti che lo permettono (CORS)
  downloadImage: (url, name, to) => downloadImage(projectFolder(), url, name, to),
  redownloadImage: (path) => redownloadImage(projectFolder(), path),
  searchImages: (source, query, opts) => searchImages(source, query, opts),
  polyHavenCategories: () => polyHavenCategoryList(),
  imageThumb: (hit, flat) => imageThumb(hit, flat === true),
  importSearchedImage: (hit, name, to, size) =>
    importSearchedImage(projectFolder(), hit, name, to, size),
  openverseKeyStatus: () => openverseKeyStatus(),
  openverseRegister: (email) => openverseRegister(email),
  openverseForget: () => openverseForget(),
  // le immagini collegate le tiene la cache del browser
  forgetRemoteImages: async () => {},
  dropImages: (files, to) => dropImages(projectFolder(), files, to),
  // cartelle condivise: nel browser solo le copie dentro il progetto (shared/<nome>)
  setProjectSharedFolders: async (names) => {
    setProjectShared(projectFolder(), names)
    await openAssets(projectFolder())
    return assetsUpdate(projectFolder())
  },
  // la libreria si legge dalla copia dentro il progetto; scriverla si fa dall'app per computer
  readSharedLibrary: (name) => readSharedLibrary(projectFolder(), name),
  writeSharedLibrary: async () => {
    throw new MessageError(msg('web.desktopOnly'))
  },
  sendLibraryTemplate: async () => {
    throw new MessageError(msg('web.desktopOnly'))
  },
  readLibraryTemplate: (name, template) => readLibraryTemplate(projectFolder(), name, template),
  copySharedToProject: async (paths, to) => {
    const out = await copySharedToProject(projectFolder(), paths, to)
    return { update: await assetsUpdate(projectFolder()), paths: out }
  },
  savePoints: (points) => writePoints(projectFolder(), points),
  savePromoImage: async (data) => {
    const dir = join(projectFolder(), 'export')
    await mkdir(dir, { recursive: true })
    const file = join(dir, 'promo.png')
    await writeFile(file, data)
    return file
  },
  saveTuckBox: async () => {
    throw new MessageError(msg('web.desktopOnly'))
  },
  saveCredits: async (text) => {
    const dir = join(projectFolder(), 'export')
    await mkdir(dir, { recursive: true })
    const file = join(dir, 'credits.txt')
    await writeFile(file, text)
    return file
  },
  chooseFolder: () => pickFolder('stella-folder'),
  backups: () => backupState(),
  createBackup: async (label) => {
    const f = projectFolder()
    const dir = await backupDir()
    const name = projectName
    return queued(() => createBackup(f, name, dir, false, new Date(), label))
  },
  labelBackup: async (file, label) => {
    if (dirname(file) !== (await backupDir())) throw new Error('not a backup')
    return queued(() => labelBackup(file, label))
  },
  saveBackupSettings: async (settings) => {
    await writeBackupSettings(backupSettingsFile(), settings)
    return backupState()
  },
  // si estraggono solo i backup del progetto aperto, nella cartella scelta dall'utente: la finestra
  // del browser va aperta subito dopo il clic, quindi la apre BackupDialog prima di chiamare qui
  restoreBackup: async (file, parent) => {
    const dir = await backupDir()
    if (dirname(file) !== dir) throw new Error('not a backup')
    if (!parent) throw new MessageError(msg('web.restoreCancelled'))
    return restoreBackup(file, parent)
  },
  // progetto che non si apre: la copia del file di progetto e i backup, senza aprirlo
  projectRescue: async (folder) =>
    projectRescue(folder, await rescueBackupRoot(), await recentName(folder)),
  restoreProjectFileCopy: (folder) => restoreProjectFileCopy(folder),
  restoreProjectBackup: async (folder, file, parent) => {
    if (!parent) throw new MessageError(msg('web.restoreCancelled'))
    return restoreProjectBackup(
      folder,
      file,
      await rescueBackupRoot(),
      await recentName(folder),
      parent
    )
  },
  // nel browser i backup stanno nello spazio del sito o in una cartella autorizzata: uno zip
  // preso dal disco non ha accanto le immagini
  chooseBackupFile: async () => null,
  restoreBackupFile: async () => {
    throw new MessageError(msg('web.desktopOnly'))
  },
  backupVersion: async (file) => {
    if (dirname(file) !== (await backupDir())) throw new Error('not a backup')
    return readBackupVersion(file)
  },
  readPrinted: () => readPrinted(projectFolder()),
  fetchGoogleSheet: (link) => fetchGoogleSheet(link),
  savePrinted: (state) => savePrinted(projectFolder(), state),
  // accanto all'originale solo se la cartella scelta lo contiene; altrimenti la si sceglie
  defaultTtcTarget: async (source) => (dirname(source) === '/' ? '' : defaultTarget(source)),
  importTtc: async (options) => {
    for (const p of [options.source, options.target, options.iconFolder])
      if (p && !(await ensurePermission(p))) throw new MessageError(msg('web.permissionDenied'))
    return importTtc(options, downloadGoogleFont)
  },
  scanNandeck: async (source) => {
    if (!(await ensurePermission(source))) throw new MessageError(msg('web.permissionDenied'))
    return scanNandeck(source)
  },
  defaultNandeckTarget: async (source) =>
    dirname(source) === '/' ? '' : defaultNandeckTarget(source),
  importNandeck: async (options) => {
    for (const p of [options.source, options.target])
      if (p && !(await ensurePermission(p))) throw new MessageError(msg('web.permissionDenied'))
    return importNandeck(options)
  },
  scanDextrous: async (source, project) => {
    if (!(await ensurePermission(source))) throw new MessageError(msg('web.permissionDenied'))
    return scanDextrous(source, project)
  },
  defaultDextrousTarget: async (source, title) =>
    dirname(source) === '/' ? '' : defaultDextrousTarget(source, title),
  importDextrous: async (options) => {
    for (const p of [options.source, options.target])
      if (p && !(await ensurePermission(p))) throw new MessageError(msg('web.permissionDenied'))
    return importDextrous(options)
  },
  // il comando lo trova la skill: l'app desktop se c'è, se no il pacchetto stella-cli
  stellaCommand: async () => ({ command: '', ready: true }),
  // chi apre il sito ha sempre l'ultima versione
  checkForUpdate: async () => null,
  // la versione web stabile sta in /app/, la beta in /beta/
  updateChannel: async () =>
    /\/beta\/?$/.test(location.pathname.replace(/[^/]*$/, '')) ? 'beta' : 'stable',
  setUpdateChannel: async () => {},
  // nel browser le visite le conta già il sito
  usageStatus: async () => null,
  setUsage: async () => {},
  countUsage: async () => false,
  updateMode: async () => 'manual',
  installUpdate: async () => {},
  onUpdateProgress: () => () => {},
  appVersion: async () => __APP_VERSION__,
  downloadSkill: (kind) => downloadSkill(__APP_VERSION__, (url) => fetch(url), kind),
  saveSkill: desktopOnly,
  skillsFolder: desktopOnly,
  setAppState: async (f, d) => {
    dirty = !!f && d
  },
  onAgentLock: () => () => undefined,
  // nel browser avvisa beforeunload, qui sopra
  onCloseRequest: () => () => undefined,
  closeWindow: () => undefined,
  // nel browser il recupero non c'è: avvisa la scheda prima di chiudersi
  writeRecovery: async () => undefined,
  readRecovery: async () => null,
  clearRecovery: async () => undefined,
  unlockAgent: async () => undefined,
  setAppMenu: () => undefined,
  onMenuCommand: () => () => undefined,
  exportPage: exportPageApi() ?? {
    onContext: () => undefined,
    onScene: () => undefined,
    ready: () => undefined,
    shown: () => undefined,
    alive: () => undefined
  }
}

/**
 * Nel browser le cartelle non si aprono: un file esportato si apre in una scheda nuova, o si
 * scarica se il browser non sa mostrarlo (Word). Una cartella non fa nulla.
 */
async function openExportedFile(path: string): Promise<string> {
  const name = basename(path)
  // nell'app per tablet e telefono: il foglio «Condividi» del sistema (salva in File, AirDrop,
  // stampa, Mail…); una cartella si vede già nell'app File
  if (isNativeApp()) {
    if (name.includes('.')) await shareFile(path).catch((e) => console.error(e))
    return ''
  }
  if (!name.includes('.')) return ''
  const type = browserViewable(path)
  // la scheda si apre subito, durante il clic: dopo un'attesa il browser la bloccherebbe
  const tab = type ? window.open('', '_blank') : null
  let data: string | Uint8Array
  try {
    data = await readFile(path)
  } catch {
    tab?.close()
    return ''
  }
  const url = URL.createObjectURL(
    new Blob([data as BlobPart], { type: type ?? 'application/octet-stream' })
  )
  if (tab) tab.location.href = url
  else {
    const a = document.createElement('a')
    a.href = url
    a.download = name
    a.click()
  }
  window.setTimeout(() => URL.revokeObjectURL(url), 60_000)
  return ''
}
