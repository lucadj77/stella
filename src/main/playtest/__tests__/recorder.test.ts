import net from 'net'
import { mkdtemp, readFile, readdir, rm } from 'fs/promises'
import { tmpdir } from 'os'
import { join } from 'path'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { checkPlaytest, startPlaytest, stopPlaytest } from '../recorder'
import { regeneratePlaytest, writePlaytest } from '../files'
import {
  playtestJsonl,
  playtestNotes,
  type PlaytestCatalog,
  type PlaytestRecord
} from '../../../shared/playtest'

// Un finto Tabletop Simulator: ascolta sulla 39999 il Lua che manda Stella e risponde sulla 39998
// come farebbe il registratore vero

const sent: string[] = []
let tts: net.Server

function reply(obj: unknown): Promise<void> {
  return new Promise((resolve) => {
    const s = net.connect(39998, '127.0.0.1', () =>
      s.end(JSON.stringify({ messageID: 4, customMessage: { json: JSON.stringify(obj) } }))
    )
    s.on('close', () => resolve())
    s.on('error', () => resolve())
  })
}

const FACE = 'file:////tmp/Saved Objects/Gioco/images/carte_faces_1.png'
const card = { guid: 'c1', type: 'Card', name: '', cardId: 100, face: FACE }

beforeAll(async () => {
  tts = net.createServer((sock) => {
    let buf = ''
    sock.on('data', (d) => (buf += d))
    sock.on('end', () => {
      const script = JSON.parse(buf).script as string
      sent.push(script)
      if (script.includes("ev = 'scan'")) void reply({ ev: 'scan', objects: [card], count: 3 })
      else if (script.includes("ev = 'recorder-ready'")) void reply({ ev: 'recorder-ready' })
      else if (script.includes("'notebook-start'")) void reply({ ev: 'notebook-start', tabs: [] })
      else if (script.includes("'notebook'"))
        void reply({ ev: 'notebook', tabs: [{ title: 'Red', color: 'Red', body: 'appunto' }] })
    })
  })
  await new Promise<void>((r) => tts.listen(39999, '127.0.0.1', () => r()))
})
afterAll(() => tts.close())

const catalog: PlaytestCatalog = {
  project: 'Gioco',
  sets: [{ name: 'carte', stem: 'carte', rows: [{ n: 1, id: 'A1', name: 'Alfa', count: 1 }] }]
}

describe('registratore con un finto Tabletop Simulator', () => {
  it('controlla, registra e scrive riassunto e log', async () => {
    const folder = await mkdtemp(join(tmpdir(), 'stella-playtest-'))
    try {
      const check = await checkPlaytest(catalog, join(folder, 'tts'), folder)
      expect(check.sets).toEqual([{ name: 'carte', count: 1 }])
      expect(check.exported).toBe(false)

      const status = await startPlaytest(folder, catalog, join(folder, 'tts'), 'it')
      expect(status.recording).toBe(true)
      await reply({ ev: 'color', player: 'Red', pname: 'Luca' })
      await reply({
        ev: 'leave',
        from: { guid: 'd', type: 'Deck', name: 'carte', count: 2 },
        obj: card
      })
      await reply({ ev: 'drop', player: 'Red', obj: card })
      await reply({ ev: 'note', player: 'Red', text: 'note: bella', shared: false })
      await new Promise((r) => setTimeout(r, 200))

      const done = await stopPlaytest('Stella test')
      expect(done?.text).toContain('Luca (Red) pesca «Alfa» dal mazzo carte')
      expect(done?.text).toContain('📝 Luca (Red), nota privata in chat: bella')
      expect(done?.text).toContain('Luca (Red), notebook: appunto')
      const files = await readdir(join(folder, 'playtest'))
      expect(files.sort()).toEqual([
        `.${done?.name}.raw.jsonl`,
        `${done?.name}.jsonl`,
        `${done?.name}.md`
      ])
      // con un nome nuovo nel progetto il riassunto rigenerato lo usa
      const renamed = {
        ...catalog,
        sets: [{ ...catalog.sets[0], rows: [{ ...catalog.sets[0].rows[0], name: 'Omega' }] }]
      }
      const again = await regeneratePlaytest(folder, done!.name, renamed, 'it', 'Stella test')
      expect(again).toContain('Luca (Red) pesca «Omega» dal mazzo carte')
      expect(await regeneratePlaytest(folder, 'nessuno', catalog, 'it', 'x')).toBeNull()
      const log = (await readFile(join(folder, 'playtest', `${done?.name}.jsonl`), 'utf8')).trim()
      expect(log.split('\n')).toHaveLength(5)
      expect(sent.some((s) => s.includes('STELLA_PREV = nil'))).toBe(true)
    } finally {
      await rm(folder, { recursive: true, force: true })
    }
  })
})

describe('playtest del tavolo di Stella', () => {
  it('rigenera il riassunto dal log', async () => {
    const folder = await mkdtemp(join(tmpdir(), 'stella-playtest-'))
    try {
      const record: PlaytestRecord = {
        game: 'Gioco',
        started: '2026-12-08T08:00:00.000Z',
        ended: '2026-12-08T08:10:00.000Z',
        actions: [
          {
            n: 1,
            time: '2026-12-08T08:01:00.000Z',
            player: 'Anna',
            action: 'move',
            text: 'Anna sposta Alfa'
          },
          {
            n: 2,
            time: '2026-12-08T08:02:00.000Z',
            player: 'Anna',
            action: 'note',
            note: 'troppo forte',
            shared: true,
            text: 'Anna: troppo forte'
          }
        ],
        names: {},
        hands: { 'Mano (Anna)': ['Beta'] },
        table: 'Prova',
        colors: { Anna: '#c62828' },
        scores: { players: ['Anna'], rows: [{ label: 'Stelle', values: [3] }], totals: [3] }
      }
      await writePlaytest(folder, 'p1', playtestJsonl(record, 'Stella table'), 'vecchio')
      const md = await regeneratePlaytest(
        folder,
        'p1',
        { sets: [] } as unknown as PlaytestCatalog,
        'en',
        'x'
      )
      expect(md).toContain('Anna sposta Alfa')
      expect(md).toContain('## Scores')
      expect(md).toContain('| Stelle | 3 |')
      expect(md).toContain('<!-- colors')
      const notes = playtestNotes(md!)
      expect(notes).toHaveLength(1)
      expect(notes[0]).toContain('troppo forte')
      expect(notes[0]).not.toContain('go to move')
      expect(await readFile(join(folder, 'playtest', 'p1.md'), 'utf8')).toBe(md)
    } finally {
      await rm(folder, { recursive: true, force: true })
    }
  })
})
