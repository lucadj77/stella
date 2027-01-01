import { describe, expect, it } from 'vitest'
import { hingedNet, lidBoxNets } from '../boxNets'
import { resolveSide, SIDE_IDS, withSide } from '../boxSides'
import { bookSize, boxContent, newBoxSpec, withBooks } from '../boxSpec'
import { joinLetter, tileGrid, tilesFor, tileSvg } from '../boxTiles'
import { backgroundArea, backgroundSvg, face, slice } from '../tuckBox'

const ctx = { firstSet: 'Cards', firstHasBack: true, title: 'My game', note: '54 cards' }

describe('the sides of a box', () => {
  it('start as before: the first card on the front, its back behind, the title on the sides', () => {
    const spec = newBoxSpec(['Cards'])
    expect(resolveSide(spec, 'front', ctx).picture).toEqual({
      kind: 'card',
      set: 'Cards',
      row: 0,
      side: 'front'
    })
    expect(resolveSide(spec, 'back', ctx).picture).toMatchObject({ kind: 'card', side: 'back' })
    expect(resolveSide(spec, 'left', ctx)).toMatchObject({ title: 'My game', subtitle: '' })
    expect(resolveSide(spec, 'bottom', ctx).title).toBe('54 cards')
    expect(resolveSide(spec, 'back', { ...ctx, firstHasBack: false }).picture.kind).toBe('none')
  })
  it('keep the choices made when only front and back could be chosen', () => {
    const spec = {
      ...newBoxSpec(['Cards']),
      front: { kind: 'title' as const },
      fill: { front: true, back: false }
    }
    const front = resolveSide(spec, 'front', ctx)
    expect(front.picture.kind).toBe('none')
    expect(front.title).toBe('My game')
    expect(front.fill).toBe(true)
  })
  it('take a title, a subtitle, a picture and a direction each', () => {
    let spec = newBoxSpec(['Cards'])
    spec = withSide(spec, 'left', { title: 'Side', subtitle: 'second edition', turn: 180 })
    spec = withSide(spec, 'left', { picture: { kind: 'image', src: 'images/logo.png' } })
    expect(resolveSide(spec, 'left', ctx)).toMatchObject({
      title: 'Side',
      subtitle: 'second edition',
      turn: 180,
      place: 'above',
      picture: { kind: 'image', src: 'images/logo.png' }
    })
    expect(resolveSide(spec, 'right', ctx).title).toBe('My game')
  })
  it('a band starts with the title on the front and no picture', () => {
    const spec = { ...newBoxSpec(['Cards']), kind: 'band' as const }
    expect(resolveSide(spec, 'band.front', ctx)).toMatchObject({
      title: 'My game',
      picture: { kind: 'none' }
    })
  })
  it('in a box turned against the card, lid and bottom start a quarter turned', () => {
    const spec = { ...newBoxSpec(['Cards']), kind: 'hinged' as const }
    const turned = { ...ctx, quarter: true }
    expect(resolveSide(spec, 'hinged.center', turned).turn).toBe(90)
    expect(resolveSide(spec, 'hinged.bottom', turned).turn).toBe(90)
    expect(resolveSide(spec, 'hinged.wallLeft', turned).turn).toBe(0)
    expect(
      resolveSide(withSide(spec, 'hinged.center', { turn: 0 }), 'hinged.center', turned).turn
    ).toBe(0)
  })
  it('every kind lists sides that its nets really have', () => {
    const lid = lidBoxNets(63, 88, 20).flatMap((n) => n.panels.map((p) => `${n.name}.${p.key}`))
    expect([...SIDE_IDS.lid].sort()).toEqual(lid.sort())
    const hinged = hingedNet(63, 88, 20).panels.map((p) => `hinged.${p.key}`)
    expect([...SIDE_IDS.hinged].sort()).toEqual(hinged.sort())
  })
})

describe('how the cards sit in the box', () => {
  const sets = [
    { w: 63, h: 88, n: 54 },
    { w: 44, h: 68, n: 30 }
  ]
  it('one pile: the widest card and all the cards in depth', () => {
    expect(boxContent(sets, 'stack', 2, null)).toEqual({
      cardW: 63,
      cardH: 88,
      count: 84,
      piles: 1
    })
    expect(boxContent(sets, 'stack', 2, 40).count).toBe(40)
  })
  it('a pile per set: the widths add up and the depth is the tallest pile', () => {
    expect(boxContent(sets, 'sets', 2, null)).toEqual({
      cardW: 107,
      cardH: 88,
      count: 54,
      piles: 2
    })
  })
  it('equal piles: so many widths, and the cards divided among them', () => {
    expect(boxContent([sets[0]], 'piles', 3, null)).toEqual({
      cardW: 189,
      cardH: 88,
      count: 18,
      piles: 3
    })
  })
})

describe('a slice of a side', () => {
  const r = { x: 10, y: 20, w: 40, h: 100 }
  it('is counted from the top of who reads it', () => {
    expect(slice(r, 0, 0, 0.25)).toEqual({ x: 10, y: 20, w: 40, h: 25 })
    expect(slice(r, 180, 0, 0.25)).toEqual({ x: 10, y: 95, w: 40, h: 25 })
    expect(slice(r, 90, 0, 0.25)).toEqual({ x: 40, y: 20, w: 10, h: 100 })
    expect(slice(r, -90, 0, 0.25)).toEqual({ x: 10, y: 20, w: 10, h: 100 })
  })
})

describe('a piece on several sheets', () => {
  it('stays on one sheet when it fits', () => {
    const g = tileGrid(150, 200, 210, 297)!
    expect(g.tiles).toHaveLength(1)
    expect(g.tiles[0]).toMatchObject({ right: '', bottom: '', left: '', top: '' })
  })
  it('is cut in a grid that covers it all, with no limit of size', () => {
    const g = tilesFor(900, 700, 'a4')!
    const last = g.tiles[g.tiles.length - 1]
    expect(g.tiles).toHaveLength(g.cols * g.rows)
    expect(last.x1).toBe(900)
    expect(last.y1).toBe(700)
    for (const t of g.tiles) {
      expect(t.width).toBeLessThanOrEqual(g.w - 12 + 0.01)
      expect(t.height).toBeLessThanOrEqual(g.h - 12 + 0.01)
    }
  })
  it('every strip has its edge with the same letter on the next sheet', () => {
    const g = tileGrid(500, 500, 210, 297)!
    const at = (c: number, r: number): (typeof g.tiles)[number] =>
      g.tiles.find((t) => t.col === c && t.row === r)!
    const letters = new Set<string>()
    for (const t of g.tiles) {
      if (t.right) {
        expect(at(t.col + 1, t.row).left).toBe(t.right)
        expect(letters.has(t.right)).toBe(false)
        letters.add(t.right)
      }
      if (t.bottom) {
        expect(at(t.col, t.row + 1).top).toBe(t.bottom)
        expect(letters.has(t.bottom)).toBe(false)
        letters.add(t.bottom)
      }
    }
    expect(joinLetter(0)).toBe('A')
    expect(joinLetter(27)).toBe('B2')
  })
  it('draws the slice with its strip, the cut and the letters', () => {
    const g = tileGrid(500, 100, 210, 297)!
    const piece =
      '<svg xmlns="http://www.w3.org/2000/svg" width="501mm" height="101mm" viewBox="-0.5 -0.5 501 101"><rect width="500" height="100"/></svg>'
    const svg = tileSvg(piece, 'M0 0H500V100H0Z', g.tiles[1], 't', {
      tab: (l) => `${l} glue`,
      edge: (l) => `${l} here`
    })
    expect(svg).toContain(`${g.tiles[1].right} glue`)
    expect(svg).toContain(`${g.tiles[1].left} here`)
    expect(svg).toContain('data-box="tile-tab"')
    expect(svg).toContain('x="-0.5" width="501"')
  })
})

describe('the mailer box', () => {
  it('is one piece without glue: double side walls with tabs, and slots in the bottom', () => {
    const net = hingedNet(100, 70, 20)
    // fianco, fianco ribaltato (19) e linguetta (3) per parte
    expect(net.width).toBe(100 + 2 * (20 + 19 + 3))
    expect(net.height).toBe(18.5 + 70 + 20 + 70 + 20)
    expect(net.glue).toHaveLength(0)
    expect(net.folds).toHaveLength(16)
    // un contorno chiuso e sei fessure: quattro per i fianchi, due per il coperchio
    expect(net.cut.match(/M/g)).toHaveLength(7)
    const lid = net.panels.find((p) => p.key === 'center')!
    const back = net.panels.find((p) => p.key === 'wallTop')!
    // il coperchio finisce dove comincia la parete di dietro
    expect(lid.rect.y + lid.rect.h).toBe(back.rect.y)
    const side = net.panels.find((p) => p.key === 'wallLeft')!
    const bottom = net.panels.find((p) => p.key === 'bottom')!
    expect(side.rect.x + side.rect.w).toBe(bottom.rect.x)
  })
  it('keeps the ears shorter than half the side, so two never overlap', () => {
    const net = hingedNet(60, 20, 30)
    expect(net.width).toBeGreaterThanOrEqual(60 + 2 * 9)
    expect(net.cut).not.toContain('NaN')
  })
})

describe('a rulebook in the box', () => {
  it('takes half as many sheets as pages, and every fold halves the longer side', () => {
    expect(bookSize(210, 297, 8, 0, 0.1)).toEqual({ long: 297, short: 210, thick: 0.4 })
    expect(bookSize(210, 297, 8, 1, 0.1)).toEqual({ long: 210, short: 148.5, thick: 0.8 })
    expect(bookSize(210, 297, 8, 2, 0.1)).toEqual({ long: 148.5, short: 105, thick: 1.6 })
    expect(bookSize(210, 297, 7, 0, 0.1).thick).toBe(0.4)
  })
  it('makes the box as large as the largest thing in it, turned like the cards', () => {
    const book = bookSize(210, 297, 8, 2, 0.1)
    expect(withBooks(63, 88, [book])).toEqual({ cardW: 105, cardH: 148.5, depth: 1.6 })
    expect(withBooks(88, 63, [book])).toEqual({ cardW: 148.5, cardH: 105, depth: 1.6 })
    expect(withBooks(63, 88, [])).toEqual({ cardW: 63, cardH: 88, depth: 0 })
  })
})

describe('a background image', () => {
  const panels = [
    { id: 'front', rect: { x: 10, y: 20, w: 60, h: 90 } },
    { id: 'left', rect: { x: 70, y: 20, w: 15, h: 90 } },
    { id: 'top', rect: { x: 10, y: 0, w: 60, h: 15 } }
  ]
  it('over the whole piece is cut on its outline', () => {
    expect(backgroundArea('all', 'M0 0H100V120H0Z', 100, 120, panels)).toEqual({
      rect: { x: 0, y: 0, w: 100, h: 120 },
      clip: 'M0 0H100V120H0Z'
    })
  })
  it('over chosen sides takes them together, and nothing outside them', () => {
    const a = backgroundArea(['front', 'left'], 'M0 0H100V120H0Z', 100, 120, panels)!
    expect(a.rect).toEqual({ x: 10, y: 20, w: 75, h: 90 })
    expect(a.clip.match(/M/g)).toHaveLength(2)
    expect(backgroundArea(['lid.center'], '', 100, 120, panels)).toBeNull()
  })
  it('is drawn under a clip of its own', () => {
    const svg = backgroundSvg(
      {
        pic: { href: 'data:x', w: 75, h: 90 },
        rect: { x: 10, y: 20, w: 75, h: 90 },
        clip: 'M0 0h1v1z'
      },
      'bg'
    )
    expect(svg).toContain('clipPath id="bg"')
    expect(svg).toContain('data-box="background"')
  })
})

describe('a picture beyond its side', () => {
  it('keeps its spread and offset in the side', () => {
    const spec = withSide(newBoxSpec(['Cards']), 'front', { spread: ['left'], dx: 4, dy: -2 })
    const side = resolveSide(spec, 'front', {
      firstSet: 'Cards',
      firstHasBack: false,
      title: 'T',
      note: ''
    })
    expect(side.spread).toEqual(['left'])
    expect([side.dx, side.dy]).toEqual([4, -2])
    const plain = resolveSide(newBoxSpec(['Cards']), 'front', {
      firstSet: 'Cards',
      firstHasBack: false,
      title: 'T',
      note: ''
    })
    expect(plain.spread).toEqual([])
    expect([plain.dx, plain.dy]).toEqual([0, 0])
  })
  it('moves the image by its offset and keeps its real size when free', () => {
    const pic = { href: 'x', w: 50, h: 100, cover: true }
    const rect = { x: 0, y: 0, w: 100, h: 100 }
    expect(face(pic, rect, 0)).toContain('x="0" y="0" width="100" height="100"')
    const moved = face({ ...pic, free: true, dx: 5, dy: 3 }, rect, 0)
    // a riempire, 50 × 100 diventa 100 × 200, centrata e poi spostata
    expect(moved).toContain('x="5" y="-47" width="100" height="200"')
  })
})
