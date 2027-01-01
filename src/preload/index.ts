import { contextBridge, ipcRenderer, webFrame, webUtils } from 'electron'
import { electronAPI } from '@electron-toolkit/preload'
import type { Api, OpenElsewhere } from '../shared/api'

const api: Api = {
  isWeb: false,
  openGuideWindow: (anchor) => ipcRenderer.send('guide:open-window', anchor ?? ''),
  chooseProjectFolder: () => ipcRenderer.invoke('project:choose-folder'),
  relocateProject: (mode, text) => ipcRenderer.invoke('project:relocate', mode, text),
  renameProjectFolder: (name) => ipcRenderer.invoke('project:rename-folder', name),
  loadProject: (folder) => ipcRenderer.invoke('project:load', folder),
  droppedPath: async ({ file }) => (file ? webUtils.getPathForFile(file) || null : null),
  inspectDropped: (path) => ipcRenderer.invoke('project:inspect-dropped', path),
  launchProject: () => ipcRenderer.invoke('project:launch'),
  exportProjectZip: () => ipcRenderer.invoke('project:zip-export'),
  inspectProjectZip: (data) => ipcRenderer.invoke('project:zip-inspect', data),
  extractProjectZip: (data, parent, name) =>
    ipcRenderer.invoke('project:zip-extract', data, parent, name),
  onOpenProjectRequest: (cb) => {
    const listener = (_: unknown, folder: string): void => cb(folder)
    ipcRenderer.on('project:open-request', listener)
    return () => ipcRenderer.removeListener('project:open-request', listener)
  },
  sync: {
    status: () => ipcRenderer.invoke('sync:status'),
    signIn: (page) => ipcRenderer.invoke('sync:sign-in', page),
    signOut: () => ipcRenderer.invoke('sync:sign-out'),
    settings: () => ipcRenderer.invoke('sync:settings'),
    saveSettings: (s) => ipcRenderer.invoke('sync:save-settings', s),
    attach: (name) => ipcRenderer.invoke('sync:attach', name),
    run: () => ipcRenderer.invoke('sync:run'),
    detach: () => ipcRenderer.invoke('sync:detach'),
    projects: () => ipcRenderer.invoke('sync:projects'),
    copies: (folders) => ipcRenderer.invoke('sync:copies', folders),
    download: (id, name, parent) => ipcRenderer.invoke('sync:download', id, name, parent),
    backups: () => ipcRenderer.invoke('sync:backups'),
    restore: (id, name, parent) => ipcRenderer.invoke('sync:restore', id, name, parent),
    onProgress: (cb) => {
      const listener = (_: unknown, p: Parameters<typeof cb>[0]): void => cb(p)
      ipcRenderer.on('sync:progress', listener)
      return () => ipcRenderer.removeListener('sync:progress', listener)
    }
  },
  recentProjects: () => ipcRenderer.invoke('recent:list'),
  removeRecentProject: (folder) => ipcRenderer.invoke('recent:remove', folder),
  prepareExampleProject: (lang, kind) => ipcRenderer.invoke('example:prepare', lang, kind),
  saveThumbnail: (folder, template, context, onlyIfStale) =>
    ipcRenderer.invoke('project:thumbnail', folder, template, context, onlyIfStale),
  defaultProjectsFolder: () => ipcRenderer.invoke('project:default-parent'),
  createProject: (name, parent, data, existing) =>
    ipcRenderer.invoke('project:create', name, parent, data, existing),
  chooseDataFile: () => ipcRenderer.invoke('project:choose-data-file'),
  saveTemplate: (template) => ipcRenderer.invoke('template:save', template),
  deleteTemplate: (file) => ipcRenderer.invoke('template:delete', file),
  saveNote: (name, text, oldName) => ipcRenderer.invoke('note:save', name, text, oldName),
  deleteNote: (name) => ipcRenderer.invoke('note:delete', name),
  saveDocument: (name, text, oldName) => ipcRenderer.invoke('document:save', name, text, oldName),
  deleteDocument: (name) => ipcRenderer.invoke('document:delete', name),
  saveTable: (name, text, oldName) => ipcRenderer.invoke('table:save', name, text, oldName),
  listBots: () => ipcRenderer.invoke('bot:list'),
  saveBot: (name, text, oldName) => ipcRenderer.invoke('bot:save', name, text, oldName),
  deleteBot: (name) => ipcRenderer.invoke('bot:delete', name),
  deleteTable: (name) => ipcRenderer.invoke('table:delete', name),
  writePlaytest: (name, jsonl, md) => ipcRenderer.invoke('playtest:write', name, jsonl, md),
  renamePlaytest: (from, to) => ipcRenderer.invoke('playtest:rename', from, to),
  deletePlaytest: (name) => ipcRenderer.invoke('playtest:delete', name),
  readPlaytestLogs: () => ipcRenderer.invoke('playtest:logs'),
  listTableGames: () => ipcRenderer.invoke('table-game:list'),
  readTableGame: (name) => ipcRenderer.invoke('table-game:read', name),
  saveTableGame: (name, text) => ipcRenderer.invoke('table-game:save', name, text),
  exportDocumentFiles: (files) => ipcRenderer.invoke('document:export-files', files),
  documentPdf: (html) => ipcRenderer.invoke('document:pdf', html),
  documentBooklet: (html, sheet) => ipcRenderer.invoke('document:booklet', html, sheet),
  previewDocumentPdf: (html, title) => ipcRenderer.invoke('document:pdf-preview', html, title),
  listDeleted: () => ipcRenderer.invoke('trash:list'),
  readDeleted: (file) => ipcRenderer.invoke('trash:read', file),
  dropDeleted: (files) => ipcRenderer.invoke('trash:drop', files),
  saveData: (changes) => ipcRenderer.invoke('data:save', changes),
  reloadData: () => ipcRenderer.invoke('project:reload-data'),
  inspectData: () => ipcRenderer.invoke('data:inspect'),
  chooseImportFile: () => ipcRenderer.invoke('data:choose-import'),
  onDataFileChanged: (cb) => {
    const listener = (): void => cb()
    ipcRenderer.on('project:data-changed', listener)
    return () => ipcRenderer.removeListener('project:data-changed', listener)
  },
  onProjectFilesChanged: (cb) => {
    const listener = (_: unknown, files: string[]): void => cb(files)
    ipcRenderer.on('project:files-changed', listener)
    return () => ipcRenderer.removeListener('project:files-changed', listener)
  },
  onOpenElsewhere: (cb) => {
    const listener = (_: unknown, other: OpenElsewhere | null): void => cb(other)
    ipcRenderer.on('project:open-elsewhere', listener)
    return () => ipcRenderer.removeListener('project:open-elsewhere', listener)
  },
  setUiZoom: (factor) => webFrame.setZoomFactor(factor),
  setTheme: (theme) => ipcRenderer.send('theme:set', theme),
  runExport: (job, context) => ipcRenderer.invoke('export:run', job, context),
  cancelExport: () => ipcRenderer.send('export:cancel'),
  ttsCloudUnused: (project) => ipcRenderer.invoke('tts-cloud:unused', project),
  ttsCloudDelete: (project, files) => ipcRenderer.invoke('tts-cloud:delete', project, files),
  onExportProgress: (cb) => {
    const listener = (_: unknown, p: Parameters<typeof cb>[0]): void => cb(p)
    ipcRenderer.on('export:progress', listener)
    return () => ipcRenderer.removeListener('export:progress', listener)
  },
  playtestCheck: (catalog, ttsFolder) => ipcRenderer.invoke('playtest:check', catalog, ttsFolder),
  playtestStart: (catalog, ttsFolder, lang) =>
    ipcRenderer.invoke('playtest:start', catalog, ttsFolder, lang),
  playtestStop: () => ipcRenderer.invoke('playtest:stop'),
  playtestStatus: () => ipcRenderer.invoke('playtest:status'),
  playtestRegenerate: (name, catalog, lang) =>
    ipcRenderer.invoke('playtest:regenerate', name, catalog, lang),
  onPlaytestStatus: (cb) => {
    const listener = (_: unknown, s: Parameters<typeof cb>[0]): void => cb(s)
    ipcRenderer.on('playtest:status', listener)
    return () => ipcRenderer.removeListener('playtest:status', listener)
  },
  openPlaytestFile: (name, what) => ipcRenderer.invoke('playtest:open', name, what),
  tableNetStart: (projectName, pin) => ipcRenderer.invoke('tableNet:start', projectName, pin),
  tableNetTunnel: () => ipcRenderer.invoke('tableNet:tunnel'),
  tableNetHasTunnel: () => ipcRenderer.invoke('tableNet:hasTunnel'),
  tableNetTunnelCancel: () => ipcRenderer.invoke('tableNet:tunnelCancel'),
  tableNetStop: () => ipcRenderer.invoke('tableNet:stop'),
  tableNetPublish: (game, views) => ipcRenderer.send('tableNet:publish', game, views),
  tableNetFace: (id, piece, card) => ipcRenderer.send('tableNet:face', id, piece, card),
  tableNetFaceDone: (id, svg) => ipcRenderer.send('tableNet:faceDone', id, svg),
  tableNetPoint: (pointer) => ipcRenderer.send('tableNet:point', pointer),
  tableNetNotice: (id, text) => ipcRenderer.send('tableNet:notice', id, text),
  tableNetAsk: (id, ask, askId) => ipcRenderer.send('tableNet:ask', id, ask, askId),
  tableNetChange: (id, change) => ipcRenderer.send('tableNet:change', id, change),
  onTableNet: (cb) => {
    const listener = (_: unknown, e: Parameters<typeof cb>[0]): void => cb(e)
    ipcRenderer.on('tableNet:event', listener)
    return () => ipcRenderer.removeListener('tableNet:event', listener)
  },
  chooseExportFolder: (current) => ipcRenderer.invoke('export:choose-folder', current),
  saveExportProfiles: (profiles) => ipcRenderer.invoke('export:save-profiles', profiles),
  defaultExportFolders: () => ipcRenderer.invoke('export:default-folders'),
  showFolder: (path) => ipcRenderer.invoke('shell:show-folder', path),
  iconCatalog: (collection) => ipcRenderer.invoke('library:icon-catalog', collection),
  importIcons: (collection, items) => ipcRenderer.invoke('library:import-icons', collection, items),
  fontCatalog: () => ipcRenderer.invoke('library:font-catalog'),
  updateCatalog: (which) => ipcRenderer.invoke('library:update-catalog', which),
  iconifyCollections: () => ipcRenderer.invoke('iconify:collections'),
  iconifyCollection: (prefix) => ipcRenderer.invoke('iconify:collection', prefix),
  iconifySearch: (query, prefix) => ipcRenderer.invoke('iconify:search', query, prefix),
  iconifySvgs: (ids) => ipcRenderer.invoke('iconify:svgs', ids),
  importIconifyIcons: (items) => ipcRenderer.invoke('iconify:import', items),
  downloadFont: (family, variants) => ipcRenderer.invoke('library:download-font', family, variants),
  systemFonts: () => ipcRenderer.invoke('library:system-fonts'),
  copySystemFont: (family) => ipcRenderer.invoke('library:copy-system-font', family),
  addImages: (to) => ipcRenderer.invoke('library:add-images', to),
  trashImages: (paths: string[]) => ipcRenderer.invoke('images:trash', paths),
  readAssetFiles: (paths: string[]) => ipcRenderer.invoke('package:read-assets', paths),
  writeAssetFiles: (files, replaced, sources) =>
    ipcRenderer.invoke('package:write-assets', files, replaced, sources),
  savePackage: (kind: 'template' | 'set', name: string, data: Uint8Array) =>
    ipcRenderer.invoke('package:save', kind, name, data),
  openPackage: () => ipcRenderer.invoke('package:open'),
  readyTemplate: (id, lang) => ipcRenderer.invoke('ready-template:read', id, lang),
  openWordFile: () => ipcRenderer.invoke('document:open-word'),
  moveImages: (paths: string[], folder: string) => ipcRenderer.invoke('images:move', paths, folder),
  restoreImages: (files: string[]) => ipcRenderer.invoke('images:restore', files),
  dropImages: (files: { name: string; data: Uint8Array }[], to?: string, from?) =>
    ipcRenderer.invoke('library:drop-images', files, to, from),
  sharedFolders: () => ipcRenderer.invoke('shared:folders'),
  chooseSharedFolder: () => ipcRenderer.invoke('shared:choose'),
  setSharedFolder: (name, path) => ipcRenderer.invoke('shared:set', name, path),
  setProjectSharedFolders: (names) => ipcRenderer.invoke('shared:project', names),
  copySharedToProject: (paths, to) => ipcRenderer.invoke('shared:copy-to-project', paths, to),
  revealAsset: (path) => ipcRenderer.invoke('shared:reveal', path),
  readSharedLibrary: (name) => ipcRenderer.invoke('shared:library-read', name),
  sendLibraryTemplate: (name, template, data, print) =>
    ipcRenderer.invoke('shared:library-template-send', name, template, data, print),
  readLibraryTemplate: (name, template) =>
    ipcRenderer.invoke('shared:library-template-read', name, template),
  writeSharedLibrary: (name, library, images) =>
    ipcRenderer.invoke('shared:library-send', name, library, images),
  downloadImage: (url, name, to) => ipcRenderer.invoke('library:download-image', url, name, to),
  redownloadImage: (path) => ipcRenderer.invoke('library:redownload-image', path),
  searchImages: (source, query, opts) => ipcRenderer.invoke('images:search', source, query, opts),
  polyHavenCategories: () => ipcRenderer.invoke('images:polyhaven-categories'),
  imageThumb: (hit, flat) => ipcRenderer.invoke('images:thumb', hit, flat),
  importSearchedImage: (hit, name, to, size) =>
    ipcRenderer.invoke('images:import', hit, name, to, size),
  openverseKeyStatus: () => ipcRenderer.invoke('images:openverse-status'),
  openverseRegister: (email) => ipcRenderer.invoke('images:openverse-register', email),
  openverseForget: () => ipcRenderer.invoke('images:openverse-forget'),
  forgetRemoteImages: (urls) => ipcRenderer.invoke('library:forget-remote-images', urls),
  savePoints: (points) => ipcRenderer.invoke('points:save', points),
  savePromoImage: (data) => ipcRenderer.invoke('promo:save', data),
  saveTuckBox: (html, name) => ipcRenderer.invoke('tuckbox:save', html, name),
  saveCredits: (text) => ipcRenderer.invoke('library:save-credits', text),
  chooseFolder: (current) => ipcRenderer.invoke('folder:choose', current),
  backups: () => ipcRenderer.invoke('backup:list'),
  createBackup: (label) => ipcRenderer.invoke('backup:create', label),
  labelBackup: (file, label) => ipcRenderer.invoke('backup:label', file, label),
  saveBackupSettings: (settings) => ipcRenderer.invoke('backup:settings', settings),
  restoreBackup: (file) => ipcRenderer.invoke('backup:restore', file),
  backupVersion: (file) => ipcRenderer.invoke('backup:version', file),
  projectRescue: (folder) => ipcRenderer.invoke('rescue:find', folder),
  restoreProjectFileCopy: (folder) => ipcRenderer.invoke('rescue:use-copy', folder),
  restoreProjectBackup: (folder, file) => ipcRenderer.invoke('rescue:restore', folder, file),
  chooseBackupFile: () => ipcRenderer.invoke('rescue:choose-file'),
  restoreBackupFile: (file, parent) => ipcRenderer.invoke('rescue:restore-file', file, parent),
  readPrinted: () => ipcRenderer.invoke('printed:read'),
  fetchGoogleSheet: (link) => ipcRenderer.invoke('gsheets:fetch', link),
  savePrinted: (state) => ipcRenderer.invoke('printed:save', state),
  defaultTtcTarget: (source) => ipcRenderer.invoke('ttc:default-target', source),
  importTtc: (options) => ipcRenderer.invoke('ttc:import', options),
  scanNandeck: (source) => ipcRenderer.invoke('nandeck:scan', source),
  defaultNandeckTarget: (source) => ipcRenderer.invoke('nandeck:default-target', source),
  importNandeck: (options) => ipcRenderer.invoke('nandeck:import', options),
  scanDextrous: (source, project) => ipcRenderer.invoke('dextrous:scan', source, project),
  defaultDextrousTarget: (source, title) =>
    ipcRenderer.invoke('dextrous:default-target', source, title),
  importDextrous: (options) => ipcRenderer.invoke('dextrous:import', options),
  stellaCommand: () => ipcRenderer.invoke('ai:command'),
  checkForUpdate: () => ipcRenderer.invoke('update:check'),
  updateChannel: () => ipcRenderer.invoke('update:channel'),
  setUpdateChannel: (channel) => ipcRenderer.invoke('update:set-channel', channel),
  usageStatus: () => ipcRenderer.invoke('usage:status'),
  setUsage: (enabled) => ipcRenderer.invoke('usage:set', enabled),
  countUsage: (lang) => ipcRenderer.invoke('usage:count', lang),
  updateMode: () => ipcRenderer.invoke('update:mode'),
  installUpdate: (version) => ipcRenderer.invoke('update:install', version),
  onUpdateProgress: (cb) => {
    const listener = (_: unknown, p: number): void => cb(p)
    ipcRenderer.on('update:progress', listener)
    return () => ipcRenderer.removeListener('update:progress', listener)
  },
  appVersion: () => ipcRenderer.invoke('app:version'),
  downloadSkill: (kind) => ipcRenderer.invoke('ai:download-skill', kind),
  saveSkill: (folder, text, kind) => ipcRenderer.invoke('ai:save-skill', folder, text, kind),
  skillsFolder: () => ipcRenderer.invoke('ai:skills-folder'),
  setAppState: (folder, dirty) => ipcRenderer.invoke('agent:app-state', folder, dirty),
  onAgentLock: (cb) => {
    const listener = (_: unknown, lock: Parameters<typeof cb>[0]): void => cb(lock)
    ipcRenderer.on('agent:lock', listener)
    return () => ipcRenderer.removeListener('agent:lock', listener)
  },
  unlockAgent: () => ipcRenderer.invoke('agent:unlock'),
  onCloseRequest: (cb) => {
    const listener = (): void => cb()
    ipcRenderer.on('app:close-request', listener)
    return () => ipcRenderer.removeListener('app:close-request', listener)
  },
  closeWindow: () => ipcRenderer.send('app:close-confirmed'),
  writeRecovery: (folder, json) => ipcRenderer.invoke('recovery:write', folder, json),
  readRecovery: (folder) => ipcRenderer.invoke('recovery:read', folder),
  clearRecovery: (folder) => ipcRenderer.invoke('recovery:clear', folder),
  setAppMenu: (menus) => ipcRenderer.send('menu:set', menus),
  onMenuCommand: (cb) => {
    const listener = (_: unknown, id: string): void => cb(id)
    ipcRenderer.on('menu:command', listener)
    return () => ipcRenderer.removeListener('menu:command', listener)
  },
  exportPage: {
    onContext: (cb) => ipcRenderer.on('export:context', (_, c) => cb(c)),
    onScene: (cb) => ipcRenderer.on('export:scene', (_, id, scene) => cb(id, scene)),
    ready: () => ipcRenderer.send('export:page-ready'),
    shown: (id, error) => ipcRenderer.send('export:shown', id, error),
    alive: (id) => ipcRenderer.send('export:alive', id)
  }
}

if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('electron', electronAPI)
    contextBridge.exposeInMainWorld('api', api)
  } catch (error) {
    console.error(error)
  }
} else {
  // @ts-ignore (define in dts)
  window.electron = electronAPI
  // @ts-ignore (define in dts)
  window.api = api
}
