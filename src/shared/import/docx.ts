import JSZip from 'jszip'
import { treeMarkup, type EdNode, type Mark } from '../model/docInlineEdit'
import { IMAGE_EXTENSIONS } from '../model/assets'
import { find, findAll, isNode, kid, kids, parseXml, type XmlNode } from './xmlTree'

// Un documento di Word (.docx) diventa un documento di Stella in Markdown: titoli, paragrafi
// (con l'allineamento al centro o a destra), grassetto, corsivo, sottolineato, barrato, elenchi
// puntati e numerati, citazioni, tabelle e immagini. Le immagini vanno negli asset del progetto.
// Ciò che il Markdown non ha (caselle di testo, colonne, note a piè di pagina, intestazioni,
// grafici, equazioni, collegamenti) si perde o si semplifica, e `lost` lo dice.

export type DocxLoss =
  | 'textBoxes'
  | 'columns'
  | 'footnotes'
  | 'headers'
  | 'charts'
  | 'equations'
  | 'links'
  | 'images'
  | 'comments'

export interface DocxImport {
  markdown: string
  /** Immagini da scrivere in assets/, con il percorso relativo ad assets/ */
  images: { path: string; data: Uint8Array }[]
  lost: DocxLoss[]
}

interface Ctx {
  styles: Map<string, { name: string; outline?: number; numId?: string; ilvl?: string }>
  /** numId → livello → formato (bullet, decimal…) */
  numbering: Map<string, Map<string, string>>
  rels: Map<string, string>
  zip: JSZip
  folder: string
  images: { path: string; data: Uint8Array }[]
  /** Immagini già lette, per non scriverle due volte */
  media: Map<string, string>
  lost: Set<DocxLoss>
}

const val = (n: XmlNode | undefined): string | undefined => n?.attrs['w:val']

/** Una proprietà accesa (w:b, w:i…): presente e non spenta con val="0"/"false" */
const on = (rPr: XmlNode | undefined, name: string): boolean => {
  const p = kid(rPr, name)
  if (!p) return false
  const v = val(p)
  return v === undefined || !/^(0|false|off|none)$/i.test(v)
}

async function readXml(zip: JSZip, path: string): Promise<XmlNode | undefined> {
  const f = zip.file(path)
  return f ? parseXml(await f.async('string')) : undefined
}

function readStyles(doc: XmlNode | undefined): Ctx['styles'] {
  const out: Ctx['styles'] = new Map()
  for (const s of findAll(doc, 'w:style')) {
    const id = s.attrs['w:styleId']
    if (!id) continue
    const pPr = kid(s, 'w:pPr')
    const outline = val(kid(pPr, 'w:outlineLvl'))
    // gli stili «Elenco puntato» e simili hanno la numerazione nello stile
    const numPr = kid(pPr, 'w:numPr')
    out.set(id, {
      name: (val(kid(s, 'w:name')) ?? id).toLowerCase(),
      ...(outline !== undefined ? { outline: Number(outline) } : {}),
      ...(numPr ? { numId: val(kid(numPr, 'w:numId')), ilvl: val(kid(numPr, 'w:ilvl')) } : {})
    })
  }
  return out
}

function readNumbering(doc: XmlNode | undefined): Ctx['numbering'] {
  const abstract = new Map<string, Map<string, string>>()
  for (const a of findAll(doc, 'w:abstractNum')) {
    const levels = new Map<string, string>()
    for (const l of kids(a, 'w:lvl'))
      levels.set(l.attrs['w:ilvl'] ?? '0', val(kid(l, 'w:numFmt')) ?? 'bullet')
    abstract.set(a.attrs['w:abstractNumId'] ?? '', levels)
  }
  const out: Ctx['numbering'] = new Map()
  for (const n of findAll(doc, 'w:num')) {
    const levels = abstract.get(val(kid(n, 'w:abstractNumId')) ?? '')
    if (levels) out.set(n.attrs['w:numId'] ?? '', levels)
  }
  return out
}

function readRels(doc: XmlNode | undefined): Map<string, string> {
  const out = new Map<string, string>()
  for (const r of findAll(doc, 'Relationship'))
    if (r.attrs.Id && r.attrs.Target) out.set(r.attrs.Id, r.attrs.Target)
  return out
}

/** Livello del titolo (1-6) dello stile del paragrafo, 0 se non è un titolo */
function headingLevel(ctx: Ctx, styleId: string | undefined, pPr: XmlNode | undefined): number {
  const own = val(kid(pPr, 'w:outlineLvl'))
  if (own !== undefined && Number(own) < 6) return Number(own) + 1
  if (!styleId) return 0
  const s = ctx.styles.get(styleId)
  const name = s?.name ?? styleId.toLowerCase()
  if (name === 'title') return 1
  const m = /^heading\s*(\d)$/.exec(name)
  if (m) return Math.min(6, Number(m[1]))
  if (s?.outline !== undefined && s.outline < 6) return s.outline + 1
  return 0
}

const isQuote = (ctx: Ctx, styleId: string | undefined): boolean =>
  !!styleId && /quote/.test(ctx.styles.get(styleId)?.name ?? styleId.toLowerCase())

/** Il testo con il markup di un paragrafo (o di una cella), con le immagini come ![]() */
async function inlines(ctx: Ctx, parent: XmlNode): Promise<EdNode[]> {
  const out: EdNode[] = []
  for (const c of parent.children) {
    if (!isNode(c)) continue
    switch (c.name) {
      case 'w:r':
        out.push(...(await run(ctx, c)))
        break
      case 'w:hyperlink':
        ctx.lost.add('links')
        out.push(...(await inlines(ctx, c)))
        break
      case 'w:ins':
      case 'w:smartTag':
      case 'w:customXml':
      case 'w:fldSimple':
        out.push(...(await inlines(ctx, c)))
        break
      case 'w:sdt':
        out.push(...(await inlines(ctx, kid(c, 'w:sdtContent') ?? c)))
        break
      case 'm:oMath':
      case 'm:oMathPara':
        ctx.lost.add('equations')
        break
      default:
        break
    }
  }
  return out
}

async function run(ctx: Ctx, r: XmlNode): Promise<EdNode[]> {
  const rPr = kid(r, 'w:rPr')
  const parts: EdNode[] = []
  for (const c of r.children) {
    if (!isNode(c)) continue
    if (c.name === 'w:t')
      parts.push({ t: 'text', text: c.children.filter((x) => !isNode(x)).join('') })
    else if (c.name === 'w:tab') parts.push({ t: 'text', text: ' ' })
    else if (c.name === 'w:br' && c.attrs['w:type'] !== 'page' && c.attrs['w:type'] !== 'column')
      parts.push({ t: 'br' })
    else if (c.name === 'w:noBreakHyphen') parts.push({ t: 'text', text: '-' })
    else if (c.name === 'w:drawing' || c.name === 'w:pict' || c.name === 'mc:AlternateContent') {
      const img = await image(
        ctx,
        c.name === 'mc:AlternateContent' ? (kid(c, 'mc:Choice') ?? c) : c
      )
      if (img) parts.push({ t: 'atom', raw: img })
    } else if (c.name === 'w:footnoteReference' || c.name === 'w:endnoteReference')
      ctx.lost.add('footnotes')
    else if (c.name === 'w:commentReference') ctx.lost.add('comments')
  }
  if (!parts.length) return []
  const marks: Mark[] = []
  if (on(rPr, 'w:b')) marks.push('**')
  if (on(rPr, 'w:i')) marks.push('*')
  const u = val(kid(rPr, 'w:u'))
  if (kid(rPr, 'w:u') && u !== 'none') marks.push('++')
  if (on(rPr, 'w:strike') || on(rPr, 'w:dstrike')) marks.push('~~')
  // le immagini restano fuori dai segni: un grassetto non le contiene
  let nodes: EdNode[] = parts
  for (const m of marks.reverse())
    nodes = groupText(nodes, (list) => ({ t: 'mark', mark: m, children: list }))
  return nodes
}

/** Avvolge i tratti di testo (non le immagini) con un segno */
function groupText(nodes: EdNode[], wrap: (list: EdNode[]) => EdNode): EdNode[] {
  const out: EdNode[] = []
  let cur: EdNode[] = []
  const flush = (): void => {
    if (cur.length) out.push(wrap(cur))
    cur = []
  }
  for (const n of nodes) {
    if (n.t === 'atom') {
      flush()
      out.push(n)
    } else cur.push(n)
  }
  flush()
  return out
}

const safeFolder = (name: string): string =>
  name
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^A-Za-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase() || 'documento'

/** L'immagine di un disegno di Word, salvata negli asset; null se non è un'immagine */
async function image(ctx: Ctx, drawing: XmlNode): Promise<string | null> {
  if (find(drawing, 'c:chart') || find(drawing, 'dgm:relIds')) {
    ctx.lost.add('charts')
    return null
  }
  if (find(drawing, 'w:txbxContent') || find(drawing, 'wps:txbx')) {
    // il testo delle caselle si legge a parte (blocks), qui solo il segno della perdita
    ctx.lost.add('textBoxes')
  }
  const blip = find(drawing, 'a:blip') ?? find(drawing, 'v:imagedata')
  const id = blip?.attrs['r:embed'] ?? blip?.attrs['r:id']
  if (!id) return null
  const target = ctx.rels.get(id)
  if (!target) return null
  const path = target.startsWith('/')
    ? target.slice(1)
    : `word/${target}`.replace(/\/[^/]+\/\.\.\//g, '/')
  // la misura scelta in Word, in millimetri (1 mm = 36000 EMU)
  const cx = Number(find(drawing, 'wp:extent')?.attrs.cx)
  const size = cx > 0 ? `?width=${Math.round(cx / 3600) / 10}` : ''
  const known = ctx.media.get(path)
  const alt =
    find(drawing, 'wp:docPr')
      ?.attrs.descr?.replace(/[[\]\n]/g, ' ')
      .trim() ?? ''
  if (known) return `![${alt}](${known}${size})`
  const file = ctx.zip.file(path)
  const ext = path.slice(path.lastIndexOf('.')).toLowerCase()
  if (!file || !IMAGE_EXTENSIONS.includes(ext)) {
    ctx.lost.add('images')
    return null
  }
  const name = `${ctx.folder}/${path.slice(path.lastIndexOf('/') + 1).replace(/[^A-Za-z0-9._-]+/g, '-')}`
  ctx.images.push({ path: name, data: await file.async('uint8array') })
  ctx.media.set(path, name)
  return `![${alt}](${name}${size})`
}

/** Il testo di un paragrafo con il markup, su una riga */
async function paragraphText(ctx: Ctx, p: XmlNode): Promise<string> {
  return treeMarkup(await inlines(ctx, p)).trim()
}

async function table(ctx: Ctx, tbl: XmlNode): Promise<string> {
  const rows: string[][] = []
  for (const tr of kids(tbl, 'w:tr')) {
    const row: string[] = []
    for (const tc of kids(tr, 'w:tc')) {
      const tcPr = kid(tc, 'w:tcPr')
      const span = Number(val(kid(tcPr, 'w:gridSpan')) ?? 1) || 1
      const merged = kid(tcPr, 'w:vMerge') && val(kid(tcPr, 'w:vMerge')) !== 'restart'
      const lines: string[] = []
      if (!merged)
        for (const p of findAll(tc, 'w:p')) {
          const s = await paragraphText(ctx, p)
          if (s) lines.push(s)
        }
      row.push(lines.join('<br>').replace(/\|/g, '\\|'))
      for (let k = 1; k < span; k++) row.push('')
    }
    rows.push(row)
  }
  if (!rows.length) return ''
  const width = Math.max(...rows.map((r) => r.length))
  const line = (r: string[]): string =>
    '| ' + Array.from({ length: width }, (_, k) => r[k] ?? '').join(' | ') + ' |'
  return [line(rows[0]), '|' + ' --- |'.repeat(width), ...rows.slice(1).map(line)].join('\n')
}

/** Le caselle di testo di un paragrafo, senza le copie di riserva (mc:Fallback) */
function textBoxes(n: XmlNode, out: XmlNode[] = []): XmlNode[] {
  for (const c of n.children) {
    if (!isNode(c) || c.name === 'mc:Fallback') continue
    if (c.name === 'w:txbxContent') out.push(c)
    else textBoxes(c, out)
  }
  return out
}

interface Block {
  text: string
  /** Le voci di uno stesso elenco stanno attaccate, senza una riga vuota fra loro */
  list?: 'bullet' | 'number'
}

async function blocks(ctx: Ctx, body: XmlNode, out: Block[] = []): Promise<Block[]> {
  const counters = new Map<string, number>()
  for (const c of body.children) {
    if (!isNode(c)) continue
    if (c.name === 'w:tbl') {
      const t = await table(ctx, c)
      if (t) out.push({ text: t })
    } else if (c.name === 'w:sdt') await blocks(ctx, kid(c, 'w:sdtContent') ?? c, out)
    else if (c.name === 'w:p') {
      const pPr = kid(c, 'w:pPr')
      if (Number(find(kid(pPr, 'w:sectPr'), 'w:cols')?.attrs['w:num'] ?? 1) > 1)
        ctx.lost.add('columns')
      const styleId = val(kid(pPr, 'w:pStyle'))
      const text = await paragraphText(ctx, c)
      // il testo delle caselle di testo diventa paragrafi normali, dopo quello che le contiene
      const boxes = textBoxes(c)
      if (!text && !boxes.length) continue
      const level = headingLevel(ctx, styleId, pPr)
      const numPr = kid(pPr, 'w:numPr')
      const style = styleId ? ctx.styles.get(styleId) : undefined
      const numId = val(kid(numPr, 'w:numId')) ?? style?.numId
      const jc = val(kid(pPr, 'w:jc'))
      const align = jc === 'center' ? 'center' : jc === 'right' || jc === 'end' ? 'right' : ''
      if (text) {
        if (level) {
          out.push({ text: `${'#'.repeat(level)} ${align ? `{${align}} ` : ''}${text}` })
        } else if (numId && numId !== '0') {
          const ilvl = val(kid(numPr, 'w:ilvl')) ?? style?.ilvl ?? '0'
          const fmt =
            ctx.numbering.get(numId)?.get(ilvl) ??
            (/number/.test(style?.name ?? '') ? 'decimal' : 'bullet')
          const indent = '  '.repeat(Math.min(Number(ilvl) || 0, 4))
          if (fmt === 'bullet' || fmt === 'none')
            out.push({ text: `${indent}- ${text}`, list: 'bullet' })
          else {
            const key = `${numId}:${ilvl}`
            const n = (counters.get(key) ?? 0) + 1
            counters.set(key, n)
            out.push({ text: `${indent}${n}. ${text}`, list: 'number' })
          }
        } else if (isQuote(ctx, styleId)) out.push({ text: `> ${text}` })
        // un'immagine sola è una figura: l'allineamento va nelle sue opzioni
        else if (/^!\[[^\]]*\]\([^)]*\)$/.test(text))
          out.push({
            text: align
              ? text.replace(/\)$/, `${text.includes('?') ? '&' : '?'}align=${align})`)
              : text
          })
        else out.push({ text: (align ? `{${align}} ` : '') + text })
      }
      for (const box of boxes) {
        ctx.lost.add('textBoxes')
        await blocks(ctx, box, out)
      }
    }
  }
  return out
}

/** Il nome del file senza estensione: il nome del documento e della cartella delle immagini */
export const docxName = (file: string): string =>
  file
    .replace(/^.*[\\/]/, '')
    .replace(/\.docx$/i, '')
    .trim() || 'Documento'

/**
 * La cartella delle immagini in assets/: documents/<nome>, con un numero se c'è già (un secondo
 * documento con lo stesso nome non cambia le immagini del primo)
 */
export function docxImageFolder(name: string, assets: string[]): string {
  const base = `documents/${safeFolder(name)}`
  const used = (f: string): boolean => assets.some((a) => a.startsWith(f + '/'))
  let folder = base
  for (let n = 2; used(folder); n++) folder = `${base}-${n}`
  return folder
}

export async function importDocx(
  data: Uint8Array,
  name: string,
  assets: string[] = []
): Promise<DocxImport> {
  const zip = await JSZip.loadAsync(data)
  const doc = await readXml(zip, 'word/document.xml')
  const body = find(doc, 'w:body')
  if (!body) throw new Error('not a Word document')
  const ctx: Ctx = {
    styles: readStyles(await readXml(zip, 'word/styles.xml')),
    numbering: readNumbering(await readXml(zip, 'word/numbering.xml')),
    rels: readRels(await readXml(zip, 'word/_rels/document.xml.rels')),
    zip,
    folder: docxImageFolder(name, assets),
    images: [],
    media: new Map(),
    lost: new Set()
  }
  if (Number(find(kid(body, 'w:sectPr'), 'w:cols')?.attrs['w:num'] ?? 1) > 1)
    ctx.lost.add('columns')
  for (const f of Object.keys(zip.files))
    if (/^word\/(header|footer)\d*\.xml$/.test(f)) {
      // intestazioni e piè di pagina con del testo: non passano nel documento
      const x = await readXml(zip, f)
      if (findAll(x, 'w:t').some((t) => t.children.some((c) => !isNode(c) && c.trim())))
        ctx.lost.add('headers')
    }
  const list = await blocks(ctx, body)
  let markdown = ''
  list.forEach((b, i) => {
    if (i) markdown += b.list && list[i - 1].list === b.list ? '\n' : '\n\n'
    markdown += b.text
  })
  return { markdown: markdown + '\n', images: ctx.images, lost: [...ctx.lost] }
}
