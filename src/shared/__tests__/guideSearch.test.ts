import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import {
  guideParts,
  headingAnchor,
  markWords,
  plainMarkdown,
  resolveGuideLink,
  searchGuide
} from '../guideSearch'

const read = (lang: string): string =>
  readFileSync(new URL(`../../../docs/${lang}/README.md`, import.meta.url), 'utf8')

describe('guide search', () => {
  it('gives the same anchors as GitHub', () => {
    expect(headingAnchor('5. Entering and editing components')).toBe(
      '5-entering-and-editing-components'
    )
    expect(headingAnchor("9.1 L'assistente formule")).toBe('91-lassistente-formule')
    expect(headingAnchor('5.7 Componenti in più lingue')).toBe('57-componenti-in-più-lingue')
  })

  it('finds every link of the contents among the sections', () => {
    for (const lang of ['guida', 'guide']) {
      const md = read(lang)
      const anchors = new Set(guideParts(md).map((p) => p.anchor))
      const contents = md.slice(0, md.indexOf('## 1.'))
      const links = [...contents.matchAll(/\]\(#([^)]+)\)/g)].map((m) => m[1])
      expect(links.length).toBeGreaterThan(20)
      for (const l of links)
        if (!/^(installare-stella|installing-stella)$/.test(l)) expect(anchors).toContain(l)
    }
  })

  it('puts the sections with the words in the title first', () => {
    const parts = guideParts(read('guide'))
    const hits = searchGuide(parts, 'folding dice')
    expect(hits.length).toBeGreaterThan(0)
    expect(hits.map((h) => h.part.anchor)).toContain('112-print-pdf')
    const grid = searchGuide(parts, 'grid')
    expect(grid[0].part.title).toMatch(/grid/i)
  })

  it('ignores accents and case', () => {
    const parts = guideParts(read('guida'))
    expect(searchGuide(parts, 'PIU LINGUE').map((h) => h.part.anchor)).toContain(
      '57-componenti-in-più-lingue'
    )
  })

  it('keeps sections inside code blocks out of the headings', () => {
    const parts = guideParts('## A\n\ntext\n\n```\n## not a heading\n```\n\n### B\n\nmore')
    expect(parts.map((p) => p.title)).toEqual(['A', 'B'])
    expect(parts[1].chapter).toBe('A')
  })

  it('turns Markdown into plain text', () => {
    expect(plainMarkdown('**Bold** and [a link](#x) ![img](a.png) `code`')).toBe(
      'Bold and a link code'
    )
  })

  it('marks the words found', () => {
    expect(markWords('Più lingue', 'piu')).toEqual([
      { text: 'Più', hit: true },
      { text: ' lingue', hit: false }
    ])
  })
})

describe('guide paragraphs', () => {
  it('keeps bold lead-ins and list items apart', () => {
    const [part] = guideParts(
      '## A\n\n**Folding dice.** With **To fold** every die.\n\n- **Bleed**: with bleed\n- plain item'
    )
    expect(part.paragraphs).toEqual([
      { lead: 'Folding dice.', text: 'With To fold every die.', md: 'With **To fold** every die.' },
      { lead: 'Bleed:', text: 'with bleed', item: true },
      { text: 'plain item', item: true }
    ])
    expect(part.text).toContain('Folding dice. With To fold every die.')
  })

  it('keeps the guide images, alone or in HTML tables, out of the text', () => {
    const [part] = guideParts(
      '## A\n\nText.\n\n![The editor](img/editor.png)\n\n<table><tr>\n<td><img src="img/a.png" alt="First"></td>\n<td><img src="img/b.png" alt="Second"></td>\n</tr></table>\n\n| `![x](img/c.png)` | code |'
    )
    expect(part.paragraphs.filter((p) => p.image).map((p) => p.image)).toEqual([
      { src: 'img/editor.png', alt: 'The editor' },
      { src: 'img/a.png', alt: 'First' },
      { src: 'img/b.png', alt: 'Second' }
    ])
    expect(part.text).not.toContain('editor.png')
  })

  it('keeps code blocks and tables as they are, for reading', () => {
    const [part] = guideParts(
      '## A\n\nSee [B](#b).\n\n```table\nmove card\n  to hand\n```\n\n| Word | Meaning |\n|---|---|\n| `pick` | **choose** |\n\nAfter.'
    )
    expect(part.paragraphs).toEqual([
      { text: 'See B.', md: 'See [B](#b).' },
      { text: 'move card\n  to hand', code: true },
      {
        text: 'Word · Meaning\npick · choose',
        rows: [
          ['Word', 'Meaning'],
          ['`pick`', '**choose**']
        ]
      },
      { text: 'After.' }
    ])
  })

  it('finds every image of both guides in their img folders', () => {
    for (const lang of ['guida', 'guide']) {
      const images = guideParts(read(lang)).flatMap((p) =>
        p.paragraphs.flatMap((q) => (q.image ? [q.image.src] : []))
      )
      expect(images.length).toBeGreaterThan(50)
      for (const src of images)
        expect(existsSync(new URL(`../../../docs/${lang}/${src}`, import.meta.url)), src).toBe(true)
    }
  })
})

describe('guide links', () => {
  const parts = [
    { anchor: '1-a', title: '1. A', level: 2, text: '', paragraphs: [] },
    { anchor: 'cmd.md', title: 'Cmd', level: 1, text: '', paragraphs: [] },
    { anchor: 'cmd.md#2-b', title: '2. B', level: 2, text: '', paragraphs: [] }
  ]

  it('finds anchors in the same document, in another one and in the guide', () => {
    expect(resolveGuideLink(parts, '#2-b', 'cmd.md#2-b')).toBe('cmd.md#2-b')
    expect(resolveGuideLink(parts, '#1-a', undefined)).toBe('1-a')
    expect(resolveGuideLink(parts, 'cmd.md', '1-a')).toBe('cmd.md')
    expect(resolveGuideLink(parts, './cmd.md#2-b', '1-a')).toBe('cmd.md#2-b')
    expect(resolveGuideLink(parts, 'README.md#1-a', 'cmd.md')).toBe('1-a')
    expect(resolveGuideLink(parts, '1-a', undefined)).toBe('1-a')
  })

  it('leaves out files that are not read in the app', () => {
    expect(resolveGuideLink(parts, '../cli.md', '1-a')).toBeNull()
    expect(resolveGuideLink(parts, '#missing', '1-a')).toBeNull()
  })

  it('keeps the title of a document with its introduction when asked', () => {
    const md = '# Title\n\nIntro.\n\n## Indice\n\n- x\n\n## 1. A\n\ntext'
    expect(guideParts(md, true).map((p) => [p.level, p.title])).toEqual([
      [1, 'Title'],
      [2, '1. A']
    ])
    expect(guideParts(md).map((p) => p.title)).toEqual(['1. A'])
  })
})
