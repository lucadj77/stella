import { useContext, useLayoutEffect, useRef } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { markupTree, treeMarkup, type EdNode } from '../../../shared/model/docInlineEdit'
import {
  noteLines,
  noteSource,
  type NoteLine,
  type NoteLineKind
} from '../../../shared/model/noteLines'
import { noteParts, type TableBlock } from '../../../shared/model/noteParts'
import { useI18n } from '../i18n/context'
import { AssetsContext, StylesContext, VariablesContext } from '../render/assets'
import MarkupText, { MarkupInline } from '../render/MarkupText'
import { uniqueSvgIds } from '../render/staticIds'
import { domTree, fill } from './editDom'

// La nota scritta come testo formattato: titoli, elenchi, grassetto e corsivo si vedono come
// saranno, senza i segni del Markdown. Sotto, il file resta Markdown: ogni riga è un blocco del
// campo e si riscrive solo quella cambiata (le altre tornano identiche, con il loro testo di
// partenza). Tabelle e commenti restano blocchi fissi, da cambiare nel codice.

/** Pixel per millimetro del testo della nota, come nell'anteprima */
const UNIT = 3.8

type LineKind = Exclude<NoteLineKind, 'raw' | 'rule'>

/** Il blocco di una riga del campo */
function lineNode(
  doc: Document,
  line: NoteLine,
  atomHtml: (raw: string) => string,
  fixedHtml: (src: string) => string
): HTMLElement {
  const el = doc.createElement('div')
  el.dataset.k = line.kind
  if (line.kind === 'raw' || line.kind === 'rule') {
    // un pezzo che l'editor semplice non scrive: si vede ma non si tocca
    el.className = 'nw-fixed'
    el.contentEditable = 'false'
    el.dataset.orig = line.src
    if (line.kind === 'rule') el.appendChild(doc.createElement('hr'))
    else el.innerHTML = fixedHtml(line.src)
    return el
  }
  el.className = 'nw-line'
  if (line.attrs !== undefined) el.dataset.attrs = line.attrs
  const tree = noteTree(line.body)
  // per riconoscere una riga non toccata e riscriverla com'era
  el.dataset.orig = line.src
  el.dataset.ik = line.kind
  el.dataset.init = treeMarkup(tree)
  fill(el, tree, atomHtml)
  if (!el.childNodes.length) el.appendChild(doc.createElement('br'))
  return el
}

/**
 * Pezzi fissi di una riga: il codice tra apici inversi (si vede in monospazio, com'è, senza icone
 * né variabili) e i link `[testo](https://…)` (si vede il testo, un clic apre la pagina)
 */
const FIXED = /`[^`\n]+`|\[[^\]\n]+\]\(https?:\/\/[^)\s]+\)/g
const LINK = /^\[([^\]\n]+)\]\((https?:\/\/[^)\s]+)\)$/

/** Il testo di una riga come albero, con il codice come pezzo fisso */
function noteTree(body: string): EdNode[] {
  const out: EdNode[] = []
  let last = 0
  for (const m of body.matchAll(FIXED)) {
    out.push(...markupTree(body.slice(last, m.index)))
    out.push({ t: 'atom', raw: m[0] })
    last = m.index + m[0].length
  }
  out.push(...markupTree(body.slice(last)))
  return out
}

const escapeHtml = (s: string): string => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`)

/** Le righe scritte nel campo */
function readLines(root: HTMLElement): NoteLine[] {
  const out: NoteLine[] = []
  // testo scritto direttamente nel campo, fuori da un blocco: una riga normale
  let loose: Node[] = []
  const flush = (): void => {
    if (!loose.length) return
    const box = document.createElement('div')
    loose.forEach((n) => box.appendChild(n.cloneNode(true)))
    out.push({ kind: 'p', body: treeMarkup(domTree(box)), src: '' })
    loose = []
  }
  const block = (el: HTMLElement, kind: NoteLineKind): void => {
    if (kind === 'raw' || kind === 'rule') {
      out.push({ kind, body: '', src: el.dataset.orig ?? '' })
      return
    }
    const body = treeMarkup(domTree(el))
    const attrs = el.dataset.attrs
    if (el.dataset.orig !== undefined && el.dataset.ik === kind && el.dataset.init === body)
      out.push({ kind: 'raw', body: '', src: el.dataset.orig })
    else out.push({ kind, body, attrs, src: '' })
  }
  root.childNodes.forEach((n) => {
    if (!(n instanceof HTMLElement) || !/^(DIV|P|H\d|BLOCKQUOTE|UL|OL|LI)$/.test(n.tagName)) {
      loose.push(n)
      return
    }
    flush()
    if (n.tagName === 'UL' || n.tagName === 'OL')
      n.querySelectorAll('li').forEach((li) => block(li, n.tagName === 'UL' ? 'bullet' : 'number'))
    else block(n, kindOf(n))
  })
  flush()
  return out
}

function kindOf(el: HTMLElement): NoteLineKind {
  const k = el.dataset.k as NoteLineKind | undefined
  if (k) return k
  if (el.tagName === 'H1') return 'h1'
  if (/^H[2-6]$/.test(el.tagName)) return 'h2'
  if (el.tagName === 'BLOCKQUOTE') return 'note'
  return 'p'
}

/** Comandi della barra sul campo */
type Command = 'bold' | 'italic' | LineKind

export default function NoteWriter({
  text,
  placeholder,
  onChange,
  extra
}: {
  text: string
  placeholder: string
  onChange(text: string): void
  /** In fondo alla barra: il pulsante per vedere il codice */
  extra?: React.ReactNode
}): React.JSX.Element {
  const { t } = useI18n()
  const root = useRef<HTMLDivElement>(null)
  /** L'ultimo testo scritto da qui: se ne arriva un altro (trova e sostituisci…) si ricostruisce */
  const last = useRef<string | null>(null)
  /** Il file finiva con un a capo: resta così */
  const newline = useRef(false)
  const assets = useContext(AssetsContext)
  const styles = useContext(StylesContext)
  const variables = useContext(VariablesContext)

  const wrap = (node: React.ReactNode): string =>
    uniqueSvgIds(
      renderToStaticMarkup(
        <AssetsContext.Provider value={assets}>
          <StylesContext.Provider value={styles}>
            <VariablesContext.Provider value={variables}>{node}</VariablesContext.Provider>
          </StylesContext.Provider>
        </AssetsContext.Provider>
      )
    )
  const atomHtml = (raw: string): string => {
    if (raw.startsWith('`')) return `<code class="nw-code">${escapeHtml(raw.slice(1, -1))}</code>`
    const link = LINK.exec(raw)
    if (link)
      return `<a class="nw-link" href="${escapeHtml(link[2])}" title="${escapeHtml(link[2])}">${escapeHtml(link[1])}</a>`
    try {
      return wrap(<MarkupInline text={raw} unit={UNIT} />)
    } catch {
      return raw.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`)
    }
  }
  const fixedHtml = (src: string): string => {
    try {
      const parts = noteParts(src)
      if (parts.length && parts.every((p) => p.kind === 'table'))
        return wrap(
          <>
            {parts.map((p, k) =>
              p.kind === 'table' ? <NoteTable key={k} table={p.table} /> : null
            )}
          </>
        )
    } catch {
      // si mostra il testo com'è
    }
    return `<pre>${src.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`)}</pre>`
  }

  useLayoutEffect(() => {
    const el = root.current
    if (!el || text === last.current) return
    last.current = text
    newline.current = text.endsWith('\n')
    el.replaceChildren()
    const lines = noteLines(text)
    for (const l of lines.length ? lines : [{ kind: 'p' as const, body: '', src: '' }])
      el.appendChild(lineNode(document, l, atomHtml, fixedHtml))
    el.classList.toggle('empty', !text)
    // il campo si ricostruisce solo con un testo nuovo arrivato da fuori
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text])

  const emit = (): void => {
    const el = root.current
    if (!el) return
    const body = noteSource(readLines(el))
    const next = body && newline.current ? body + '\n' : body
    el.classList.toggle('empty', !body)
    if (next === last.current) return
    last.current = next
    onChange(next)
  }

  /** Il blocco del campo che contiene un nodo */
  const lineOf = (n: Node | null): HTMLElement | null => {
    const el = root.current
    while (n && n.parentNode !== el) n = n.parentNode
    return n instanceof HTMLElement ? n : null
  }

  const caretAt = (node: Node, atEnd: boolean): void => {
    const r = document.createRange()
    r.selectNodeContents(node)
    r.collapse(!atEnd)
    const sel = window.getSelection()
    sel?.removeAllRanges()
    sel?.addRange(r)
  }

  /** Cambia il tipo delle righe scelte; se lo hanno già tutte, tornano righe normali */
  const setKind = (kind: LineKind): void => {
    const el = root.current
    const sel = window.getSelection()
    if (!el || !sel?.rangeCount) return
    const r = sel.getRangeAt(0)
    if (!el.contains(r.commonAncestorContainer)) return
    const first = lineOf(r.startContainer)
    const lastLine = lineOf(r.endContainer)
    const lines: HTMLElement[] = []
    for (let n: Element | null = first; n; n = n.nextElementSibling) {
      if (n instanceof HTMLElement && n.classList.contains('nw-line')) lines.push(n)
      if (n === lastLine) break
    }
    // testo scritto fuori da un blocco: lo si mette in una riga
    if (!lines.length && !first) {
      document.execCommand('formatBlock', false, 'div')
      const made = lineOf(sel.getRangeAt(0).startContainer)
      if (made) {
        made.className = 'nw-line'
        lines.push(made)
      }
    }
    const all = lines.every((l) => l.dataset.k === kind)
    for (const l of lines) l.dataset.k = all ? 'p' : kind
    emit()
  }

  const run = (c: Command): void => {
    root.current?.focus()
    if (c === 'bold' || c === 'italic') {
      document.execCommand('styleWithCSS', false, 'false')
      document.execCommand(c)
      emit()
    } else setKind(c)
  }

  const onKeyDown = (e: React.KeyboardEvent): void => {
    const sel = window.getSelection()
    if (!sel?.rangeCount || e.nativeEvent.isComposing) return
    const r = sel.getRangeAt(0)
    const line = lineOf(r.startContainer)
    if (!line?.classList.contains('nw-line') || !r.collapsed) return
    const kind = line.dataset.k
    const empty = !line.textContent && !line.querySelector('[data-raw]')
    const before = document.createRange()
    before.setStart(line, 0)
    before.setEnd(r.startContainer, r.startOffset)
    const atStart = !before.toString() && !before.cloneContents().querySelector('[data-raw]')
    if (e.key === 'Enter' && !e.shiftKey) {
      if ((kind === 'bullet' || kind === 'number') && empty) {
        // Invio su una voce vuota chiude l'elenco
        e.preventDefault()
        line.dataset.k = 'p'
        emit()
        return
      }
      const after = document.createRange()
      after.setStart(r.startContainer, r.startOffset)
      after.setEnd(line, line.childNodes.length)
      const atEnd = !after.toString() && !after.cloneContents().querySelector('[data-raw]')
      if (atEnd) {
        // dopo un titolo o una citazione si torna al testo normale; in un elenco si continua
        e.preventDefault()
        const next = document.createElement('div')
        next.className = 'nw-line'
        next.dataset.k = kind === 'bullet' || kind === 'number' ? kind : 'p'
        next.appendChild(document.createElement('br'))
        line.after(next)
        caretAt(next, false)
        emit()
      }
      // a metà riga il browser divide il blocco e la copia tiene il tipo
    } else if (e.key === 'Backspace' && atStart && kind !== 'p') {
      // cancellare a inizio di un titolo o di una voce toglie prima il tipo
      e.preventDefault()
      line.dataset.k = 'p'
      emit()
    }
  }

  const buttons: [Command, string, string][] = [
    ['bold', 'B', t('notes.bold')],
    ['italic', 'I', t('notes.italic')],
    ['h1', 'H1', t('notes.heading')],
    ['h2', 'H2', t('notes.subheading')],
    ['bullet', '•', t('notes.bullets')],
    ['number', '1.', t('notes.numbers')]
  ]

  return (
    <>
      <div className="note-tools" role="toolbar">
        {buttons.map(([c, label, title]) => (
          <button
            key={c}
            className={'note-tool note-tool-' + c}
            title={title}
            aria-label={title}
            // il fuoco resta nel testo, con la sua selezione
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => run(c)}
          >
            {label}
          </button>
        ))}
        {extra}
      </div>
      <div className="note-writer-box">
        <div
          ref={root}
          className="note-writer"
          contentEditable
          suppressContentEditableWarning
          spellCheck
          role="textbox"
          aria-multiline
          data-placeholder={placeholder}
          onInput={emit}
          onKeyDown={onKeyDown}
          onPaste={(e) => {
            // si incolla il testo, senza la formattazione della pagina da cui viene
            e.preventDefault()
            const s = e.clipboardData.getData('text/plain')
            if (s) document.execCommand('insertText', false, s)
          }}
          onDrop={(e) => e.preventDefault()}
          onClick={(e) => {
            // un link si apre nel browser
            const a = (e.target as HTMLElement).closest('a.nw-link')
            if (!(a instanceof HTMLAnchorElement)) return
            e.preventDefault()
            window.open(a.href)
          }}
        />
      </div>
    </>
  )
}

/** Tabella Markdown della nota, con il testo delle celle nel markup delle carte */
export function NoteTable({ table }: { table: TableBlock }): React.JSX.Element {
  const cell = (text: string): React.JSX.Element => (
    <MarkupText text={text} unit={UNIT} ratio={1} paragraphSpacing={0} />
  )
  return (
    <div className="note-table">
      <table>
        <thead>
          <tr>
            {table.header.map((h, k) => (
              <th key={k} style={{ textAlign: table.align[k] ?? undefined }}>
                {cell(h)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.rows.map((r, i) => (
            <tr key={i}>
              {r.map((c, k) => (
                <td key={k} style={{ textAlign: table.align[k] ?? undefined }}>
                  {cell(c)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
