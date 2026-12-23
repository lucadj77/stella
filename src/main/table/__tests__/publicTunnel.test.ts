import { describe, expect, it } from 'vitest'
import {
  SSH_TUNNEL_URL,
  dnsPublished,
  openPublicTunnel,
  type Published,
  type Tunnel
} from '../tunnel'

/** Un finto cloudflared: ogni link apre un tunnel; answers dice cosa risponde il DNS */
interface Fake {
  opened: string[]
  closed: string[]
  exits: (() => void)[]
  open: (onExit: () => void) => Promise<Tunnel>
  check: (url: string) => Promise<Published>
  sleep: () => Promise<void>
}

function fake(answers: Record<string, Published[]>): Fake {
  const opened: string[] = []
  const closed: string[] = []
  const exits: (() => void)[] = []
  const open = async (onExit: () => void): Promise<Tunnel> => {
    const url = `https://t${opened.length + 1}.trycloudflare.com`
    opened.push(url)
    exits.push(onExit)
    return { url, close: () => closed.push(url) }
  }
  const check = async (url: string): Promise<Published> => {
    const list = answers[url] ?? []
    return list.length > 1 ? list.shift()! : (list[0] ?? 'no')
  }
  return { opened, closed, exits, open, check, sleep: async () => undefined }
}

describe('link pubblico', () => {
  it('aspetta che il nome sia pubblicato', async () => {
    const f = fake({ 'https://t1.trycloudflare.com': ['no', 'no', 'yes'] })
    const t = await openPublicTunnel(1, '', { ...f, everyMs: 1, waitMs: 100 })
    expect(t.url).toBe('https://t1.trycloudflare.com')
    expect(f.opened).toHaveLength(1)
  })

  it('se tarda chiede un altro link e tiene il primo che arriva', async () => {
    const f = fake({ 'https://t2.trycloudflare.com': ['yes'] })
    const steps: number[] = []
    const t = await openPublicTunnel(1, '', {
      ...f,
      everyMs: 1,
      waitMs: 3,
      onStatus: (n) => steps.push(n)
    })
    expect(t.url).toBe('https://t2.trycloudflare.com')
    expect(steps).toEqual([1, 2])
    expect(f.closed).toEqual(['https://t1.trycloudflare.com'])
  })

  it('un link precedente arrivato in ritardo vince', async () => {
    const f = fake({ 'https://t1.trycloudflare.com': ['no', 'no', 'no', 'no', 'no', 'yes'] })
    const t = await openPublicTunnel(1, '', { ...f, everyMs: 1, waitMs: 3 })
    expect(t.url).toBe('https://t1.trycloudflare.com')
    expect(f.closed).toEqual(['https://t2.trycloudflare.com'])
  })

  it('finiti i tentativi continua ad aspettare i link già chiesti', async () => {
    const f = fake({ 'https://t1.trycloudflare.com': [...Array(20).fill('no'), 'yes'] })
    const steps: string[] = []
    const t = await openPublicTunnel(1, '', {
      ...f,
      attempts: 2,
      everyMs: 1,
      waitMs: 2,
      onStatus: (n, slow) => steps.push(`${n}${slow ? ' slow' : ''}`)
    })
    expect(t.url).toBe('https://t1.trycloudflare.com')
    expect(f.opened).toHaveLength(2)
    expect(steps).toEqual(['1', '2', '2 slow'])
  })

  it('dopo il tempo massimo dice che Cloudflare non ha pubblicato e chiude tutto', async () => {
    const f = fake({})
    await expect(
      openPublicTunnel(1, '', { ...f, attempts: 2, everyMs: 1, waitMs: 2, maxMs: 10 })
    ).rejects.toThrow('cloudflared-unpublished')
    expect(f.opened).toHaveLength(2)
    expect(f.closed.sort()).toEqual(f.opened.sort())
  })

  it('se il DNS non risponde mai dà il link come prima', async () => {
    const f = fake({ 'https://t1.trycloudflare.com': ['unknown'] })
    const t = await openPublicTunnel(1, '', { ...f, everyMs: 1, waitMs: 100 })
    expect(t.url).toBe('https://t1.trycloudflare.com')
  })

  it('si ferma se la partita si chiude', async () => {
    const f = fake({})
    let stop = false
    const p = openPublicTunnel(1, '', {
      ...f,
      everyMs: 1,
      waitMs: 100,
      sleep: async () => {
        stop = true
      },
      cancelled: () => stop
    })
    await expect(p).rejects.toThrow('cloudflared-cancelled')
    expect(f.closed).toEqual(f.opened)
  })

  it('avvisa se il link già dato si chiude', async () => {
    const f = fake({ 'https://t1.trycloudflare.com': ['yes'] })
    let exited = 0
    await openPublicTunnel(1, '', { ...f, onExit: () => exited++ })
    f.exits[0]()
    expect(exited).toBe(1)
  })

  it('legge la risposta del DNS su HTTPS', async () => {
    const answer = (body: unknown, ok = true): typeof fetch =>
      (async () => ({ ok, json: async () => body })) as unknown as typeof fetch
    const url = 'https://a-b.trycloudflare.com'
    expect(await dnsPublished(url, answer({ Status: 0, Answer: [{ data: '1.2.3.4' }] }))).toBe(
      'yes'
    )
    expect(await dnsPublished(url, answer({ Status: 3 }))).toBe('no')
    expect(await dnsPublished(url, answer({ Status: 2 }))).toBe('unknown')
    expect(await dnsPublished(url, answer({}, false))).toBe('unknown')
    const broken = (async () => {
      throw new Error('offline')
    }) as unknown as typeof fetch
    expect(await dnsPublished(url, broken)).toBe('unknown')
  })
})

describe('riserva localhost.run', () => {
  it('se Cloudflare tarda usa la riserva e chiude i link di Cloudflare', async () => {
    const f = fake({})
    const t = await openPublicTunnel(1, '', {
      ...f,
      everyMs: 1,
      waitMs: 100,
      fallbackAfterMs: 3,
      fallback: async () => ({ url: 'https://abc.lhr.life', close: () => undefined })
    })
    expect(t.url).toBe('https://abc.lhr.life')
    expect(f.closed).toEqual(f.opened)
  })

  it('se la riserva non va continua ad aspettare Cloudflare', async () => {
    const f = fake({ 'https://t1.trycloudflare.com': [...Array(6).fill('no'), 'yes'] })
    const t = await openPublicTunnel(1, '', {
      ...f,
      everyMs: 1,
      waitMs: 100,
      fallbackAfterMs: 2,
      fallback: async () => {
        throw new Error('ssh-missing')
      }
    })
    expect(t.url).toBe('https://t1.trycloudflare.com')
  })

  it('passa il nuovo indirizzo della riserva', async () => {
    const f = fake({})
    let change: (url: string) => void = () => undefined
    const seen: string[] = []
    await openPublicTunnel(1, '', {
      ...f,
      everyMs: 1,
      fallbackAfterMs: 1,
      onUrl: (u) => seen.push(u),
      fallback: async (_exit, onUrl) => {
        change = onUrl
        return { url: 'https://a.lhr.life', close: () => undefined }
      }
    })
    change('https://b.lhr.life')
    expect(seen).toEqual(['https://b.lhr.life'])
  })

  it('riconosce l’indirizzo di localhost.run', () => {
    const line =
      'a7d56e622f432e.app.lhr.life tunneled with tls termination, https://a7d56e622f432e.app.lhr.life'
    expect(SSH_TUNNEL_URL.exec(line)?.[1]).toBe('a7d56e622f432e.app.lhr.life')
    expect(SSH_TUNNEL_URL.exec('abc123.lhr.life is being slowed')?.[1]).toBe('abc123.lhr.life')
    expect(SSH_TUNNEL_URL.exec('see https://admin.localhost.run/')).toBeNull()
  })
})
