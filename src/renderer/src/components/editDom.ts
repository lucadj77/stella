import type { EdNode, Mark } from '../../../shared/model/docInlineEdit'

// Il testo formattato nei campi che si scrivono (sulla pagina del documento, nel pannello di
// scrittura): dall'albero di docInlineEdit al contenuto del campo e ritorno.

const TAG_MARK: Record<string, Mark> = {
  B: '**',
  STRONG: '**',
  I: '*',
  EM: '*',
  U: '++',
  S: '~~',
  STRIKE: '~~',
  DEL: '~~'
}

/** Il contenuto del campo come albero (docInlineEdit) */
export function domTree(parent: Node): EdNode[] {
  const out: EdNode[] = []
  parent.childNodes.forEach((n, k) => {
    if (n.nodeType === Node.TEXT_NODE) {
      out.push({ t: 'text', text: (n.textContent ?? '').replace(/\u00a0/g, ' ') })
      return
    }
    if (!(n instanceof HTMLElement)) return
    if (n.dataset.raw !== undefined) {
      out.push({ t: 'atom', raw: n.dataset.raw })
      return
    }
    if (n.tagName === 'BR') {
      // il <br> che il browser lascia in fondo a un campo non è un a capo
      if (k < parent.childNodes.length - 1) out.push({ t: 'br' })
      return
    }
    const children = domTree(n)
    if (n.dataset.attrs !== undefined) {
      out.push({ t: 'span', attrs: n.dataset.attrs, children })
      return
    }
    let mark: Mark | undefined = TAG_MARK[n.tagName]
    if (!mark && n.style.fontWeight && Number(n.style.fontWeight) >= 600) mark = '**'
    if (!mark && n.style.fontWeight === 'bold') mark = '**'
    if (!mark && n.style.fontStyle === 'italic') mark = '*'
    if (mark) out.push({ t: 'mark', mark, children })
    else {
      // un a capo dato dal browser con un <div>
      if ((n.tagName === 'DIV' || n.tagName === 'P') && out.length) out.push({ t: 'br' })
      out.push(...children)
    }
  })
  return out
}

const MARK_TAG: Record<Mark, string> = { '**': 'b', '*': 'i', '++': 'u', '~~': 's' }

/** L'aspetto di una porzione con attributi nel campo: colore, grassetto… (facoltativo) */
export type SpanLook = (attrs: string) => Partial<CSSStyleDeclaration> | null

/** Costruisce il contenuto del campo dall'albero */
export function fill(
  target: Node,
  nodes: EdNode[],
  atomHtml: (raw: string) => string,
  spanLook?: SpanLook
): void {
  const doc = target.ownerDocument!
  for (const n of nodes) {
    if (n.t === 'text') target.appendChild(doc.createTextNode(n.text))
    else if (n.t === 'br') target.appendChild(doc.createElement('br'))
    else if (n.t === 'atom') target.appendChild(atomNode(doc, n.raw, atomHtml))
    else if (n.t === 'span') {
      const el = doc.createElement('span')
      el.className = 'page-edit-span'
      el.dataset.attrs = n.attrs
      el.title = `{${n.attrs}}`
      const look = spanLook?.(n.attrs)
      if (look) Object.assign(el.style, look)
      fill(el, n.children, atomHtml, spanLook)
      target.appendChild(el)
    } else {
      const el = doc.createElement(MARK_TAG[n.mark])
      fill(el, n.children, atomHtml, spanLook)
      target.appendChild(el)
    }
  }
}

export function atomNode(
  doc: Document,
  raw: string,
  atomHtml: (raw: string) => string
): HTMLElement {
  const el = doc.createElement('span')
  el.className = 'page-edit-atom'
  el.contentEditable = 'false'
  el.dataset.raw = raw
  // codice e link delle note hanno già il loro aspetto: nessun suggerimento col markup
  if (!/^(`|\[[^\]]*\]\(https?:)/.test(raw)) el.title = raw
  el.innerHTML = atomHtml(raw)
  return el
}
