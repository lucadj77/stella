import { mkdtemp } from 'fs/promises'
import { tmpdir } from 'os'
import { join } from 'path'
import { describe, expect, it } from 'vitest'
import { createProject } from '../create'
import { loadProject } from '../load'
import { importPackageInto, readPackageZip, readReadyTemplate } from '../packageImport'

const root = join(__dirname, '..', '..', '..', '..', 'resources', 'ready-templates')

describe('template pronti nel progetto', () => {
  it('stella add-template: template, varianti, set, variabili nel loro gruppo, file e nota', async () => {
    const folder = await createProject('Prova', await mkdtemp(join(tmpdir(), 'gc-')))
    const pkg = await readPackageZip(await readReadyTemplate('action', 'it', root))
    await importPackageInto(await loadProject(folder), pkg)
    const p = await loadProject(folder)
    expect(p.templates.map((t) => t.name).sort()).toEqual([
      'attacco',
      'azione',
      'tesoro',
      'vittoria'
    ])
    expect(p.sets.map((s) => s.name)).toContain('azione')
    expect(p.sets.find((s) => s.name === 'azione')?.data?.rows.length).toBeGreaterThan(2)
    expect(p.notes.map((n) => n.name)).toEqual(['azione'])
    expect(p.file.order?.groups?.variables?.['mazzo-attacco']).toBe('azione')
    expect(p.assets.some((a) => a.startsWith('azione/'))).toBe(true)
    // di nuovo: template uguali, set con un nome libero, nessuna nota in più
    const again = await importPackageInto(p, pkg)
    expect(again.templates).toEqual([])
    expect(again.sets[0].set.definition.name).toBe('azione 2')
    expect(again.notes).toEqual([])
  })
})
