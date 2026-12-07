import { mkdtemp, rm, writeFile } from 'fs/promises'
import { tmpdir } from 'os'
import { join } from 'path'
import { describe, expect, it } from 'vitest'
import { startTableHost } from '../hostServer'
import type { NetEvent, NetGame, NetHostEvent } from '../../../shared/tableNet'
import { TUNNEL_URL } from '../tunnel'

/** Legge gli eventi SSE di una risposta, uno alla volta */
function events(res: Response): () => Promise<NetEvent> {
  const reader = res.body!.getReader()
  let buf = ''
  return async () => {
    for (;;) {
      const i = buf.indexOf('\n\n')
      if (i >= 0) {
        const block = buf.slice(0, i)
        buf = buf.slice(i + 2)
        const data = block
          .split('\n')
          .filter((l) => l.startsWith('data: '))
          .map((l) => l.slice(6))
          .join('\n')
        if (data) return JSON.parse(data)
        continue
      }
      const { value, done } = await reader.read()
      if (done) throw new Error('closed')
      buf += new TextDecoder().decode(value)
    }
  }
}

const game: NetGame = {
  table: 'Prova',
  players: 2,
  seats: [],
  start: { pieces: [], nextId: 1 },
  actions: []
}

describe('server del tavolo in rete', () => {
  it('fa entrare, manda la partita e passa le richieste', async () => {
    const web = await mkdtemp(join(tmpdir(), 'stella-web-'))
    await writeFile(join(web, 'index.html'), '<!doctype html>tavolo')
    const got: NetHostEvent[] = []
    const host = await startTableHost({
      projectName: 'Gioco',
      webDir: web,
      zip: async () => new Uint8Array([80, 75, 3, 4]),
      onEvent: (e) => got.push(e)
    })
    const base = `http://127.0.0.1:${host.port}`
    const streams: Response[] = []
    try {
      host.publish(game)
      expect(await (await fetch(`${base}/`)).text()).toContain('tavolo')
      expect((await fetch(`${base}/../secret`)).status).toBe(404)
      expect(new Uint8Array(await (await fetch(`${base}/api/project.zip`)).arrayBuffer())).toEqual(
        new Uint8Array([80, 75, 3, 4])
      )
      const join1 = await fetch(`${base}/api/join`, {
        method: 'POST',
        body: JSON.stringify({ name: 'Anna', color: '#c62828' })
      })
      const anna = (await join1.json()).person
      expect(anna).toMatchObject({ name: 'Anna', role: 0 })
      const s = await fetch(`${base}/api/events?id=${anna.id}`)
      streams.push(s)
      const next = events(s)
      const hello = await next()
      expect(hello).toMatchObject({ type: 'hello', you: { id: anna.id }, game: { table: 'Prova' } })
      expect((await next()).type).toBe('people')
      // il secondo prende il posto 2, il terzo guarda
      const bob = (
        await (await fetch(`${base}/api/join`, { method: 'POST', body: '{"name":"Bob"}' })).json()
      ).person
      expect(bob.role).toBe(1)
      const carl = (
        await (await fetch(`${base}/api/join`, { method: 'POST', body: '{"name":"Carl"}' })).json()
      ).person
      expect(carl.role).toBe('observer')
      // chi torna con il suo id riprende il posto
      const again = (
        await (
          await fetch(`${base}/api/join`, { method: 'POST', body: JSON.stringify({ id: bob.id }) })
        ).json()
      ).person
      expect(again).toMatchObject({ id: bob.id, role: 1, name: 'Bob' })

      const r = await fetch(`${base}/api/request`, {
        method: 'POST',
        body: JSON.stringify({ id: anna.id, kind: 'action', body: { type: 'flip', id: 'p1' } })
      })
      expect(r.status).toBe(200)
      expect(got.find((e) => e.type === 'request')).toMatchObject({
        from: { id: anna.id },
        request: { kind: 'action', body: { type: 'flip', id: 'p1' } }
      })
      const no = await fetch(`${base}/api/request`, {
        method: 'POST',
        body: JSON.stringify({ id: carl.id, kind: 'action', body: { type: 'flip', id: 'p1' } })
      })
      expect(no.status).toBe(403)
      // nome e colore li cambia chiunque per sé; un posto preso non si prende
      await fetch(`${base}/api/request`, {
        method: 'POST',
        body: JSON.stringify({ id: carl.id, kind: 'person', name: 'Carlo', role: 0 })
      })
      expect(host.people().find((p) => p.id === carl.id)).toMatchObject({
        name: 'Carlo',
        role: 'observer'
      })
      // la partita nuova arriva a chi è collegato
      host.publish({ ...game, actions: [], players: 3 })
      let e = await next()
      while (e.type !== 'game') e = await next()
      expect(e.game.players).toBe(3)
      host.notice(null, 'ciao')
      e = await next()
      while (e.type !== 'notice') e = await next()
      expect(e.text).toBe('ciao')
    } finally {
      for (const s of streams) await s.body?.cancel().catch(() => undefined)
      await host.close()
      await rm(web, { recursive: true, force: true })
    }
  })

  it('riconosce l’indirizzo del tunnel', () => {
    expect(TUNNEL_URL.exec('INF |  https://silly-words-here.trycloudflare.com  |')?.[0]).toBe(
      'https://silly-words-here.trycloudflare.com'
    )
  })
})
