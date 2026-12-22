import { BrowserWindow, screen, shell } from 'electron'
import { join } from 'path'
import { is } from '@electron-toolkit/utils'

// La guida in una finestra sua, staccata da quella dell'app: si ingrandisce, si sposta, si affianca
// a Stella mentre si legge. Una sola: chiederla di nuovo la porta davanti, alla sezione chiesta.

let guide: BrowserWindow | null = null

/** La finestra della guida non è quella dell'app: chi cerca la finestra principale la salta */
export const isGuideWindow = (w: BrowserWindow): boolean => w === guide

export function openGuideWindow(anchor: string, isWebLink: (url: string) => boolean): void {
  const hash = 'guide' + (anchor ? '=' + encodeURIComponent(anchor) : '')
  const load = (w: BrowserWindow): void => {
    if (is.dev && process.env['ELECTRON_RENDERER_URL'])
      void w.loadURL(process.env['ELECTRON_RENDERER_URL'] + '#' + hash)
    else void w.loadFile(join(__dirname, '../renderer/index.html'), { hash })
  }
  if (guide && !guide.isDestroyed()) {
    load(guide)
    if (guide.isMinimized()) guide.restore()
    guide.focus()
    return
  }
  const area = screen.getPrimaryDisplay().workAreaSize
  const w = new BrowserWindow({
    width: Math.min(1000, area.width),
    height: Math.min(860, area.height),
    show: false,
    autoHideMenuBar: true,
    title: 'Stella Game Center',
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false
    }
  })
  guide = w
  w.on('closed', () => {
    if (guide === w) guide = null
  })
  w.on('ready-to-show', () => w.show())
  // come nella finestra dell'app: i link si aprono nel browser, solo se sono indirizzi web
  w.webContents.setWindowOpenHandler((details) => {
    if (isWebLink(details.url)) shell.openExternal(details.url)
    return { action: 'deny' }
  })
  w.webContents.on('will-navigate', (e, url) => {
    if (url.split('#')[0] === w.webContents.getURL().split('#')[0]) return
    e.preventDefault()
    if (isWebLink(url)) shell.openExternal(url)
  })
  load(w)
}

/** Chiusa l'app, si chiude anche la guida: da sola non terrebbe aperto il programma */
export function closeGuideWindow(): void {
  if (guide && !guide.isDestroyed()) guide.close()
}
