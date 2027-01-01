import { describe, expect, it } from 'vitest'
import { boxLayout, tuckBox, tuckBoxPages, tuckBoxSvg } from '../tuckBox'
import { imageFace, textFace } from '../tuckBoxFaces'

const poker = { cardW: 63.5, cardH: 88.9, count: 54, cardThick: 0.3, slack: 1.5 }

describe('tuckBox', () => {
  it('sizes the box on the deck, with the room asked', () => {
    const box = tuckBox(poker)
    expect(box.W).toBe(65)
    expect(box.H).toBe(90.4)
    expect(box.D).toBe(17.7)
  })
  it('lays out four sides, the two lids and the glue flap', () => {
    const box = tuckBox(poker)
    const { back, left, front, right, top, bottom } = box.panels
    expect(back.x).toBe(box.glue.w)
    expect(left.x).toBeCloseTo(back.x + back.w)
    expect(front.x).toBeCloseTo(left.x + left.w)
    expect(right.x + right.w).toBeCloseTo(box.width)
    expect(top.y + top.h).toBeCloseTo(back.y)
    expect(bottom.y).toBeCloseTo(front.y + front.h)
    expect(box.height).toBeCloseTo(box.H + 2 * (box.D + (back.y - box.D)))
  })
  it('keeps every point of the outline inside the sheet of the box', () => {
    const box = tuckBox(poker)
    const nums = box.cut
      .replace(/A[\d. ]+? 0 0 0 /g, 'L')
      .match(/-?\d+(\.\d+)?/g)!
      .map(Number)
    for (let i = 0; i < nums.length; i += 2) {
      expect(nums[i]).toBeGreaterThanOrEqual(0)
      expect(nums[i]).toBeLessThanOrEqual(box.width)
      expect(nums[i + 1]).toBeGreaterThanOrEqual(0)
      expect(nums[i + 1]).toBeLessThanOrEqual(box.height)
    }
  })
  it('never makes a box too thin to fold', () => {
    expect(tuckBox({ ...poker, count: 3 }).D).toBe(6)
  })
  it('fits a poker deck on an A4 sheet, and a thick one lying down', () => {
    expect(boxLayout(tuckBox(poker), 'a4')).toMatchObject({ w: 210, h: 297, fits: true })
    const thick = boxLayout(tuckBox({ ...poker, count: 120 }), 'a4')
    expect(thick).toMatchObject({ w: 297, h: 210, fits: true })
    expect(thick.parts).toHaveLength(1)
    expect(boxLayout(tuckBox({ ...poker, count: 300 }), 'a4').fits).toBe(false)
    expect(boxLayout(tuckBox({ ...poker, count: 300 }), 'fit').fits).toBe(true)
  })
  it('splits a box too wide for the sheet in two pieces, joined by a tab', () => {
    const wide = tuckBox({ cardW: 120, cardH: 80, count: 60, cardThick: 0.3, slack: 1.5 })
    const layout = boxLayout(wide, 'a4')
    expect(layout.fits).toBe(true)
    expect(layout.parts.map((p) => p.join)).toEqual(['tab', 'edge'])
    expect(layout.pages).toHaveLength(2)
    // il taglio cade sulla piega fra il fianco e il davanti
    expect(layout.parts[0].x1).toBe(wide.panels.front.x)
    expect(layout.parts[1].x0).toBe(wide.panels.front.x)
    for (const page of layout.pages)
      for (const { part, x, y } of page) {
        expect(x).toBeGreaterThanOrEqual(6)
        expect(x + part.width).toBeLessThanOrEqual(layout.w - 6)
        expect(y + part.height).toBeLessThanOrEqual(layout.h - 6)
      }
    const art = {
      color: '',
      ink: '#000',
      title: 'Wide',
      note: '',
      folds: true,
      notes: { glue: 'glue', glueEdge: 'flap here', join: 'A · glue', joinEdge: 'A here' }
    }
    const first = tuckBoxSvg(wide, art, { w: 120, h: 80 }, layout.parts[0])
    const second = tuckBoxSvg(wide, art, { w: 120, h: 80 }, layout.parts[1])
    expect(first).toContain('data-box="join"')
    expect(first).toContain('A · glue')
    expect(first).not.toContain('flap here')
    expect(second).toContain('A here')
    expect(second).toContain('flap here')
    expect(second).not.toContain('data-box="join"')
    const html = tuckBoxPages(wide, art, { w: 120, h: 80 }, layout, 'Wide')
    expect(html.match(/<section>/g)).toHaveLength(2)
    // su un foglio più grande torna intera
    expect(boxLayout(wide, 'a3').parts).toHaveLength(1)
  })
  it('puts a ready picture on any side, turned like the side', () => {
    const box = tuckBox(poker)
    const svg = tuckBoxSvg(
      box,
      {
        color: '',
        ink: '#000',
        title: 'Hidden',
        note: '',
        folds: false,
        faces: {
          front: { href: 'data:f', w: 65, h: 90.4, cover: true },
          left: { href: 'data:l', w: 90.4, h: 17.7, cover: true }
        }
      },
      { w: 63.5, h: 88.9 }
    )
    expect(svg).toContain('href="data:f"')
    expect(svg).toMatch(/href="data:l"[^>]*rotate\(90 /)
    // gli altri lati tengono la scritta
    expect(svg.match(/>Hidden</g)).toHaveLength(2)
  })
  it('builds the sides as small templates', () => {
    const text = textFace(90, 18, {
      text: 'Marvels',
      font: 'Cinzel',
      size: 0,
      bold: true,
      italic: false,
      color: '#123456'
    })
    expect(text).toMatchObject({ width: 90, height: 18 })
    expect(text.front[0]).toMatchObject({ type: 'text', font: 'Cinzel', weight: 700, fit: 'grow' })
    expect(
      textFace(90, 18, { text: 'x', font: '', size: 12, bold: false, italic: true, color: '#000' })
        .front[0]
    ).toMatchObject({ size: 12, fit: 'shrink', italic: true, weight: 400 })
    expect(imageFace(65, 90, 'cover.png', true).front[0]).toMatchObject({
      type: 'image',
      src: 'cover.png',
      fit: 'cover',
      w: 65,
      h: 90
    })
  })
  it('draws the outline, the folds and the title, and escapes it', () => {
    const svg = tuckBoxSvg(
      tuckBox(poker),
      { color: '#224466', ink: '#ffffff', title: 'Rock & Roll', note: '54', folds: true },
      { w: 63.5, h: 88.9 }
    )
    expect(svg).toContain('data-box="cut"')
    expect(svg.match(/data-box="fold"/g)).toHaveLength(12)
    expect(svg).toContain('Rock &amp; Roll')
    expect(svg).not.toContain('<image')
  })
  it('puts the pictures on the front and on the back, and can leave out the folds', () => {
    const svg = tuckBoxSvg(
      tuckBox(poker),
      {
        color: '',
        ink: '#000',
        title: 'X',
        note: '',
        front: 'data:a',
        back: 'data:b',
        folds: false
      },
      { w: 63.5, h: 88.9 }
    )
    expect(svg.match(/<image/g)).toHaveLength(2)
    expect(svg).not.toContain('data-box="fold"')
  })
})
