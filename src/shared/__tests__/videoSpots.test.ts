import { describe, expect, it } from 'vitest'
import { VIDEO_SPOTS, VIDEOS, clock, videoLink, videoLinks } from '../videoSpots'
import { videos as siteVideos } from '../../../site/texts.mjs'

describe('video tutorial nelle schermate', () => {
  it('ogni voce punta a un video e a un capitolo che esistono, in tutte e due le lingue', () => {
    for (const [spot, refs] of Object.entries(VIDEO_SPOTS)) {
      for (const [n, chapter] of refs) {
        const v = VIDEOS.find((x) => x.n === n)
        expect(v, `${spot}: video ${n}`).toBeTruthy()
        if (chapter === undefined) continue
        expect(v!.chapters.it[chapter], `${spot}: video ${n} capitolo ${chapter} IT`).toBeTruthy()
        expect(v!.chapters.en[chapter], `${spot}: video ${n} capitolo ${chapter} EN`).toBeTruthy()
      }
    }
  })

  it('i capitoli IT ed EN si corrispondono e partono da 0:00', () => {
    for (const v of VIDEOS) {
      expect(v.chapters.it.length, `video ${v.n}`).toBe(v.chapters.en.length)
      if (v.chapters.it.length) {
        expect(v.chapters.it[0][0]).toBe(0)
        expect(v.chapters.en[0][0]).toBe(0)
      }
    }
  })

  it('gli ID sono gli stessi del sito', () => {
    expect(VIDEOS.map((v) => v.n).sort((a, b) => a - b)).toEqual(
      siteVideos.map((v: { n: number }) => v.n).sort((a: number, b: number) => a - b)
    )
    for (const s of siteVideos as { n: number; url: { it: string; en: string } }[]) {
      const v = VIDEOS.find((x) => x.n === s.n)!
      expect(s.url.it).toBe(`https://www.youtube.com/watch?v=${v.id.it}`)
      expect(s.url.en).toBe(`https://www.youtube.com/watch?v=${v.id.en}`)
    }
  })

  it('apre il video al minuto del capitolo nella lingua giusta', () => {
    const it = videoLink([20, 3], 'it')!
    expect(it.url).toBe('https://www.youtube.com/watch?v=zLVh4VNaADg&t=241s')
    expect(it.chapter).toBe('Formattare una parte del testo')
    const en = videoLink([20, 3], 'en')!
    expect(en.url).toBe('https://www.youtube.com/watch?v=-zQmXMRJBog&t=222s')
    // una lingua che non ha video usa quelli in inglese
    expect(videoLink([20, 3], 'de')!.url).toBe(en.url)
    expect(videoLink([2], 'it')!.url).toBe('https://www.youtube.com/watch?v=l7tMw_gYE7k')
  })

  it('più schermate insieme non ripetono la stessa voce', () => {
    const links = videoLinks(['layer.value', 'editor'], 'it')
    expect(new Set(links.map((l) => l.url)).size).toBe(links.length)
  })

  it('scrive i minuti', () => {
    expect(clock(0)).toBe('0:00')
    expect(clock(241)).toBe('4:01')
    expect(clock(3723)).toBe('1:02:03')
  })
})
