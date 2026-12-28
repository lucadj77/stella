import { useEffect, useImperativeHandle, useLayoutEffect, useRef } from 'react'
import type { Mark } from '../../../shared/model/docInlineEdit'
import {
  cardLines,
  linesText,
  nextPrefix,
  prefixInfo,
  withParaAttrs,
  type CardLine
} from '../../../shared/model/cardInlineEdit'
import { atomNode, domTree, fill, type SpanLook } from './editDom'
import { markdownInline, useBraceHelp } from './codeTyping'

// Il campo del pannello di scrittura: il testo di una carta o di un livello si scrive già
// formattato, una riga sotto l'altra. Icone, testi salvati e campi sono gettoni che non si rompono
// e si modificano con un clic; l'inizio delle righe (stile del paragrafo, elenco, titolo) è un
// segno grigio che resta com'era. Ogni modifica torna subito testo con il markup (cardInlineEdit).

/** Comandi della barra del pannello */
export interface WritingApi {
  mark(m: Mark): void
  /** Cambia gli attributi della porzione scelta (o di quella dove sta il cursore) */
  span(change: (current: string | null) => string | null): void
  /** Cambia gli attributi dei paragrafi scelti (o di quello dove sta il cursore) */
  para(change: (attrs: string) => string): void
  /** Gli attributi del paragrafo dove sta il cursore ("" se non ne ha) */
  paraAttrs(): string
  /** Gli attributi della porzione dove sta il cursore, o null */
  spanAttrs(): string | null
  /** Il testo della porzione dove sta il cursore */
  spanText(): string
  /** Grassetto e corsivo che coprono tutta la porzione dove sta il cursore */
  spanMarks(): { bold: boolean; italic: boolean }
  /** Dà uno stile alla porzione dove sta il cursore e ne toglie grassetto e corsivo */
  styleSpan(attrs: string): void
  /** Inserisce un gettone al cursore e lo restituisce */
  atom(raw: string): HTMLElement | null
  /** Cambia un gettone (null lo toglie) */
  replaceAtom(el: HTMLElement, raw: string | null): void
  /** Il testo scelto, senza markup */
  selected(): string
  /** Il testo scelto con il suo markup, senza l'inizio delle righe */
  selectedMarkup(): string
  /** Allarga la scelta alla formattazione che copre tutto il testo scelto (per sostituirla) */
  selectWhole(): void
  focus(): void
}

interface Props {
  /** Il testo con il markup */
  value: string
  placeholder: string
  atomHtml(raw: string): string
  spanLook?: SpanLook
  onChange(value: string): void
  /** Clic su un gettone */
  onAtom(el: HTMLElement, raw: string): void
  ref?: React.Ref<WritingApi>
  /** Campi della carta, proposti scrivendo { */
  fields: string[]
  /** ⚙ › Codice mentre scrivi: Markdown e {nome} diventano formattazione e gettoni */
  codeTyping?: boolean
}

/** I segni di inizio riga del Markdown, seguiti da uno spazio, e la parte iniziale che diventano */
const LINE_MARKS: [RegExp, string][] = [
  [/^# $/, '# '],
  [/^## $/, '## '],
  [/^[-*+] $/, '- '],
  [/^1[.)] $/, '1. '],
  [/^> $/, '> ']
]

const BLOCK_LABEL: Record<string, string> = {
  h1: 'H1',
  h2: 'H2',
  note: '❝',
  bullet: '•',
  rule: ''
}

/** Una riga del campo, con la sua parte iniziale come segno grigio */
function lineNode(doc: Document, prefix: string, suffix: string): HTMLDivElement {
  const el = doc.createElement('div')
  el.className = 'write-line'
  setPrefix(el, prefix)
  el.dataset.suffix = suffix
  return el
}

function setPrefix(el: HTMLElement, prefix: string): void {
  const info = prefixInfo(prefix)
  el.dataset.prefix = prefix
  const label = [
    info.block === 'number' ? `${info.number}.` : info.block ? BLOCK_LABEL[info.block] : '',
    info.attrs ? `¶ ${info.attrs}` : ''
  ]
    .filter(Boolean)
    .join(' ')
  if (label) el.dataset.label = label
  else delete el.dataset.label
  if (info.block) el.dataset.block = info.block
  else delete el.dataset.block
  el.title = prefix.trim()
  if (!info.attrs) el.removeAttribute('style')
  const words = info.attrs.split(/\s+/)
  el.style.textAlign = ['center', 'right', 'justify'].find((a) => words.includes(a)) ?? ''
  el.style.textWrap = words.includes('balance') ? 'balance' : ''
  if (info.block === 'rule') el.contentEditable = 'false'
  else el.removeAttribute('contenteditable')
}

/** Le righe scritte nel campo; il testo fuori da una riga (dopo aver cancellato tutto) è una riga */
function readLines(root: HTMLElement): CardLine[] {
  const out: CardLine[] = []
  let loose: Node[] = []
  const flush = (): void => {
    if (!loose.length) return
    const box = root.ownerDocument.createElement('div')
    for (const n of loose) box.appendChild(n.cloneNode(true))
    out.push({ prefix: '', nodes: domTree(box), suffix: '' })
    loose = []
  }
  root.childNodes.forEach((n) => {
    if (n instanceof HTMLElement && n.classList.contains('write-line')) {
      flush()
      out.push({
        prefix: n.dataset.prefix ?? '',
        nodes: n.dataset.block === 'rule' ? [] : domTree(n),
        suffix: n.dataset.suffix ?? ''
      })
    } else if (n instanceof HTMLElement && (n.tagName === 'DIV' || n.tagName === 'P')) {
      // una riga fatta dal browser
      flush()
      out.push({ prefix: '', nodes: domTree(n), suffix: '' })
    } else loose.push(n)
  })
  flush()
  return out.length ? out : [{ prefix: '', nodes: [], suffix: '' }]
}

export default function WritingEditor({
  value,
  placeholder,
  atomHtml,
  spanLook,
  onChange,
  onAtom,
  ref,
  fields,
  codeTyping = false
}: Props): React.JSX.Element {
  const root = useRef<HTMLDivElement>(null)
  /** L'ultimo testo scritto o mostrato: un valore diverso arriva da fuori e ricostruisce il campo */
  const shown = useRef<string | null>(null)
  /** L'ultimo punto del cursore nel campo, per inserire dopo che un menu ha preso il fuoco */
  const last = useRef<Range | null>(null)
  const change = useRef(onChange)
  const look = useRef({ atomHtml, spanLook })
  useEffect(() => {
    change.current = onChange
    look.current = { atomHtml, spanLook }
  })

  const build = (text: string): void => {
    const el = root.current
    if (!el) return
    el.replaceChildren()
    for (const l of cardLines(text)) {
      const line = lineNode(document, l.prefix, l.suffix)
      // lo stile del paragrafo ({.flavor}) si vede sulla riga, come sulla carta
      const attrs = prefixInfo(l.prefix).attrs
      const st = attrs ? look.current.spanLook?.(attrs) : null
      if (st) Object.assign(line.style, st)
      fill(line, l.nodes, look.current.atomHtml, look.current.spanLook)
      if (!line.childNodes.length && l.prefix !== '---')
        line.appendChild(document.createElement('br'))
      el.appendChild(line)
    }
    el.classList.toggle('empty', !text)
    shown.current = text
  }

  useLayoutEffect(() => {
    if (value !== shown.current) build(value)
  }, [value])

  // all'apertura si scrive subito, in fondo al testo
  useLayoutEffect(() => {
    const el = root.current
    const line = el?.lastElementChild
    if (!el || !line) return
    el.focus({ preventScroll: true })
    const r = document.createRange()
    r.selectNodeContents(line)
    r.collapse(false)
    const sel = window.getSelection()
    sel?.removeAllRanges()
    sel?.addRange(r)
  }, [])

  // i gettoni si ridisegnano quando cambiano le variabili o gli stili del progetto
  useEffect(() => {
    const el = root.current
    if (!el) return
    el.querySelectorAll<HTMLElement>('[data-raw]').forEach((a) => {
      a.innerHTML = atomHtml(a.dataset.raw ?? '')
    })
  }, [atomHtml])

  useEffect(() => {
    const onSel = (): void => {
      const sel = window.getSelection()
      const el = root.current
      if (!sel?.rangeCount || !el) return
      const r = sel.getRangeAt(0)
      if (el.contains(r.commonAncestorContainer)) last.current = r.cloneRange()
    }
    document.addEventListener('selectionchange', onSel)
    return () => document.removeEventListener('selectionchange', onSel)
  }, [])

  const emit = (): void => {
    const el = root.current
    if (!el) return
    const text = linesText(readLines(el))
    el.classList.toggle('empty', !text)
    if (text === shown.current) return
    shown.current = text
    change.current(text)
  }

  /** Il tratto scelto nel campo, o l'ultimo punto dove stava il cursore */
  const range = (): Range | null => {
    const sel = window.getSelection()
    const el = root.current
    if (!el) return null
    if (sel?.rangeCount) {
      const r = sel.getRangeAt(0)
      if (el.contains(r.commonAncestorContainer)) return r
    }
    const r = last.current
    if (r && el.contains(r.commonAncestorContainer)) {
      el.focus({ preventScroll: true })
      sel?.removeAllRanges()
      sel?.addRange(r)
      return r
    }
    return null
  }

  /** Mette dentro una riga il testo rimasto fuori (succede dopo aver cancellato tutto) */
  const wrapLoose = (): void => {
    const el = root.current
    if (!el) return
    const sel = window.getSelection()
    const r = sel?.rangeCount ? sel.getRangeAt(0) : null
    const at = r ? { node: r.startContainer, offset: r.startOffset } : null
    let line: HTMLDivElement | null = null
    let moved = false
    for (const n of [...el.childNodes]) {
      if (n instanceof HTMLElement && (n.tagName === 'DIV' || n.tagName === 'P')) {
        if (!n.classList.contains('write-line')) {
          n.classList.add('write-line')
          setPrefix(n, '')
          n.dataset.suffix = ''
        }
        line = null
        continue
      }
      if (!line) {
        line = lineNode(document, '', '')
        el.insertBefore(line, n)
      }
      line.appendChild(n)
      moved = true
    }
    if (moved && at && sel && el.contains(at.node)) {
      const back = document.createRange()
      back.setStart(
        at.node,
        Math.min(at.offset, at.node.childNodes.length || at.node.textContent?.length || 0)
      )
      back.collapse(true)
      sel.removeAllRanges()
      sel.addRange(back)
    }
  }

  const lineOf = (n: Node): HTMLElement | null => {
    const el = root.current
    let x: Node | null = n
    while (x && x.parentNode !== el) x = x.parentNode
    return x instanceof HTMLElement ? x : null
  }

  const caretTo = (node: Node, offset: number): void => {
    const r = document.createRange()
    r.setStart(node, offset)
    r.collapse(true)
    const sel = window.getSelection()
    sel?.removeAllRanges()
    sel?.addRange(r)
  }

  /** Il grassetto o la porzione con stile più esterni che hanno tutto e solo il testo scelto */
  const wholeHost = (r: Range): HTMLElement | null => {
    const text = r.toString()
    let host: HTMLElement | null = null
    for (
      let n: Node | null = r.commonAncestorContainer;
      n && n !== root.current && !(n instanceof HTMLElement && n.classList.contains('write-line'));
      n = n.parentNode
    )
      if (n instanceof HTMLElement && n.textContent === text) host = n
    return host
  }

  /** La porzione con attributi dove sta il cursore */
  const spanHost = (): HTMLElement | null => {
    const node = range()?.commonAncestorContainer
    const host = (node instanceof HTMLElement ? node : node?.parentElement)?.closest<HTMLElement>(
      '[data-attrs]'
    )
    return host && root.current?.contains(host) ? host : null
  }

  useImperativeHandle(ref, () => ({
    mark(m) {
      if (!range()) return
      document.execCommand('styleWithCSS', false, 'false')
      const cmd = { '**': 'bold', '*': 'italic', '++': 'underline', '~~': 'strikeThrough' }[m]
      document.execCommand(cmd)
      emit()
    },
    span(changeAttrs) {
      const r = range()
      if (!r) return
      const node = r.commonAncestorContainer
      const host = (node instanceof HTMLElement ? node : node.parentElement)?.closest<HTMLElement>(
        '[data-attrs]'
      )
      if (host && root.current?.contains(host)) {
        const next = changeAttrs(host.dataset.attrs ?? null)
        if (next === null) host.replaceWith(...host.childNodes)
        else {
          host.dataset.attrs = next
          host.title = `{${next}}`
          host.removeAttribute('style')
          const st = look.current.spanLook?.(next)
          if (st) Object.assign(host.style, st)
        }
        emit()
        return
      }
      const next = changeAttrs(null)
      if (next === null || r.collapsed) return
      const el = document.createElement('span')
      el.className = 'page-edit-span'
      el.dataset.attrs = next
      el.title = `{${next}}`
      const st = look.current.spanLook?.(next)
      if (st) Object.assign(el.style, st)
      el.appendChild(r.extractContents())
      r.insertNode(el)
      const after = document.createRange()
      after.selectNodeContents(el)
      const sel = window.getSelection()
      sel?.removeAllRanges()
      sel?.addRange(after)
      emit()
    },
    para(change) {
      const r = range()
      if (!r || !root.current) return
      const lineOf = (n: Node): HTMLElement | null =>
        (n instanceof HTMLElement ? n : n.parentElement)?.closest<HTMLElement>('.write-line') ??
        null
      const first = lineOf(r.startContainer)
      const last = lineOf(r.endContainer)
      if (!first) return
      const lines = [...root.current.querySelectorAll<HTMLElement>('.write-line')]
      const a = lines.indexOf(first)
      const b = last ? lines.indexOf(last) : a
      for (const line of lines.slice(a, Math.max(a, b) + 1))
        if (line.dataset.block !== 'rule')
          setPrefix(line, withParaAttrs(line.dataset.prefix ?? '', change))
      emit()
    },
    paraAttrs() {
      const r = range()
      const n = r?.startContainer
      const line = (n instanceof HTMLElement ? n : n?.parentElement)?.closest<HTMLElement>(
        '.write-line'
      )
      return line ? prefixInfo(line.dataset.prefix ?? '').attrs : ''
    },
    spanAttrs() {
      const r = range()
      const node = r?.commonAncestorContainer
      const host = (node instanceof HTMLElement ? node : node?.parentElement)?.closest<HTMLElement>(
        '[data-attrs]'
      )
      return host && root.current?.contains(host) ? (host.dataset.attrs ?? null) : null
    },
    spanMarks() {
      const host = spanHost()
      const text = host?.textContent?.trim() ?? ''
      const covers = (sel: string): boolean =>
        !!text &&
        [...(host?.querySelectorAll(sel) ?? [])]
          .map((e) => e.textContent)
          .join('')
          .trim() === text
      return { bold: covers('b, strong'), italic: covers('i, em') }
    },
    styleSpan(attrs) {
      const host = spanHost()
      if (!host) return
      host.querySelectorAll('b, strong, i, em').forEach((e) => e.replaceWith(...e.childNodes))
      host.dataset.attrs = attrs
      host.title = `{${attrs}}`
      host.removeAttribute('style')
      const st = look.current.spanLook?.(attrs)
      if (st) Object.assign(host.style, st)
      emit()
    },
    spanText() {
      return spanHost()?.textContent ?? ''
    },
    atom(raw) {
      const el = root.current
      if (!el) return null
      const r = range()
      const node = atomNode(document, raw, look.current.atomHtml)
      if (r && lineOf(r.startContainer)) {
        r.deleteContents()
        r.insertNode(node)
      } else {
        el.focus({ preventScroll: true })
        let line = el.lastElementChild as HTMLElement | null
        if (!line) {
          line = lineNode(document, '', '')
          el.appendChild(line)
        }
        line.querySelector(':scope > br:last-child')?.remove()
        line.appendChild(node)
      }
      // uno spazio dopo il gettone, se non c'è, per continuare a scrivere fuori
      const next = node.nextSibling
      if (!next || (next.nodeType === Node.TEXT_NODE && !next.textContent)) {
        node.after(document.createTextNode(' '))
        caretTo(node.nextSibling!, 1)
      } else caretTo(node.parentNode!, [...node.parentNode!.childNodes].indexOf(node) + 1)
      emit()
      return node
    },
    replaceAtom(atom, raw) {
      if (!root.current?.contains(atom)) return
      const parent = atom.parentNode
      const at = parent ? [...parent.childNodes].indexOf(atom) : -1
      if (raw === null) atom.remove()
      else {
        atom.dataset.raw = raw
        atom.title = raw
        atom.innerHTML = look.current.atomHtml(raw)
      }
      // il cursore va subito dopo il gettone (o dove stava)
      if (parent && at >= 0) {
        const r = document.createRange()
        const next = raw === null ? null : atom.nextSibling
        // dopo lo spazio che segue il gettone, se c'è
        if (next?.nodeType === Node.TEXT_NODE && /^[\s\u00a0]/.test(next.textContent ?? ''))
          r.setStart(next, 1)
        else r.setStart(parent, Math.min(at + (raw === null ? 0 : 1), parent.childNodes.length))
        r.collapse(true)
        last.current = r
      }
      emit()
    },
    selected() {
      return range()?.toString() ?? ''
    },
    selectWhole() {
      const r = range()
      const host = r && !r.collapsed ? wholeHost(r) : null
      if (!r || !host) return
      r.setStartBefore(host)
      r.setEndAfter(host)
      const sel = window.getSelection()
      sel?.removeAllRanges()
      sel?.addRange(r)
      last.current = r.cloneRange()
    },
    selectedMarkup() {
      const r = range()
      if (!r || r.collapsed) return ''
      const host = wholeHost(r)
      const box = document.createElement('div')
      box.appendChild(host ? host.cloneNode(true) : r.cloneContents())
      return linesText(readLines(box).map((l) => ({ ...l, prefix: '', suffix: '' }))).trim()
    },
    focus() {
      const el = root.current
      if (!el) return
      el.focus({ preventScroll: true })
      // torna dove stava il cursore prima che un menu o un riquadro prendesse il fuoco
      const r = last.current
      if (r && el.contains(r.commonAncestorContainer)) {
        const sel = window.getSelection()
        sel?.removeAllRanges()
        sel?.addRange(r)
      }
    }
  }))

  /** Va a capo: il testo dopo il cursore passa in una riga nuova (un elenco continua) */
  const splitLine = (): void => {
    wrapLoose()
    const r = range()
    if (!r) return
    r.deleteContents()
    const line = lineOf(r.startContainer)
    if (!line) return
    // Invio su una voce vuota chiude l'elenco
    const prefix = line.dataset.prefix ?? ''
    if (nextPrefix(prefix) && !line.textContent && !line.querySelector('[data-raw]')) {
      setPrefix(line, '')
      return
    }
    const tail = document.createRange()
    tail.setStart(r.startContainer, r.startOffset)
    tail.setEnd(line, line.childNodes.length)
    const moved = tail.extractContents()
    const next = lineNode(document, nextPrefix(prefix), line.dataset.suffix ?? '')
    line.dataset.suffix = ''
    next.appendChild(moved)
    // una riga vuota ha bisogno di un <br> per avere altezza e il cursore
    if (!next.textContent && !next.querySelector('[data-raw]')) {
      next.replaceChildren(document.createElement('br'))
    }
    if (!line.textContent && !line.querySelector('[data-raw]'))
      line.replaceChildren(document.createElement('br'))
    line.after(next)
    caretTo(next, 0)
  }

  const braces = useBraceHelp({ enabled: codeTyping, root, fields, atomHtml, onChange: emit })

  /** - all'inizio di una riga senza segno diventa un elenco, # un titolo, > una nota */
  const lineMark = (): boolean => {
    const sel = window.getSelection()
    const node = sel?.anchorNode
    if (!sel?.isCollapsed || !node || node.nodeType !== Node.TEXT_NODE) return false
    const line = lineOf(node)
    if (!line || prefixInfo(line.dataset.prefix ?? '').block) return false
    const text = node as Text
    const before = text.data.slice(0, sel.anchorOffset).replace(/\u00a0/g, ' ')
    if (!line.textContent?.replace(/\u00a0/g, ' ').startsWith(before)) return false
    const mark = LINE_MARKS.find(([re]) => re.test(before))?.[1]
    if (!mark) return false
    text.deleteData(0, sel.anchorOffset)
    setPrefix(line, (line.dataset.prefix ?? '') + mark)
    if (!line.textContent && !line.querySelector('[data-raw]')) {
      line.replaceChildren(document.createElement('br'))
      caretTo(line, 0)
    } else caretTo(text, 0)
    return true
  }

  const onKeyDown = (e: React.KeyboardEvent): void => {
    const el = root.current
    if (!el) return
    if (braces.onKeyDown(e)) return
    const mod = e.metaKey || e.ctrlKey
    if (mod && !e.altKey && !e.shiftKey && ['b', 'i', 'u'].includes(e.key.toLowerCase())) {
      e.preventDefault()
      document.execCommand('styleWithCSS', false, 'false')
      document.execCommand({ b: 'bold', i: 'italic', u: 'underline' }[e.key.toLowerCase()]!)
      emit()
      return
    }
    if (e.key === 'Enter' && e.shiftKey) {
      // a capo nello stesso paragrafo
      e.preventDefault()
      document.execCommand('insertLineBreak')
      emit()
      return
    }
    if (e.key === 'Enter' && !mod) {
      e.preventDefault()
      if (codeTyping) markdownInline(el, true, look.current.spanLook)
      splitLine()
      emit()
      return
    }
    if (e.key === 'Backspace' && !mod) {
      const r = range()
      if (!r || !r.collapsed) return
      const line = lineOf(r.startContainer)
      if (!line?.dataset.prefix) return
      const before = document.createRange()
      before.setStart(line, 0)
      before.setEnd(r.startContainer, r.startOffset)
      if (before.toString() || before.cloneContents().querySelector?.('[data-raw]')) return
      // a inizio riga si toglie prima il segno dell'elenco o lo stile del paragrafo
      e.preventDefault()
      setPrefix(line, '')
      emit()
    }
  }

  return (
    <>
      <div
        ref={root}
        className="write-edit"
        contentEditable
        suppressContentEditableWarning
        spellCheck
        role="textbox"
        aria-multiline
        data-placeholder={placeholder}
        onInput={() => {
          wrapLoose()
          if (codeTyping && root.current && !braces.onInput() && !lineMark())
            markdownInline(root.current, false, look.current.spanLook)
          emit()
        }}
        onKeyDown={onKeyDown}
        onPaste={(e) => {
          // si incolla solo il testo: niente formattazione di altri programmi
          e.preventDefault()
          const lines = e.clipboardData.getData('text/plain').replace(/\r/g, '').split('\n')
          lines.forEach((l, k) => {
            if (k) splitLine()
            if (l) document.execCommand('insertText', false, l)
          })
          emit()
        }}
        onDrop={(e) => e.preventDefault()}
        onClick={(e) => {
          const atom = (e.target as HTMLElement).closest<HTMLElement>('[data-raw]')
          if (atom && root.current?.contains(atom)) onAtom(atom, atom.dataset.raw ?? '')
        }}
      />
      {braces.popup}
    </>
  )
}
