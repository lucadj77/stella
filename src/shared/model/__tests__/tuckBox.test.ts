import { describe, expect, it } from 'vitest'
import { boxPage, tuckBox, tuckBoxPage, tuckBoxSvg } from '../tuckBox'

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
    expect(boxPage(tuckBox(poker), 'a4')).toMatchObject({ w: 210, h: 297, fits: true })
    const thick = tuckBox({ ...poker, count: 120 })
    expect(boxPage(thick, 'a4')).toMatchObject({ w: 297, h: 210, fits: true })
    expect(boxPage(tuckBox({ ...poker, count: 300 }), 'a4').fits).toBe(false)
    expect(boxPage(tuckBox({ ...poker, count: 300 }), 'fit').fits).toBe(true)
  })
  it('draws the outline, the folds and the title, and escapes it', () => {
    const box = tuckBox(poker)
    const svg = tuckBoxSvg(
      box,
      { color: '#224466', ink: '#ffffff', title: 'Rock & Roll', note: '54', folds: true },
      { w: 63.5, h: 88.9 }
    )
    expect(svg).toContain('data-box="cut"')
    expect(svg.match(/data-box="fold"/g)).toHaveLength(12)
    expect(svg).toContain('Rock &amp; Roll')
    expect(svg).not.toContain('<image')
    const page = tuckBoxPage(svg, box, boxPage(box, 'a4'), 'Box')
    expect(page).toContain('size:210mm 297mm')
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
