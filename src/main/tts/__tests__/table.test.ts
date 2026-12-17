import { describe, expect, it } from 'vitest'
import {
  layoutLua,
  luaLongString,
  luaNumber,
  luaString,
  rowPositions,
  spawnLua,
  tableFiles,
  updateLua
} from '../table'

describe('tavolo aperto', () => {
  it('sceglie una stringa lunga che non si chiude dentro il testo', () => {
    expect(luaLongString('{"a":1}')).toBe('[[{"a":1}]]')
    expect(luaLongString('{"a":"]]"}')).toBe('[=[{"a":"]]"}]=]')
    expect(luaLongString('{"a":"]]]=]"}')).toBe('[==[{"a":"]]]=]"}]==]')
  })

  it('crea un oggetto nel punto dato', () => {
    const lua = spawnLua('{"Name":"Deck"}', -2.5)
    expect(lua).toContain(
      'spawnObjectJSON({ json = [[{"Name":"Deck"}]], position = { -2.5, 30, 0 } })'
    )
  })

  it('aggiorna solo gli indirizzi, con le virgolette e le \\ protette', () => {
    const lua = updateLua({ 'file:///C:\\a "b".png': 'https://x/1/' })
    expect(lua).toContain('["file:///C:\\\\a \\"b\\".png"] = "https://x/1/",')
    expect(lua).toContain('string.find(x, \'"stella"\', 1, true)')
    expect(lua).toContain('spawnObjectData({ data = data })')
  })

  it('legge il numero restituito', () => {
    expect(luaNumber(3)).toBe(3)
    expect(luaNumber({ value: 2 })).toBe(2)
    expect(luaNumber({ values: [4] })).toBe(4)
    expect(luaNumber(null)).toBe(0)
  })

  it('dispone gli oggetti quando sono pronti, rimettendo il blocco', () => {
    const lua = layoutLua([
      { guid: 'a1', locked: false },
      { guid: 'b2', locked: true }
    ])
    expect(lua).toContain('{ g = "a1", lock = false },')
    expect(lua).toContain('{ g = "b2", lock = true },')
    expect(lua).toContain('Wait.condition(layout, ready, 30, layout)')
    expect(luaString({ value: 'a1' })).toBe('a1')
  })

  it('mette gli oggetti in fila al centro', () => {
    expect(rowPositions(3).map((p) => p.x)).toEqual([-5, 0, 5])
  })

  it('prende una copia sola di ogni oggetto, l’ultima scritta', () => {
    expect(tableFiles(['/p/export/tts/a.json', '/so/P/a.json', '/so/P/b.json'])).toEqual([
      '/so/P/a.json',
      '/so/P/b.json'
    ])
  })
})
