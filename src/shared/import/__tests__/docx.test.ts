import JSZip from 'jszip'
import { describe, expect, it } from 'vitest'
import { docxImageFolder, docxName, importDocx } from '../docx'

const W = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"'

async function docx(body: string, extra: Record<string, string> = {}): Promise<Uint8Array> {
  const zip = new JSZip()
  zip.file(
    'word/document.xml',
    `<?xml version="1.0"?><w:document ${W}><w:body>${body}</w:body></w:document>`
  )
  zip.file(
    'word/styles.xml',
    `<w:styles ${W}><w:style w:styleId="Titolo1"><w:name w:val="heading 1"/></w:style>` +
      `<w:style w:styleId="Citazione"><w:name w:val="Quote"/></w:style></w:styles>`
  )
  zip.file(
    'word/numbering.xml',
    `<w:numbering ${W}><w:abstractNum w:abstractNumId="0"><w:lvl w:ilvl="0"><w:numFmt w:val="decimal"/></w:lvl></w:abstractNum>` +
      `<w:abstractNum w:abstractNumId="1"><w:lvl w:ilvl="0"><w:numFmt w:val="bullet"/></w:lvl></w:abstractNum>` +
      `<w:num w:numId="1"><w:abstractNumId w:val="0"/></w:num><w:num w:numId="2"><w:abstractNumId w:val="1"/></w:num></w:numbering>`
  )
  zip.file(
    'word/_rels/document.xml.rels',
    `<Relationships><Relationship Id="rId9" Target="media/image1.png"/><Relationship Id="rId8" Target="media/a.emf"/></Relationships>`
  )
  zip.file('word/media/image1.png', new Uint8Array([1, 2, 3]))
  zip.file('word/media/a.emf', new Uint8Array([1]))
  for (const [k, v] of Object.entries(extra)) zip.file(k, v)
  return zip.generateAsync({ type: 'uint8array' })
}

const p = (inner: string, pPr = ''): string =>
  `<w:p>${pPr ? `<w:pPr>${pPr}</w:pPr>` : ''}${inner}</w:p>`
const r = (text: string, rPr = ''): string =>
  `<w:r>${rPr ? `<w:rPr>${rPr}</w:rPr>` : ''}<w:t xml:space="preserve">${text}</w:t></w:r>`
const list = (id: string, text: string): string =>
  p(r(text), `<w:numPr><w:ilvl w:val="0"/><w:numId w:val="${id}"/></w:numPr>`)

describe('importDocx', () => {
  it('turns titles, formatting, lists, quotes and alignment into Markdown', async () => {
    const data = await docx(
      p(r('Rules'), '<w:pStyle w:val="Titolo1"/>') +
        p(
          r('Take ') +
            r('5 cards', '<w:b/>') +
            r(' and a ') +
            r('token', '<w:i/>') +
            r(' *now* &amp; [here]')
        ) +
        p(r('off', '<w:b w:val="0"/>')) +
        list('2', 'shuffle') +
        list('2', 'draw') +
        list('1', 'first') +
        list('1', 'second') +
        p(r('Said'), '<w:pStyle w:val="Citazione"/>') +
        p(r('Middle'), '<w:jc w:val="center"/>') +
        p('')
    )
    const out = await importDocx(data, 'Rules')
    expect(out.markdown).toBe(
      '# Rules\n\nTake **5 cards** and a *token* \\*now\\* & \\[here\\]\n\noff\n\n' +
        '- shuffle\n- draw\n\n1. first\n2. second\n\n> Said\n\n{center} Middle\n'
    )
    expect(out.lost).toEqual([])
  })

  it('writes tables with merged cells and escaped pipes', async () => {
    const tc = (t: string, pr = ''): string =>
      `<w:tc>${pr ? `<w:tcPr>${pr}</w:tcPr>` : ''}${p(r(t))}</w:tc>`
    const out = await importDocx(
      await docx(
        `<w:tbl><w:tr>${tc('Card')}${tc('Cost')}</w:tr><w:tr>${tc('a | b', '<w:gridSpan w:val="2"/>')}</w:tr></w:tbl>`
      ),
      'x'
    )
    expect(out.markdown).toBe('| Card | Cost |\n| --- | --- |\n| a \\| b |  |\n')
  })

  it('saves images in the assets and reports what is lost', async () => {
    const pic = (id: string): string =>
      `<w:r><w:drawing><wp:inline><wp:extent cx="720000" cy="360000"/><wp:docPr descr="A die"/><a:blip r:embed="${id}"/></wp:inline></w:drawing></w:r>`
    const out = await importDocx(
      await docx(
        p(pic('rId9')) +
          p(pic('rId9')) +
          p(pic('rId8')) +
          p(`<w:hyperlink r:id="x">${r('site')}</w:hyperlink>`),
        {
          'word/header1.xml': `<w:hdr ${W}>${p(r('Head'))}</w:hdr>`
        }
      ),
      'Règles du jeu'
    )
    expect(out.images.map((i) => i.path)).toEqual(['documents/regles-du-jeu/image1.png'])
    expect(out.markdown).toBe(
      '![A die](documents/regles-du-jeu/image1.png?width=20)\n\n![A die](documents/regles-du-jeu/image1.png?width=20)\n\nsite\n'
    )
    expect(out.lost.sort()).toEqual(['headers', 'images', 'links'])
  })

  it('picks a free folder for the images', () => {
    expect(docxImageFolder('Rules', ['documents/rules/a.png', 'documents/rules-2/b.png'])).toBe(
      'documents/rules-3'
    )
    expect(docxImageFolder('Rules', ['documents/rules-old/a.png'])).toBe('documents/rules')
  })

  it('names the document after the file', () => {
    expect(docxName('/a/b/Regolamento v2.docx')).toBe('Regolamento v2')
    expect(docxName('C:\\x\\Prova.DOCX')).toBe('Prova')
  })
})
