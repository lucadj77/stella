// Il ripetitore con un tavolo vero: serve il Worker acceso, per esempio
//   cd relay && npx wrangler dev --port 8787
//   STELLA_RELAY_TEST=http://127.0.0.1:8787 npx vitest run src/main/table/__tests__/relay.test.ts
// Senza STELLA_RELAY_TEST la prova si salta.

import { describe, expect, it } from 'vitest'
import { startTableHost } from '../hostServer'
import { openRelay } from '../relay'
import { hostCaller, isRelayAddress } from '../../../renderer/src/table/net'
import type { NetEvent, NetGame, NetView } from '../../../shared/tableNet'

const base = process.env.STELLA_RELAY_TEST

const game: NetGame = {
  table: 'Prova',
  players: 2,
  seats: [],
  start: { pieces: [], nextId: 1 },
  actions: []
}
const views = (g: NetGame): Record<string, NetView> =>
  Object.fromEntries(
    ['admin', 'observer', 'seat:0', 'seat:1'].map((k) => [
      k,
      { start: g.start, actions: g.actions, log: [], sheet: null }
    ])
  )

describe.skipIf(!base)('ripetitore dei tavoli', () => {
  it('porta gli ospiti al server del tavolo, anche il progetto grande', async () => {
    // un progetto di 3 MB: arriva in più pezzi
    const zip = new Uint8Array(3 * 1024 * 1024 + 17).map((_, i) => (i * 7) & 255)
    const requests: string[] = []
    const host = await startTableHost({
      projectName: 'Gioco',
      zip: async () => zip,
      onEvent: (e) => {
        if (e.type === 'request') requests.push(e.request.kind)
      }
    })
    host.publish(game, views(game))
    const relay = await openRelay(host.port, base!)
    try {
      expect(isRelayAddress(relay.url)).toBe(true)
      const call = hostCaller(relay.url)
      const hello = (await (await call('/api/hello')).json()) as { project: string }
      expect(hello.project).toBe('Gioco')
      const join = await call('/api/join', { method: 'POST', body: '{"name":"Anna"}' })
      const anna = ((await join.json()) as { person: { id: string; role: number } }).person
      expect(anna.role).toBe(0)
      const got = new Uint8Array(await (await call('/api/project.zip')).arrayBuffer())
      expect(got.length).toBe(zip.length)
      expect(got).toEqual(zip)
      const poll = (await (
        await call(`/api/poll?id=${anna.id}&after=-1`)
      ).json()) as { events: NetEvent[] }
      expect(poll.events[0]).toMatchObject({ type: 'hello', game: { table: 'Prova' } })
      // una mossa dell'ospite arriva alla finestra dell'host
      const r = await call('/api/request', {
        method: 'POST',
        body: JSON.stringify({ id: anna.id, kind: 'action', body: { type: 'flip', id: 'p1' } })
      })
      expect(r.status).toBe(200)
      expect(requests).toContain('action')
      // anche con una normale richiesta HTTP (le immagini delle facce)
      const viaHttp = await fetch(`${relay.url}/api/hello`)
      expect(viaHttp.status).toBe(200)
      expect(viaHttp.headers.get('access-control-allow-origin')).toBe('*')
      // una stanza che non esiste
      expect((await fetch(`${base}/r/nessunastanza0000/api/hello`)).status).toBe(404)
    } finally {
      relay.close()
      await host.close()
    }
    // chiusa la stanza, gli ospiti non arrivano più al tavolo
    await new Promise((r) => setTimeout(r, 300))
    expect((await fetch(`${relay.url}/api/hello`)).status).toBe(404)
  }, 30_000)
})
