import { describe, expect, it } from 'vitest'
import { assetRefName, resolveAsset } from '../assets'
import { isValidSharedName, sharedNameFor, splitSharedPath } from '../sharedFolders'

const assets = [
  'images/spada.png',
  '@Base/images/spada.png',
  '@Base/icons/scudo.svg',
  '@Base/tokens/moneta.png',
  '@Altro/moneta.png'
]

describe('cartelle condivise: ricerca dei nomi', () => {
  it('un file del progetto vince su quello condiviso con lo stesso nome', () => {
    expect(resolveAsset('spada', assets)).toEqual({ ok: true, path: 'images/spada.png' })
  })

  it('un nome che esiste solo in una cartella condivisa la trova', () => {
    expect(resolveAsset('scudo', assets)).toEqual({ ok: true, path: '@Base/icons/scudo.svg' })
  })

  it('lo stesso nome in due cartelle condivise è ambiguo', () => {
    expect(resolveAsset('moneta', assets)).toMatchObject({
      ok: false,
      reason: 'ambiguous',
      candidates: ['@Base/tokens/moneta.png', '@Altro/moneta.png']
    })
  })

  it('@Nome/ cerca solo in quella cartella, anche nelle sottocartelle', () => {
    expect(resolveAsset('@Base/spada', assets)).toEqual({
      ok: true,
      path: '@Base/images/spada.png'
    })
    expect(resolveAsset('@Altro/moneta', assets)).toEqual({ ok: true, path: '@Altro/moneta.png' })
    expect(resolveAsset('@base/tokens/moneta.png', assets)).toEqual({
      ok: true,
      path: '@Base/tokens/moneta.png'
    })
    expect(resolveAsset('@Base/drago', assets)).toMatchObject({ ok: false, reason: 'missing' })
    expect(resolveAsset('@Nessuna/spada', assets)).toMatchObject({ ok: false, reason: 'missing' })
  })

  it('il nome da scrivere per un file condiviso coperto è @Nome/nome', () => {
    expect(assetRefName('images/spada.png', assets)).toBe('spada')
    expect(assetRefName('@Base/images/spada.png', assets)).toBe('@Base/spada')
    expect(assetRefName('@Base/icons/scudo.svg', assets)).toBe('scudo')
    expect(assetRefName('@Altro/moneta.png', assets)).toBe('@Altro/moneta')
  })
})

describe('cartelle condivise: nomi', () => {
  it('divide il percorso', () => {
    expect(splitSharedPath('@Base/images/a.png')).toEqual({ name: 'Base', rest: 'images/a.png' })
    expect(splitSharedPath('images/a.png')).toBeNull()
  })

  it('nomi validi e proposte', () => {
    expect(isValidSharedName('Icone fantasy')).toBe(true)
    expect(isValidSharedName('a/b')).toBe(false)
    expect(isValidSharedName('')).toBe(false)
    expect(sharedNameFor('immagini (comuni)', [])).toBe('immagini comuni')
    expect(sharedNameFor('Base', ['base'])).toBe('Base 2')
    expect(sharedNameFor('...', [])).toBe('Shared')
  })
})
