// Registrazione di un playtest da Tabletop Simulator, con l'API per editor esterni: Stella manda
// codice Lua a TTS sulla porta 39999 e ascolta le risposte sulla 39998 (una connessione per
// messaggio). Gli eventi si accodano a playtest/.<nome>.events.jsonl man mano che arrivano, così
// un'uscita improvvisa non perde niente; "Fine test" scrive il log e il riassunto e toglie il file
// degli eventi. Un file degli eventi rimasto (Stella chiusa durante la registrazione) si completa
// alla prossima apertura del progetto (completeInterrupted).

import net from 'net'
import { appendFile, mkdir, readFile, rm, writeFile } from 'fs/promises'
import { join } from 'path'
import { exists } from '../fs'
import { safeName } from '../../shared/export'
import { MessageError, msg } from '../../shared/messages'
import {
  PLAYTEST_DIR,
  buildActions,
  countKnown,
  deckOrder,
  playtestName,
  type PlaytestCatalog,
  type PlaytestEvent,
  type PlaytestLang,
  type PlaytestObj
} from '../../shared/playtest'
import type { PlaytestCheck, PlaytestStatus } from '../../shared/api'
import { finish, keepEvents, setActiveEventsFile } from './files'
import { RECORDER_LUA, RESTORE_LUA, SCAN_LUA, notebookLua } from './lua'

const TTS_PORT = 39999
const LISTEN_PORT = 39998

type Listener = (e: PlaytestEvent) => void

let server: net.Server | null = null
const listeners = new Set<Listener>()

/** Ascolta TTS sulla 39998; errore se la porta è già presa (Atom o VS Code con l'estensione TTS) */
async function listen(): Promise<void> {
  if (server) return
  const s = net.createServer((sock) => {
    let buf = ''
    sock.setEncoding('utf8')
    sock.on('data', (d) => (buf += d))
    sock.on('end', () => receive(buf))
    sock.on('error', () => undefined)
  })
  await new Promise<void>((resolve, reject) => {
    s.once('error', (e: NodeJS.ErrnoException) =>
      reject(
        e.code === 'EADDRINUSE'
          ? new MessageError(msg('playtest.portBusy', { port: LISTEN_PORT }))
          : e
      )
    )
    s.listen(LISTEN_PORT, '127.0.0.1', () => resolve())
  })
  s.on('error', () => undefined)
  server = s
}

function close(): void {
  server?.close()
  server = null
}

/** Uno o più messaggi JSON di TTS in una connessione */
function receive(text: string): void {
  for (const part of text.split(/(?<=})\s*(?={"messageID")/)) {
    if (!part.trim()) continue
    let m: { messageID?: number; customMessage?: { json?: unknown } }
    try {
      m = JSON.parse(part)
    } catch {
      continue
    }
    const at = new Date().toISOString()
    let e: PlaytestEvent | null = null
    if (typeof m.customMessage?.json === 'string') {
      try {
        e = { at, ...JSON.parse(m.customMessage.json) }
      } catch {
        e = null
      }
    } else if (m.messageID === 1) {
      // TTS ha caricato una partita (anche la stessa, ricaricata): il Lua di prima non c'è più
      e = { at, ev: 'loaded' }
    }
    if (e) for (const l of listeners) l(e)
  }
}

/** Manda codice Lua da eseguire nel Global della partita aperta */
function runLua(script: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const sock = net.connect(TTS_PORT, '127.0.0.1', () =>
      sock.end(JSON.stringify({ messageID: 3, guid: '-1', script }))
    )
    sock.setTimeout(5000, () => sock.destroy(new Error('timeout')))
    sock.on('error', (e: NodeJS.ErrnoException) =>
      reject(
        e.code === 'ECONNREFUSED' || e.message === 'timeout'
          ? new MessageError(msg('playtest.ttsClosed'))
          : e
      )
    )
    sock.on('close', (hadError) => {
      if (!hadError) resolve()
    })
  })
}

/** Aspetta il primo evento che soddisfa `test`, al massimo `ms` millisecondi */
function waitFor(test: (e: PlaytestEvent) => boolean, ms: number): Promise<PlaytestEvent | null> {
  return new Promise((resolve) => {
    const l: Listener = (e) => {
      if (!test(e)) return
      listeners.delete(l)
      clearTimeout(timer)
      resolve(e)
    }
    const timer = setTimeout(() => {
      listeners.delete(l)
      resolve(null)
    }, ms)
    listeners.add(l)
  })
}

/** Cartella del progetto in Saved Objects, dove Esporta mette i file per TTS */
export function ttsProjectFolder(ttsRoot: string, project: string): string {
  return join(ttsRoot, safeName(project || 'Stella'))
}

/** "Foglio:posizione" delle carte di ogni mazzo esportato, letti dai <stem>.json */
async function deckOrders(
  folders: string[],
  catalog: PlaytestCatalog
): Promise<Record<string, string[]>> {
  const out: Record<string, string[]> = {}
  for (const set of catalog.sets) {
    for (const folder of folders) {
      const file = join(folder, `${set.stem}.json`)
      if (!(await exists(file))) continue
      try {
        const order = deckOrder(JSON.parse(await readFile(file, 'utf8')))
        if (order.length) out[set.stem] = order
      } catch {
        // file non leggibile: si riconoscono le carte col solo numero
      }
      break
    }
  }
  return out
}

interface Session {
  folder: string
  name: string
  game: string
  lang: PlaytestLang
  catalog: PlaytestCatalog
  file: string
  events: PlaytestEvent[]
  started: string
  listener: Listener
  /** Coda delle scritture: le righe restano in ordine */
  writing: Promise<void>
}

let session: Session | null = null
let notify: (s: PlaytestStatus) => void = () => undefined
let notifyTimer: ReturnType<typeof setTimeout> | null = null

export function onPlaytestStatus(cb: (s: PlaytestStatus) => void): void {
  notify = cb
}

export function playtestStatus(): PlaytestStatus {
  if (!session) return { recording: false }
  return {
    recording: true,
    name: session.name,
    started: session.started,
    moves: buildActions(session.events, session.catalog, session.lang).length
  }
}

function scheduleNotify(): void {
  if (notifyTimer) return
  notifyTimer = setTimeout(() => {
    notifyTimer = null
    notify(playtestStatus())
  }, 700)
}

/**
 * Controlli prima di registrare: TTS risponde, la porta di ritorno è libera, il progetto è stato
 * esportato per TTS e il tavolo aperto ne contiene i componenti
 */
export async function checkPlaytest(
  catalog: PlaytestCatalog,
  ttsRoot: string,
  projectFolder: string
): Promise<PlaytestCheck> {
  const exportFolder = ttsProjectFolder(ttsRoot, catalog.project)
  const exported =
    (await exists(exportFolder)) || (await exists(join(projectFolder, 'export', 'tts')))
  if (!session) await listen()
  try {
    const answer = waitFor((e) => e.ev === 'scan', 8000)
    await runLua(SCAN_LUA)
    const scan = (await answer) as
      (PlaytestEvent & { objects?: PlaytestObj[]; count?: number }) | null
    if (!scan) throw new MessageError(msg('playtest.noAnswer'))
    const withOrders = {
      ...catalog,
      deckOrders: await deckOrders([exportFolder, join(projectFolder, 'export', 'tts')], catalog)
    }
    const known = countKnown(scan.objects ?? [], withOrders)
    return { exportFolder, exported, sets: known.sets, objects: scan.count ?? 0 }
  } finally {
    if (!session) close()
  }
}

/** Avvia la registrazione */
export async function startPlaytest(
  folder: string,
  catalog: PlaytestCatalog,
  ttsRoot: string,
  lang: PlaytestLang
): Promise<PlaytestStatus> {
  if (session) throw new MessageError(msg('playtest.already'))
  await listen()
  const started = new Date()
  const name = playtestName(catalog.project, started)
  const dir = join(folder, PLAYTEST_DIR)
  await mkdir(dir, { recursive: true })
  const full: PlaytestCatalog = {
    ...catalog,
    deckOrders: await deckOrders(
      [ttsProjectFolder(ttsRoot, catalog.project), join(folder, 'export', 'tts')],
      catalog
    )
  }
  const file = join(dir, `.${name}.events.jsonl`)
  const s: Session = {
    folder,
    name,
    game: catalog.project,
    lang,
    catalog: full,
    file,
    events: [],
    started: started.toISOString(),
    listener: () => undefined,
    writing: Promise.resolve()
  }
  // prima riga: cosa serve per completare la registrazione anche senza l'app aperta
  await writeFile(
    file,
    JSON.stringify({ meta: { name, game: s.game, lang, catalog: full } }) + '\n'
  )
  s.listener = (e) => {
    if (e.ev === 'scan') return
    if (e.ev === 'loaded') {
      // partita ricaricata: si rimette il registratore
      e = { at: e.at, ev: 'reload' }
      void runLua(RECORDER_LUA).catch(() => undefined)
    }
    s.events.push(e)
    s.writing = s.writing
      .then(() => appendFile(file, JSON.stringify(e) + '\n'))
      .catch(() => undefined)
    scheduleNotify()
  }
  listeners.add(s.listener)
  session = s
  setActiveEventsFile(file)
  try {
    const ready = waitFor((e) => e.ev === 'recorder-ready', 6000)
    await runLua(RECORDER_LUA)
    await runLua(notebookLua('notebook-start'))
    if (!(await ready)) throw new MessageError(msg('playtest.noAnswer'))
  } catch (e) {
    listeners.delete(s.listener)
    session = null
    setActiveEventsFile(null)
    close()
    await rm(file, { force: true })
    throw e
  }
  return playtestStatus()
}

/** "Fine test": legge il notebook, toglie il registratore e scrive log e riassunto */
export async function stopPlaytest(
  recorder: string
): Promise<{ name: string; text: string } | null> {
  const s = session
  if (!s) return null
  try {
    const nb = waitFor((e) => e.ev === 'notebook', 4000)
    await runLua(notebookLua('notebook'))
    await nb
    await runLua(RESTORE_LUA)
  } catch {
    // TTS chiuso: si scrive quello che è arrivato
  }
  listeners.delete(s.listener)
  session = null
  setActiveEventsFile(null)
  close()
  await s.writing
  const ended = new Date().toISOString()
  const text = await finish(s.folder, s.name, s.game, s.events, s.catalog, s.lang, recorder, ended)
  await keepEvents(s.file, s.name, ended)
  notify(playtestStatus())
  return { name: s.name, text }
}
