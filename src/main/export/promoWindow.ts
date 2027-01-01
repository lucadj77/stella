import { BrowserWindow } from 'electron'
import { join } from 'path'
import { is } from '@electron-toolkit/utils'
import type { LoadedProject } from '../../shared/project'
import type { PromoOptions } from '../../shared/promo'

// L'immagine di presentazione dalla riga di comando: una finestra nascosta la compone e la
// disegna (pagina #promo, renderer/promo/PromoPage). Chi chiama fornisce le immagini delle facce.

/** Al massimo tanto per comporre e disegnare */
const TIMEOUT = 5 * 60 * 1000

export interface PromoFaceRef {
  set: string
  row: number
  faceUp: boolean
}
export const promoFaceKey = (f: PromoFaceRef): string =>
  `${f.set}\n${f.row}\n${f.faceUp ? 'f' : 'b'}`

/**
 * Compone l'immagine: `faces` riceve le facce che servono e ne restituisce le immagini (indirizzi
 * `data:`), per chiave. Restituisce il PNG e quanti pezzi ha la scena
 */
export async function renderPromo(
  project: LoadedProject,
  options: PromoOptions,
  faces: (refs: PromoFaceRef[]) => Promise<Record<string, string>>,
  saved?: { size: { width: number; height: number }; items: unknown[] }
): Promise<{ png: Uint8Array; pieces: number }> {
  const win = new BrowserWindow({
    show: false,
    width: 1200,
    height: 900,
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false,
      offscreen: true,
      backgroundThrottling: false
    }
  })
  const run = async <T>(code: string): Promise<T> => {
    let timer: NodeJS.Timeout | undefined
    return (await Promise.race([
      win.webContents.executeJavaScript(code).catch((e: unknown) => {
        // l'errore della pagina arriva come oggetto semplice
        throw new Error(
          e && typeof e === 'object' && 'message' in e ? String(e.message) : String(e)
        )
      }),
      new Promise((_, reject) => {
        timer = setTimeout(() => reject(new Error('the picture took too long to draw')), TIMEOUT)
      })
    ]).finally(() => clearTimeout(timer))) as T
  }
  try {
    if (is.dev && process.env['ELECTRON_RENDERER_URL'])
      await win.loadURL(process.env['ELECTRON_RENDERER_URL'] + '#promo')
    else await win.loadFile(join(__dirname, '../renderer/index.html'), { hash: 'promo' })
    // la pagina è pronta quando ha registrato le sue funzioni
    await run(
      `new Promise((r) => { const t = () => (window.stellaPromo ? r(true) : setTimeout(t, 50)); t() })`
    )
    const plan = await run<{ faces: PromoFaceRef[]; pieces: number }>(
      `window.stellaPromo.plan(${JSON.stringify(project)}, ${JSON.stringify(options)}, ${JSON.stringify(saved ?? null)} ?? undefined)`
    )
    if (!plan.pieces) return { png: new Uint8Array(), pieces: 0 }
    const images = await faces(plan.faces)
    const base64 = await run<string>(`window.stellaPromo.draw(${JSON.stringify(images)})`)
    return { png: new Uint8Array(Buffer.from(base64, 'base64')), pieces: plan.pieces }
  } finally {
    win.destroy()
  }
}
