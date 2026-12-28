import { describe, expect, it } from 'vitest'
import {
  filterPolyHaven,
  metQuery,
  openverseLicense,
  openverseQuery,
  parseMetObject,
  parseMetSearch,
  parseOpenverse,
  parsePolyHavenList,
  polyHavenCategories,
  polyHavenDiffuse,
  printCm,
  sourceLabel,
  suggestImageName
} from '../imageSearch'
import { licenseClass } from '../iconify'
import { licenseUrl } from '../model/credits'

describe('Openverse', () => {
  it('traduce le licenze in SPDX', () => {
    expect(openverseLicense('cc0', '1.0')).toBe('CC0-1.0')
    expect(openverseLicense('pdm', '1.0')).toBe('PDM-1.0')
    expect(openverseLicense('by', '2.0')).toBe('CC-BY-2.0')
    expect(openverseLicense('by-sa', '4.0')).toBe('CC-BY-SA-4.0')
    expect(licenseClass('CC-BY-2.0')).toBe('attribution')
    expect(licenseClass('CC-BY-SA-2.0')).toBe('restricted')
    expect(licenseClass('PDM-1.0')).toBe('free')
    expect(licenseUrl('CC-BY-SA-2.0')).toBe('https://creativecommons.org/licenses/by-sa/2.0/')
  })

  it('chiede solo licenze per giochi in vendita e modificabili', () => {
    const url = openverseQuery('dragon', { kind: 'illustration', hideRestricted: true, page: 2 })
    const q = new URL(url).searchParams
    expect(q.get('q')).toBe('dragon')
    expect(q.get('page')).toBe('2')
    expect(q.get('license_type')).toBe('commercial,modification')
    expect(q.get('category')).toBe('illustration,digitized_artwork')
    expect(q.get('license')).toBe('cc0,pdm,by')
    expect(new URL(openverseQuery('x', {})).searchParams.has('license')).toBe(false)
  })

  it('legge i risultati', () => {
    const r = parseOpenverse(
      {
        result_count: 240,
        page_count: 12,
        results: [
          {
            id: 'a65f8e51',
            title: 'Castle',
            creator: 'mbergisch',
            license: 'by',
            license_version: '2.0',
            source: 'flickr',
            foreign_landing_url: 'https://www.flickr.com/photos/1',
            url: 'https://live.staticflickr.com/1_b.jpg',
            thumbnail: 'https://api.openverse.org/v1/images/a65f8e51/thumb/',
            width: 1024,
            height: 768
          },
          { title: 'senza id' }
        ]
      },
      1
    )
    expect(r.total).toBe(240)
    expect(r.more).toBe(true)
    expect(r.hits).toHaveLength(1)
    expect(r.hits[0]).toMatchObject({
      source: 'openverse',
      license: 'CC-BY-2.0',
      author: 'mbergisch',
      provider: 'flickr',
      width: 1024
    })
    expect(sourceLabel(r.hits[0])).toBe('Openverse (flickr)')
  })
})

describe('Poly Haven', () => {
  const list = parsePolyHavenList({
    rough_wood: {
      name: 'Rough Wood',
      tags: ['planks', 'old'],
      categories: ['wood', 'natural'],
      authors: { 'Rob Tuytel': 'All' }
    },
    castle_brick_07: {
      name: 'Castle Brick 07',
      tags: ['wall'],
      categories: ['brick', 'man made', 'collection: x'],
      authors: {}
    }
  })

  it('cerca per nome, tag e categoria', () => {
    expect(filterPolyHaven(list, 'wood').map((t) => t.id)).toEqual(['rough_wood'])
    expect(filterPolyHaven(list, 'wall').map((t) => t.id)).toEqual(['castle_brick_07'])
    expect(filterPolyHaven(list, 'castle wall').map((t) => t.id)).toEqual(['castle_brick_07'])
    expect(filterPolyHaven(list, '', 'wood').map((t) => t.id)).toEqual(['rough_wood'])
    expect(filterPolyHaven(list, 'stone')).toEqual([])
    expect(polyHavenCategories(list).map(([c]) => c)).not.toContain('collection: x')
  })

  it('sceglie il file del colore della risoluzione chiesta, o la più vicina', () => {
    const files = {
      Diffuse: {
        '1k': { jpg: { url: 'https://dl/1k.jpg' } },
        '4k': { jpg: { url: 'https://dl/4k.jpg' } }
      }
    }
    expect(polyHavenDiffuse(files, '1k')?.url).toBe('https://dl/1k.jpg')
    expect(polyHavenDiffuse(files, '4k')?.url).toBe('https://dl/4k.jpg')
    // 2k manca: la più vicina, la più piccola a pari distanza
    expect(polyHavenDiffuse(files, '2k')?.url).toBe('https://dl/1k.jpg')
    expect(polyHavenDiffuse({}, '2k')).toBeNull()
  })
})

describe('Metropolitan Museum', () => {
  it('usa la ricerca v1.1 a pagine', () => {
    const q = new URL(metQuery('dragon', 3, 40)).searchParams
    expect(metQuery('x', 1)).toContain('/v1.1/search?')
    expect(q.get('offset')).toBe('80')
    expect(q.get('limit')).toBe('40')
    expect(parseMetSearch({ total: 5, objectIDs: [1, 2] })).toEqual({ total: 5, ids: [1, 2] })
    expect(parseMetSearch({ total: 0, objectIDs: null }).ids).toEqual([])
  })

  it('tiene solo le opere di pubblico dominio con immagine', () => {
    const base = {
      objectID: 471062,
      title: 'Dragon',
      artistDisplayName: '',
      objectDate: 'ca. 1400',
      primaryImageSmall: 'https://images.metmuseum.org/small.jpg',
      primaryImage: 'https://images.metmuseum.org/big.jpg',
      objectURL: 'https://www.metmuseum.org/art/collection/search/471062'
    }
    expect(parseMetObject({ ...base, isPublicDomain: true })).toMatchObject({
      license: 'CC0-1.0',
      thumb: base.primaryImageSmall,
      full: base.primaryImage,
      provider: 'ca. 1400'
    })
    expect(parseMetObject({ ...base, isPublicDomain: false })).toBeNull()
    expect(
      parseMetObject({ ...base, isPublicDomain: true, primaryImage: '', primaryImageSmall: '' })
    ).toBeNull()
  })
})

describe('comuni', () => {
  it('calcola la grandezza di stampa a 300 dpi', () => {
    expect(printCm(1024)).toBe(8.7)
    expect(printCm(472)).toBe(4)
  })

  it('propone un nome di file valido dal titolo', () => {
    expect(suggestImageName('Bodiam Castle, East Sussex')).toBe('bodiam-castle-east-sussex')
    expect(suggestImageName('Città.jpg')).toBe('citta')
    expect(suggestImageName('百楽兎')).toBe('百楽兎')
    expect(suggestImageName('!!!', 'image')).toBe('image')
  })
})
