import { describe, expect, it, vi } from 'vitest'
import { DriveRemote } from '../drive'

// Client Drive con un fetch finto: ripetizioni, caricamento a più parti, albero delle cartelle

function fake(routes: Array<(url: string, init: RequestInit) => Response | undefined>): {
  fetch: typeof fetch
  calls: Array<{ url: string; init: RequestInit }>
} {
  const calls: Array<{ url: string; init: RequestInit }> = []
  const f = (async (input: RequestInfo | URL, init: RequestInit = {}) => {
    const url = String(input)
    calls.push({ url, init })
    for (const r of routes) {
      const res = r(url, init)
      if (res) return res
    }
    return new Response('{}', { status: 404 })
  }) as typeof fetch
  return { fetch: f, calls }
}

const json = (d: unknown, status = 200): Response =>
  new Response(JSON.stringify(d), { status, headers: { 'Content-Type': 'application/json' } })

describe('DriveRemote', () => {
  it('ripete dopo un 429 e manda il token', async () => {
    let n = 0
    const { fetch, calls } = fake([
      (url) =>
        url.includes('/about')
          ? n++
            ? json({ user: { emailAddress: 'a@b.c', displayName: 'A' } })
            : json({}, 429)
          : undefined
    ])
    const d = new DriveRemote({ token: async () => 'TOK', fetch, sleep: async () => undefined })
    expect(await d.about()).toEqual({ email: 'a@b.c', name: 'A' })
    expect(calls).toHaveLength(2)
    expect(new Headers(calls[0].init.headers).get('Authorization')).toBe('Bearer TOK')
  })

  it('una richiesta senza risposta si interrompe e si ripete', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    try {
      let n = 0
      const fetch = ((_url: string, init: RequestInit) =>
        n++
          ? Promise.resolve(json({ user: { emailAddress: 'a@b.c', displayName: 'A' } }))
          : new Promise((_, reject) =>
              init.signal!.addEventListener('abort', () => reject(init.signal!.reason))
            )) as unknown as typeof globalThis.fetch
      const d = new DriveRemote({ token: async () => 'T', fetch, sleep: async () => undefined })
      const answer = d.about()
      await vi.advanceTimersByTimeAsync(60_000)
      expect(await answer).toEqual({ email: 'a@b.c', name: 'A' })
      expect(n).toBe(2)
    } finally {
      vi.useRealTimers()
    }
  })

  it('con un 401 dimentica il token e riprova una volta sola', async () => {
    let tok = 'OLD'
    const { fetch, calls } = fake([
      (url, init) =>
        url.includes('/about')
          ? new Headers(init?.headers).get('Authorization') === 'Bearer NEW'
            ? json({ user: { emailAddress: 'a@b.c', displayName: 'A' } })
            : json({ error: { message: 'Invalid Credentials' } }, 401)
          : undefined
    ])
    const d = new DriveRemote({
      token: async () => tok,
      invalidate: () => (tok = 'NEW'),
      fetch,
      sleep: async () => undefined
    })
    expect(await d.about()).toEqual({ email: 'a@b.c', name: 'A' })
    expect(calls).toHaveLength(2)
    tok = 'OLD'
    const d2 = new DriveRemote({ token: async () => 'OLD', invalidate: () => undefined, fetch })
    await expect(d2.about()).rejects.toThrow('Google Drive 401')
  })

  it('non ripete un errore vero e ne riporta il messaggio', async () => {
    const { fetch, calls } = fake([() => json({ error: { message: 'File not found' } }, 404)])
    const d = new DriveRemote({ token: async () => 'T', fetch, sleep: async () => undefined })
    await expect(d.download('x')).rejects.toThrow('Google Drive 404: File not found')
    expect(calls).toHaveLength(1)
  })

  it('legge l’albero di una cartella, senza i documenti Google', async () => {
    const { fetch } = fake([
      (url) => {
        const q = new URL(url).searchParams.get('q') ?? ''
        if (q.startsWith("'P' in parents"))
          return json({
            files: [
              {
                id: 'f1',
                name: '.stella.json',
                mimeType: 'application/json',
                md5Checksum: 'm1',
                size: '3',
                modifiedTime: 't'
              },
              {
                id: 'd1',
                name: 'templates',
                mimeType: 'application/vnd.google-apps.folder',
                modifiedTime: 't'
              },
              {
                id: 'g1',
                name: 'Doc',
                mimeType: 'application/vnd.google-apps.document',
                modifiedTime: 't'
              }
            ]
          })
        if (q.startsWith("'d1' in parents"))
          return json({
            files: [
              {
                id: 'f2',
                name: 'carta.json',
                mimeType: 'application/json',
                md5Checksum: 'm2',
                size: '5',
                modifiedTime: 't'
              }
            ]
          })
        return undefined
      }
    ])
    const d = new DriveRemote({ token: async () => 'T', fetch })
    const tree = await d.tree('P')
    expect(tree.folders).toEqual({ templates: 'd1' })
    expect(tree.files.map((f) => [f.path, f.md5, f.size])).toEqual([
      ['.stella.json', 'm1', 3],
      ['templates/carta.json', 'm2', 5]
    ])
  })

  it('carica un file nuovo a più parti e ne aggiorna uno esistente', async () => {
    const { fetch, calls } = fake([
      (url, init) =>
        url.includes('/upload/drive/v3/files')
          ? json({
              id: init.method === 'PATCH' ? 'old' : 'new',
              name: 'a.txt',
              md5Checksum: 'mm',
              size: '2',
              modifiedTime: 't'
            })
          : undefined
    ])
    const d = new DriveRemote({ token: async () => 'T', fetch })
    const created = await d.upload('P', 'a.txt', new TextEncoder().encode('hi'))
    expect(created.id).toBe('new')
    const body = new TextDecoder().decode(calls[0].init.body as Uint8Array)
    expect(body).toContain('"parents":["P"]')
    expect(body).toContain('\r\n\r\nhi\r\n')
    expect(calls[0].url).toContain('uploadType=multipart')
    const updated = await d.upload('P', 'a.txt', new TextEncoder().encode('ho'), 'old')
    expect(updated.id).toBe('old')
    expect(calls[1].init.method).toBe('PATCH')
    expect(calls[1].url).toContain('/files/old?')
  })
})
