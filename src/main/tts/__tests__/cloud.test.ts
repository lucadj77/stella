import { createHmac } from 'crypto'
import { mkdtemp, mkdir, readFile, writeFile } from 'fs/promises'
import { createServer, type Server } from 'net'
import { tmpdir } from 'os'
import { join } from 'path'
import { afterEach, describe, expect, it } from 'vitest'
import { signRequest, verifyReply, TtsClient, TtsError } from '../automation'
import { cloudFolderName, unusedCloudFiles, uploadToCloud } from '../cloud'

const KEY = Buffer.alloc(32, 7)
const hmac = (text: string): string => createHmac('sha256', KEY).update(text).digest('hex')

interface Fake {
  server: Server
  folders: string[]
  files: { id: string; name: string; url: string; size: number; folder: string; revision: string }[]
  calls: string[]
}

/** Un finto Tabletop Simulator: controlla le firme e risponde come il gioco */
async function fakeTts(home: string): Promise<Fake> {
  const fake: Fake = { server: createServer(), folders: ['Altro'], files: [], calls: [] }
  let n = 0
  const ops = new Map<string, unknown>()
  const run = (command: string, a: Record<string, unknown>): unknown => {
    fake.calls.push(command)
    if (command === 'cloud.list')
      return {
        files: fake.files.filter((f) => a.folder === undefined || f.folder === a.folder),
        folders: fake.folders,
        nextOffset: null
      }
    if (command === 'cloud.folder-create') {
      const path = a.parent ? `${a.parent}/${a.name}` : String(a.name)
      if (/-/.test(String(a.name))) throw new Error('Invalid logical cloud folder path.')
      fake.folders.push(path)
      return { folder: path, completion: 'saved' }
    }
    if (command === 'cloud.upload') {
      n += 1
      const name = String(a.path).split('/').pop() as string
      const url = `https://steamusercontent-a.akamaihd.net/ugc/${n}/X${n}/`
      fake.files.push({
        id: `X${n}_${name}`,
        name,
        url,
        size: 10,
        folder: String(a.folder),
        revision: `r${n}`
      })
      return { completion: 'uploaded', url, folder: a.folder, name }
    }
    if (command === 'cloud.delete') {
      fake.files = fake.files.filter((f) => f.id !== a.id)
      return { completion: 'deleted' }
    }
    throw new Error('unknown ' + command)
  }
  fake.server.on('connection', (socket) => {
    let data = ''
    socket.on('data', (chunk) => {
      data += chunk.toString()
      if (!data.includes('\n')) return
      const line = data.split('\n')[0]
      const m = /,"mac":"([0-9a-f]{64})"\}$/.exec(line)
      const unsigned = m ? line.slice(0, m.index) + '}' : ''
      if (!m || hmac(unsigned) !== m[1]) {
        socket.end('{"version":1,"ok":false,"error":{"code":"unauthorized","message":"bad mac"}}\n')
        return
      }
      const req = JSON.parse(line)
      let result: unknown
      if (req.method === 'hello') result = { instanceId: 'i'.repeat(32) }
      else if (req.method === 'invoke') {
        try {
          const value = run(req.command, req.arguments)
          ops.set(req.operationId, {
            operationId: req.operationId,
            state: 'succeeded',
            result: value,
            error: null
          })
        } catch (e) {
          ops.set(req.operationId, {
            operationId: req.operationId,
            state: 'failed',
            result: null,
            error: { code: 'invalid_arguments', message: (e as Error).message }
          })
        }
        // la prima risposta dice solo che l'operazione è in coda
        result = { operationId: req.operationId, state: 'queued', result: null, error: null }
      } else if (req.method === 'poll') result = ops.get(req.operationId)
      const body = JSON.stringify({ version: 1, ok: true, result })
      const proof = hmac('server' + req.nonce + body)
      socket.end(body.slice(0, -1) + `,"proof":"${proof}"}\n`)
    })
  })
  await new Promise<void>((r) => fake.server.listen(0, '127.0.0.1', r))
  const port = (fake.server.address() as { port: number }).port
  await mkdir(join(home, '.tts'), { recursive: true })
  await writeFile(
    join(home, '.tts', 'automation.json'),
    JSON.stringify({ version: 1, port, token: KEY.toString('hex') })
  )
  return fake
}

let fake: Fake | null = null
afterEach(() => {
  fake?.server.close()
  fake = null
})

describe('API locale di Tabletop Simulator', () => {
  it('firma le richieste e controlla le risposte', () => {
    const { line, nonce } = signRequest(
      KEY,
      { method: 'hello', instanceId: null },
      'a'.repeat(32),
      5
    )
    expect(line).toBe(
      `{"version":1,"method":"hello","instanceId":null,"nonce":"${'a'.repeat(32)}","timestamp":5,"mac":"${hmac(
        `{"version":1,"method":"hello","instanceId":null,"nonce":"${'a'.repeat(32)}","timestamp":5}`
      )}"}`
    )
    const body = '{"version":1,"ok":true,"result":{}}'
    const reply = body.slice(0, -1) + `,"proof":"${hmac('server' + nonce + body)}"}`
    expect(verifyReply(KEY, nonce, reply + '\n')).toBe(true)
    expect(verifyReply(KEY, 'b'.repeat(32), reply)).toBe(false)
    expect(verifyReply(KEY, nonce, body)).toBe(false)
  })

  it('senza gioco aperto dice che non è installato o non risponde', async () => {
    const home = await mkdtemp(join(tmpdir(), 'tts-'))
    await expect(TtsClient.open(home)).rejects.toMatchObject({ code: 'not_installed' })
    await mkdir(join(home, '.tts'))
    await writeFile(
      join(home, '.tts', 'automation.json'),
      JSON.stringify({ port: 1, token: KEY.toString('hex') })
    )
    await expect(TtsClient.open(home)).rejects.toBeInstanceOf(TtsError)
  })

  it('nomi di cartella accettati dal Cloud Manager', () => {
    expect(cloudFolderName('Stella-prova')).toBe('Stella prova')
    expect(cloudFolderName('  Città / mia  ')).toBe('Città mia')
    expect(cloudFolderName('---')).toBe('Progetto')
  })
})

describe('caricamento su Steam Cloud', () => {
  it('carica una volta sola, riscrive i JSON e sostituisce i file cambiati', async () => {
    const home = await mkdtemp(join(tmpdir(), 'tts-'))
    const project = await mkdtemp(join(tmpdir(), 'prj-'))
    fake = await fakeTts(home)
    const img = join(project, 'export', 'tts', 'images')
    await mkdir(img, { recursive: true })
    await writeFile(join(img, 'a.png'), 'A')
    await writeFile(join(img, 'back.png'), 'B')
    await writeFile(join(img, 'back2.png'), 'B')
    const json = join(project, 'export', 'tts', 'Set.json')
    const object = {
      ObjectStates: [
        {
          CustomDeck: {
            '1': {
              FaceURL: 'file:///' + join(img, 'a.png'),
              BackURL: 'file:///' + join(img, 'back.png')
            }
          }
        },
        { CustomImage: { ImageURL: 'file:///' + join(img, 'back2.png') } }
      ]
    }
    await writeFile(json, JSON.stringify(object))
    const base = {
      home,
      projectFolder: project,
      project: 'Il mio-gioco',
      jsonFiles: [json],
      replace: true,
      onTotal: () => undefined,
      onStep: () => undefined
    }

    const r1 = await uploadToCloud(base)
    // back.png e back2.png sono uguali: un solo caricamento
    expect(r1).toMatchObject({ uploaded: 2, reused: 0, deleted: 0 })
    expect(fake.folders).toContain('Stella/Il mio gioco')
    const written = JSON.parse(await readFile(json, 'utf8'))
    expect(written.ObjectStates[0].CustomDeck['1'].FaceURL).toMatch(/^https:\/\/steamusercontent/)
    expect(written.ObjectStates[1].CustomImage.ImageURL).toBe(
      written.ObjectStates[0].CustomDeck['1'].BackURL
    )

    // stessa esportazione: niente da caricare
    await writeFile(json, JSON.stringify(object))
    expect(await uploadToCloud(base)).toMatchObject({ uploaded: 0, reused: 2, deleted: 0 })

    // a.png cambia: si carica la nuova e si cancella la vecchia
    await writeFile(join(img, 'a.png'), 'A2')
    await writeFile(json, JSON.stringify(object))
    expect(await uploadToCloud(base)).toMatchObject({ uploaded: 1, reused: 1, deleted: 1 })
    expect(fake.files).toHaveLength(2)

    // con "tieni i vecchi file" la versione vecchia resta, e la pulizia la trova
    await writeFile(join(img, 'a.png'), 'A3')
    await writeFile(json, JSON.stringify(object))
    expect(await uploadToCloud({ ...base, replace: false })).toMatchObject({
      uploaded: 1,
      deleted: 0
    })
    const unused = await unusedCloudFiles(home, project, 'Il mio-gioco')
    expect(unused.map((f) => f.name)).toEqual(['a.png'])
  })
})
