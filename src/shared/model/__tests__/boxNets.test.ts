import { describe, expect, it } from 'vitest'
import { bandHeight, bandNet, lidBoxNets, netsLayout, netSvg, panelSize, trayNet } from '../boxNets'
import { innerSize, tuckBox } from '../tuckBox'

const poker = { cardW: 63.5, cardH: 88.9, count: 54, cardThick: 0.3, slack: 1.5 }

/** Ogni punto del contorno, letto dal tracciato */
const points = (cut: string): number[][] => {
  const nums = cut.match(/-?\d+(\.\d+)?/g)!.map(Number)
  const out: number[][] = []
  for (let i = 0; i < nums.length; i += 2) out.push([nums[i], nums[i + 1]])
  return out
}

describe('box sizes', () => {
  it('takes a room of its own for each measure', () => {
    expect(innerSize({ ...poker, slackW: 3, slackH: 2, slackD: 5 })).toEqual({
      W: 66.5,
      H: 90.9,
      D: 21.2
    })
    // senza, vale il gioco unico
    expect(innerSize(poker)).toEqual({ W: 65, H: 90.4, D: 17.7 })
    expect(tuckBox({ ...poker, slackD: 5 }).D).toBe(21.2)
  })
})

describe('box with a lid', () => {
  it('makes a tray with four walls and four tabs', () => {
    const tray = trayNet('base', 65, 90, 18)
    expect(tray.width).toBe(65 + 36)
    expect(tray.height).toBe(90 + 36)
    expect(tray.panels.map((p) => p.key)).toEqual([
      'center',
      'wallTop',
      'wallBottom',
      'wallLeft',
      'wallRight'
    ])
    expect(tray.glue).toHaveLength(4)
    expect(tray.folds).toHaveLength(8)
    for (const [x, y] of points(tray.cut)) {
      expect(x).toBeGreaterThanOrEqual(0)
      expect(x).toBeLessThanOrEqual(tray.width)
      expect(y).toBeGreaterThanOrEqual(0)
      expect(y).toBeLessThanOrEqual(tray.height)
    }
    // le linguette stanno negli angoli, fuori dalle pareti lunghe
    for (const g of tray.glue) expect(g.x >= 0 && g.x + g.w <= tray.width).toBe(true)
  })
  it('makes the lid a little larger than the bottom', () => {
    const [lid, base] = lidBoxNets(65, 90, 18)
    expect(lid.name).toBe('lid')
    expect(lid.width - base.width).toBe(2)
    expect(lid.height - base.height).toBe(2)
  })
  it('reads the walls upright once folded', () => {
    const tray = trayNet('lid', 65, 90, 18)
    const wall = (key: string): { w: number; h: number } =>
      panelSize(tray.panels.find((p) => p.key === key)!)
    expect(wall('wallLeft')).toEqual({ w: 90, h: 18 })
    expect(wall('wallTop')).toEqual({ w: 65, h: 18 })
  })
  it('puts both pieces on one A4 sheet when they fit, one above the other', () => {
    const layout = netsLayout(lidBoxNets(65, 90.4, 17.7), 'a4')
    expect(layout.fits).toBe(true)
    expect(layout.pages).toHaveLength(1)
    expect(layout.pages[0]).toHaveLength(2)
    // pezzi grandi: uno per foglio
    const big = netsLayout(lidBoxNets(120, 180, 30), 'a4')
    expect(big.fits).toBe(true)
    expect(big.pages).toHaveLength(2)
    expect(netsLayout(lidBoxNets(250, 250, 40), 'a4').fits).toBe(false)
    expect(netsLayout(lidBoxNets(250, 250, 40), 'fit').fits).toBe(true)
  })
  it('draws pictures, glue and the name of the piece', () => {
    const [lid] = lidBoxNets(65, 90, 18)
    const svg = netSvg(lid, {
      color: '#fff',
      ink: '#000',
      folds: true,
      faces: { 'lid.center': { href: 'data:c', w: 67, h: 92, cover: true } },
      texts: { 'lid.wallBottom': 'A & B' },
      glueNote: 'glue',
      pieceNote: 'LID'
    })
    expect(svg).toContain('href="data:c"')
    expect(svg).toContain('A &amp; B')
    expect(svg.match(/data-box="glue"/g)).toHaveLength(4)
    expect(svg.match(/data-box="fold"/g)).toHaveLength(8)
    expect(svg).toContain('>LID<')
  })
})

describe('band', () => {
  it('goes around the deck and closes with a tab', () => {
    const band = bandNet(65, 17.7, 30)
    expect(band.height).toBe(30)
    expect(band.width).toBeCloseTo(12 + 65 + 17.7 + 65 + 17.7)
    expect(band.panels.map((p) => p.key)).toEqual(['back', 'left', 'front', 'right'])
    expect(band.folds).toHaveLength(4)
    expect(netsLayout([band], 'a4')).toMatchObject({ fits: true, pages: [[{ net: 0 }]] })
  })
  it('proposes a height that suits the card', () => {
    expect(bandHeight(90)).toBe(31)
    expect(bandHeight(30)).toBe(15)
    expect(bandHeight(200)).toBe(40)
  })
})
