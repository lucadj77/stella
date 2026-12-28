import { describe, expect, it } from 'vitest'
import { creditsText, type CreditsLabels } from '../credits'
import type { Sources } from '../../library'

const labels: CreditsLabels = {
  icons: (source, license) => `Icons from ${source}, ${license}`,
  font: (family, license) => `Font ${family}, ${license}`,
  licenseName: (spdx) => spdx
}

const icon = (title: string, author: string, license = 'CC-BY-3.0'): Sources[string] => ({
  kind: 'icon',
  source: 'game-icons.net',
  id: `${author.toLowerCase()}/${title}`,
  title,
  author,
  license,
  imported: '2026-10-18'
})

const sources: Sources = {
  'icons/spada.svg': icon('broadsword', 'Lorc'),
  'icons/scudo.svg': icon('shield', 'Lorc'),
  'icons/pozione.svg': icon('potion-ball', 'Delapouite'),
  'icons/astratto.svg': icon('abstract-001', 'Viscious Speed', 'CC0-1.0'),
  'fonts/Cinzel/Cinzel-400.ttf': {
    kind: 'font',
    source: 'Google Fonts',
    id: 'Cinzel',
    title: 'Cinzel 400',
    license: 'OFL-1.1',
    imported: '2026-10-18'
  },
  'fonts/Cinzel/Cinzel-700.ttf': {
    kind: 'font',
    source: 'Google Fonts',
    id: 'Cinzel',
    title: 'Cinzel 700',
    license: 'OFL-1.1',
    imported: '2026-10-18'
  }
}

describe('creditsText', () => {
  it('raggruppa le icone per licenza e autore e cita ogni font una volta', () => {
    expect(creditsText(sources, labels)).toBe(
      [
        'Icons from game-icons.net, CC-BY-3.0 (https://creativecommons.org/licenses/by/3.0/)',
        '- Delapouite: potion-ball',
        '- Lorc: broadsword, shield',
        '',
        'Icons from game-icons.net, CC0-1.0 (https://creativecommons.org/publicdomain/zero/1.0/)',
        '- Viscious Speed: abstract-001',
        '',
        'Font Cinzel, OFL-1.1 (https://openfontlicense.org)',
        ''
      ].join('\n')
    )
  })

  it('con l’elenco dei file usati cita solo quelli', () => {
    const text = creditsText(sources, labels, {
      assets: new Set(['icons/spada.svg']),
      fonts: new Set()
    })
    expect(text).toContain('- Lorc: broadsword\n')
    expect(text).not.toContain('Delapouite')
    expect(text).not.toContain('Cinzel')
  })
})

describe('immagini trovate con Cerca immagini', () => {
  const searched: Sources = {
    'images/castello.jpg': {
      kind: 'image',
      source: 'Openverse (flickr)',
      id: 'openverse:abc',
      title: 'Bodiam Castle',
      author: 'laszlo-photo',
      license: 'CC-BY-2.0',
      url: 'https://live.staticflickr.com/1/1_b.jpg',
      page: 'https://www.flickr.com/photos/x/1',
      imported: '2026-12-28'
    },
    'images/legno.jpg': {
      kind: 'image',
      source: 'Poly Haven',
      id: 'polyhaven:rough_wood',
      title: 'Rough Wood',
      author: 'Rob Tuytel',
      license: 'CC0-1.0',
      url: 'https://dl.polyhaven.org/x.jpg',
      page: 'https://polyhaven.com/a/rough_wood',
      imported: '2026-12-28'
    },
    'images/foto.png': {
      kind: 'image',
      source: 'example.com',
      id: 'https://example.com/foto.png',
      title: 'foto',
      license: '',
      url: 'https://example.com/foto.png',
      imported: '2026-12-28'
    }
  }
  const withSearched: CreditsLabels = {
    ...labels,
    images: () => 'From the internet:',
    searchedImages: (source, license) => `Images from ${source}, ${license}`
  }

  it('le raggruppa per fonte e licenza, con autore e pagina d\u2019origine', () => {
    const text = creditsText(searched, withSearched)
    expect(text).toContain(
      'Images from Openverse (flickr), CC-BY-2.0 (https://creativecommons.org/licenses/by/2.0/)\n' +
        '- Bodiam Castle, laszlo-photo (https://www.flickr.com/photos/x/1)'
    )
    expect(text).toContain('Images from Poly Haven, CC0-1.0')
    expect(text).toContain('- Rough Wood, Rob Tuytel (https://polyhaven.com/a/rough_wood)')
    // le altre immagini da internet restano nell'elenco di prima, solo una volta
    expect(text).toContain('From the internet:\n- foto: https://example.com/foto.png')
    expect(text).not.toContain('Bodiam Castle: ')
  })
})
