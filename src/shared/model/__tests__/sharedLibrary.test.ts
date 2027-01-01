import { describe, expect, it } from 'vitest'
import type { ProjectFile } from '../../project'
import {
  definitionPrint,
  emptyLibrary,
  libraryEntries,
  libraryJson,
  libraryUpdates,
  linkTemplate,
  parseLibrary,
  pieceClipboard,
  pieceImages,
  pieceOfClipboard,
  pieceSize,
  projectImagesOf,
  removePiece,
  sendPiece,
  sendToLibrary,
  takeFromLibrary,
  templateEntries,
  templatePrint,
  templateUpdates,
  type SharedLibrary
} from '../sharedLibrary'

const file = (over: Partial<ProjectFile> = {}): ProjectFile => ({
  formatVersion: 1,
  name: 'P',
  dataFile: 'data.xlsx',
  sets: [],
  ...over
})

const lib: SharedLibrary = {
  styles: { title: 'bold size=14' },
  variables: {
    gold: { type: 'color', color: '#c9a227' },
    coin: { type: 'image', src: 'icons/coin' }
  },
  templates: {}
}

describe('library of a shared folder', () => {
  it('reads and writes its file, skipping what is not a definition', () => {
    expect(parseLibrary(libraryJson(lib))).toEqual(lib)
    expect(parseLibrary('{"styles":{"a":3},"variables":{"x":"y"},"more":1}')).toEqual(
      emptyLibrary()
    )
    expect(parseLibrary('[]')).toEqual(emptyLibrary())
  })

  it('gives the same print whatever the order of the fields', () => {
    expect(definitionPrint({ a: 1, b: { c: 2, d: 3 } })).toBe(
      definitionPrint({ b: { d: 3, c: 2 }, a: 1 })
    )
    expect(definitionPrint({ a: 1 })).not.toBe(definitionPrint({ a: 2 }))
  })

  it('takes entries into the project and remembers how they were', () => {
    const f = takeFromLibrary(file({ styles: { own: 'italic' } }), 'Base', lib, [
      { kind: 'styles', name: 'title' },
      { kind: 'variables', name: 'gold' },
      { kind: 'variables', name: 'nothing' }
    ])
    expect(f.styles).toEqual({ own: 'italic', title: 'bold size=14' })
    expect(f.variables).toEqual({ gold: { type: 'color', color: '#c9a227' } })
    expect(Object.keys(f.library!.Base.variables!)).toEqual(['gold'])
    const states = Object.fromEntries(libraryEntries(f, 'Base', lib).map((e) => [e.name, e.state]))
    expect(states).toEqual({ title: 'same', coin: 'new', gold: 'same' })
  })

  it('tells a library that moved on from a change made in the project', () => {
    const f = takeFromLibrary(file(), 'Base', lib, [
      { kind: 'styles', name: 'title' },
      { kind: 'variables', name: 'gold' }
    ])
    // cambiata qui: la libreria è quella di prima
    const edited = { ...f, styles: { title: 'bold size=16' } }
    expect(libraryEntries(edited, 'Base', lib).find((e) => e.name === 'title')!.state).toBe(
      'different'
    )
    expect(libraryUpdates(edited, 'Base', lib)).toEqual([])
    // cambiata nella libreria
    const moved: SharedLibrary = {
      ...lib,
      variables: { ...lib.variables, gold: { type: 'color', color: '#ffd700' } }
    }
    expect(libraryUpdates(f, 'Base', moved)).toEqual([
      { kind: 'variables', name: 'gold', state: 'updated' }
    ])
    // un omonimo mai preso dalla libreria non è un aggiornamento
    expect(
      libraryUpdates(file({ variables: { gold: { type: 'color', color: '#000' } } }), 'Base', lib)
    ).toEqual([])
    // aggiornata: torna uguale
    const again = takeFromLibrary(f, 'Base', moved, [{ kind: 'variables', name: 'gold' }])
    expect(libraryUpdates(again, 'Base', moved)).toEqual([])
    expect(again.variables!.gold).toEqual({ type: 'color', color: '#ffd700' })
  })

  it('sends entries to the library and links them', () => {
    const f = file({
      styles: { rule: 'italic' },
      variables: { red: { type: 'color', color: '#f00' } }
    })
    const sent = sendToLibrary(f, 'Base', lib, [
      { kind: 'styles', name: 'rule' },
      { kind: 'variables', name: 'red' },
      { kind: 'variables', name: 'missing' }
    ])
    expect(sent.library.styles).toEqual({ title: 'bold size=14', rule: 'italic' })
    expect(sent.library.variables.red).toEqual({ type: 'color', color: '#f00' })
    expect(lib.styles).toEqual({ title: 'bold size=14' })
    expect(libraryUpdates(sent.file, 'Base', sent.library)).toEqual([])
    expect(
      libraryEntries(sent.file, 'Base', sent.library).find((e) => e.name === 'red')!.state
    ).toBe('same')
  })

  it('finds the project images that the chosen variables need', () => {
    const f = file({
      variables: {
        coin: { type: 'image', src: 'icons/coin', bg: 'circle' },
        sword: { type: 'image', src: '@Base/sword' },
        web: { type: 'image', src: 'https://example.org/a.png' },
        note: { type: 'text', text: 'icons/coin' }
      }
    })
    const assets = ['icons/coin.png', '@Base/sword.png', 'circle.png']
    const all = Object.keys(f.variables!).map((name) => ({ kind: 'variables' as const, name }))
    expect(projectImagesOf(f, all, assets)).toEqual(['circle.png', 'icons/coin.png'])
  })
  it('follows the templates of the library by their print', () => {
    const withTpl: SharedLibrary = {
      ...lib,
      templates: { card: { file: 'stella-templates/card.zip', print: 'p1' } }
    }
    expect(parseLibrary(libraryJson(withTpl))).toEqual(withTpl)
    expect(templateEntries(file(), 'Base', withTpl, {})).toEqual([{ name: 'card', state: 'new' }])
    const linked = linkTemplate(file(), 'Base', 'card', 'p1')
    expect(templateEntries(linked, 'Base', withTpl, { card: 'p1' })[0].state).toBe('same')
    // cambiato nel progetto: la libreria è ferma, niente avviso
    expect(templateEntries(linked, 'Base', withTpl, { card: 'mine' })[0].state).toBe('different')
    expect(templateUpdates(linked, 'Base', withTpl, ['card'])).toEqual([])
    // la libreria va avanti
    const moved: SharedLibrary = {
      ...withTpl,
      templates: { card: { file: 'stella-templates/card.zip', print: 'p2' } }
    }
    expect(templateEntries(linked, 'Base', moved, { card: 'p1' })[0].state).toBe('updated')
    expect(templateUpdates(linked, 'Base', moved, ['card'])).toEqual(['card'])
    // un template eliminato dal progetto non avvisa più
    expect(templateUpdates(linked, 'Base', moved, [])).toEqual([])
    // mandare stili non tocca i template della libreria
    expect(
      sendToLibrary(file({ styles: { a: 'b' } }), 'Base', moved, []).library.templates
    ).toEqual(moved.templates)
    expect(templatePrint({ templates: [1], variables: {}, styles: {} })).not.toBe(
      templatePrint({ templates: [2], variables: {}, styles: {} })
    )
  })

  describe('pieces', () => {
    const clip = JSON.stringify({
      stella: 'layers',
      template: 'Card',
      layers: [
        {
          type: 'group',
          name: 'cost',
          children: [
            { type: 'image', name: 'coin', src: 'icons/coin' },
            { type: 'text', name: 'icons/coin', text: '3' }
          ]
        }
      ]
    })
    it('takes a piece from the layers copied in the editor, and gives them back to paste', () => {
      const piece = pieceOfClipboard(clip)!
      expect(pieceSize(piece)).toBe(3)
      expect(JSON.parse(pieceClipboard(piece))).toMatchObject({ stella: 'layers', template: '' })
      expect(pieceOfClipboard('hello')).toBeNull()
      expect(pieceOfClipboard(null)).toBeNull()
      expect(pieceOfClipboard('{"stella":"layers","layers":[]}')).toBeNull()
    })
    it('keeps the pieces in the library file, and leaves the key out when there are none', () => {
      const piece = pieceOfClipboard(clip)!
      const lib = sendPiece(emptyLibrary(), 'Cost', piece)
      expect(parseLibrary(libraryJson(lib)).pieces).toEqual({ Cost: piece })
      const none = removePiece(lib, 'Cost')
      expect(none.pieces).toBeUndefined()
      expect(libraryJson(none)).not.toContain('pieces')
    })
    it('lists the images of the project a piece needs, only from image layers', () => {
      const piece = pieceOfClipboard(clip)!
      expect(pieceImages(piece, ['icons/coin.svg', '@Shared/icons/star.svg'])).toEqual([
        'icons/coin.svg'
      ])
      expect(pieceImages(piece, ['@Shared/icons/coin.svg'])).toEqual([])
    })
  })
})
