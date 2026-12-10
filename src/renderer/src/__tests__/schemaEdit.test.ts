import { describe, expect, it } from 'vitest'
import { anyRule, parseTableSchema, schemaSource } from '../../../shared/tableSchema'
import {
  addElement,
  copyElement,
  moveElement,
  pasteElement,
  markElements,
  removeElement,
  splitForContext
} from '../table/schemaEdit'
import { accepts, replaceTableBlock, whereRows } from '../table/start'
import { normalizeTemplate } from '../../../shared/model/normalize'

const parse = (text: string): ReturnType<typeof parseTableSchema> => {
  const lines = text.split('\n')
  let at = 0
  return parseTableSchema(
    lines,
    lines.map((l) => {
      const s = at
      at += l.length + 1
      return s
    })
  )
}

const BASE = `players 2
area common "Middle"
zone 0,0 40x30 "Discard" snap
deck chars?side=back 100,0 name=chars leftover=box
grid market 0,50 1x3 cell=30x30 gap=2 snap
fill market all from=@chars face=up
supply cube:red on=@market each count=1
bag 200,0 cube:blue*3`

describe('schema editor', () => {
  it('moves an element in its area', () => {
    const s = moveElement(parse(BASE), { area: 0, kind: 'grid', index: 0 }, 5, -2.04)
    expect(s.areas[0].grids[0]).toMatchObject({ x: 5, y: 48 })
    const z = moveElement(parse(BASE), { area: 0, kind: 'item', index: 0 }, 10, 10)
    expect(z.areas[0].setup.items[0]).toMatchObject({ x: 10, y: 10 })
  })
  it('removes an element and keeps the options of the others in place', () => {
    const s = removeElement(parse(BASE), { area: 0, kind: 'item', index: 0 })
    expect(s.areas[0].setup.items).toHaveLength(1)
    expect(s.areas[0].extras).toEqual({ 0: { toBox: true } })
    const g = removeElement(parse(BASE), { area: 0, kind: 'grid', index: 0 })
    expect(g.areas[0].fills).toHaveLength(0)
    expect(g.areas[0].supplies).toHaveLength(0)
  })
  it('copies and pastes elements with their options, fills and supplies', () => {
    const s = parse(BASE)
    const deck = copyElement(
      s,
      { area: 0, kind: 'item', index: 1 },
      { x: 100, y: 0, w: 30, h: 40 }
    )!
    const a = pasteElement(s, deck, 0, 50, 0)
    expect(a.ref).toEqual({ area: 0, kind: 'item', index: 2 })
    expect(a.schema.areas[0].setup.items[2]).toMatchObject({ x: 150, y: 0, name: 'chars2' })
    expect(a.schema.areas[0].extras[2]).toEqual({ toBox: true })
    const grid = copyElement(s, { area: 0, kind: 'grid', index: 0 }, { x: 0, y: 50, w: 94, h: 30 })!
    const b = pasteElement(s, grid, 0, 0, 40)
    expect(b.schema.areas[0].grids[1]).toMatchObject({ name: 'market2', y: 90 })
    expect(b.schema.areas[0].fills.map((f) => f.grid)).toEqual(['market', 'market2'])
    expect(b.schema.areas[0].supplies.map((x) => x.on)).toEqual(['market', 'market2'])
    expect(parse(schemaSource(b.schema)).bad).toEqual([])
    const bag = copyElement(s, { area: 0, kind: 'bag', index: 0 }, { x: 200, y: 0, w: 20, h: 20 })!
    expect(pasteElement(s, bag, 0, 10, 10).schema.areas[0].bags[1]).toMatchObject({ x: 210, y: 10 })
  })
  it('adds elements that write and read back', () => {
    let s = parse(BASE)
    for (const kind of [
      'grid',
      'deck',
      'card',
      'zone',
      'supply',
      'bag',
      'piece',
      'die',
      'counter',
      'snap'
    ] as const)
      s = addElement(s, 0, kind, { x: 10, y: 10 }, 'chars', 'red').schema
    expect(s.areas[0].grids.map((g) => g.name)).toEqual(['market', 'grid'])
    const back = parse(schemaSource(s))
    expect(back.bad).toEqual([])
    expect(schemaSource(back)).toBe(schemaSource(s))
  })
  it('replaces the n-th table block of a document', () => {
    const text =
      'a\n```table\nplayers 1\n```\nb\n```setup\ncard x 0,0\n```\n```table\nplayers 2\n```\n'
    expect(replaceTableBlock(text, 1, 'players 3')).toBe(
      'a\n```table\nplayers 1\n```\nb\n```setup\ncard x 0,0\n```\n```table\nplayers 3\n```\n'
    )
    expect(replaceTableBlock(text, 2, 'x')).toBeNull()
  })
})

describe('accepts with tags', () => {
  const rule = { ...anyRule(), tags: ['Worker', 'cube'] }
  it('needs one tag of the piece', () => {
    expect(accepts(rule, { set: 'Cards', row: 1 }, ['worker'])).toBe(true)
    expect(accepts(rule, { set: 'Cards', row: 1 }, ['coin'])).toBe(false)
    expect(accepts(rule, { set: 'Cards', row: 1 })).toBe(false)
  })
  it('a generic piece has its shape as tag', () => {
    expect(accepts(rule, { set: '@cube:red', row: 1 })).toBe(true)
    expect(accepts(rule, { set: '@pawn:red', row: 1 })).toBe(false)
  })
  it('no tags: anything', () => {
    expect(accepts(anyRule(), { set: 'Cards', row: 1 })).toBe(true)
    expect(accepts({ ...anyRule(), accepts: ['Other'] }, { set: 'Cards', row: 1 })).toBe(false)
  })
})

describe('where= with comparisons and calculated fields', () => {
  const set = {
    name: 'prod',
    template: 'card',
    data: {
      name: 'prod',
      headers: ['nome', 'giocatori', 'costo'],
      rows: [
        ['A', '2', '1'],
        ['B', '3', '2'],
        ['C', '4', '3']
      ]
    }
  }
  const tpl = normalizeTemplate({
    name: 'card',
    front: [{ type: 'value', name: 'doppio', source: { kind: 'formula', expr: '={costo} * 2' } }],
    back: []
  })
  it('compares columns and template fields', () => {
    expect(whereRows(['prod'], { column: 'giocatori', op: '<=', value: '3' }, [set])).toEqual({
      prod: [1, 2]
    })
    expect(whereRows(['prod'], { column: 'nome', op: '!=', value: 'b' }, [set])).toEqual({
      prod: [1, 3]
    })
    expect(whereRows(['prod'], { column: 'doppio', op: '>=', value: '4' }, [set], [tpl])).toEqual({
      prod: [2, 3]
    })
  })
  it('writes the comparison back', () => {
    const s = parse('deck prod 0,0 where=giocatori<=3')
    expect(s.bad).toEqual([])
    expect(schemaSource(s)).toContain('where=giocatori<=3')
  })
})

describe('changes inside a case', () => {
  it('keeps the old version for the other cases and marks new elements', () => {
    const orig = parse(
      'players 2-4\narea common "A"\nzone 0,0 40x30 "Z"\nsupply cube:red 50,0 count=3'
    )
    markElements(orig)
    const cur = structuredClone(orig)
    cur.areas[0].supplies[0].count = 9
    const out = splitForContext(orig, cur, '"Scopone"', 'not "Scopone"')
    const conds = out.areas[0].supplies.map((x) => [x.count, (x as { onlyIf?: string }).onlyIf])
    expect(conds).toEqual([
      [9, '"Scopone"'],
      [3, 'not "Scopone"']
    ])
    // la zona non cambiata resta comune
    expect((out.areas[0].setup.items[0] as { onlyIf?: string }).onlyIf).toBeUndefined()
  })
  it('puts the old version of a changed component right after the new one', () => {
    const orig = parse(BASE)
    markElements(orig)
    const cur = structuredClone(orig)
    cur.areas[0].setup.items[0].x = 5
    const out = splitForContext(orig, cur, '"Scopone"', 'not "Scopone"')
    const items = out.areas[0].setup.items as { x: number; onlyIf?: string }[]
    expect(items.map((x) => [x.x, x.onlyIf])).toEqual([
      [5, '"Scopone"'],
      [0, 'not "Scopone"'],
      [100, undefined]
    ])
    // le proprietà in più restano sul loro componente: la copia ha quelle della zona, il mazzo le sue
    expect(out.areas[0].extras[1]).toEqual(orig.areas[0].extras[0])
    expect(out.areas[0].extras[2]).toEqual(orig.areas[0].extras[1])
  })
})
