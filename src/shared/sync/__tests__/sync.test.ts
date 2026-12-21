import { describe, expect, it } from 'vitest'
import {
  attachProject,
  compareProject,
  freeName,
  listProjects,
  manifestForDownload,
  syncProject
} from '../engine'
import { backupDue, listBackups, makeBackup } from '../backups'
import { conflictName, planSync } from '../plan'
import { skipped } from '../types'
import { MemDrive, MemLocal } from './fakes'
import { DEFAULT_SYNC_SETTINGS, SyncService } from '../service'
import type { DriveRemote } from '../drive'

async function twoComputers(): Promise<{
  drive: MemDrive
  a: MemLocal
  b: MemLocal
  folder: string
}> {
  const drive = new MemDrive()
  const a = new MemLocal()
  a.put('.stella.json', '{"v":1}')
  a.put('templates/carta.json', 'T1')
  a.put('images/logo.png', 'PNG')
  const m = await attachProject(a, drive, 'Harvest')
  await syncProject(a, drive, m)
  const b = new MemLocal()
  const projects = await listProjects(drive)
  await syncProject(b, drive, manifestForDownload(projects[0].id, projects[0].name))
  return { drive, a, b, folder: m.folderId }
}

describe('StellaSync', () => {
  it('carica un progetto e lo scarica su un altro computer, senza il file segnale', async () => {
    const { drive, b, folder } = await twoComputers()
    expect(drive.read(folder, '.stellasync')).toContain('StellaSync')
    expect(b.get('templates/carta.json')).toBe('T1')
    expect(b.get('images/logo.png')).toBe('PNG')
    expect(b.files.has('.stellasync')).toBe(false)
    expect(b.manifest?.lastSync).toBeTruthy()
  })

  it('porta le modifiche da un computer all’altro, in tutte e due le direzioni', async () => {
    const { drive, a, b } = await twoComputers()
    a.put('templates/carta.json', 'T2')
    a.put('notes/idea.md', 'nuova')
    let r = await syncProject(a, drive, (await a.readManifest())!)
    expect(r.uploaded.sort()).toEqual(['notes/idea.md', 'templates/carta.json'])
    r = await syncProject(b, drive, (await b.readManifest())!)
    expect(r.downloaded.sort()).toEqual(['notes/idea.md', 'templates/carta.json'])
    expect(b.get('notes/idea.md')).toBe('nuova')
    b.files.delete('images/logo.png')
    r = await syncProject(b, drive, (await b.readManifest())!)
    expect(r.trashedRemote).toEqual(['images/logo.png'])
    r = await syncProject(a, drive, (await a.readManifest())!)
    expect(r.removedLocal).toEqual(['images/logo.png'])
    expect(a.files.has('images/logo.png')).toBe(false)
  })

  it('confronta con Drive senza cambiare niente', async () => {
    const { drive, a, b } = await twoComputers()
    const state = async (x: MemLocal): Promise<string> =>
      compareProject(x, drive, (await x.readManifest())!)
    expect(await state(b)).toBe('same')
    a.put('templates/carta.json', 'T2')
    expect(await state(a)).toBe('local')
    await syncProject(a, drive, (await a.readManifest())!)
    expect(await state(b)).toBe('remote')
    expect(b.get('templates/carta.json')).toBe('T1')
    b.put('images/logo.png', 'PNG2')
    expect(await state(b)).toBe('both')
  })

  it('senza cambiamenti non trasferisce nulla e non ricalcola le impronte', async () => {
    const { drive, a } = await twoComputers()
    const before = drive.calls.length
    a.hashes = 0
    const r = await syncProject(a, drive, (await a.readManifest())!)
    expect(r.uploaded.length + r.downloaded.length).toBe(0)
    expect(drive.calls.length).toBe(before)
    expect(a.hashes).toBe(0)
  })

  it('in conflitto tiene la versione del computer e salva accanto quella di Drive', async () => {
    const { drive, a, b, folder } = await twoComputers()
    b.put('templates/carta.json', 'da B')
    await syncProject(b, drive, (await b.readManifest())!)
    a.put('templates/carta.json', 'da A')
    const r = await syncProject(a, drive, (await a.readManifest())!)
    expect(r.conflicts).toHaveLength(1)
    const [file, copy] = r.conflicts[0]
    expect(file).toBe('templates/carta.json')
    expect(copy).toMatch(/^templates\/carta \(Drive \d{4}-\d\d-\d\d \d\d\.\d\d\)\.json$/)
    expect(a.get(copy)).toBe('da B')
    expect(drive.read(folder, 'templates/carta.json')).toBe('da A')
  })

  it('un errore su un file non blocca gli altri e il file si riprova dopo', async () => {
    const { drive, a, b } = await twoComputers()
    a.put('templates/carta.json', 'T2')
    a.put('notes/x.md', 'x')
    drive.failOn = 'x.md'
    let r = await syncProject(a, drive, (await a.readManifest())!)
    expect(r.errors.map((e) => e[0])).toEqual(['notes/x.md'])
    expect(r.uploaded).toEqual(['templates/carta.json'])
    drive.failOn = undefined
    r = await syncProject(a, drive, (await a.readManifest())!)
    expect(r.uploaded).toEqual(['notes/x.md'])
    await syncProject(b, drive, (await b.readManifest())!)
    expect(b.get('notes/x.md')).toBe('x')
  })

  it('cancellato da una parte e cambiato dall’altra: vince la modifica', () => {
    const base = { 'a.txt': { md5: 'm1', size: 1, mtime: 1, id: 'r1' } }
    const remote = [{ id: 'r1', path: 'a.txt', md5: 'm2', size: 1, modified: '' }]
    expect(planSync(new Map(), base, remote)).toEqual([
      { kind: 'download', path: 'a.txt', id: 'r1' }
    ])
    const local = new Map([['a.txt', { md5: 'm3', size: 1, mtime: 2 }]])
    expect(planSync(local, base, [])).toEqual([{ kind: 'upload', path: 'a.txt' }])
  })

  it('lascia fuori registri, esportazioni e file temporanei', () => {
    for (const p of [
      '.stella-sync.json',
      '.stellasync',
      'export/x.pdf',
      'a/.DS_Store',
      'x.tmp',
      '.stella.json.bak'
    ])
      expect(skipped(p)).toBe(true)
    for (const p of ['.stella.json', 'templates/export.json', 'deleted/x.json'])
      expect(skipped(p)).toBe(false)
  })

  it('nomi', () => {
    expect(freeName('Harvest', ['harvest', 'Harvest 2'])).toBe('Harvest 3')
    expect(conflictName('a/b.c.png', new Date(2026, 0, 2, 3, 4))).toBe(
      'a/b.c (Drive 2026-01-02 03.04).png'
    )
    expect(conflictName('LEGGIMI', new Date(2026, 0, 2, 3, 4))).toBe(
      'LEGGIMI (Drive 2026-01-02 03.04)'
    )
  })

  it('un secondo progetto con lo stesso nome prende un nome libero', async () => {
    const { drive } = await twoComputers()
    const c = new MemLocal()
    c.put('.stella.json', '{}')
    const m = await attachProject(c, drive, 'Harvest')
    expect(m.name).toBe('Harvest 2')
    expect((await listProjects(drive)).map((p) => p.name)).toEqual(['Harvest', 'Harvest 2'])
  })
})

describe('copie di sicurezza', () => {
  it('la prima sincronizzazione del giorno o della settimana', () => {
    const now = new Date(2026, 11, 15, 9)
    expect(backupDue(undefined, 'day', now)).toBe(true)
    expect(backupDue(new Date(2026, 11, 15, 1).toISOString(), 'day', now)).toBe(false)
    expect(backupDue(new Date(2026, 11, 14, 23).toISOString(), 'day', now)).toBe(true)
    expect(backupDue(new Date(2026, 11, 10).toISOString(), 'week', now)).toBe(false)
    expect(backupDue(new Date(2026, 11, 8).toISOString(), 'week', now)).toBe(true)
    expect(backupDue(undefined, 'off', now)).toBe(false)
  })

  it('copia il progetto su Drive, tiene le ultime N e si scarica come nuovo progetto', async () => {
    const { drive, a, folder } = await twoComputers()
    for (let d = 1; d <= 4; d++) {
      a.put('templates/carta.json', `giorno ${d}`)
      await syncProject(a, drive, (await a.readManifest())!)
      await makeBackup(drive, folder, 'Harvest', 3, new Date(2026, 11, d, 18, 5))
    }
    const list = await listBackups(drive, folder)
    expect(list.map((b) => b.name)).toEqual([
      '2026-12-04 18.05',
      '2026-12-03 18.05',
      '2026-12-02 18.05'
    ])
    const restored = new MemLocal()
    await syncProject(restored, drive, manifestForDownload(list[2].id, 'Harvest (copia)'))
    expect(restored.get('templates/carta.json')).toBe('giorno 2')
    expect(restored.get('images/logo.png')).toBe('PNG')
    // le copie non compaiono fra i progetti
    expect((await listProjects(drive)).map((p) => p.name)).toEqual(['Harvest'])
  })
})

describe('SyncService e il blocco fra processi', () => {
  const host = (
    drive: MemDrive,
    local: MemLocal,
    log: string[]
  ): ConstructorParameters<typeof SyncService>[0] => ({
    remote: () => drive as unknown as DriveRemote,
    local: () => local,
    settings: async () => ({ ...DEFAULT_SYNC_SETTINGS, backups: 'off' }),
    account: async () => undefined,
    emptyFolder: async () => 'x',
    dropManifest: async () => undefined,
    lock: async (folder) => {
      log.push(`lock ${folder}`)
      return async () => {
        log.push(`unlock ${folder}`)
      }
    }
  })

  it('prende il blocco prima di sincronizzare e lo lascia dopo', async () => {
    const { drive, a } = await twoComputers()
    a.put('notes/n.md', 'x')
    const log: string[] = []
    const r = await new SyncService(host(drive, a, log)).run('/p')
    expect(r.uploaded).toBe(1)
    expect(log).toEqual(['lock /p', 'unlock /p'])
  })

  it('lascia il blocco anche quando la sincronizzazione non parte', async () => {
    const drive = new MemDrive()
    const log: string[] = []
    const e = await new SyncService(host(drive, new MemLocal(), log)).run('/p').catch((x) => x)
    expect(String(e)).toContain('sync.notSynced')
    expect(log).toEqual(['lock /p', 'unlock /p'])
  })
})
