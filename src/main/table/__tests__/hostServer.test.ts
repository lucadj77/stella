import { mkdir, mkdtemp, rm, writeFile } from 'fs/promises'
import { tmpdir } from 'os'
import { join } from 'path'
import { describe, expect, it, vi } from 'vitest'
import { startTableHost } from '../hostServer'
import type { NetEvent, NetGame, NetHostEvent, NetView } from '../../../shared/tableNet'
import { TUNNEL_URL, cloudflaredAsset, ensureCloudflared } from '../tunnel'

/** Chiede gli aggiornamenti come la pagina dell'ospite (long polling), uno alla volta */
function events(base: string, id: string): () => Promise<NetEvent> {
  let last = -1
  let ready: NetEvent[] = []
  return async () => {
    while (!ready.length) {
      const r = await (await fetch(`${base}/api/poll?id=${id}&after=${last}`)).json()
      last = r.last
      ready = r.events
    }
    return ready.shift()!
  }
}

/** La stessa partita per ogni ruolo (qui non conta il filtro) */
const views = (g: NetGame): Record<string, NetView> =>
  Object.fromEntries(
    ['admin', 'observer', 'seat:0', 'seat:1', 'seat:2'].map((k) => [
      k,
      { start: g.start, actions: g.actions, log: [], sheet: null }
    ])
  )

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
    try {
      host.publish(game, views(game))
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
      const next = events(base, anna.id)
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
      // un ospite non si fa amministratore da solo
      await fetch(`${base}/api/request`, {
        method: 'POST',
        body: JSON.stringify({ id: carl.id, kind: 'person', role: 'admin' })
      })
      expect(host.people().find((p) => p.id === carl.id)?.role).toBe('observer')
      // l'host lo fa osservatore completo: vede tutto ma non muove
      host.change(carl.id, { role: 'watcher' })
      expect(host.people().find((p) => p.id === carl.id)?.role).toBe('watcher')
      const still = await fetch(`${base}/api/request`, {
        method: 'POST',
        body: JSON.stringify({ id: carl.id, kind: 'action', body: { type: 'flip', id: 'p1' } })
      })
      expect(still.status).toBe(403)
      host.change(carl.id, { role: 'observer' })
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
      host.publish({ ...game, actions: [], players: 3 }, views({ ...game, players: 3 }))
      let e = await next()
      while (e.type !== 'game') e = await next()
      expect(e.game.players).toBe(3)
      host.notice(null, 'ciao')
      e = await next()
      while (e.type !== 'notice') e = await next()
      expect(e.text).toBe('ciao')
      // una domanda a una persona sola (pick di un'automazione a catena), poi chiusa
      host.ask(anna.id, { id: 'q1', auto: 'B', pick: { ids: ['c1', 'c2'] } })
      e = await next()
      while (e.type !== 'ask') e = await next()
      expect(e.ask).toEqual({ id: 'q1', auto: 'B', pick: { ids: ['c1', 'c2'] } })
      host.ask(anna.id, null, 'q1')
      e = await next()
      while (e.type !== 'askDone') e = await next()
      expect(e.id).toBe('q1')
      // chi guarda indica un punto (Tab): lo vedono l'host e gli altri, non è una mossa
      const pt = await fetch(`${base}/api/request`, {
        method: 'POST',
        body: JSON.stringify({ id: carl.id, kind: 'point', x: 12.5, y: 40 })
      })
      expect(pt.status).toBe(200)
      expect(got.find((x) => x.type === 'point')).toMatchObject({
        pointer: { who: carl.id, name: 'Carlo', x: 12.5, y: 40 }
      })
      e = await next()
      while (e.type !== 'point') e = await next()
      expect(e.pointer).toMatchObject({ who: carl.id, x: 12.5 })
      host.point({ who: 'x', name: 'Host', color: '#000', x: 1, y: 2 })
      e = await next()
      while (e.type !== 'point') e = await next()
      expect(e.pointer).toMatchObject({ who: 'host', x: 1 })
      const bad = await fetch(`${base}/api/request`, {
        method: 'POST',
        body: JSON.stringify({ id: carl.id, kind: 'point', x: 'a', y: 1 })
      })
      expect(bad.status).toBe(400)
    } finally {
      await host.close()
      await rm(web, { recursive: true, force: true })
    }
  })

  it('chiede le facce alla finestra dell’host una volta sola', async () => {
    let asked = 0
    const host = await startTableHost({
      projectName: 'Gioco',
      zip: async () => new Uint8Array(),
      onEvent: (e) => {
        if (e.type !== 'faceWanted') return
        asked++
        host.faceDone(
          e.id,
          e.key.endsWith('X/1') ? '<svg xmlns="http://www.w3.org/2000/svg"/>' : null
        )
      }
    })
    const base = `http://127.0.0.1:${host.port}`
    try {
      const ok = await fetch(`${base}/api/face?v=a&key=${encodeURIComponent('card:X/1')}`)
      expect(ok.status).toBe(200)
      expect(ok.headers.get('content-type')).toContain('image/svg+xml')
      expect(await ok.text()).toContain('<svg')
      await fetch(`${base}/api/face?v=a&key=${encodeURIComponent('card:X/1')}`)
      expect(asked).toBe(1)
      // una faccia non riuscita si richiede
      expect((await fetch(`${base}/api/face?v=a&key=Y`)).status).toBe(404)
      expect((await fetch(`${base}/api/face?v=a&key=Y`)).status).toBe(404)
      expect(asked).toBe(3)
      expect((await fetch(`${base}/api/face?v=a`)).status).toBe(400)
    } finally {
      await host.close()
    }
  })

  it('manda i file dell’app compressi e tiene in cache quelli con l’impronta', async () => {
    const web = await mkdtemp(join(tmpdir(), 'stella-web-'))
    await writeFile(join(web, 'index.html'), '<!doctype html>tavolo')
    await mkdir(join(web, 'assets'))
    const code = 'console.log("tavolo");\n'.repeat(2000)
    await writeFile(join(web, 'assets', 'index-abc.js'), code)
    const host = await startTableHost({
      projectName: 'Gioco',
      webDir: web,
      zip: async () => new Uint8Array(),
      onEvent: () => undefined
    })
    try {
      const base = `http://127.0.0.1:${host.port}`
      for (const enc of ['br', 'gzip']) {
        const r = await fetch(`${base}/assets/index-abc.js`, {
          headers: { 'accept-encoding': enc }
        })
        expect(r.headers.get('content-encoding')).toBe(enc)
        expect(Number(r.headers.get('content-length'))).toBeLessThan(code.length / 10)
        expect(r.headers.get('cache-control')).toContain('immutable')
        expect(await r.text()).toBe(code)
      }
      const plain = await fetch(`${base}/`, { headers: { 'accept-encoding': 'identity' } })
      expect(plain.headers.get('content-encoding')).toBeNull()
      expect(plain.headers.get('cache-control')).toBe('no-cache')
    } finally {
      await host.close()
    }
  })

  it('riconosce l’indirizzo del tunnel', () => {
    expect(TUNNEL_URL.exec('INF |  https://silly-words-here.trycloudflare.com  |')?.[0]).toBe(
      'https://silly-words-here.trycloudflare.com'
    )
  })

  it('sceglie il cloudflared giusto da scaricare', () => {
    expect(cloudflaredAsset('darwin', 'arm64')).toBe('cloudflared-darwin-arm64.tgz')
    expect(cloudflaredAsset('darwin', 'x64')).toBe('cloudflared-darwin-amd64.tgz')
    expect(cloudflaredAsset('win32', 'x64')).toBe('cloudflared-windows-amd64.exe')
    expect(cloudflaredAsset('linux', 'arm64')).toBe('cloudflared-linux-arm64')
    expect(cloudflaredAsset('win32', 'ia32')).toBeNull()
  })

  it('non usa un cloudflared scaricato con l’impronta sbagliata', async () => {
    const own = await mkdtemp(join(tmpdir(), 'stella-cf-'))
    const old = process.env.PATH
    process.env.PATH = ''
    vi.stubGlobal('fetch', async () => new Response(new Uint8Array([1, 2, 3])))
    try {
      if (process.platform === 'linux' && (process.arch === 'x64' || process.arch === 'arm64'))
        await expect(ensureCloudflared(own)).rejects.toThrow('cloudflared-checksum')
    } finally {
      vi.unstubAllGlobals()
      process.env.PATH = old
      await rm(own, { recursive: true, force: true })
    }
  })

  it('chiede il codice e non fa entrare oltre i limiti', async () => {
    const host = await startTableHost({
      projectName: 'Gioco',
      pin: '1234',
      zip: async () => new Uint8Array(),
      onEvent: () => undefined
    })
    const base = `http://127.0.0.1:${host.port}`
    try {
      host.publish(game, views(game))
      expect((await (await fetch(`${base}/api/hello`)).json()).pin).toBe(true)
      const bad = await fetch(`${base}/api/join`, {
        method: 'POST',
        body: '{"name":"A","pin":"0000"}'
      })
      expect(bad.status).toBe(403)
      const ok = await fetch(`${base}/api/join`, {
        method: 'POST',
        body: '{"name":"A","pin":"1234"}'
      })
      const anna = (await ok.json()).person
      expect(anna.name).toBe('A')
      // chi torna con il suo id non ridà il codice
      const back = await fetch(`${base}/api/join`, {
        method: 'POST',
        body: JSON.stringify({ id: anna.id })
      })
      expect(back.status).toBe(200)
      // troppe richieste di fila: rifiutate
      let last = 0
      for (let i = 0; i < 45; i++)
        last = (
          await fetch(`${base}/api/request`, {
            method: 'POST',
            body: JSON.stringify({ id: anna.id, kind: 'action', body: { type: 'flip', id: 'p1' } })
          })
        ).status
      expect(last).toBe(429)
    } finally {
      await host.close()
    }
  })
})
