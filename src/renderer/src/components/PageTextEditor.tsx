import { useEffect, useImperativeHandle, useLayoutEffect, useRef } from 'react'
import { markupTree, treeMarkup, type Mark } from '../../../shared/model/docInlineEdit'
import { atomNode, domTree, fill } from './editDom'
import type { TextKind } from './pageInsert'

/** I segni di inizio blocco del Markdown, seguiti da uno spazio */
const BLOCK_MARKS: [RegExp, TextKind][] = [
  [/^# $/, 'h1'],
  [/^## $/, 'h2'],
  [/^### $/, 'h3'],
  [/^#### $/, 'h4'],
  [/^##### $/, 'h5'],
  [/^###### $/, 'h6'],
  [/^[-*+] $/, 'bullet'],
  [/^1[.)] $/, 'number'],
  [/^> $/, 'quote']
]

/**
 * Le formattazioni in linea del Markdown: si applicano quando dopo il segno di chiusura si scrive uno
 * spazio o un segno di punteggiatura, così si continua a scrivere fuori. _testo_ è la porzione che
 * non va a capo
 */
const AFTER = '([\\s.,;:!?)])$'
const MARK_SOURCES = [
  ['\\*\\*([^*\\s](?:[^*]*[^*\\s])?)\\*\\*', '**'],
  ['(?<![*\\w])\\*([^*\\s](?:[^*]*[^*\\s])?)\\*', '*'],
  ['~~([^~\\s](?:[^~]*[^~\\s])?)~~', '~~'],
  ['\\+\\+([^+\\s](?:[^+]*[^+\\s])?)\\+\\+', '++'],
  ['(?<![\\w_])_([^_\\s](?:[^_]*[^_\\s])?)_', 'nowrap']
] as const
const INLINE_MARKS: [RegExp, Mark | 'nowrap'][] = MARK_SOURCES.map(([re, mark]) => [
  new RegExp(re + AFTER),
  mark
])
/** Le stesse alla fine del blocco (Invio), senza niente dopo */
const FINAL_MARKS: [RegExp, Mark | 'nowrap'][] = MARK_SOURCES.map(([re, mark]) => [
  new RegExp(re + '()$'),
  mark
])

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
  /** Riconosce il Markdown mentre si scrive (impostazione dell'app, spenta di base) */
  markdown?: boolean
  /** Il campo diventa un titolo, un elenco o una nota: chi lo usa cambia il blocco */
  onKind?(kind: TextKind, empty: boolean): void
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
  ref,
  markdown = false,
  onKind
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

  const makeApi = (): EditorApi => ({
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
  })
  useImperativeHandle(ref, makeApi)

  /**
   * Con il riconoscimento del Markdown acceso: # all'inizio diventa un titolo, - un elenco, > una
   * nota; **testo**, *testo*, ~~testo~~, ++testo++ e _testo_ appena chiusi diventano formattati
   */
  const markdownInput = (final = false): void => {
    const sel = window.getSelection()
    const el = root.current
    if (!sel?.isCollapsed || !sel.rangeCount || !el) return
    const node = sel.anchorNode
    const at = sel.anchorOffset
    if (!node || node.nodeType !== Node.TEXT_NODE || !el.contains(node)) return
    const text = node as Text
    const before = text.data.slice(0, at).replace(/\u00a0/g, ' ')
    // il segno di un tipo di blocco, scritto all'inizio del campo e seguito da uno spazio
    if (!final && onKind && el.textContent?.replace(/\u00a0/g, ' ').startsWith(before)) {
      const kind = BLOCK_MARKS.find(([re]) => re.test(before))?.[1]
      if (kind) {
        text.deleteData(0, at)
        // un blocco vuoto non c'è nel testo: resta il segnaposto, scelto, da scrivere sopra
        const empty = !el.textContent
        if (empty) text.data = placeholder
        dirty.current = true
        onKind(kind, empty)
        return
      }
    }
    for (const [re, mark] of final ? FINAL_MARKS : INLINE_MARKS) {
      const m = re.exec(before)
      if (!m) continue
      const inner = m[1]
      const trail = m[2] ?? ''
      // il testo si divide: prima | la parte da formattare | quello che segue (con lo spazio)
      const mid = text.splitText(at - m[0].length)
      const rest = mid.splitText(m[0].length)
      mid.data = inner
      rest.insertData(0, trail === ' ' ? '\u00a0' : trail)
      if (mark === 'nowrap') {
        const r = document.createRange()
        r.selectNodeContents(mid)
        sel.removeAllRanges()
        sel.addRange(r)
        makeApi().span('nowrap')
      } else {
        const tag = { '**': 'b', '*': 'i', '++': 'u', '~~': 's' }[mark]
        const wrap = document.createElement(tag)
        mid.replaceWith(wrap)
        wrap.appendChild(mid)
      }
      // si continua a scrivere dopo la parte formattata, fuori dalla formattazione
      sel.collapse(rest, trail.length)
      dirty.current = true
      return
    }
  }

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
      if (markdown) markdownInput(true)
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
      onInput={() => {
        dirty.current = true
        if (markdown) markdownInput()
      }}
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
