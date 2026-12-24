import { mkdtemp, readFile, rm, writeFile } from 'fs/promises'
import { existsSync } from 'fs'
import { hostname, tmpdir } from 'os'
import { join } from 'path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { lockSync, releaseHeldSyncLocks } from '../lock'
import { SYNC_LOCK_FILE } from '../../../shared/sync/types'
import { MessageError } from '../../../shared/messages'

let folder: string
beforeEach(async () => {
  folder = await mkdtemp(join(tmpdir(), 'stella-lock-'))
})
afterEach(async () => {
  await rm(folder, { recursive: true, force: true })
})

describe('blocco della sincronizzazione fra processi', () => {
  it('lo prende, lo scrive e lo toglie', async () => {
    const unlock = await lockSync(folder)
    const info = JSON.parse(await readFile(join(folder, SYNC_LOCK_FILE), 'utf8'))
    expect(info.pid).toBe(process.pid)
    await unlock()
    expect(existsSync(join(folder, SYNC_LOCK_FILE))).toBe(false)
  })

  it('chi arriva dopo aspetta e prende il blocco quando si libera', async () => {
    const unlock = await lockSync(folder)
    setTimeout(() => void unlock(), 300)
    const second = await lockSync(folder, 5000)
    await second()
  })

  it('se chi sincronizza non finisce, rinuncia con un messaggio', async () => {
    const unlock = await lockSync(folder)
    const e = await lockSync(folder, 200).catch((x) => x)
    expect(e).toBeInstanceOf(MessageError)
    expect((e as MessageError).message).toContain('sync.busy')
    await unlock()
  })

  it('un blocco lasciato da un processo che non c’è più non conta', async () => {
    // un pid che non esiste
    await writeFile(
      join(folder, SYNC_LOCK_FILE),
      JSON.stringify({ pid: 2 ** 22 + 12345, host: hostname(), at: Date.now() })
    )
    const unlock = await lockSync(folder, 200)
    await unlock()
  })

  it('un blocco fermo da tanto non conta anche se il suo pid esiste (pid riusato)', async () => {
    await writeFile(
      join(folder, SYNC_LOCK_FILE),
      JSON.stringify({ pid: process.pid, host: hostname(), at: Date.now() - 10 * 60 * 1000 })
    )
    const unlock = await lockSync(folder, 200)
    await unlock()
  })

  it('se il processo viene fermato toglie il proprio blocco', async () => {
    await lockSync(folder)
    releaseHeldSyncLocks()
    expect(existsSync(join(folder, SYNC_LOCK_FILE))).toBe(false)
  })

  it('non toglie il blocco di un altro', async () => {
    const unlock = await lockSync(folder)
    const other = { pid: process.pid + 1, host: 'altro', at: Date.now() }
    await writeFile(join(folder, SYNC_LOCK_FILE), JSON.stringify(other))
    await unlock()
    expect(JSON.parse(await readFile(join(folder, SYNC_LOCK_FILE), 'utf8')).host).toBe('altro')
  })
})
