import { describe, expect, it } from 'vitest'
import { parseTableSchema } from '../../../../shared/tableSchema'
import { gridCells } from '../start'

const area = (text: string): ReturnType<typeof parseTableSchema>['areas'][number] => {
  const lines = text.split('\n')
  return parseTableSchema(
    lines,
    lines.map(() => 0)
  ).areas[0]
}

describe('grid on a component', () => {
  it('counts the grid position from the corner of the component', () => {
    const a = area(
      'area common\nzone 30,40 100x80 name=tabellone\ngrid g 5,5 1x2 cell=10x10 gap=2 on=@tabellone'
    )
    const cells = gridCells(a.grids[0], [], [], a)
    expect(cells.map((c) => [c.box.x, c.box.y])).toEqual([
      [35, 45],
      [47, 45]
    ])
    // senza l'area, x e y come sono scritti
    expect(gridCells(a.grids[0], [], [])[0].box).toMatchObject({ x: 5, y: 5 })
  })
})
