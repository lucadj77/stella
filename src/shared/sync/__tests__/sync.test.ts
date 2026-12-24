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
  a.put('assets/logo.png', 'PNG')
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
    expect(b.get('assets/logo.png')).toBe('PNG')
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
    b.files.delete('assets/logo.png')
    r = await syncProject(b, drive, (await b.readManifest())!)
    expect(r.trashedRemote).toEqual(['assets/logo.png'])
    r = await syncProject(a, drive, (await a.readManifest())!)
    expect(r.removedLocal).toEqual(['assets/logo.png'])
    expect(a.files.has('assets/logo.png')).toBe(false)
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
    b.put('assets/logo.png', 'PNG2')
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
      '.stella.json.bak',
      'backup-manuale/2026-12-22/templates/a.json',
      'images/x.png'
    ])
      expect(skipped(p)).toBe(true)
    for (const p of [
      '.stella.json',
      'Farmony.xlsx',
      'templates/export.json',
      'deleted/x.json',
      'assets/fonts/a.ttf',
      'tables/bot/b.bot'
    ])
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
    expect(restored.get('.stella.json')).toBe('{"v":1}')
    expect(restored.get('assets/logo.png')).toBe('PNG')
    // le copie non compaiono fra i progetti
    expect((await listProjects(drive)).map((p) => p.name)).toEqual(['Harvest'])
  })

  it('le cartelle che Stella non usa restano sul computer, salvo allFolders', async () => {
    const { drive, a, b, folder } = await twoComputers()
    a.put('backup-manuale/vecchio/templates/carta.json', 'copia')
    await syncProject(a, drive, (await a.readManifest())!)
    expect(drive.read(folder, 'backup-manuale/vecchio/templates/carta.json')).toBeUndefined()
    await syncProject(a, drive, (await a.readManifest())!, { allFolders: true })
    expect(drive.read(folder, 'backup-manuale/vecchio/templates/carta.json')).toBe('copia')
    // un computer con l'impostazione spenta non la scarica e non la toglie da Drive
    await syncProject(b, drive, (await b.readManifest())!)
    expect(b.files.has('backup-manuale/vecchio/templates/carta.json')).toBe(false)
    expect(drive.read(folder, 'backup-manuale/vecchio/templates/carta.json')).toBe('copia')
    // la copia di sicurezza la prende solo con allFolders
    await makeBackup(drive, folder, 'Harvest', 5, new Date(2027, 1, 1, 9, 0))
    await makeBackup(drive, folder, 'Harvest', 5, new Date(2027, 1, 2, 9, 0), undefined, true)
    const [withAll, without] = await listBackups(drive, folder)
    expect(drive.read(withAll.id, 'backup-manuale/vecchio/templates/carta.json')).toBe('copia')
    expect(drive.read(without.id, 'backup-manuale/vecchio/templates/carta.json')).toBeUndefined()
    expect(drive.read(without.id, 'templates/carta.json')).toBe('T1')
  })

  it('una cartella esclusa tolta da Drive non si cancella sul computer', async () => {
    const { drive, a, folder } = await twoComputers()
    a.put('backup-manuale/x/templates/carta.json', 'copia')
    await syncProject(a, drive, (await a.readManifest())!, { allFolders: true })
    expect(drive.read(folder, 'backup-manuale/x/templates/carta.json')).toBe('copia')
    // su Drive la cartella va nel cestino; il computer sincronizza senza allFolders
    for (const n of drive.nodes.values()) if (n.name === 'backup-manuale') n.trashed = true
    const r = await syncProject(a, drive, (await a.readManifest())!)
    expect(r.removedLocal).toEqual([])
    expect(a.get('backup-manuale/x/templates/carta.json')).toBe('copia')
  })

  it('una copia interrotta non conta, non toglie quelle buone e sparisce alla copia dopo', async () => {
    const { drive, a, folder } = await twoComputers()
    a.put('templates/b.json', 'b')
    await syncProject(a, drive, (await a.readManifest())!)
    await makeBackup(drive, folder, 'Harvest', 2, new Date(2027, 0, 1, 18, 5))
    // la seconda si ferma a metà (rete caduta, comando fermato)
    drive.failOn = 'b.json'
    await expect(
      makeBackup(drive, folder, 'Harvest', 2, new Date(2027, 0, 2, 18, 5))
    ).rejects.toThrow()
    drive.failOn = undefined
    expect((await listBackups(drive, folder)).map((b) => b.name)).toEqual(['2027-01-01 18.05'])
    // la copia dopo, più di un'ora più tardi, toglie quella a metà e tiene le ultime 2 intere
    const seen: Array<[number, number]> = []
    await makeBackup(drive, folder, 'Harvest', 2, new Date(2027, 0, 3, 18, 5), (d, t) =>
      seen.push([d, t])
    )
    expect((await listBackups(drive, folder)).map((b) => b.name)).toEqual([
      '2027-01-03 18.05',
      '2027-01-01 18.05'
    ])
    expect(drive.calls).toContain('trash 2027-01-02 18.05')
    const total = seen[0][1]
    expect(total).toBeGreaterThan(1)
    expect(seen[0]).toEqual([0, total])
    expect(seen[seen.length - 1]).toEqual([total, total])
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
