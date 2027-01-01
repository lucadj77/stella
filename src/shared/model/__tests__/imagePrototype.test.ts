import { describe, expect, it } from 'vitest'
import { bindRow } from '../bind'
import { NEW_COPIES } from '../copies'
import {
  heightFor,
  imageFolders,
  isBlank,
  nameFromFile,
  prototypeSheet,
  prototypeTemplate,
  sheetWidthAt300,
  sliceRects
} from '../imagePrototype'
import type { ImageLayer } from '../template'

describe('imagePrototype', () => {
  it('groups the raster images of the project by folder, in the order a person expects', () => {
    const out = imageFolders([
      'images/deck/card-10.png',
      'images/deck/card-2.png',
      'images/deck/notes.txt',
      'icons/sun.svg',
      'fonts/Inter/Inter.ttf',
      '@Shared/a.png',
      'images/back.JPG'
    ])
    expect(out).toEqual([
      { folder: 'images', images: ['images/back.JPG'] },
      { folder: 'images/deck', images: ['images/deck/card-2.png', 'images/deck/card-10.png'] }
    ])
  })
  it('names a card from its file', () => {
    expect(nameFromFile('images/deck/golden-jellyfish_2.png')).toBe('golden jellyfish 2')
  })
  it('cuts a sheet in equal cards, with a margin in millimetres for each edge', () => {
    const none = { top: 0, right: 0, bottom: 0, left: 0, gapX: 0, gapY: 0 }
    const plain = sliceRects(900, 600, { cols: 3, rows: 2, sheetW: 90, ...none })
    expect(plain).toHaveLength(6)
    expect(plain[0]).toEqual({ x: 0, y: 0, w: 300, h: 300 })
    expect(plain[4]).toEqual({ x: 300, y: 300, w: 300, h: 300 })
    // 1000 punti per 100 mm: dieci punti al millimetro
    const spaced = sliceRects(1000, 1000, {
      cols: 2,
      rows: 2,
      sheetW: 100,
      top: 5,
      right: 10,
      bottom: 15,
      left: 20,
      gapX: 10,
      gapY: 20
    })
    expect(spaced[0]).toEqual({ x: 200, y: 50, w: 300, h: 300 })
    expect(spaced[3]).toEqual({ x: 600, y: 550, w: 300, h: 300 })
    expect(sliceRects(10, 10, { cols: 40, rows: 1, sheetW: 10, ...none })).toEqual([])
    expect(sliceRects(900, 600, { cols: 3, rows: 2, sheetW: 0, ...none })).toEqual([])
    expect(sheetWidthAt300(2480)).toBe(210)
  })
  it('tells an empty cell from a drawn one', () => {
    const white = new Uint8Array(400).fill(255)
    expect(isBlank(white)).toBe(true)
    const drawn = new Uint8Array(400).fill(255)
    for (let i = 0; i < 40; i++) drawn[i * 4] = 0
    expect(isBlank(drawn)).toBe(false)
  })
  it('keeps the proportions of the image', () => {
    expect(heightFor(63.5, 750, 1050)).toBe(88.9)
  })
  it('makes a template that shows the image of each row, and the same back for all', () => {
    const tpl = prototypeTemplate('Proto', 63.5, 88.9, 'images/deck/back')
    const sheet = prototypeSheet('Proto', tpl, [
      'images/deck/card-2.png',
      'images/deck/card-10.png'
    ])
    expect(tpl.labelField).toBe('name')
    expect(sheet.headers).toEqual([NEW_COPIES, 'name', 'image'])
    expect(sheet.rows[1]).toEqual(['1', 'card 10', 'images/deck/card-10'])
    const bound = bindRow(sheet.headers, sheet.rows[0], tpl, [tpl], {}).template
    const image = bound.front.find((l) => l.name === 'image') as ImageLayer
    expect(image.src).toBe('images/deck/card-2')
    expect((bound.back[0] as ImageLayer).src).toBe('images/deck/back')
    expect(prototypeTemplate('P', 60, 90).back).toEqual([])
  })
})
