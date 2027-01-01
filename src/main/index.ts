import { writePoints } from './project/points'
import type { OpenPoint } from '../shared/model/openPoints'
import {
  app,
  shell,
  BrowserWindow,
  dialog,
  ipcMain,
  Menu,
  nativeTheme,
  net,
  screen
} from 'electron'
import type { MenuItemConstructorOptions } from 'electron'
import { existsSync } from 'fs'
import { mkdir, readFile, rename, writeFile } from 'fs/promises'
import { basename, dirname, extname, join, resolve } from 'path'
import { electronApp, optimizer, is } from '@electron-toolkit/utils'
import icon from '../../resources/icon.png?asset'
import { loadProject } from './project/load'
import { saveTemplate, trashTemplate } from './project/templates'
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
} from './project/notes'
import { listTableGames, readTableGame, saveTableGame } from './project/tableGames'
import {
  checkPlaytest,
  onPlaytestStatus,
  playtestStatus,
  startPlaytest,
  stopPlaytest
} from './playtest/recorder'
import {
  playtestFile,
  readPlaytestLogs,
  regeneratePlaytest,
  renamePlaytest,
  trashPlaytest,
  writePlaytest
} from './playtest/files'
import type { PlaytestCatalog, PlaytestLang } from '../shared/playtest'
import { writeDocumentExport } from './project/docExport'
import { htmlToBooklet, htmlToPdf, previewPdf } from './export/docPdf'
import { DEFAULT_SHEET, isBookletSheet } from '../shared/booklet'
import { dropDeleted, listDeleted, readDeleted } from './project/trash'
import { moveImages, restoreImages, trashImages } from './project/imageFiles'
import { readAssetFiles, writeAssetFiles } from './project/packageFiles'
import { readReadyTemplate } from './project/packageImport'
import { readBackupVersion, readPrinted, savePrinted } from './project/versions'
import { fetchGoogleSheet } from './project/googleSheets'
import {
  checkForUpdate,
  installUpdate,
  setUpdateChannel,
  updateChannel,
  updateMode
} from './updater'
import { countUsage, setUsage, usageStatus } from './usage'
import { createProject } from './project/create'
import { buildProjectZip, extractProjectZip, inspectProjectZip } from './project/projectZip'
import { startTableHost, type TableHost } from './table/hostServer'
import { hasCloudflared, openPublicTunnel, type Tunnel } from './table/tunnel'
import { guestPage, openRelay, relayUrl } from './table/relay'
import { hostname, networkInterfaces, userInfo } from 'os'
import type {
  NetAsk,
  NetGame,
  NetHostEvent,
  NetPerson,
  NetPointer,
  NetView
} from '../shared/tableNet'
import type { TableCard } from '../shared/table'
import {
  ensureLauncher,
  inspectDropped,
  isLauncherFile,
  launcherFromArgs
} from './project/launcher'
import {
  addRecent,
  listRecent,
  recentName,
  removeRecent,
  updateThumbnail,
  thumbnailsDone,
  thumbnailsPending
} from './project/recent'
import { projectRescue, restoreProjectBackup, restoreProjectFileCopy } from './project/rescue'
import { prepareExample } from './project/example'
import type { ExampleKind } from '../shared/example'
import { saveData, type DataChanges } from './project/save'
import { markDataWritten, stopWatchingData, watchDataFile } from './project/watchData'
import {
  ownWrite,
  stopWatchingProject,
  watchProjectFiles,
  writesProject
} from './project/watchProject'
import { copyProject, moveProject } from './project/relocate'
import { inspectDataFile } from './project/inspect'
import { closeGuideWindow, isGuideWindow, openGuideWindow } from './guideWindow'
import { readSpreadsheet } from './project/spreadsheet'
import { projectFilePath } from './project/projectFile'
import {
  getProjectFolder,
  handleAssetProtocol,
  registerAssetScheme,
  setProjectFolder
} from './protocol'
import { guardWindow, registerCloseGuard } from './closeGuard'
import { refuseStellaSyncCopy, registerSyncIpc, syncOnClose } from './sync'
import { releaseHeldSyncLocks } from './sync/lock'
import { clearRecovery, readRecovery, writeRecovery } from './project/recovery'
import { downloadSkill, type SkillKind } from '../shared/skill'
import { MessageError, msg } from '../shared/messages'
import {
  readLibraryTemplate,
  readSharedLibrary,
  sendLibraryTemplate,
  writeSharedLibrary
} from './project/sharedLibrary'
import type { SharedLibrary } from '../shared/model/sharedLibrary'
import { packageExt, projectFolderName, PROJECT_ZIP_EXT } from '../shared/model/projectName'
import { exists } from './fs'
import type { Template } from '../shared/model/template'
import type {
  AppMenu,
  AppMenuItem,
  BackupSettings,
  BackupState,
  DocExportFile,
  Theme,
  TtcImportOptions,
  NandeckImportOptions,
  DextrousImportOptions,
  OpenElsewhere
} from '../shared/api'
import type { PrintedState } from '../shared/project'
import { defaultTarget, importTtc } from './import/ttc'
import { defaultNandeckTarget, importNandeck, scanNandeck } from './import/nandeck'
import { defaultDextrousTarget, importDextrous, scanDextrous } from './import/dextrous'
import { runExport } from './export/run'
import { ttsCloudEnv, ttsErrorMessage } from './tts/env'
import { deleteCloudFiles, unusedCloudFiles, type CloudFile } from './tts/cloud'
import { ExportWindow } from './export/window'
import { toCmyk } from './export/cmyk'
import { saveExportProfiles } from './project/exportProfiles'
import { fontCatalog, iconCatalog } from './library/catalogs'
import { updateGameIcons, updateGoogleFonts } from './library/catalogUpdate'
import {
  iconifyCollection,
  iconifyCollections,
  iconifySearch,
  iconifySvgs,
  importIconifyIcons
} from './library/iconify'
import { importIcons } from './library/icons'
import { downloadImage, forgetRemoteImages, redownloadImage } from './library/urlImages'
import {
  imageThumb,
  importSearchedImage,
  openverseForget,
  openverseKeyStatus,
  openverseRegister,
  polyHavenCategoryList,
  searchImages
} from './library/imageSearch'
import type {
  ImageHit,
  ImageSearchOptions,
  ImageSource,
  PolyHavenSize
} from '../shared/imageSearch'
import { copyImages, copySharedToProject, writeImages } from './library/images'
import { assetFilePath, setProjectShared } from './project/sharedFolders'
import { loadSharedSettings, saveSharedFolder } from './project/sharedSettings'
import { isValidSharedName, sharedNameFor } from '../shared/model/sharedFolders'
import { assetsUpdate } from './library/sources'
import { IMAGE_EXTENSIONS } from '../shared/model/assets'
import { downloadGoogleFont } from './library/googleFonts'
import { adoptLegacyData } from './legacyData'
import { runCli } from './cli'
import type { UpdateChannel } from '../shared/update'
import { backupDirFor, backupSettingsFile, defaultBackupRoot } from './project/backupPaths'
import {
  autoBackup,
  backupsSize,
  createBackup,
  labelBackup,
  listBackups,
  readBackupSettings,
  restoreBackup,
  isBackupZip,
  setBackupOwner,
  writeBackupSettings,
  setBackupAuthor
} from './project/backup'
import { copySystemFont, systemFonts } from './library/systemFonts'
import {
  APP_STATE_HEARTBEAT,
  clearAppState,
  endAgent,
  otherApp,
  readAgentLock,
  writeAppState
} from './project/agentLock'
import type { FontVariant, IconCollection, IconImport, Sources } from '../shared/library'
import {
  stellaTtsFolder,
  type ExportContext,
  type ExportJob,
  type ExportProfiles
} from '../shared/export'
import { lastFolder, rememberFolder } from './lastFolder'

/** Progetto aperto nell'app, per il blocco mentre lavora un'IA */
let stateFolder: string | null = null
/** Ultimo blocco inviato al renderer, per mandare solo i cambiamenti */
let lockJson: string | undefined
/** Se il progetto aperto ha modifiche non salvate, per riscrivere lo stato a intervalli */
let stateDirty = false

/**
 * Lo stato dell'app si riscrive a intervalli: da un altro computer (progetto su un disco
 * condiviso) il processo non si può controllare e conta solo quanto è recente il file
 */
async function touchAppState(): Promise<void> {
  if (!stateFolder) return
  // prima di riscrivere il proprio stato: se il file è di un'altra Stella, il progetto è aperto
  // anche lì (le due si alternano nello scriverlo, quindi ognuna vede l'altra)
  await tellOpenElsewhere(stateFolder)
  await writeAppState(stateFolder, stateDirty)
}

/** Ultimo avviso «aperto anche altrove» mandato alla finestra, per mandare solo i cambiamenti */
let elsewhereJson = 'null'
/** Quando si è vista l'ultima volta l'altra Stella: sparisce se non riscrive il file per un po' */
let elsewhereSeen = 0

async function tellOpenElsewhere(folder: string): Promise<void> {
  const other = await otherApp(folder).catch(() => null)
  if (other) elsewhereSeen = Date.now()
  // l'altra può aver scritto subito prima di noi o subito dopo: vale per due giri
  else if (Date.now() - elsewhereSeen < APP_STATE_HEARTBEAT * 2.5) return
  const told: OpenElsewhere | null = other
    ? {
        host: other.host && other.host !== hostname() ? other.host : '',
        ...(other.user ? { user: other.user } : {}),
        dirty: other.dirty
      }
    : null
  const json = JSON.stringify(told)
  if (json === elsewhereJson) return
  elsewhereJson = json
  for (const w of BrowserWindow.getAllWindows()) w.webContents.send('project:open-elsewhere', told)
}

async function pollAgentLock(): Promise<void> {
  if (!stateFolder) return
  const json = JSON.stringify(await readAgentLock(stateFolder))
  if (json === lockJson) return
  lockJson = json
  for (const w of BrowserWindow.getAllWindows()) w.webContents.send('agent:lock', JSON.parse(json))
}

/** Argomenti del comando stella: tutto ciò che segue --cli (vedi cli.ts) */
const cliIndex = process.argv.indexOf('--cli')
const cliArgs = cliIndex >= 0 ? process.argv.slice(cliIndex + 1) : null

/**
 * Progetto da aprire all'avvio: un file .stella aperto con un doppio clic. Windows e Linux lo
 * passano tra gli argomenti; macOS con l'evento open-file, anche ad app già avviata. La finestra lo
 * chiede quando è pronta (project:launch); dopo, i successivi le arrivano con project:open-request.
 */
let pendingLaunch: string | null = cliArgs ? null : launcherFromArgs(process.argv)
let launchAsked = false
if (!cliArgs)
  app.on('open-file', (e, path) => {
    if (!isLauncherFile(path)) return
    e.preventDefault()
    const folder = dirname(path)
    const win = BrowserWindow.getAllWindows().find((w) => !isGuideWindow(w))
    if (launchAsked && win && !win.webContents.isDestroyed()) {
      win.webContents.send('project:open-request', folder)
      if (win.isMinimized()) win.restore()
      win.focus()
    } else {
      pendingLaunch = folder
      // su macOS l'app resta avviata senza finestre: se ne apre una, che chiederà il progetto
      if (app.isReady() && !win) createWindow()
    }
  })

// versione portable per Windows: i dati dell'app (recenti, preferenze, cataloghi) stanno accanto
// al file .exe, così la cartella si porta su un'altra macchina o una chiavetta
// (la cartella di prima del cambio di nome, se c'è, resta quella in uso)
if (process.env.PORTABLE_EXECUTABLE_DIR) {
  const dir = process.env.PORTABLE_EXECUTABLE_DIR
  const old = join(dir, 'Naibi data')
  app.setPath('userData', existsSync(old) ? old : join(dir, 'Stella data'))
} else adoptLegacyData()
registerAssetScheme()

if (cliArgs) {
  // senza finestre e senza icona nel Dock: si disegna nella finestra nascosta dell'esportazione
  app.dock?.hide()
  // solo gli errori gravi di Chromium: l'output è per chi ha lanciato il comando
  app.commandLine.appendSwitch('log-level', '3')
  // chi legge l'output può chiudere prima della fine (stella info … | head, uno strumento IA
  // che smette di leggere): la scrittura fallisce con EPIPE. Non è un errore del comando:
  // si esce in silenzio invece di mostrare la finestra "A JavaScript error occurred"
  const quietPipe = (e: NodeJS.ErrnoException): void => {
    if (e.code === 'EPIPE' || e.code === 'ERR_STREAM_DESTROYED') app.exit(0)
    else throw e
  }
  process.stdout.on('error', quietPipe)
  process.stderr.on('error', quietPipe)
  // in modalità comando nessun errore deve aprire una finestra: va su stderr e si esce con 2
  process.on('uncaughtException', (e) => {
    try {
      process.stderr.write(`stella: ${e instanceof Error ? e.message : String(e)}\n`)
    } catch {
      /* stderr chiuso */
    }
    app.exit(2)
  })
  // fermato da fuori (Ctrl+C, il tempo massimo di uno script): toglie il blocco della
  // sincronizzazione, che altrimenti resta nel progetto
  for (const [signal, code] of [
    ['SIGINT', 130],
    ['SIGTERM', 143],
    ['SIGHUP', 129]
  ] as const)
    process.on(signal, () => {
      try {
        releaseHeldSyncLocks()
      } finally {
        app.exit(code)
      }
    })
  app.whenReady().then(async () => {
    handleAssetProtocol()
    const code = await runCli(cliArgs)
    app.exit(code)
  })
}

/** Skill chiesta dal renderer: solo i nomi che esistono */
function skillKind(kind?: SkillKind): SkillKind {
  return kind === 'stella-nandeck' ? 'stella-nandeck' : 'stella'
}

/**
 * Con npm run dev la skill si legge dalla cartella del repository: così si prova anche quella
 * di un ramo non ancora su main. L'app installata la scarica sempre da GitHub.
 */
async function skillText(kind: SkillKind): Promise<string> {
  if (!app.isPackaged) {
    const file = join(app.getAppPath(), 'skill', kind, 'SKILL.md')
    if (existsSync(file)) return readFile(file, 'utf8')
  }
  return downloadSkill(app.getVersion(), (url) => net.fetch(url), kind)
}

/** Indirizzo che si può aprire nel browser o nel programma di posta */
function isWebLink(url: string): boolean {
  try {
    return ['http:', 'https:', 'mailto:'].includes(new URL(url).protocol)
  } catch {
    return false
  }
}

function createWindow(): void {
  // su uno schermo piccolo la finestra non nasce più grande dello spazio libero: le finestre dei
  // messaggi, centrate in quella dell'app, finirebbero in parte fuori dallo schermo
  const area = screen.getPrimaryDisplay().workAreaSize
  const mainWindow = new BrowserWindow({
    width: Math.min(1200, area.width),
    height: Math.min(800, area.height),
    show: false,
    autoHideMenuBar: true,
    title: 'Stella Game Center',
    ...(process.platform !== 'darwin' ? { icon } : {}),
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false
    }
  })

  // con modifiche non salvate la finestra chiede prima di chiudersi (vedi closeGuard.ts)
  guardWindow(mainWindow, () => stateDirty)

  mainWindow.on('ready-to-show', () => {
    mainWindow.show()
  })
  mainWindow.on('closed', closeGuideWindow)

  // i link si aprono nel browser, solo se sono indirizzi web o di posta: un progetto scaricato da
  // altri non deve poter aprire file o programmi del computer
  mainWindow.webContents.setWindowOpenHandler((details) => {
    if (isWebLink(details.url)) shell.openExternal(details.url)
    return { action: 'deny' }
  })
  // la finestra resta sull'app: un link seguito dentro la pagina va nel browser
  mainWindow.webContents.on('will-navigate', (e, url) => {
    if (url.startsWith(mainWindow.webContents.getURL().split('#')[0].split('?')[0])) return
    if (
      process.env['ELECTRON_RENDERER_URL'] &&
      url.startsWith(process.env['ELECTRON_RENDERER_URL'])
    )
      return
    e.preventDefault()
    if (isWebLink(url)) shell.openExternal(url)
  })

  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }
}

/** Nome del progetto aperto, per la cartella dei backup */
let projectName = ''

/** I backup si fanno uno alla volta: la pulizia non deve togliere file a un backup in corso */
let backupQueue: Promise<unknown> = Promise.resolve()
function queued<T>(job: () => Promise<T>): Promise<T> {
  const run = backupQueue.then(job, job)
  backupQueue = run.catch(() => undefined)
  return run
}

async function backupDir(settings?: BackupSettings): Promise<string> {
  const folder = getProjectFolder()
  if (!folder) throw new MessageError(msg('template.noProject'))
  return (await backupDirFor(folder, projectName, settings)).dir
}

async function backupState(): Promise<BackupState> {
  const settings = await readBackupSettings(backupSettingsFile())
  const folder = await backupDir(settings)
  return {
    folder,
    defaultFolder: defaultBackupRoot(),
    settings,
    items: await listBackups(folder),
    totalSize: await backupsSize(folder)
  }
}

function registerIpc(): void {
  // i backup dicono chi li ha fatti: in una cartella condivisa è la sola traccia dell'autore
  try {
    setBackupAuthor({ user: userInfo().username, host: hostname() })
  } catch {
    setBackupAuthor({ host: hostname() })
  }
  // i comandi che scrivono nel progetto: i loro cambi ai file non sono di qualcun altro
  const handle = ipcMain.handle.bind(ipcMain)
  ipcMain.handle = (channel, listener) =>
    handle(
      channel,
      writesProject(channel) ? (...args) => ownWrite(() => listener(...args)) : listener
    )
  ipcMain.handle('project:choose-folder', async () => {
    // si parte dalla cartella dei progetti nuovi (Documenti/Stella), se c'è
    const projects = join(app.getPath('documents'), 'Stella')
    const result = await dialog.showOpenDialog({
      title: 'Apri progetto',
      defaultPath: (await exists(projects)) ? projects : undefined,
      properties: ['openDirectory']
    })
    return result.canceled ? null : result.filePaths[0]
  })

  ipcMain.handle('project:load', async (event, folder: string) => {
    // una copia tenuta da StellaSync non si apre: si lavora sull'originale
    await refuseStellaSyncCopy(folder)
    const project = await loadProject(folder)
    setProjectFolder(folder)
    setProjectShared(folder, project.file.sharedFolders)
    projectName = project.file.name || folder
    // il file .stella che apre il progetto con un doppio clic; se non si può scrivere, pazienza
    ensureLauncher(folder, project.file.name).catch((e) => console.error(e))
    // un cambiamento del file dati fatto fuori da Stella si segnala alla finestra
    const sender = event.sender
    await watchDataFile(join(folder, project.file.dataFile), () => {
      if (!sender.isDestroyed()) sender.send('project:data-changed')
    })
    // lo stesso per template, documenti, note, tavoli e file del progetto
    await watchProjectFiles(folder, (files) => {
      if (!sender.isDestroyed()) sender.send('project:files-changed', files)
    })
    // qualcun altro ha già questo progetto aperto? (prima che lo stato di questa app copra il suo)
    elsewhereJson = ''
    elsewhereSeen = 0
    await tellOpenElsewhere(folder)
    // il backup automatico non ritarda l'apertura, e un errore non la impedisce
    readBackupSettings(backupSettingsFile())
      .then(async (settings) => {
        const { dir } = await backupDirFor(folder, projectName, settings)
        const name = projectName
        return queued(() => autoBackup(folder, name, dir, settings))
      })
      .catch((e) => console.error(e))
    // l'elenco dei recenti non è essenziale: un errore non impedisce di aprire il progetto
    await addRecent(folder, project.file.name).catch((e) => console.error(e))
    return project
  })

  /** Sposta la cartella del progetto aperto: la sorveglianza, i recenti e i backup la seguono */
  const moveOpenProject = async (from: string, to: string, sameFolder = false): Promise<void> => {
    // la cartella si libera: niente sorveglianza del file dati e niente file di stato
    stopWatchingData()
    stopWatchingProject()
    if (stateFolder === from) clearAppState(from)
    if (sameFolder) {
      // cambiano solo maiuscole e minuscole: un passaggio per un nome provvisorio
      const tmp = `${to}.${Date.now()}`
      await rename(from, tmp)
      await rename(tmp, to)
    } else await moveProject(from, to)
    setProjectFolder(to)
    await removeRecent(from).catch((e) => console.error(e))
    // i backup restano quelli del progetto
    try {
      const { dir } = await backupDirFor(from, projectName)
      await setBackupOwner(dir, to)
    } catch (e) {
      console.error(e)
    }
  }

  // copia o sposta la cartella del progetto aperto; il renderer ha già salvato
  ipcMain.handle(
    'project:relocate',
    async (event, mode: 'copy' | 'move', text: { title: string; button: string; copy: string }) => {
      const from = getProjectFolder()
      if (!from) return null
      const win = BrowserWindow.fromWebContents(event.sender)
      const options = {
        title: text.title,
        defaultPath: mode === 'copy' ? `${from} ${text.copy}` : from,
        buttonLabel: text.button,
        properties: ['createDirectory' as const, 'showOverwriteConfirmation' as const]
      }
      const result = win
        ? await dialog.showSaveDialog(win, options)
        : await dialog.showSaveDialog(options)
      if (result.canceled || !result.filePath) return null
      const to = result.filePath
      if (mode === 'copy') {
        await copyProject(from, to)
        return to
      }
      await moveOpenProject(from, to)
      return to
    }
  )

  // rinomina la cartella del progetto aperto, accanto a dov'è; il renderer ha già salvato
  ipcMain.handle('project:rename-folder', async (_, name: string) => {
    const from = getProjectFolder()
    if (!from) return null
    const folderName = projectFolderName(name)
    if (!folderName) throw new MessageError(msg('newProject.invalidName'))
    const to = join(dirname(from), folderName)
    if (to === from) return from
    // macOS e Windows non distinguono le maiuscole: la cartella "nuova" esiste già, ed è questa
    const sameFolder = to.toLowerCase() === from.toLowerCase()
    if (!sameFolder && (await exists(to)))
      throw new MessageError(msg('projectInfo.folderExists', { folder: to }))
    await moveOpenProject(from, to, sameFolder)
    return to
  })

  ipcMain.handle('recent:list', () => listRecent())
  ipcMain.handle('recent:remove', (_, folder: string) => removeRecent(folder))
  ipcMain.handle('example:prepare', (_, lang: string, kind?: ExampleKind) =>
    prepareExample(lang, kind === 'full' ? 'full' : 'simple')
  )

  // la miniatura è sempre quella del progetto aperto: le immagini arrivano da lì. Se nel frattempo
  // se n'è aperto un altro, la carta di prima finirebbe nella miniatura sbagliata
  ipcMain.handle(
    'project:thumbnail',
    async (_, folder: string, template: Template, context: ExportContext, onlyIfStale: boolean) => {
      if (!folder || folder !== getProjectFolder()) return
      await updateThumbnail(folder, template, context, onlyIfStale)
    }
  )

  ipcMain.handle('project:zip-export', async (event) => {
    const folder = getProjectFolder()
    if (!folder) throw new MessageError(msg('template.noProject'))
    const name = projectName || basename(folder)
    const win = BrowserWindow.fromWebContents(event.sender)
    const options = {
      defaultPath: join(
        folder,
        'export',
        `${projectFolderName(name) || 'project'}${PROJECT_ZIP_EXT}`
      ),
      filters: [{ name: 'ZIP', extensions: ['zip'] }]
    }
    await mkdir(join(folder, 'export'), { recursive: true })
    const result = win
      ? await dialog.showSaveDialog(win, options)
      : await dialog.showSaveDialog(options)
    if (result.canceled || !result.filePath) return null
    await writeFile(result.filePath, await buildProjectZip(folder))
    return result.filePath
  })
  ipcMain.handle('project:zip-inspect', (_, data: Uint8Array) => inspectProjectZip(data))
  ipcMain.handle('project:zip-extract', (_, data: Uint8Array, parent: string, name: string) =>
    extractProjectZip(data, parent, name)
  )
  ipcMain.handle('project:inspect-dropped', (_, path: string) => inspectDropped(path))
  ipcMain.handle('project:launch', () => {
    launchAsked = true
    const folder = pendingLaunch
    pendingLaunch = null
    return folder
  })
  ipcMain.handle('project:default-parent', () => join(app.getPath('documents'), 'Stella'))
  ipcMain.handle(
    'project:create',
    (_, name: string, parent: string, data?: 'xlsx' | 'ods', existing?: string) =>
      createProject(name, parent, data, existing)
  )
  ipcMain.handle('project:choose-data-file', async () => {
    const result = await dialog.showOpenDialog({
      properties: ['openFile'],
      filters: [{ name: 'Excel, OpenDocument, CSV', extensions: ['xlsx', 'ods', 'csv'] }]
    })
    return result.canceled ? null : result.filePaths[0]
  })

  // si scrive solo nel progetto aperto, qualunque cartella arrivi dal renderer
  ipcMain.handle('template:save', async (_, template: Template) => {
    const folder = getProjectFolder()
    if (!folder) throw new MessageError(msg('template.noProject'))
    await saveTemplate(folder, template)
  })

  ipcMain.handle('template:delete', async (_, file: string) => {
    const folder = getProjectFolder()
    if (!folder) throw new MessageError(msg('template.noProject'))
    return trashTemplate(folder, file)
  })

  ipcMain.handle('note:save', async (_, name: string, text: string, oldName?: string) => {
    const folder = getProjectFolder()
    if (!folder) throw new MessageError(msg('template.noProject'))
    await saveNote(folder, name, text, oldName)
  })

  ipcMain.handle('note:delete', async (_, name: string) => {
    const folder = getProjectFolder()
    if (!folder) throw new MessageError(msg('template.noProject'))
    await trashNote(folder, name)
  })

  ipcMain.handle('document:save', async (_, name: string, text: string, oldName?: string) => {
    const folder = getProjectFolder()
    if (!folder) throw new MessageError(msg('template.noProject'))
    await saveDocument(folder, name, text, oldName)
  })

  ipcMain.handle('table:save', async (_, name: string, text: string, oldName?: string) => {
    const folder = getProjectFolder()
    if (!folder) throw new MessageError(msg('template.noProject'))
    await saveTable(folder, name, text, oldName)
  })
  ipcMain.handle('bot:list', async () => {
    const folder = getProjectFolder()
    return folder ? (await readBots(folder)).map((b) => ({ name: b.name, text: b.text })) : []
  })
  ipcMain.handle('bot:save', async (_, name: string, text: string, oldName?: string) => {
    const folder = getProjectFolder()
    if (!folder) throw new MessageError(msg('template.noProject'))
    await saveBot(folder, name, text, oldName)
  })
  ipcMain.handle('bot:delete', async (_, name: string) => {
    const folder = getProjectFolder()
    if (!folder) throw new MessageError(msg('template.noProject'))
    await trashBot(folder, name)
  })
  ipcMain.handle('table:delete', async (_, name: string) => {
    const folder = getProjectFolder()
    if (!folder) throw new MessageError(msg('template.noProject'))
    await trashTable(folder, name)
  })
  ipcMain.handle('playtest:write', async (_, name: string, jsonl: string, md: string) => {
    const folder = getProjectFolder()
    if (!folder) throw new MessageError(msg('template.noProject'))
    await writePlaytest(folder, name, jsonl, md)
  })
  ipcMain.handle('playtest:rename', async (_, from: string, to: string) => {
    const folder = getProjectFolder()
    if (!folder) throw new MessageError(msg('template.noProject'))
    await renamePlaytest(folder, from, to)
  })
  ipcMain.handle('playtest:logs', async () => {
    const folder = getProjectFolder()
    return folder ? readPlaytestLogs(folder) : []
  })
  ipcMain.handle('playtest:delete', async (_, name: string) => {
    const folder = getProjectFolder()
    if (!folder) throw new MessageError(msg('template.noProject'))
    await trashPlaytest(folder, name)
  })
  ipcMain.handle('table-game:list', async () => {
    const folder = getProjectFolder()
    return folder ? listTableGames(folder) : []
  })
  ipcMain.handle('table-game:read', async (_, name: string) => {
    const folder = getProjectFolder()
    if (!folder) throw new MessageError(msg('template.noProject'))
    return readTableGame(folder, name)
  })
  ipcMain.handle('table-game:save', async (_, name: string, text: string) => {
    const folder = getProjectFolder()
    if (!folder) throw new MessageError(msg('template.noProject'))
    await saveTableGame(folder, name, text)
  })

  ipcMain.handle('document:delete', async (_, name: string) => {
    const folder = getProjectFolder()
    if (!folder) throw new MessageError(msg('template.noProject'))
    await trashDocument(folder, name)
  })

  ipcMain.handle('document:export-files', async (_, files: DocExportFile[]) => {
    const folder = getProjectFolder()
    if (!folder) throw new MessageError(msg('template.noProject'))
    return writeDocumentExport(folder, files)
  })

  ipcMain.handle('document:pdf', (_, html: string) => htmlToPdf(html))
  ipcMain.handle('document:booklet', (_, html: string, sheet: unknown) =>
    htmlToBooklet(html, isBookletSheet(sheet) ? sheet : DEFAULT_SHEET)
  )
  ipcMain.handle('document:pdf-preview', (e, html: string, title: string) =>
    previewPdf(html, title, BrowserWindow.fromWebContents(e.sender))
  )

  ipcMain.handle('trash:list', async () => {
    const folder = getProjectFolder()
    return folder ? listDeleted(folder) : []
  })

  ipcMain.handle('trash:read', async (_, file: string) => {
    const folder = getProjectFolder()
    if (!folder) throw new MessageError(msg('template.noProject'))
    return readDeleted(folder, file)
  })

  ipcMain.handle('trash:drop', async (_, files: string[]) => {
    const folder = getProjectFolder()
    if (!folder) throw new MessageError(msg('template.noProject'))
    await dropDeleted(folder, files)
  })

  ipcMain.handle('data:save', async (_, changes: DataChanges) => {
    const folder = getProjectFolder()
    if (!folder) throw new MessageError(msg('template.noProject'))
    try {
      return await saveData(folder, changes)
    } finally {
      await markDataWritten()
      // un nome cambiato in Informazioni progetto si vede subito tra i recenti
      const name = changes.file?.name
      if (name && name !== projectName) {
        projectName = name
        await addRecent(folder, name).catch((e) => console.error(e))
      }
    }
  })

  // Importare un foglio da un altro file: si sceglie il file e se ne leggono i fogli
  ipcMain.handle('data:choose-import', async () => {
    const result = await dialog.showOpenDialog({
      properties: ['openFile'],
      filters: [{ name: 'Excel, OpenDocument, CSV', extensions: ['xlsx', 'ods', 'csv'] }]
    })
    if (result.canceled) return null
    const path = result.filePaths[0]
    return { file: basename(path), sheets: await readSpreadsheet(path) }
  })

  // Controlla file dati: il file dati del progetto aperto, letto così com'è
  ipcMain.handle('data:inspect', async () => {
    const folder = getProjectFolder()
    if (!folder) throw new MessageError(msg('template.noProject'))
    const file = JSON.parse(await readFile(await projectFilePath(folder), 'utf8'))
    return inspectDataFile(join(folder, file.dataFile))
  })

  // solo i dati, senza backup né elenco dei recenti: dopo un cambiamento fatto fuori da Stella
  ipcMain.handle('project:reload-data', async () => {
    const folder = getProjectFolder()
    if (!folder) throw new MessageError(msg('template.noProject'))
    return loadProject(folder)
  })

  let cancelExport = false
  ipcMain.handle('export:run', async (event, job: ExportJob, context: ExportContext) => {
    const folder = getProjectFolder()
    if (!folder) throw new MessageError(msg('template.noProject'))
    cancelExport = false
    return runExport(job, {
      openWindow: (context) => ExportWindow.open(context),
      toCmyk,
      projectFolder: folder,
      platform: process.platform,
      home: app.getPath('home'),
      documents: app.getPath('documents'),
      context,
      onProgress: (p) => !event.sender.isDestroyed() && event.sender.send('export:progress', p),
      isCancelled: () => cancelExport,
      ttsCloud: ttsCloudEnv(app.getPath('home'), folder)
    })
  })
  ipcMain.on('export:cancel', () => (cancelExport = true))
  ipcMain.on('guide:open-window', (_, anchor: unknown) =>
    openGuideWindow(typeof anchor === 'string' ? anchor : '', isWebLink)
  )

  // ——— File del progetto su Steam Cloud (TTS 2) che nessun oggetto usa più ———
  ipcMain.handle('tts-cloud:unused', async (_, project: string) => {
    const folder = getProjectFolder()
    if (!folder) throw new MessageError(msg('template.noProject'))
    try {
      return await unusedCloudFiles(app.getPath('home'), folder, project)
    } catch (e) {
      throw new MessageError(ttsErrorMessage(e, app.getPath('home')))
    }
  })
  ipcMain.handle('tts-cloud:delete', async (_, project: string, files: CloudFile[]) => {
    try {
      return await deleteCloudFiles(app.getPath('home'), project, files)
    } catch (e) {
      throw new MessageError(ttsErrorMessage(e, app.getPath('home')))
    }
  })

  ipcMain.handle('export:choose-folder', async (_, current: string) => {
    const result = await dialog.showOpenDialog({
      defaultPath: current || undefined,
      properties: ['openDirectory', 'createDirectory']
    })
    return result.canceled ? null : result.filePaths[0]
  })

  ipcMain.handle('export:save-profiles', async (_, profiles: ExportProfiles) => {
    const folder = getProjectFolder()
    if (folder) await saveExportProfiles(folder, profiles)
  })

  ipcMain.handle('export:default-folders', () => {
    const folder = getProjectFolder()
    return {
      export: folder ? join(folder, 'export') : '',
      tts: stellaTtsFolder(process.platform, app.getPath('home'), app.getPath('documents'))
    }
  })

  // ——— Playtest su Tabletop Simulator ———
  const ttsRoot = (folder: string): string =>
    folder.trim() ||
    stellaTtsFolder(process.platform, app.getPath('home'), app.getPath('documents'))
  onPlaytestStatus((s) => {
    for (const w of BrowserWindow.getAllWindows()) w.webContents.send('playtest:status', s)
  })
  ipcMain.handle('playtest:check', (_, catalog: PlaytestCatalog, ttsFolder: string) => {
    const folder = getProjectFolder()
    if (!folder) throw new MessageError(msg('template.noProject'))
    return checkPlaytest(catalog, ttsRoot(ttsFolder), folder)
  })
  ipcMain.handle(
    'playtest:start',
    (_, catalog: PlaytestCatalog, ttsFolder: string, lang: PlaytestLang) => {
      const folder = getProjectFolder()
      if (!folder) throw new MessageError(msg('template.noProject'))
      return startPlaytest(folder, catalog, ttsRoot(ttsFolder), lang)
    }
  )
  ipcMain.handle('playtest:stop', () => stopPlaytest(`Stella ${app.getVersion()}`))
  // ——— il tavolo di gioco in rete: questo computer fa da host ———
  let tableHost: TableHost | null = null
  let tunnel: Tunnel | null = null
  /** La pagina degli ospiti del link pubblico, quando passa dal ripetitore */
  let tunnelPage: { page: string; outdated: boolean } | null = null
  /** Cresce a ogni chiusura del tavolo: un link che si sta ancora aprendo non serve più */
  let tunnelRun = 0
  const sendNet = (e: NetHostEvent): void => {
    for (const w of BrowserWindow.getAllWindows()) w.webContents.send('tableNet:event', e)
  }
  /** La versione web da servire agli ospiti: in sviluppo out/web (npm run build:web) */
  const tableWebDir = (): string | null => {
    for (const d of [
      join(process.resourcesPath ?? '', 'web'),
      join(app.getAppPath(), 'out', 'web')
    ])
      if (existsSync(join(d, 'index.html'))) return d
    return null
  }
  const stopTableHost = async (): Promise<void> => {
    tunnelRun++
    tunnel?.close()
    tunnel = null
    await tableHost?.close()
    tableHost = null
  }
  ipcMain.handle('tableNet:start', async (_, projectName: string, pin?: string) => {
    const folder = getProjectFolder()
    if (!folder) throw new MessageError(msg('template.noProject'))
    if (!tableHost) {
      const webDir = tableWebDir()
      tableHost = await startTableHost({
        projectName,
        webDir,
        pin: typeof pin === 'string' ? pin.trim() : '',
        zip: (table) => buildProjectZip(folder, { table }),
        onEvent: sendNet
      })
    }
    const lan = Object.values(networkInterfaces())
      .flat()
      .filter((a) => a && a.family === 'IPv4' && !a.internal)
      .map((a) => `http://${a!.address}:${tableHost!.port}`)
    return {
      port: tableHost.port,
      local: `http://localhost:${tableHost.port}`,
      lan,
      servesPage: !!tableWebDir(),
      tunnel: tunnel?.url ?? null,
      tunnelPage: tunnelPage?.page ?? null,
      tunnelOutdated: tunnelPage?.outdated ?? false,
      people: tableHost.people()
    }
  })
  ipcMain.handle('tableNet:tunnel', async () => {
    if (!tableHost) throw new Error('not hosting')
    if (!tunnel) {
      const run = tunnelRun
      const port = tableHost.port
      const own = join(app.getPath('userData'), 'bin')
      let opened: Tunnel | null = null
      const onExit = (): void => {
        if (!opened || tunnel !== opened) return
        tunnel = null
        sendNet({ type: 'tunnel', closed: true })
      }
      // prima il ripetitore di Stella (link subito); se non risponde, il tunnel di Cloudflare
      const relay = relayUrl()
      if (relay)
        opened = await openRelay(port, relay, { onExit }).catch((e: Error) => {
          console.warn('Stella relay:', e.message)
          return null
        })
      if (run !== tunnelRun) {
        opened?.close()
        throw new Error('not hosting')
      }
      opened ??= await openPublicTunnel(port, own, {
        cancelled: () => run !== tunnelRun,
        onStatus: (attempt, slow) => sendNet({ type: 'tunnel', attempt, slow }),
        onExit
      })
      if (run !== tunnelRun) {
        opened.close()
        throw new Error('not hosting')
      }
      tunnel = opened
      tunnelPage = null
      if (relay && opened.url.startsWith(relay)) {
        const local = tableWebDir() ? `http://localhost:${port}/` : null
        tunnelPage = await guestPage(app.getVersion(), app.isPackaged, local)
      }
    }
    return {
      url: tunnel.url,
      page: tunnelPage?.page ?? null,
      outdated: tunnelPage?.outdated ?? false
    }
  })
  ipcMain.handle('tableNet:tunnelCancel', () => {
    if (!tunnel) tunnelRun++
  })
  // con il ripetitore non serve scaricare niente (cloudflared resta la riserva)
  ipcMain.handle(
    'tableNet:hasTunnel',
    async () => !!relayUrl() || hasCloudflared(join(app.getPath('userData'), 'bin'))
  )
  ipcMain.handle('tableNet:stop', () => stopTableHost())
  ipcMain.on('tableNet:publish', (_, game: NetGame, views: Record<string, NetView>) =>
    tableHost?.publish(game, views)
  )
  ipcMain.on('tableNet:face', (_, id: string, piece: string, card: TableCard) =>
    tableHost?.face(id, piece, card)
  )
  ipcMain.on('tableNet:faceDone', (_, id: number, svg: string | null) =>
    tableHost?.faceDone(id, svg)
  )
  ipcMain.on('tableNet:point', (_, pointer: NetPointer) => tableHost?.point(pointer))
  ipcMain.on('tableNet:notice', (_, id: string | null, text: string) => tableHost?.notice(id, text))
  ipcMain.on('tableNet:ask', (_, id: string, ask: NetAsk | null, askId?: string) =>
    tableHost?.ask(id, ask, askId)
  )
  ipcMain.on(
    'tableNet:change',
    (_, id: string, change: { name?: string; color?: string; role?: NetPerson['role'] }) =>
      tableHost?.change(id, change)
  )
  app.on('before-quit', () => void stopTableHost())
  // la miniatura dei progetti recenti che si sta ancora disegnando: si aspetta prima che le
  // finestre si chiudano (anche quella nascosta che la disegna), al massimo 15 secondi
  let thumbnailsWaited = false
  app.on('before-quit', (e) => {
    if (thumbnailsWaited || !thumbnailsPending()) return
    e.preventDefault()
    thumbnailsWaited = true
    void Promise.race([thumbnailsDone(), new Promise((r) => setTimeout(r, 15_000))]).finally(() =>
      app.quit()
    )
  })
  registerSyncIpc(getProjectFolder)
  // StellaSync all'uscita: si aspetta al massimo 20 secondi
  let quitSynced = false
  app.on('will-quit', (e) => {
    const folder = getProjectFolder()
    if (quitSynced || !folder) return
    e.preventDefault()
    quitSynced = true
    void Promise.race([syncOnClose(folder), new Promise((r) => setTimeout(r, 20_000))]).finally(
      () => app.quit()
    )
  })
  ipcMain.handle('playtest:status', () => playtestStatus())
  ipcMain.handle(
    'playtest:regenerate',
    (_, name: string, catalog: PlaytestCatalog, lang: PlaytestLang) => {
      const folder = getProjectFolder()
      if (!folder) throw new MessageError(msg('template.noProject'))
      return regeneratePlaytest(folder, name, catalog, lang, `Stella ${app.getVersion()}`)
    }
  )
  ipcMain.handle('playtest:open', async (_, name: string, what: 'log' | 'folder') => {
    const folder = getProjectFolder()
    if (!folder) return
    if (what === 'log') {
      const file = await playtestFile(folder, name, 'jsonl')
      if (file) await shell.openPath(file)
    } else {
      const file = await playtestFile(folder, name, 'md')
      if (file) shell.showItemInFolder(file)
    }
  })

  ipcMain.handle('shell:show-folder', (_, path: string) => shell.openPath(path))

  ipcMain.handle('library:icon-catalog', (_, collection: IconCollection) => iconCatalog(collection))
  ipcMain.handle('library:font-catalog', () => fontCatalog())
  ipcMain.handle('library:update-catalog', (_, which: string) =>
    which === 'google-fonts' ? updateGoogleFonts() : updateGameIcons()
  )
  ipcMain.handle('iconify:collections', () => iconifyCollections())
  ipcMain.handle('iconify:collection', (_, prefix: string) => iconifyCollection(prefix))
  ipcMain.handle('iconify:search', (_, query: string, prefix?: string) =>
    iconifySearch(query, prefix)
  )
  ipcMain.handle('iconify:svgs', (_, ids: string[]) => iconifySvgs(ids))
  ipcMain.handle('iconify:import', async (_, items: IconImport[]) => {
    const folder = getProjectFolder()
    if (!folder) throw new MessageError(msg('template.noProject'))
    return importIconifyIcons(folder, items)
  })

  ipcMain.handle(
    'library:import-icons',
    async (_, collection: IconCollection, items: IconImport[]) => {
      const folder = getProjectFolder()
      if (!folder) throw new MessageError(msg('template.noProject'))
      return importIcons(folder, collection, items)
    }
  )

  ipcMain.handle('library:download-font', async (_, family: string, variants: FontVariant[]) => {
    const folder = getProjectFolder()
    if (!folder) throw new MessageError(msg('template.noProject'))
    return downloadGoogleFont(folder, family, variants)
  })

  ipcMain.handle('library:system-fonts', () => systemFonts())

  ipcMain.handle('library:copy-system-font', async (_, family: string) => {
    const folder = getProjectFolder()
    if (!folder) throw new MessageError(msg('template.noProject'))
    return copySystemFont(folder, family)
  })

  ipcMain.handle('library:download-image', async (_, url: string, name: string, to?: string) => {
    const folder = getProjectFolder()
    if (!folder) throw new MessageError(msg('template.noProject'))
    return downloadImage(folder, url, name, to)
  })
  ipcMain.handle('library:redownload-image', async (_, path: string) => {
    const folder = getProjectFolder()
    if (!folder) throw new MessageError(msg('template.noProject'))
    return redownloadImage(folder, path)
  })
  ipcMain.handle(
    'images:search',
    (_, source: ImageSource, query: string, opts?: ImageSearchOptions) =>
      searchImages(source, query, opts)
  )
  ipcMain.handle('images:polyhaven-categories', () => polyHavenCategoryList())
  ipcMain.handle('images:thumb', (_, hit: ImageHit, flat?: boolean) =>
    imageThumb(hit, flat === true)
  )
  ipcMain.handle(
    'images:import',
    async (_, hit: ImageHit, name: string, to?: string, size?: PolyHavenSize) => {
      const folder = getProjectFolder()
      if (!folder) throw new MessageError(msg('template.noProject'))
      return importSearchedImage(folder, hit, name, to, size)
    }
  )
  ipcMain.handle('images:openverse-status', () => openverseKeyStatus())
  ipcMain.handle('images:openverse-register', (_, email: string) => openverseRegister(email))
  ipcMain.handle('images:openverse-forget', () => openverseForget())
  ipcMain.handle('library:forget-remote-images', (_, urls: string[]) => forgetRemoteImages(urls))

  ipcMain.handle('library:add-images', async (_, to?: string) => {
    const folder = getProjectFolder()
    if (!folder) throw new MessageError(msg('template.noProject'))
    const result = await dialog.showOpenDialog({
      defaultPath: await lastFolder('images'),
      properties: ['openFile', 'multiSelections'],
      filters: [{ name: 'Images', extensions: IMAGE_EXTENSIONS.map((e) => e.slice(1)) }]
    })
    if (result.canceled || !result.filePaths.length) return null
    await rememberFolder('images', result.filePaths[0])
    await copyImages(folder, result.filePaths, to)
    return assetsUpdate(folder)
  })

  ipcMain.handle('package:read-assets', async (_, paths: string[]) => {
    const folder = getProjectFolder()
    if (!folder) throw new MessageError(msg('template.noProject'))
    return readAssetFiles(folder, paths)
  })
  ipcMain.handle(
    'package:write-assets',
    async (
      _,
      files: { path: string; data: Uint8Array }[],
      replaced: string[],
      sources: Sources
    ) => {
      const folder = getProjectFolder()
      if (!folder) throw new MessageError(msg('template.noProject'))
      return writeAssetFiles(folder, files, replaced, sources)
    }
  )
  ipcMain.handle(
    'package:save',
    async (event, kind: 'template' | 'set', name: string, data: Uint8Array) => {
      const folder = getProjectFolder()
      if (!folder) throw new MessageError(msg('template.noProject'))
      const win = BrowserWindow.fromWebContents(event.sender)
      const options = {
        defaultPath: join(
          folder,
          'export',
          `${name.replace(/[<>:"/\\|?*]/g, '_')}${packageExt(kind)}`
        ),
        filters: [{ name: 'Stella package', extensions: ['zip'] }]
      }
      await mkdir(join(folder, 'export'), { recursive: true })
      const result = win
        ? await dialog.showSaveDialog(win, options)
        : await dialog.showSaveDialog(options)
      if (result.canceled || !result.filePath) return null
      await writeFile(result.filePath, data)
      return result.filePath
    }
  )
  ipcMain.handle('ready-template:read', (_, id: string, lang: string) =>
    readReadyTemplate(id, lang)
  )
  ipcMain.handle('package:open', async (event) => {
    const win = BrowserWindow.fromWebContents(event.sender)
    const options = {
      properties: ['openFile' as const],
      filters: [{ name: 'Stella package', extensions: ['zip'] }]
    }
    const result = win
      ? await dialog.showOpenDialog(win, options)
      : await dialog.showOpenDialog(options)
    if (result.canceled || !result.filePaths.length) return null
    const file = result.filePaths[0]
    return { name: basename(file), data: new Uint8Array(await readFile(file)) }
  })
  ipcMain.handle('document:open-word', async (event) => {
    const win = BrowserWindow.fromWebContents(event.sender)
    const options = {
      properties: ['openFile' as const],
      filters: [{ name: 'Word', extensions: ['docx'] }]
    }
    const result = win
      ? await dialog.showOpenDialog(win, options)
      : await dialog.showOpenDialog(options)
    if (result.canceled || !result.filePaths.length) return null
    const file = result.filePaths[0]
    return { name: basename(file), data: new Uint8Array(await readFile(file)) }
  })
  ipcMain.handle('images:trash', async (_, paths: string[]) => {
    const folder = getProjectFolder()
    if (!folder) throw new MessageError(msg('template.noProject'))
    return trashImages(folder, paths)
  })
  ipcMain.handle('images:move', async (_, paths: string[], target: string) => {
    const folder = getProjectFolder()
    if (!folder) throw new MessageError(msg('template.noProject'))
    return moveImages(folder, paths, target)
  })
  ipcMain.handle('images:restore', async (_, files: string[]) => {
    const folder = getProjectFolder()
    if (!folder) throw new MessageError(msg('template.noProject'))
    return restoreImages(folder, files)
  })

  ipcMain.handle(
    'library:drop-images',
    async (
      _,
      files: { name: string; data: Uint8Array }[],
      to?: string,
      from?: (string | null)[]
    ) => {
      const folder = getProjectFolder()
      if (!folder) throw new MessageError(msg('template.noProject'))
      const keep = files
        .map((f, i) => ({ f, from: from?.[i] ?? null }))
        .filter(({ f }) => IMAGE_EXTENSIONS.includes(extname(f.name).toLowerCase()))
      const paths = await writeImages(
        folder,
        keep.map((k) => k.f),
        to,
        keep.map((k) => k.from)
      )
      return { update: await assetsUpdate(folder), paths }
    }
  )

  // cartelle condivise (docs/specifica.md, 3.4)
  ipcMain.handle('shared:folders', () => loadSharedSettings())
  ipcMain.handle('shared:choose', async (event) => {
    const win = BrowserWindow.fromWebContents(event.sender)
    const options = { properties: ['openDirectory' as const, 'createDirectory' as const] }
    const result = win
      ? await dialog.showOpenDialog(win, options)
      : await dialog.showOpenDialog(options)
    if (result.canceled || !result.filePaths.length) return null
    const path = result.filePaths[0]
    const known = await loadSharedSettings()
    const same = Object.entries(known).find(([, p]) => resolve(p) === resolve(path))
    return { path, name: same ? same[0] : sharedNameFor(basename(path), Object.keys(known)) }
  })
  ipcMain.handle('shared:set', (_, name: string, path: string | null) => {
    if (!isValidSharedName(name)) throw new MessageError(msg('shared.badName', { name }))
    return saveSharedFolder(name, path)
  })
  ipcMain.handle('shared:project', (_, names: string[]) => {
    const folder = getProjectFolder()
    if (!folder) throw new MessageError(msg('template.noProject'))
    setProjectShared(folder, names)
    return assetsUpdate(folder)
  })
  ipcMain.handle('shared:copy-to-project', async (_, paths: string[], to?: string) => {
    const folder = getProjectFolder()
    if (!folder) throw new MessageError(msg('template.noProject'))
    const out = await copySharedToProject(folder, paths, to)
    return { update: await assetsUpdate(folder), paths: out }
  })
  ipcMain.handle('shared:library-read', (_, name: string) => {
    const folder = getProjectFolder()
    if (!folder) throw new MessageError(msg('template.noProject'))
    return readSharedLibrary(folder, name)
  })
  ipcMain.handle(
    'shared:library-send',
    async (_, name: string, library: SharedLibrary, images: string[]) => {
      const folder = getProjectFolder()
      if (!folder) throw new MessageError(msg('template.noProject'))
      const copied = await writeSharedLibrary(folder, name, library, images)
      return { copied, update: await assetsUpdate(folder) }
    }
  )
  ipcMain.handle(
    'shared:library-template-send',
    (_, name: string, template: string, data: Uint8Array, print: string) => {
      const folder = getProjectFolder()
      if (!folder) throw new MessageError(msg('template.noProject'))
      return sendLibraryTemplate(folder, name, template, data, print)
    }
  )
  ipcMain.handle('shared:library-template-read', (_, name: string, template: string) => {
    const folder = getProjectFolder()
    if (!folder) throw new MessageError(msg('template.noProject'))
    return readLibraryTemplate(folder, name, template)
  })
  ipcMain.handle('shared:reveal', async (_, path: string) => {
    const folder = getProjectFolder()
    const file = folder ? await assetFilePath(folder, path) : null
    if (file) shell.showItemInFolder(file)
  })

  ipcMain.handle('points:save', async (_, points: OpenPoint[]) => {
    const folder = getProjectFolder()
    if (!folder) throw new MessageError(msg('template.noProject'))
    let by: string | undefined
    try {
      by = userInfo().username
    } catch {
      // senza un utente del sistema i punti restano senza autore
    }
    return writePoints(folder, points, by)
  })
  ipcMain.handle('promo:save', async (_, data: Uint8Array) => {
    const folder = getProjectFolder()
    if (!folder) throw new MessageError(msg('template.noProject'))
    const dir = join(folder, 'export')
    await mkdir(dir, { recursive: true })
    // un nome libero: le immagini fatte prima restano
    let file = join(dir, 'promo.png')
    for (let n = 2; existsSync(file); n++) file = join(dir, `promo-${n}.png`)
    await writeFile(file, data)
    return file
  })
  ipcMain.handle('tuckbox:save', async (_, html: string, name: string) => {
    const folder = getProjectFolder()
    if (!folder) throw new MessageError(msg('template.noProject'))
    const dir = join(folder, 'export')
    await mkdir(dir, { recursive: true })
    const base = `${
      String(name)
        .replace(/[\\/:*?"<>|]/g, ' ')
        .trim() || 'deck'
    } box`
    // sempre lo stesso file per la stessa scatola: chi la rifà vuole il PDF aggiornato
    const file = join(dir, `${base}.pdf`)
    await writeFile(file, await htmlToPdf(html))
    return file
  })
  ipcMain.handle('library:save-credits', async (_, text: string) => {
    const folder = getProjectFolder()
    if (!folder) throw new MessageError(msg('template.noProject'))
    await mkdir(join(folder, 'export'), { recursive: true })
    const file = join(folder, 'export', 'credits.txt')
    await writeFile(file, text)
    return file
  })
  ipcMain.handle('folder:choose', async (_, current?: string) => {
    const result = await dialog.showOpenDialog({
      defaultPath: current || undefined,
      properties: ['openDirectory', 'createDirectory']
    })
    return result.canceled ? null : result.filePaths[0]
  })

  // Strumenti per gli agenti IA: il comando stella di questa installazione e la skill da salvare.
  // Vedi docs/cli.md.
  ipcMain.handle('ai:command', () => {
    if (app.isPackaged) {
      // su Windows stella.exe è un programma a finestre: il terminale non ne aspetterebbe la fine
      // né il codice di uscita. stella-cli.cmd, installato accanto, lo avvia nel modo giusto
      const cmd = join(dirname(process.execPath), 'stella-cli.cmd')
      if (process.platform === 'win32' && existsSync(cmd))
        return { command: `"${cmd}"`, ready: true }
      return { command: `"${process.execPath}" --cli`, ready: true }
    }
    const root = app.getAppPath()
    return {
      command: `node "${join(root, 'bin', 'stella.mjs')}"`,
      ready: existsSync(join(root, 'out', 'renderer', 'index.html'))
    }
  })
  ipcMain.handle('app:version', () => app.getVersion())
  // l'ultima release su GitHub, se è più recente di questa versione; senza rete la richiesta
  // fallisce, e il renderer all'avvio tace mentre a un controllo chiesto a mano lo dice
  ipcMain.handle('update:check', () => checkForUpdate())
  ipcMain.handle('update:channel', () => updateChannel())
  ipcMain.handle('update:set-channel', (_, channel: UpdateChannel) =>
    setUpdateChannel(channel === 'beta' ? 'beta' : 'stable')
  )
  ipcMain.handle('update:mode', () => updateMode())
  // conteggio d'uso dichiarato al primo avvio, spegnibile da ⚙
  ipcMain.handle('usage:status', () => usageStatus())
  ipcMain.handle('usage:set', (_, enabled: unknown) => setUsage(enabled === true))
  ipcMain.handle('usage:count', (_, lang: unknown) => countUsage(String(lang)))
  ipcMain.handle('update:install', (e, version: string) => installUpdate(version, e.sender))
  ipcMain.handle('ai:download-skill', (_, kind?: SkillKind) => skillText(skillKind(kind)))
  ipcMain.handle('ai:save-skill', async (_, folder: string, text: string, kind?: SkillKind) => {
    const file = join(folder, skillKind(kind), 'SKILL.md')
    await mkdir(dirname(file), { recursive: true })
    await writeFile(file, text)
    return file
  })
  ipcMain.handle('ai:skills-folder', () => {
    const folder = join(app.getPath('home'), '.claude', 'skills')
    return existsSync(folder) ? folder : app.getPath('documents')
  })

  ipcMain.handle('backup:list', () => backupState())
  ipcMain.handle('backup:create', async (_, label?: string) => {
    const folder = getProjectFolder()
    if (!folder) throw new MessageError(msg('template.noProject'))
    const dir = await backupDir()
    const name = projectName
    return queued(() => createBackup(folder, name, dir, false, new Date(), label))
  })
  ipcMain.handle('backup:label', async (_, file: string, label: string) => {
    if (dirname(resolve(file)) !== resolve(await backupDir())) throw new Error('not a backup')
    return queued(() => labelBackup(file, label))
  })
  ipcMain.handle('backup:settings', async (_, settings: BackupSettings) => {
    await writeBackupSettings(backupSettingsFile(), settings)
    return backupState()
  })
  // si estraggono solo i backup del progetto aperto, accanto al progetto
  ipcMain.handle('backup:restore', async (_, file: string) => {
    const folder = getProjectFolder()
    if (!folder) throw new MessageError(msg('template.noProject'))
    if (dirname(resolve(file)) !== resolve(await backupDir())) throw new Error('not a backup')
    return restoreBackup(file, dirname(folder))
  })

  // progetto che non si apre: copia del file di progetto e backup, senza aprirlo
  const backupRoot = async (): Promise<string> =>
    (await readBackupSettings(backupSettingsFile())).folder || defaultBackupRoot()
  ipcMain.handle('rescue:find', async (_, folder: string) =>
    projectRescue(folder, await backupRoot(), await recentName(folder))
  )
  ipcMain.handle('rescue:use-copy', (_, folder: string) => restoreProjectFileCopy(folder))
  ipcMain.handle('rescue:restore', async (_, folder: string, file: string) =>
    restoreProjectBackup(folder, file, await backupRoot(), await recentName(folder))
  )
  /** Zip di backup scelti dall'utente con la finestra: solo quelli si estraggono */
  const chosenBackups = new Set<string>()
  ipcMain.handle('rescue:choose-file', async () => {
    const result = await dialog.showOpenDialog({
      defaultPath: await backupRoot(),
      properties: ['openFile'],
      filters: [{ name: 'Backup', extensions: ['zip'] }]
    })
    if (result.canceled || !result.filePaths[0]) return null
    const file = resolve(result.filePaths[0])
    if (!(await isBackupZip(file))) throw new MessageError(msg('rescue.notBackup'))
    chosenBackups.add(file)
    return file
  })
  ipcMain.handle('rescue:restore-file', async (_, file: string, parent: string) => {
    if (!chosenBackups.has(resolve(file))) throw new Error('not a backup')
    return restoreBackup(file, parent)
  })

  ipcMain.handle('backup:version', async (_, file: string) => {
    if (dirname(resolve(file)) !== resolve(await backupDir())) throw new Error('not a backup')
    return readBackupVersion(file)
  })
  // net.fetch usa il proxy del sistema, come il browser
  ipcMain.handle('gsheets:fetch', (_, link: string) =>
    fetchGoogleSheet(link, (url) => net.fetch(url))
  )
  ipcMain.handle('printed:read', async () => {
    const folder = getProjectFolder()
    return folder ? readPrinted(folder) : null
  })
  ipcMain.handle('printed:save', async (_, state: PrintedState) => {
    const folder = getProjectFolder()
    if (folder) await savePrinted(folder, state)
  })

  ipcMain.handle('ttc:default-target', (_, source: string) => defaultTarget(source))
  // l'importazione scrive solo nella cartella di destinazione, che deve essere nuova o vuota
  ipcMain.handle('ttc:import', (_, options: TtcImportOptions) =>
    importTtc(options, downloadGoogleFont)
  )
  ipcMain.handle('nandeck:scan', (_, source: string) => scanNandeck(source))
  ipcMain.handle('dextrous:scan', (_, source: string, project?: string) =>
    scanDextrous(source, project)
  )
  ipcMain.handle('dextrous:default-target', (_, source: string, title: string) =>
    defaultDextrousTarget(source, title)
  )
  ipcMain.handle('dextrous:import', (_, options: DextrousImportOptions) => importDextrous(options))
  ipcMain.handle('nandeck:default-target', (_, source: string) => defaultNandeckTarget(source))
  ipcMain.handle('nandeck:import', async (_, options: NandeckImportOptions) => {
    // i caratteri che il computer non ha finiscono nella nota
    const installed = new Set(
      (await systemFonts().catch(() => [])).map((f) => f.family.toLowerCase())
    )
    return importNandeck(options, (f) => !installed.size || installed.has(f.trim().toLowerCase()))
  })

  // Blocco mentre lavora un'IA (vedi project/agentLock.ts): il renderer dice se ha modifiche non
  // salvate, qui si scrive il file per `stella begin` e si controlla ogni secondo il file dell'IA
  ipcMain.handle('agent:app-state', async (_, folder: string | null, dirty: boolean) => {
    if (stateFolder && stateFolder !== folder) clearAppState(stateFolder)
    stateFolder = folder
    stateDirty = dirty
    lockJson = undefined
    if (folder) await writeAppState(folder, dirty)
  })
  ipcMain.handle('agent:unlock', () => stateFolder && endAgent(stateFolder))

  // copia delle modifiche non salvate, per recuperarle dopo una chiusura sbagliata
  ipcMain.handle('recovery:write', (_, folder: string, json: string) => writeRecovery(folder, json))
  ipcMain.handle('recovery:read', (_, folder: string) => readRecovery(folder))
  ipcMain.handle('recovery:clear', (_, folder: string) => clearRecovery(folder))

  // menu dell'app: lo descrive il renderer, che conosce la lingua e cosa è aperto
  ipcMain.on('menu:set', (e, menus: AppMenu[]) => {
    const toItem = (item: AppMenuItem): MenuItemConstructorOptions => {
      if (item.type === 'separator') return { type: 'separator' }
      if (item.role)
        return { role: item.role as MenuItemConstructorOptions['role'], label: item.label }
      return {
        label: item.label,
        enabled: item.enabled !== false,
        visible: item.visible !== false,
        accelerator: item.accelerator,
        // la scorciatoia la gestisce la pagina: il menu non deve rubarla
        registerAccelerator: !item.showOnly,
        click: () => e.sender.send('menu:command', item.id)
      }
    }
    const template: MenuItemConstructorOptions[] = [
      ...(process.platform === 'darwin' ? [{ role: 'appMenu' as const }] : []),
      ...menus.map((m) => ({ label: m.label, submenu: m.items.map(toItem) }))
    ]
    Menu.setApplicationMenu(Menu.buildFromTemplate(template))
  })

  // il renderer segue prefers-color-scheme, che Chromium ricava da themeSource
  ipcMain.on('theme:set', (_, theme: Theme) => {
    if (theme === 'system' || theme === 'light' || theme === 'dark') nativeTheme.themeSource = theme
  })
}

if (!cliArgs)
  app.whenReady().then(() => {
    electronApp.setAppUserModelId('com.stella.app')
    // nell'app pacchettizzata l'icona del Dock viene dal pacchetto; con npm run dev si imposta qui
    if (process.platform === 'darwin' && is.dev) app.dock?.setIcon(icon)

    app.on('browser-window-created', (_, window) => {
      optimizer.watchWindowShortcuts(window)
    })

    handleAssetProtocol()
    loadSharedSettings().catch((e) => console.error(e))
    registerIpc()
    registerCloseGuard()
    createWindow()
    setInterval(() => pollAgentLock().catch((e) => console.error(e)), 1000)
    setInterval(() => touchAppState().catch((e) => console.error(e)), APP_STATE_HEARTBEAT)
    app.on('will-quit', () => stateFolder && clearAppState(stateFolder))

    app.on('activate', function () {
      if (!BrowserWindow.getAllWindows().some((w) => !isGuideWindow(w))) createWindow()
    })
  })

app.on('window-all-closed', () => {
  // il comando stella esce da solo quando ha finito
  if (process.platform !== 'darwin' && !cliArgs) {
    app.quit()
  }
})
