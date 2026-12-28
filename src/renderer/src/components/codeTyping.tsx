import { useContext, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { suggestAt, type Suggestion } from '../../../shared/model/markupHelp'
import { SYSTEM_VARIABLES } from '../../../shared/model/system'
import type { Variables } from '../../../shared/model/variables'
import { useI18n } from '../i18n/context'
import type { MessageKey } from '../i18n/en'
import { AssetsContext, StylesContext, VariablesContext } from '../render/assets'
import { parseAttrs } from '../../../shared/model/markup'
import { atomNode, type SpanLook } from './editDom'
import { usePanelCompact } from './usePanelWidth'

// ⚙ › Codice mentre scrivi: nei campi che si scrivono già formattati (pannello di scrittura,
// pagina del documento) il codice scritto a mano diventa subito ciò che vuol dire. **testo**
// diventa grassetto, *testo* corsivo e così via; scrivendo { si apre l'elenco dei campi e delle
// variabili, e {nome} chiuso con un nome che esiste diventa un gettone; [testo]{.stile} diventa
// la porzione con lo stile, come con Stile ›, e nel testo di un documento avanzato {page:Titolo}
// diventa il rimando alla pagina. Spenta (di base), si
// scrive solo testo: grassetto, campi e variabili si mettono con i pulsanti.

/** L'impostazione dell'app; la chiave è quella del vecchio «Markdown mentre scrivi» */
export function useCodeTyping(): boolean {
  return usePanelCompact('markdownTyping')[0]
}

// ——— Markdown in linea ———

/**
 * Le formattazioni in linea del Markdown: si applicano quando dopo il segno di chiusura si scrive uno
 * spazio o un segno di punteggiatura, così si continua a scrivere fuori. _testo_ è la porzione che
 * non va a capo
 */
const AFTER = '([\\s.,;:!?)])$'
const MARK_SOURCES = [
  ['\\*\\*([^*\\s](?:[^*]*[^*\\s])?)\\*\\*', 'b'],
  ['(?<![*\\w])\\*([^*\\s](?:[^*]*[^*\\s])?)\\*', 'i'],
  ['~~([^~\\s](?:[^~]*[^~\\s])?)~~', 's'],
  ['\\+\\+([^+\\s](?:[^+]*[^+\\s])?)\\+\\+', 'u'],
  ['(?<![\\w_])_([^_\\s](?:[^_]*[^_\\s])?)_', 'nowrap']
] as const
const INLINE_MARKS = MARK_SOURCES.map(([re, tag]) => [new RegExp(re + AFTER), tag] as const)
/** Le stesse alla fine del blocco (Invio), senza niente dopo */
const FINAL_MARKS = MARK_SOURCES.map(([re, tag]) => [new RegExp(re + '()$'), tag] as const)

/**
 * **testo**, *testo*, ~~testo~~, ++testo++ e _testo_ appena chiusi prima del cursore diventano
 * formattati; il cursore resta dopo, fuori dalla formattazione. Vero se è cambiato qualcosa
 */
export function markdownInline(root: HTMLElement, final = false, spanLook?: SpanLook): boolean {
  const sel = window.getSelection()
  if (!sel?.isCollapsed || !sel.rangeCount) return false
  const node = sel.anchorNode
  const at = sel.anchorOffset
  if (!node || node.nodeType !== Node.TEXT_NODE || !root.contains(node)) return false
  const text = node as Text
  const before = text.data.slice(0, at).replace(/\u00a0/g, ' ')
  if (closeSpan(text, before, at, final, spanLook)) return true
  for (const [re, tag] of final ? FINAL_MARKS : INLINE_MARKS) {
    const m = re.exec(before)
    if (!m) continue
    const inner = m[1]
    const trail = m[2] ?? ''
    // il testo si divide: prima | la parte da formattare | quello che segue (con lo spazio)
    const mid = text.splitText(at - m[0].length)
    const rest = mid.splitText(m[0].length)
    mid.data = inner
    rest.insertData(0, trail === ' ' ? '\u00a0' : trail)
    let wrap: HTMLElement
    if (tag === 'nowrap') {
      wrap = document.createElement('span')
      wrap.className = 'page-edit-span'
      wrap.dataset.attrs = 'nowrap'
      wrap.title = '{nowrap}'
    } else wrap = document.createElement(tag)
    mid.replaceWith(wrap)
    wrap.appendChild(mid)
    sel.collapse(rest, trail.length)
    return true
  }
  return false
}

/** [testo]{attributi} chiuso, seguito da uno spazio o da un segno (o alla fine del blocco) */
const SPAN = new RegExp('\\[([^[\\]{}\\n]+)\\]\\{([^{}\\n]+)\\}' + AFTER)
const FINAL_SPAN = /\[([^[\]{}\n]+)\]\{([^{}\n]+)\}()$/

/**
 * [testo]{.stile} o [testo]{color=red …} appena chiuso prima del cursore diventa la porzione con
 * gli attributi, come con Stile › o Formatta…; con attributi sbagliati resta testo. Come per il
 * Markdown, si applica allo spazio o al segno che segue, così si continua a scrivere fuori
 */
function closeSpan(
  text: Text,
  before: string,
  at: number,
  final: boolean,
  spanLook?: SpanLook
): boolean {
  const m = (final ? FINAL_SPAN : SPAN).exec(before)
  if (!m) return false
  const attrs = m[2].trim()
  if (!attrs || parseAttrs(attrs).problems.length) return false
  const trail = m[3] ?? ''
  const mid = text.splitText(at - m[0].length)
  const rest = mid.splitText(m[0].length)
  mid.data = m[1]
  rest.insertData(0, trail === ' ' ? '\u00a0' : trail)
  const el = document.createElement('span')
  el.className = 'page-edit-span'
  el.dataset.attrs = attrs
  el.title = `{${attrs}}`
  const look = spanLook?.(attrs)
  if (look) Object.assign(el.style, look)
  mid.replaceWith(el)
  el.appendChild(mid)
  window.getSelection()?.collapse(rest, trail.length)
  return true
}

// ——— campi e variabili tra graffe ———

export interface CodeNames {
  /** Campi della carta (livelli e colonne); vuoto nei documenti */
  fields: string[]
  assets: string[]
  variables: Variables
  /** Si scrivono rimandi alle pagine, {page:Titolo} (il testo di un documento avanzato) */
  pages?: boolean
}

/** Nome di un'immagine come si scrive: senza cartella né estensione */
const imageName = (path: string): string => {
  const base = path.slice(path.lastIndexOf('/') + 1)
  const dot = base.lastIndexOf('.')
  return dot > 0 ? base.slice(0, dot) : base
}

/** Il nome di {nome}, {nome:2}, {nome*3}, {nome tint=red}, se esiste nel progetto */
export function knownName(inner: string, names: CodeNames): boolean {
  if (names.pages && /^page:\S/.test(inner)) return true
  const name = inner.split(/[\s:*]/)[0]
  if (!name) return false
  if (names.fields.includes(name)) return true
  const v = names.variables[name]
  if (v) return v.type !== 'color'
  if ((SYSTEM_VARIABLES as readonly string[]).includes(name)) return true
  return names.assets.some((a) => imageName(a) === name)
}

/** La graffa aperta prima del cursore, nello stesso tratto di testo e non ancora chiusa */
function openBrace(root: HTMLElement): { text: Text; open: number; caret: number } | null {
  const sel = window.getSelection()
  if (!sel?.isCollapsed || !sel.rangeCount) return null
  const node = sel.anchorNode
  if (!node || node.nodeType !== Node.TEXT_NODE || !root.contains(node)) return null
  const text = node as Text
  const caret = sel.anchorOffset
  const before = text.data.slice(0, caret)
  const open = before.lastIndexOf('{')
  if (open < 0 || before.slice(open).includes('}')) return null
  return { text, open, caret }
}

/**
 * {nome} appena chiuso prima del cursore, con un nome che esiste, diventa un gettone. Vero se è
 * cambiato qualcosa; i nomi sconosciuti restano testo
 */
export function closeBrace(
  root: HTMLElement,
  names: CodeNames,
  atomHtml: (raw: string) => string,
  /** Uno spazio dopo il gettone, se non c'è (dopo una scelta dall'elenco) */
  space = false
): boolean {
  const sel = window.getSelection()
  if (!sel?.isCollapsed || !sel.rangeCount) return false
  const node = sel.anchorNode
  if (!node || node.nodeType !== Node.TEXT_NODE || !root.contains(node)) return false
  const text = node as Text
  const at = sel.anchorOffset
  const m = /\{([^{}\n]+)\}$/.exec(text.data.slice(0, at))
  if (!m || !knownName(m[1].replace(/\u00a0/g, ' ').trim(), names)) return false
  const raw = `{${m[1].replace(/\u00a0/g, ' ').trim()}}`
  const mid = text.splitText(at - m[0].length)
  const rest = mid.splitText(m[0].length)
  const atom = atomNode(document, raw, atomHtml)
  mid.replaceWith(atom)
  // dopo una scelta dall'elenco, uno spazio per continuare a scrivere fuori
  if (space && !rest.data) rest.data = '\u00a0'
  sel.collapse(rest, space && /^[\s\u00a0]/.test(rest.data) ? 1 : 0)
  return true
}

interface Help {
  items: Suggestion[]
  index: number
  /** Dove la scelta sostituisce il testo, nel tratto della graffa */
  text: Text
  from: number
  to: number
  x: number
  y: number
  top: number
}

/**
 * L'elenco che si apre scrivendo { in un campo formattato: campi, variabili e immagini come nei
 * campi di codice (MarkupTextarea). ↑↓ scelgono, Invio o Tab inseriscono, Esc chiude. La scelta
 * diventa subito un gettone; una variabile con parametri resta da chiudere con }.
 */
export function useBraceHelp({
  enabled,
  root,
  fields,
  pages = false,
  atomHtml,
  onChange
}: {
  enabled: boolean
  root: React.RefObject<HTMLElement | null>
  fields: string[]
  /** Si scrivono rimandi alle pagine, {page:Titolo} */
  pages?: boolean
  atomHtml(raw: string): string
  /** Il contenuto del campo è cambiato */
  onChange(): void
}): {
  /** Da chiamare a ogni modifica: chiude le graffe e aggiorna l'elenco. Vero se ha cambiato il testo */
  onInput(): boolean
  /** Da chiamare per primo nei tasti del campo: vero se il tasto è servito all'elenco */
  onKeyDown(e: React.KeyboardEvent): boolean
  popup: React.ReactNode
} {
  const { t } = useI18n()
  const assets = useContext(AssetsContext)
  const variables = useContext(VariablesContext)
  const styles = useContext(StylesContext)
  const [help, setHelp] = useState<Help | null>(null)
  // dopo Esc non si ripropone nulla finché non si scrive di nuovo
  const dismissed = useRef(false)
  const names: CodeNames = { fields, assets, variables, pages }
  const styleNames = Object.keys(styles)
  const latest = useRef({ names, styleNames, atomHtml, onChange, enabled })
  useEffect(() => {
    latest.current = { names, styleNames, atomHtml, onChange, enabled }
  })

  const refresh = (): void => {
    const el = root.current
    const { names, styleNames, enabled } = latest.current
    if (!enabled || !el || dismissed.current) return setHelp(null)
    const b = openBrace(el)
    if (!b) return setHelp(null)
    const typed = b.text.data.slice(b.open + 1, b.caret).replace(/\u00a0/g, ' ')
    // campi, variabili e immagini; dopo [testo] gli stili e gli attributi della porzione
    const attrs = b.text.data[b.open - 1] === ']'
    const r = suggestAt(`${attrs ? ']' : ' '}{${typed}`, typed.length + 2, {
      ...names,
      styles: attrs ? styleNames : []
    })
    if (!r?.items.length) return setHelp(null)
    const range = document.createRange()
    range.setStart(b.text, b.open)
    range.setEnd(b.text, b.caret)
    const box = range.getBoundingClientRect()
    setHelp({
      items: r.items,
      index: 0,
      text: b.text,
      from: b.open + r.from - 1,
      to: b.caret,
      x: box.left,
      y: box.bottom + 4,
      top: box.top
    })
  }

  // il cursore si sposta anche con il mouse o con le frecce
  useEffect(() => {
    if (!enabled) return undefined
    const onSel = (): void => {
      const el = root.current
      if (el && el.contains(document.activeElement)) refresh()
      else setHelp(null)
    }
    document.addEventListener('selectionchange', onSel)
    return () => document.removeEventListener('selectionchange', onSel)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled])

  const accept = (s: Suggestion): void => {
    const el = root.current
    if (!el || !help || !el.contains(help.text)) return setHelp(null)
    const { text, from, to } = help
    text.replaceData(from, to - from, s.insert)
    const caret = from + s.insert.length
    const sel = window.getSelection()
    sel?.collapse(text, caret)
    const { names, atomHtml, onChange } = latest.current
    if (!s.more) closeBrace(el, names, atomHtml, true)
    onChange()
    if (s.more) refresh()
    else setHelp(null)
  }

  return {
    onInput() {
      dismissed.current = false
      const el = root.current
      const { names, atomHtml, enabled } = latest.current
      if (!enabled || !el) return false
      if (closeBrace(el, names, atomHtml)) {
        setHelp(null)
        return true
      }
      refresh()
      return false
    },
    onKeyDown(e) {
      if (!help) return false
      const n = help.items.length
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault()
        const d = e.key === 'ArrowDown' ? 1 : -1
        setHelp({ ...help, index: (help.index + d + n) % n })
        return true
      }
      if ((e.key === 'Enter' && !e.altKey && !e.shiftKey) || e.key === 'Tab') {
        e.preventDefault()
        accept(help.items[help.index])
        return true
      }
      if (e.key === 'Escape') {
        e.preventDefault()
        e.stopPropagation()
        dismissed.current = true
        setHelp(null)
        return true
      }
      return false
    },
    popup:
      help &&
      createPortal(
        <div
          className="markup-help"
          // vicino al fondo della finestra si apre sopra la riga
          style={
            help.y + 260 > window.innerHeight
              ? { left: help.x, bottom: window.innerHeight - help.top + 4 }
              : { left: help.x, top: help.y }
          }
          // il clic non deve togliere il fuoco al campo, né arrivare alla pagina sotto
          onMouseDown={(e) => e.preventDefault()}
          onClick={(e) => e.stopPropagation()}
        >
          <ul>
            {help.items.map((s, i) => (
              <li
                key={s.kind + s.label}
                className={i === help.index ? 'active' : undefined}
                onMouseEnter={() => setHelp({ ...help, index: i })}
                onClick={() => accept(s)}
              >
                {(s.kind === 'image' ||
                  (s.kind === 'variable' && variables[s.label]?.type === 'image')) && (
                  <span
                    className="variable-icon"
                    dangerouslySetInnerHTML={{ __html: atomHtml(`{${s.label}}`) }}
                  />
                )}
                <span className="markup-help-label">{s.label}</span>
                <span className="markup-help-kind">
                  {t(`markupHelp.kind.${s.kind}` as MessageKey)}
                </span>
              </li>
            ))}
          </ul>
        </div>,
        document.body
      )
  }
}
