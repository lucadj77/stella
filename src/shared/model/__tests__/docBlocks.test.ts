import { describe, expect, it } from 'vitest'
import {
  documentItems,
  documentSlots,
  duplicateItem,
  insertAt,
  moveItem,
  moveItemBy,
  removeItem,
  setFenceOption,
  setFigureLayout,
  setFigureOptions,
  withSourceOptions
} from '../docBlocks'

const doc = [
  '---',
  'size: 12',
  '---',
  '',
  '# Titolo',
  '',
  'Primo paragrafo',
  'che continua.',
  '',
  '%%nota%%',
  '',
  '<!-- box fill=#fff -->',
  '',
  '- uno',
  '- due',
  '',
  '| a | b |',
  '|---|---|',
  '| 1 | 2 |',
  '<!-- table width=50% -->',
  '',
  '<!-- /box -->',
  '',
  '![](icone/mappa.png?width=40) ![](card:Eroi/1)',
  '',
  'Fine'
].join('\n')

const kinds = (src: string): string[] => documentItems(src).map((it) => it.kind)
const slice = (src: string, k: number): string => {
  const it = documentItems(src)[k]
  return src.slice(it.from, it.to)
}

describe('blocchi della pagina', () => {
  it('elenca blocchi e riquadri con le loro righe', () => {
    expect(kinds(doc)).toEqual([
      'heading',
      'paragraph',
      'box',
      'list',
      'table',
      'figure',
      'paragraph'
    ])
    expect(slice(doc, 1)).toBe('Primo paragrafo\nche continua.')
    expect(slice(doc, 3)).toBe('- uno\n- due')
    expect(slice(doc, 4)).toBe('| a | b |\n|---|---|\n| 1 | 2 |\n<!-- table width=50% -->')
    expect(slice(doc, 2).startsWith('<!-- box')).toBe(true)
    expect(slice(doc, 2).endsWith('<!-- /box -->')).toBe(true)
    expect(documentItems(doc)[3].box).toBeDefined()
    expect(documentItems(doc)[5].box).toBeUndefined()
  })

  it('i punti per lasciare un blocco comprendono la fine del riquadro', () => {
    const slots = documentSlots(doc)
    const box = slots.find((s) => s.boxEnd)!
    expect(doc.slice(box.at).startsWith('<!-- /box -->')).toBe(true)
    expect(slots[slots.length - 1].at).toBe(doc.length)
  })

  it('elimina un blocco lasciando una riga vuota tra i vicini', () => {
    const it = documentItems(doc)[1]
    const out = removeItem(doc, it).text
    expect(out).toContain('# Titolo\n\n%%nota%%')
    expect(kinds(out)).toEqual(['heading', 'box', 'list', 'table', 'figure', 'paragraph'])
  })

  it('elimina un riquadro con quello che contiene', () => {
    const out = removeItem(doc, documentItems(doc)[2]).text
    expect(out).not.toContain('box')
    expect(kinds(out)).toEqual(['heading', 'paragraph', 'figure', 'paragraph'])
  })

  it('duplica sotto', () => {
    const out = duplicateItem(doc, documentItems(doc)[0]).text
    expect(out).toContain('# Titolo\n\n# Titolo\n\nPrimo')
  })

  it('sposta un blocco in un altro punto, anche dentro un riquadro e fuori', () => {
    const items = documentItems(doc)
    const last = items[6]
    const intoBox = moveItem(doc, last, items[3].from).text
    expect(kinds(intoBox)).toEqual([
      'heading',
      'paragraph',
      'box',
      'paragraph',
      'list',
      'table',
      'figure'
    ])
    expect(documentItems(intoBox)[3].box).toBeDefined()
    const out = moveItem(doc, items[3], doc.length).text
    expect(out.endsWith('Fine\n\n- uno\n- due')).toBe(true)
    expect(documentItems(out).find((i) => i.kind === 'list')!.box).toBeUndefined()
    // lasciato dov'è non cambia nulla
    expect(moveItem(doc, items[1], items[1].from).text).toBe(doc)
    // il front matter e i commenti restano dove sono
    expect(out.startsWith('---\nsize: 12\n---\n\n# Titolo')).toBe(true)
    expect(out).toContain('%%nota%%')
  })

  it('su e giù tra i blocchi dello stesso livello', () => {
    const items = documentItems(doc)
    const up = moveItemBy(doc, items[1], -1)!.text
    expect(up).toContain('Primo paragrafo\nche continua.\n\n# Titolo')
    // fuori dai riquadri il riquadro si salta intero
    const down = moveItemBy(doc, items[1], 1)!.text
    expect(kinds(down)).toEqual([
      'heading',
      'box',
      'list',
      'table',
      'paragraph',
      'figure',
      'paragraph'
    ])
    // dentro il riquadro resta dentro
    const inside = moveItemBy(doc, items[3], 1)!.text
    expect(kinds(inside)).toEqual([
      'heading',
      'paragraph',
      'box',
      'table',
      'list',
      'figure',
      'paragraph'
    ])
    expect(documentItems(inside)[4].box).toBeDefined()
    expect(moveItemBy(doc, items[4], 1)).toBeNull()
    expect(moveItemBy(doc, items[0], -1)).toBeNull()
  })

  it('inserisce su righe sue', () => {
    expect(insertAt('Uno\n\nDue', 5, 'X').text).toBe('Uno\n\nX\n\nDue')
    expect(insertAt('Uno', 3, 'X').text).toBe('Uno\n\nX')
    expect(insertAt('', 0, 'X').text).toBe('X')
  })
})

describe('opzioni delle immagini', () => {
  it('cambia e toglie le opzioni dopo il ?', () => {
    expect(withSourceOptions('a.png', { width: '30' })).toBe('a.png?width=30')
    expect(withSourceOptions('a.png?width=40&align=right', { width: '30' })).toBe(
      'a.png?width=30&align=right'
    )
    expect(withSourceOptions('a.png?width=40', { width: null })).toBe('a.png')
    expect(withSourceOptions('card:Eroi/1?side=back', { wrap: 'left' })).toBe(
      'card:Eroi/1?side=back&wrap=left'
    )
  })

  it('nella riga di immagini', () => {
    const item = documentItems(doc)[5]
    const w = setFigureOptions(doc, item, 1, { width: '25' }).text
    expect(w).toContain('![](icone/mappa.png?width=40) ![](card:Eroi/1?width=25)')
    const a = setFigureLayout(w, item, 'align', 'left').text
    expect(a).toContain('![](icone/mappa.png?width=40&align=left) ![](card:Eroi/1?width=25)')
  })

  it("testo accanto nell'anatomia", () => {
    const src = 'x\n\n```anatomy\ncard: Eroi/1\n- nome: Nome\n```'
    const item = documentItems(src)[1]
    const on = setFenceOption(src, item, 'wrap', 'left').text
    expect(on).toBe('x\n\n```anatomy\nwrap: left\ncard: Eroi/1\n- nome: Nome\n```')
    const right = setFenceOption(on, documentItems(on)[1], 'wrap', 'right').text
    expect(right).toContain('wrap: right')
    expect(setFenceOption(right, documentItems(right)[1], 'wrap', null).text).toBe(src)
  })
})
