import { existsSync, readFileSync } from 'fs'
import { join } from 'path'
import JSZip from 'jszip'
import { describe, expect, it } from 'vitest'
import { parseManifest, PACKAGE_MANIFEST } from '../model/package'
import { READY_TEMPLATES } from '../readyTemplates'

const root = join(__dirname, '..', '..', '..', 'resources', 'ready-templates')

describe('template pronti', () => {
  it('ognuno ha in inglese e in italiano il pacchetto, con template, set, nota e file, e l’anteprima', async () => {
    expect(new Set(READY_TEMPLATES.map((t) => t.id)).size).toBe(READY_TEMPLATES.length)
    for (const t of READY_TEMPLATES)
      for (const lang of ['en', 'it'] as const) {
        expect(existsSync(join(root, 'previews', `${t.id}-${lang}.webp`)), t.id).toBe(true)
        const zip = await JSZip.loadAsync(readFileSync(join(root, lang, `${t.id}.zip`)))
        const m = parseManifest(JSON.parse(await zip.file(PACKAGE_MANIFEST)!.async('string')))!
        expect(m.kind).toBe('set')
        expect(m.templates[0].name).toBe(t.name[lang])
        expect(m.sets[0].definition).toMatchObject({ name: t.name[lang], template: t.name[lang] })
        expect(m.sets[0].sheet.rows.length).toBeGreaterThan(0)
        expect(m.notes?.map((n) => n.name)).toEqual([t.name[lang]])
        for (const a of m.assets) expect(zip.file(`assets/${a}`), `${t.id} ${a}`).not.toBeNull()
      }
  })
})
