import { describe, expect, it } from 'vitest'
import { addMemoryRoot } from '../../fs/roots'
import { MemoryFolder } from '../../fs/memory'
import { readFile, writeFile, mkdir } from '../../shims/fs'
import { WebLocalFs } from '../localFs'
import {
  attachProject,
  listProjects,
  manifestForDownload,
  syncProject
} from '../../../shared/sync/engine'
import { MemDrive } from '../../../shared/sync/__tests__/fakes'

const folder = (key: string): string =>
  addMemoryRoot(key, new MemoryFolder(key) as unknown as FileSystemDirectoryHandle)

describe('StellaSync sul disco della versione web', () => {
  it('carica da una cartella e scarica in un’altra con gli stessi file', async () => {
    const a = folder('.sync-a')
    await mkdir(`${a}/templates`, { recursive: true })
    await writeFile(`${a}/.stella.json`, '{"v":1}')
    await writeFile(`${a}/templates/carta.json`, 'T1')
    const drive = new MemDrive()
    const la = new WebLocalFs(a)
    const m = await attachProject(la, drive, 'Harvest')
    const r1 = await syncProject(la, drive, m)
    expect(r1.errors).toEqual([])
    expect(r1.uploaded.sort()).toEqual(['.stella.json', 'templates/carta.json'])

    const b = folder('.sync-b')
    const lb = new WebLocalFs(b)
    const p = (await listProjects(drive))[0]
    await lb.writeManifest(manifestForDownload(p.id, p.name))
    const r2 = await syncProject(lb, drive, (await lb.readManifest())!)
    expect(r2.errors).toEqual([])
    expect(await readFile(`${b}/templates/carta.json`, 'utf8')).toBe('T1')

    // senza cambiamenti nulla da fare; poi una modifica torna indietro
    const r3 = await syncProject(lb, drive, (await lb.readManifest())!)
    expect(r3.uploaded.length + r3.downloaded.length).toBe(0)
    // stessa misura: la modifica si riconosce dall'orario, che deve essere almeno 1 ms dopo
    await new Promise((r) => setTimeout(r, 5))
    await writeFile(`${b}/templates/carta.json`, 'T2')
    await syncProject(lb, drive, (await lb.readManifest())!)
    await syncProject(la, drive, (await la.readManifest())!)
    expect(await readFile(`${a}/templates/carta.json`, 'utf8')).toBe('T2')
  })
})
