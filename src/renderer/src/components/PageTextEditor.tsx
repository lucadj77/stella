import { useEffect, useImperativeHandle, useLayoutEffect, useRef } from 'react'
import { markupTree, treeMarkup, type EdNode, type Mark } from '../../../shared/model/docInlineEdit'

// Il campo con cui si scrive un titolo, un paragrafo, una nota o una voce di elenco direttamente
// sulla pagina del documento: ha l'aspetto del blocco (lo mette l'anteprima, DocumentPreview) e
// mostra il testo già formattato. Icone, variabili e immagini in linea sono gettoni che non si
// rompono; le porzioni con uno stile hanno una sottolineatura leggera. Quando si finisce (clic
// fuori, Invio, Esc) il campo torna testo con il markup (docInlineEdit.ts).

export type EditTag = 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'p' | 'blockquote' | 'span'

/** Come si è finito di scrivere */
export type EditEnd =
  /** clic fuori o Esc; body null se non è cambiato nulla */
  | { kind: 'done'; body: string | null; select: boolean }
  /** Invio: il testo prima del cursore resta, quello dopo va in un blocco nuovo */
  | { kind: 'split'; before: string; after: string }
  /** Cancella a inizio di un campo vuoto: il blocco va via */
  | { kind: 'remove' }
  /** ↑ dalla prima riga o ↓ dall'ultima: si passa al blocco di testo vicino */
  | { kind: 'move'; body: string | null; dir: -1 | 1 }

/** Dove mettere il cursore all'inizio */
export type EditCaret = { x: number; y: number } | 'start' | 'end' | 'all'

/** Comandi della barra della pagina sul campo aperto */
export interface EditorApi {
  mark(m: Mark): void
  /** Mette gli attributi (".stile" o altri) sul testo scelto; null li toglie */
  span(attrs: string | null): void
  /** Gli attributi della porzione dove sta il cursore, o null */
  spanAttrs(): string | null
  /** Inserisce un gettone (una variabile, un'icona) al cursore */
  atom(raw: string): void
  /** Il testo scelto, senza markup */
  selected(): string
  /** Tiene il campo aperto mentre una finestra prende il fuoco, e ricorda la selezione */
  hold(): void
  /** Torna al campo dopo la finestra, con la selezione di prima */
  release(): void
  /** Il testo scritto, se è cambiato, e chiude il campo senza avvisare */
  close(): string | null
}

interface Props {
  tag: EditTag
  style?: React.CSSProperties
  /** Il testo con il markup da cui parte */
  body: string
  caret?: EditCaret
  /** Il disegno di un gettone (icona, variabile…) come HTML */
  atomHtml(raw: string): string
  /** Testo mostrato quando il campo è vuoto */
  placeholder: string
  onEnd(end: EditEnd): void
  ref?: React.Ref<EditorApi>
}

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
function domTree(parent: Node): EdNode[] {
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

/** Costruisce il contenuto del campo dall'albero */
function fill(target: Node, nodes: EdNode[], atomHtml: (raw: string) => string): void {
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
      fill(el, n.children, atomHtml)
      target.appendChild(el)
    } else {
      const el = doc.createElement(MARK_TAG[n.mark])
      fill(el, n.children, atomHtml)
      target.appendChild(el)
    }
  }
}

function atomNode(doc: Document, raw: string, atomHtml: (raw: string) => string): HTMLElement {
  const el = doc.createElement('span')
  el.className = 'page-edit-atom'
  el.contentEditable = 'false'
  el.dataset.raw = raw
  el.title = raw
  el.innerHTML = atomHtml(raw)
  return el
}

/** Il markup del contenuto di un tratto del campo */
const rangeMarkup = (range: Range): string => {
  const box = document.createElement('div')
  box.appendChild(range.cloneContents())
  return treeMarkup(domTree(box))
}

export default function PageTextEditor({
  tag: Tag,
  style,
  body,
  caret = 'end',
  atomHtml,
  placeholder,
  onEnd,
  ref
}: Props): React.JSX.Element {
  const root = useRef<HTMLElement>(null)
  const dirty = useRef(false)
  const ended = useRef(false)
  const held = useRef<Range | null>(null)
  const holding = useRef(false)
  const end = useRef(onEnd)
  useEffect(() => {
    end.current = onEnd
  })

  // il contenuto si costruisce una volta: poi è il browser a cambiarlo mentre si scrive
  useLayoutEffect(() => {
    const el = root.current
    if (!el) return
    el.replaceChildren()
    fill(el, markupTree(body), atomHtml)
    el.focus({ preventScroll: true })
    const sel = window.getSelection()
    if (!sel) return
    const range = document.createRange()
    if (caret === 'all') range.selectNodeContents(el)
    else if (caret === 'start') range.setStart(el, 0)
    else if (caret === 'end') {
      range.selectNodeContents(el)
      range.collapse(false)
    } else {
      const at = document.caretRangeFromPoint?.(caret.x, caret.y)
      if (at && el.contains(at.startContainer)) {
        range.setStart(at.startContainer, at.startOffset)
        range.collapse(true)
      } else {
        range.selectNodeContents(el)
        range.collapse(false)
      }
    }
    sel.removeAllRanges()
    sel.addRange(range)
    // il campo si apre una volta per blocco: body e caret contano solo all'inizio
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const current = (): string | null => {
    const el = root.current
    if (!el || !dirty.current) return null
    return treeMarkup(domTree(el))
  }
  const finish = (e: EditEnd): void => {
    if (ended.current) return
    ended.current = true
    end.current(e)
  }

  /** Il tratto scelto, se sta nel campo */
  const range = (): Range | null => {
    const sel = window.getSelection()
    const el = root.current
    if (!sel?.rangeCount || !el) return null
    const r = sel.getRangeAt(0)
    return el.contains(r.commonAncestorContainer) ? r : null
  }

  useImperativeHandle(ref, () => ({
    mark(m) {
      root.current?.focus()
      document.execCommand('styleWithCSS', false, 'false')
      const cmd = { '**': 'bold', '*': 'italic', '++': 'underline', '~~': 'strikeThrough' }[m]
      document.execCommand(cmd)
      dirty.current = true
    },
    span(attrs) {
      const r = range()
      if (!r) return
      dirty.current = true
      // dentro una porzione con attributi: si cambiano quelli
      const host = (
        r.commonAncestorContainer instanceof HTMLElement
          ? r.commonAncestorContainer
          : r.commonAncestorContainer.parentElement
      )?.closest<HTMLElement>('[data-attrs]')
      if (host && root.current?.contains(host)) {
        if (attrs === null) host.replaceWith(...host.childNodes)
        else {
          host.dataset.attrs = attrs
          host.title = `{${attrs}}`
        }
        return
      }
      if (attrs === null || r.collapsed) return
      const el = document.createElement('span')
      el.className = 'page-edit-span'
      el.dataset.attrs = attrs
      el.title = `{${attrs}}`
      el.appendChild(r.extractContents())
      r.insertNode(el)
      const sel = window.getSelection()
      const after = document.createRange()
      after.selectNodeContents(el)
      sel?.removeAllRanges()
      sel?.addRange(after)
    },
    spanAttrs() {
      const r = range()
      const node = r?.commonAncestorContainer
      const host = (node instanceof HTMLElement ? node : node?.parentElement)?.closest<HTMLElement>(
        '[data-attrs]'
      )
      return host && root.current?.contains(host) ? (host.dataset.attrs ?? null) : null
    },
    atom(raw) {
      root.current?.focus()
      const r = range()
      const el = root.current
      if (!el) return
      const node = atomNode(document, raw, atomHtml)
      if (r) {
        r.deleteContents()
        r.insertNode(node)
      } else el.appendChild(node)
      const after = document.createRange()
      after.setStartAfter(node)
      after.collapse(true)
      const sel = window.getSelection()
      sel?.removeAllRanges()
      sel?.addRange(after)
      dirty.current = true
    },
    selected() {
      return range()?.toString() ?? ''
    },
    hold() {
      holding.current = true
      held.current = range()?.cloneRange() ?? null
    },
    close() {
      ended.current = true
      return current()
    },
    release() {
      holding.current = false
      const el = root.current
      if (!el) return
      el.focus({ preventScroll: true })
      if (held.current) {
        const sel = window.getSelection()
        sel?.removeAllRanges()
        sel?.addRange(held.current)
      }
    }
  }))

  const onKeyDown = (e: React.KeyboardEvent): void => {
    const el = root.current
    if (!el) return
    const mod = e.metaKey || e.ctrlKey
    if (mod && !e.altKey && !e.shiftKey && ['b', 'i', 'u'].includes(e.key.toLowerCase())) {
      e.preventDefault()
      document.execCommand('styleWithCSS', false, 'false')
      document.execCommand({ b: 'bold', i: 'italic', u: 'underline' }[e.key.toLowerCase()]!)
      dirty.current = true
      return
    }
    if (e.key === 'Escape') {
      e.preventDefault()
      finish({ kind: 'done', body: current(), select: true })
      return
    }
    if (e.key === 'Enter' && e.shiftKey) {
      e.preventDefault()
      document.execCommand('insertLineBreak')
      dirty.current = true
      return
    }
    if (e.key === 'Enter' && !mod) {
      e.preventDefault()
      const r = range()
      if (!r) return
      const before = document.createRange()
      before.setStart(el, 0)
      before.setEnd(r.startContainer, r.startOffset)
      const after = document.createRange()
      after.setStart(r.endContainer, r.endOffset)
      after.setEnd(el, el.childNodes.length)
      finish({ kind: 'split', before: rangeMarkup(before), after: rangeMarkup(after) })
      return
    }
    if (e.key === 'Backspace' && !el.textContent && !el.querySelector('[data-raw]')) {
      e.preventDefault()
      finish({ kind: 'remove' })
      return
    }
    if ((e.key === 'ArrowUp' || e.key === 'ArrowDown') && !e.shiftKey && !mod) {
      const r = range()
      if (!r || !r.collapsed) return
      const box = el.getBoundingClientRect()
      const at = r.getClientRects()[0] ?? r.startContainer.parentElement?.getBoundingClientRect()
      if (!at) return
      const line = at.height || 16
      if (e.key === 'ArrowUp' && at.top - box.top < line * 0.8) {
        e.preventDefault()
        finish({ kind: 'move', body: current(), dir: -1 })
      } else if (e.key === 'ArrowDown' && box.bottom - at.bottom < line * 0.8) {
        e.preventDefault()
        finish({ kind: 'move', body: current(), dir: 1 })
      }
    }
  }

  return (
    <Tag
      ref={root as React.Ref<never>}
      className="page-edit"
      style={style}
      contentEditable
      suppressContentEditableWarning
      spellCheck
      data-placeholder={placeholder}
      onInput={() => (dirty.current = true)}
      onKeyDown={onKeyDown}
      onPaste={(e) => {
        // si incolla solo il testo: niente formattazione di altri programmi
        e.preventDefault()
        const text = e.clipboardData.getData('text/plain').replace(/\s*\n\s*/g, ' ')
        document.execCommand('insertText', false, text)
        dirty.current = true
      }}
      onDrop={(e) => e.preventDefault()}
      onBlur={() => {
        if (holding.current) return
        finish({ kind: 'done', body: current(), select: false })
      }}
      onClick={(e) => e.stopPropagation()}
    />
  )
}
