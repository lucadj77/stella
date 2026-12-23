import { mkdir, mkdtemp, readFile, rm, writeFile } from 'fs/promises'
import { tmpdir } from 'os'
import { join } from 'path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import JSZip from 'jszip'
import {
  assetFilePath,
  imagesDir,
  listSharedAssets,
  readSharedSources,
  setComputerFolders,
  setProjectShared,
  sharedPathOf
} from '../sharedFolders'
import { loadProject } from '../load'
import { buildProjectZip } from '../projectZip'
import { createBackup, restoreBackup } from '../backup'
import { readAssetFiles, writeAssetFiles } from '../packageFiles'
import { writeImages } from '../../library/images'

let root: string
let project: string
let base: string

const template = JSON.stringify({
  name: 'Carta',
  width: 63,
  height: 88,
  front: [
    { type: 'image', name: 'arma', src: 'spada' },
    { type: 'image', name: 'difesa', src: 'scudo' }
  ],
  back: []
})

beforeEach(async () => {
  root = await mkdtemp(join(tmpdir(), 'stella-shared-'))
  project = join(root, 'gioco')
  base = join(root, 'comuni')
  await mkdir(join(project, 'templates'), { recursive: true })
  await mkdir(join(project, 'assets', 'images'), { recursive: true })
  await mkdir(join(base, 'armi'), { recursive: true })
  await writeFile(
    join(project, 'stella.json'),
    JSON.stringify({
      name: 'Gioco',
      formatVersion: 1,
      dataFile: 'data/cards.csv',
      sets: [],
      sharedFolders: ['Base']
    })
  )
  await writeFile(join(project, 'templates', 'carta.json'), template)
  await writeFile(join(project, 'assets', 'images', 'scudo.png'), 'proprio')
  await writeFile(join(base, 'armi', 'spada.png'), 'condivisa')
  await writeFile(join(base, 'armi', 'arco.png'), 'non usata')
  await writeFile(join(base, 'scudo.png'), 'coperta')
  await writeFile(
    join(base, 'sources.json'),
    JSON.stringify({
      'armi/spada.png': {
        kind: 'icon',
        source: 'x',
        id: 'spada',
        title: 'Spada',
        license: 'CC0-1.0',
        imported: '2026-12-22'
      }
    })
  )
  setComputerFolders({ Base: base })
  setProjectShared(project, ['Base'])
})

afterEach(async () => {
  setComputerFolders({})
  await rm(root, { recursive: true, force: true })
})

describe('cartelle condivise sul disco', () => {
  it('elenca i file con il prefisso e dice quali mancano', async () => {
    const l = await listSharedAssets(project, ['Base', 'Altra'])
    expect(l.assets).toEqual(['@Base/armi/arco.png', '@Base/armi/spada.png', '@Base/scudo.png'])
    expect(l.missing).toEqual(['Altra'])
  })

  it('il progetto le vede tra gli asset, con le licenze', async () => {
    const p = await loadProject(project)
    expect(p.assets).toContain('@Base/armi/spada.png')
    expect(p.assets).toContain('images/scudo.png')
    expect(p.sources['@Base/armi/spada.png']?.title).toBe('Spada')
    expect(await readSharedSources(project, ['Base'])).toHaveProperty(['@Base/armi/spada.png'])
  })

  it('trova il file sul disco e non esce dalla cartella', async () => {
    expect(await assetFilePath(project, '@Base/armi/spada.png')).toBe(
      join(base, 'armi', 'spada.png')
    )
    expect(await assetFilePath(project, 'images/scudo.png')).toBe(
      join(project, 'assets', 'images', 'scudo.png')
    )
    expect(await assetFilePath(project, '@Base/../gioco/stella.json')).toBeNull()
    expect(await assetFilePath(project, '@Altra/a.png')).toBeNull()
  })

  it('senza la cartella sul computer vale la copia dentro il progetto', async () => {
    setComputerFolders({})
    await mkdir(join(project, 'shared', 'Base', 'armi'), { recursive: true })
    await writeFile(join(project, 'shared', 'Base', 'armi', 'spada.png'), 'copia')
    const l = await listSharedAssets(project, ['Base'])
    expect(l.assets).toEqual(['@Base/armi/spada.png'])
    expect(l.embedded).toEqual(['Base'])
    expect(await assetFilePath(project, '@Base/armi/spada.png')).toBe(
      join(project, 'shared', 'Base', 'armi', 'spada.png')
    )
  })

  it('un file trascinato da una cartella condivisa non si copia', async () => {
    expect(await sharedPathOf(project, join(base, 'armi', 'spada.png'))).toBe(
      '@Base/armi/spada.png'
    )
    expect(await sharedPathOf(project, join(root, 'altro.png'))).toBeNull()
    const paths = await writeImages(
      project,
      [
        { name: 'spada.png', data: new Uint8Array([1]) },
        { name: 'nuova.png', data: new Uint8Array([2]) }
      ],
      undefined,
      [join(base, 'armi', 'spada.png'), null]
    )
    expect(paths).toEqual(['@Base/armi/spada.png', 'images/nuova.png'])
  })

  it('le immagini nuove possono andare in una cartella condivisa', async () => {
    expect(await imagesDir(project, '@Base/eroi')).toEqual({
      dir: join(base, 'eroi'),
      prefix: '@Base/eroi/'
    })
    const paths = await writeImages(
      project,
      [{ name: 'eroe.png', data: new Uint8Array([3]) }],
      '@Base'
    )
    expect(paths).toEqual(['@Base/eroe.png'])
    expect(await readFile(join(base, 'eroe.png'))).toEqual(Buffer.from([3]))
  })
})

describe('il progetto che esce dal computer porta le immagini condivise usate', () => {
  it('ZIP: solo quelle usate, in shared/<nome>/, con le licenze', async () => {
    const zip = await JSZip.loadAsync(await buildProjectZip(project))
    const names = Object.keys(zip.files).filter((n) => !zip.files[n].dir)
    expect(names).toContain('shared/Base/armi/spada.png')
    // coperta da quella del progetto e non usata: restano fuori
    expect(names).not.toContain('shared/Base/scudo.png')
    expect(names).not.toContain('shared/Base/armi/arco.png')
    expect(JSON.parse(await zip.file('shared/Base/sources.json')!.async('string'))).toHaveProperty([
      'armi/spada.png'
    ])
    const without = await JSZip.loadAsync(
      await buildProjectZip(project, undefined, { shared: false })
    )
    expect(Object.keys(without.files)).not.toContain('shared/Base/armi/spada.png')
  })

  it('backup: il ripristino le rimette come copia dentro il progetto', async () => {
    const dir = join(root, 'backup')
    const b = await createBackup(project, 'Gioco', dir)
    const restored = await restoreBackup(b.file, join(root, 'ripristino'))
    expect(await readFile(join(restored, 'shared', 'Base', 'armi', 'spada.png'), 'utf8')).toBe(
      'condivisa'
    )
  })

  it('pacchetti: si leggono, e non si scrivono mai nella cartella del computer', async () => {
    const files = await readAssetFiles(project, ['@Base/armi/spada.png'])
    expect(new TextDecoder().decode(files[0].data)).toBe('condivisa')
    await writeAssetFiles(
      project,
      [{ path: '@Base/armi/spada.png', data: new Uint8Array([9]) }],
      [],
      {}
    )
    expect(await readFile(join(base, 'armi', 'spada.png'), 'utf8')).toBe('condivisa')
    setComputerFolders({})
    await writeAssetFiles(
      project,
      [{ path: '@Base/armi/spada.png', data: new Uint8Array([9]) }],
      [],
      {}
    )
    expect(await readFile(join(project, 'shared', 'Base', 'armi', 'spada.png'))).toEqual(
      Buffer.from([9])
    )
  })
})
