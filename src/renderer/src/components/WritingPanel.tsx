import { splitLanguage } from '../../../shared/model/language'
import {
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState
} from 'react'
import { createPortal } from 'react-dom'
import {
  BUILTIN_STYLES,
  parseAttrs,
  serializeAttrs,
  type Attrs
} from '../../../shared/model/markup'
import FormatDialog from './FormatDialog'
import {
  argumentSegments,
  palette,
  parameterNames,
  resolveColor,
  variableKind,
  type Variables
} from '../../../shared/model/variables'
import { placeArguments } from '../../../shared/model/bind'
import {
  attrStyles,
  attrValue,
  cardLines,
  prefixInfo,
  refOf,
  refTint,
  withAttr,
  withFlag,
  withAlign,
  hasFlag,
  withRefTint,
  withStyle
} from '../../../shared/model/cardInlineEdit'
import { useI18n } from '../i18n/context'
import { SaveStyleContext, StylesContext, VariablesContext } from '../render/assets'
import { MenuPanel, type MenuEntry } from './Menu'
import MarkupTextarea from './MarkupTextarea'
import AssetPicker from './AssetPicker'
import WritingEditor, { type WritingApi } from './WritingEditor'
import {
  callText,
  numberedCall,
  numberedCount,
  EditVariableContext,
  SaveVariableContext,
  useAtomHtml,
  useSpanLook
} from './writing'
import { fill } from './editDom'
import WritingCreate, { Dots, type CreateRequest } from './WritingCreate'
import WritingFormat from './WritingFormat'
import { useCodeTyping } from './codeTyping'

// Il pannello di scrittura: il testo di una carta (o di un livello del template) si scrive già
// formattato, grande, accanto all'anteprima che resta visibile. La barra mette grassetto, corsivo,
// colore e stile, e inserisce icone, testi salvati e campi come gettoni; un clic su un gettone lo
// cambia. Il codice c'è sempre ma resta nascosto: ‹/› Codice lo mostra com'è scritto.

interface Props {
  /** Che cosa si scrive: set, carta e campo, o template e livello */
  title?: React.ReactNode
  /** Il testo con il markup; null se le carte scelte hanno testi diversi */
  value: string | null
  /** Campi che il testo può richiamare con {nome} */
  fields: string[]
  /** Testo mostrato quando il campo è vuoto (per esempio quello del template) */
  placeholder?: string
  onChange(value: string): void
  /** Senza: il pannello sta dentro un'altra finestra (quella della variabile) e non si chiude da solo */
  onClose?(): void
  /** I campi sono i parametri di una variabile di testo: «+ Parametro» al posto di «+ Campo» */
  params?: boolean
  /** Lingua del campo (effetto@en): le variabili si mostrano in quella lingua */
  language?: string
  /** I valori base dei parametri (variabile di testo): i gettoni composti li usano per disegnarsi */
  base?: Record<string, string>
}

/** Il gettone aperto con un clic */
interface TokenEdit {
  el: HTMLElement
  raw: string
  x: number
  y: number
}

export default function WritingPanel({
  title,
  value,
  fields,
  placeholder,
  onChange,
  onClose,
  params,
  language,
  base
}: Props): React.JSX.Element {
  const { t } = useI18n()
  const variables = useContext(VariablesContext)
  const styles = useContext(StylesContext)
  const editor = useRef<WritingApi | null>(null)
  const bar = useRef<HTMLDivElement>(null)
  const colorInput = useRef<HTMLInputElement>(null)
  const [code, setCode] = useState(false)
  // ⚙ › Codice mentre scrivi
  const codeTyping = useCodeTyping()
  // «+ Immagine»: la scelta di un'immagine del progetto da mettere nel testo come un'icona
  const [picking, setPicking] = useState(false)
  const [menu, setMenu] = useState<{ x: number; y: number; items: MenuEntry[] } | null>(null)
  const [token, setToken] = useState<TokenEdit | null>(null)
  const [create, setCreate] = useState<CreateRequest | null>(null)
  const [format, setFormat] = useState<{ attrs: Attrs; sample: string } | null>(null)
  // il riquadro semplice di Formatta…, dentro il pannello; «Altro…» apre la finestra completa
  const [quick, setQuick] = useState<{
    attrs: Attrs
    sample: string
    markup: string
    save: boolean
  } | null>(null)
  /** Formatta… (o Salva come variabile, che parte dallo stesso riquadro) sul testo scelto */
  const openFormat = (save: boolean): void => {
    const api = editor.current
    if (!api) return
    const raw = api.spanAttrs()
    // la formattazione che si cambia resta fuori dal testo: nel riquadro torna come attributi
    const all = api.selectedMarkup()
    const outer = /^\[([\s\S]*)\]\{([^{}]*)\}$/.exec(all)
    const markup = outer && raw !== null && outer[2] === raw ? outer[1] : all
    setCreate(null)
    setQuick({
      attrs: raw ? parseAttrs(raw).attrs : { styles: [] },
      sample: api.spanText() || api.selected() || t('docTools.sample'),
      markup,
      save
    })
  }
  const startCreate = (r: CreateRequest): void => {
    setQuick(null)
    setCreate(r)
  }
  const saveStyle = useContext(SaveStyleContext)
  // ciò che si è appena creato entra nel testo al giro dopo, quando le variabili e gli stili del
  // progetto lo contengono già e il gettone si può disegnare
  const pending = useRef<{ style: boolean; result: string } | null>(null)
  useEffect(() => {
    const p = pending.current
    if (!p) return
    pending.current = null
    editor.current?.focus()
    if (p.style) editor.current?.styleSpan(`.${p.result}`)
    else {
      // il testo scelto se ne va tutto, con la sua formattazione: ora è nella variabile
      editor.current?.selectWhole()
      editor.current?.atom(p.result)
    }
  })
  const atomHtml = useAtomHtml(fields, language, base)
  const spanLook = useSpanLook()

  const byType = (type: Variables[string]['type']): string[] =>
    Object.entries(variables)
      // un numero sopra un'immagine ([{n}]{bg=oro}) sta tra le icone
      .filter(([, v]) => variableKind(v) === type)
      .map(([n]) => n)
      .sort((a, b) => a.localeCompare(b))
  const styleNames = [...new Set([...Object.keys(styles), ...Object.keys(BUILTIN_STYLES)])].sort()

  const open = (e: React.MouseEvent, items: MenuEntry[]): void => {
    const r = (e.currentTarget as HTMLElement).getBoundingClientRect()
    setMenu({ x: r.left, y: r.bottom + 4, items })
  }
  const closeMenu = useCallback(() => {
    setMenu(null)
    editor.current?.focus()
  }, [])

  const thumb = (raw: string): React.ReactNode => (
    <span className="page-icon-thumb" dangerouslySetInnerHTML={{ __html: atomHtml(raw) }} />
  )

  /** Inserisce un gettone; un testo salvato con parametri si apre subito per scriverli */
  const insert = (raw: string): void => {
    const el = editor.current?.atom(raw)
    const ref = refOf(raw)
    const v = ref ? variables[ref.name] : undefined
    const wants =
      !!v && (parameterNames(v).length > 0 || (v.type === 'text' && numberedCount(v.text) > 0))
    if (!el || !wants) return
    const r = el.getBoundingClientRect()
    setToken({ el, raw, x: r.left, y: r.bottom + 6 })
  }

  const canSave = !!useContext(SaveVariableContext)
  const colors = byType('color')
  const currentColor = (): string | null => attrValue(editor.current?.spanAttrs() ?? null, 'color')
  const setColor = (c: string | null): void => editor.current?.span((a) => withAttr(a, 'color', c))
  const currentStyle = (): string | null =>
    attrStyles(editor.current?.spanAttrs() ?? null)[0] ?? null

  const toolbar = (
    <div className="page-toolbar write-toolbar" role="toolbar" ref={bar}>
      {!code && (
        <>
          <Tool
            label={<b>B</b>}
            title={t('docTools.bold')}
            onClick={() => editor.current?.mark('**')}
          />
          <Tool
            label={<i>I</i>}
            title={t('docTools.italic')}
            onClick={() => editor.current?.mark('*')}
          />
          <Tool
            label={t('write.color')}
            title={t('write.colorHint')}
            onClick={(e) => {
              const now = currentColor()
              open(e, [
                ...colors.map((name) => ({
                  label: name,
                  checked: now === name,
                  icon: (
                    <span
                      className="write-swatch"
                      style={{ background: resolveColor(name, palette(variables)) }}
                    />
                  ),
                  onClick: () => setColor(name)
                })),
                ...(colors.length ? ['sep' as const] : []),
                { label: t('write.otherColor'), onClick: () => colorInput.current?.click() },
                { label: t('write.noColor'), disabled: !now, onClick: () => setColor(null) }
              ])
            }}
          />
          <Tool
            label={t('write.nowrapLabel')}
            title={t('write.nowrap')}
            onClick={() =>
              editor.current?.span((a) => withFlag(a, 'nowrap', !hasFlag(a, 'nowrap')))
            }
          />
          <Tool
            label={t('write.para')}
            title={t('write.paraHint')}
            onClick={(e) => {
              const words = (editor.current?.paraAttrs() ?? '').split(/\s+/)
              const align =
                (['center', 'right', 'justify'] as const).find((a) => words.includes(a)) ?? 'left'
              const balanced = words.includes('balance')
              open(e, [
                ...(['left', 'center', 'right', 'justify'] as const).map((a) => ({
                  label: t(`align.${a}`),
                  checked: align === a,
                  onClick: () => editor.current?.para((x) => withAlign(x, a))
                })),
                'sep' as const,
                {
                  label: t('prop.balance'),
                  checked: balanced,
                  onClick: () =>
                    editor.current?.para((x) => {
                      const w = x.split(/\s+/).filter((y) => y && y !== 'balance')
                      if (!balanced) w.push('balance')
                      return w.join(' ')
                    })
                }
              ])
            }}
          />
          <Tool
            label={t('docTools.style')}
            title={t('page.styleHint')}
            onClick={(e) => {
              const now = currentStyle()
              const attrs = editor.current?.spanAttrs() ?? null
              open(e, [
                ...styleNames.map((name) => ({
                  label: name,
                  checked: now === name,
                  onClick: () => editor.current?.span((a) => withStyle(a, name))
                })),
                'sep' as const,
                {
                  label: t('page.noStyle'),
                  disabled: !now,
                  onClick: () => editor.current?.span((a) => withStyle(a, null))
                },
                {
                  label: t('write.saveStyle'),
                  disabled: !savableStyle(attrs),
                  title: savableStyle(attrs) ? undefined : t('write.saveStyleHint'),
                  onClick: () => {
                    if (!attrs || !editor.current) return
                    // il grassetto e il corsivo di tutta la porzione entrano nello stile
                    const m = editor.current.spanMarks()
                    const words = attrs.split(/\s+/)
                    const full = [
                      attrs,
                      m.bold && !words.includes('bold') && !/weight=/.test(attrs) ? 'bold' : '',
                      m.italic && !words.includes('italic') ? 'italic' : ''
                    ]
                      .filter(Boolean)
                      .join(' ')
                    startCreate({ kind: 'style', attrs: full, sample: editor.current.spanText() })
                  }
                }
              ])
            }}
          />
          <Tool
            label={t('format.button')}
            title={t('format.buttonHint')}
            onClick={() => openFormat(false)}
          />
          <span className="sep" />
          <Tool
            label={t('write.icon')}
            title={t('write.iconHint')}
            onClick={(e) => {
              const icons = byType('image')
              open(e, [
                ...(icons.length
                  ? icons.map((name) => ({
                      label: name,
                      icon: thumb(`{${name}}`),
                      onClick: () => insert(`{${name}}`)
                    }))
                  : [{ label: t('write.noIcons'), disabled: true, onClick: () => undefined }]),
                'sep' as const,
                {
                  label: t('write.newIcon'),
                  disabled: !canSave,
                  onClick: () => startCreate({ kind: 'icon' })
                }
              ])
            }}
          />
          <Tool
            label={t('write.image')}
            title={t('write.imageHint')}
            onClick={() => setPicking(true)}
          />
          <Tool
            label={t('write.savedText')}
            title={t('write.savedTextHint')}
            onClick={(e) => {
              const texts = [...byType('text'), ...byType('value')].sort((a, b) =>
                a.localeCompare(b)
              )
              const chosen = editor.current?.selectedMarkup() ?? ''
              open(e, [
                ...(texts.length
                  ? texts.map((name) => ({
                      label: name,
                      icon: thumb(`{${name}}`),
                      onClick: () => insert(`{${name}}`)
                    }))
                  : [{ label: t('write.noSavedText'), disabled: true, onClick: () => undefined }]),
                'sep' as const,
                {
                  label: t('write.saveText'),
                  disabled: !chosen || !canSave,
                  title: chosen ? undefined : t('write.saveTextHint'),
                  onClick: () => openFormat(true)
                }
              ])
            }}
          />
          <Tool
            label={params ? t('write.param') : t('write.field')}
            title={params ? t('write.paramHint') : t('write.fieldHint')}
            onClick={(e) =>
              open(
                e,
                fields.length
                  ? fields.map((name) => ({ label: name, onClick: () => insert(`{${name}}`) }))
                  : [
                      {
                        label: params ? t('write.noParams') : t('write.noFields'),
                        disabled: true,
                        onClick: () => undefined
                      }
                    ]
              )
            }
          />
        </>
      )}
      <span className="write-toolbar-end">
        <Tool
          label={t('write.code')}
          title={t('write.codeHint')}
          onClick={() => setCode((c) => !c)}
          active={code}
        />
        {onClose && (
          <Tool label={t('write.close')} title={t('write.closeHint')} onClick={onClose} />
        )}
      </span>
      <input
        ref={colorInput}
        type="color"
        className="write-color-input"
        tabIndex={-1}
        aria-hidden
        onChange={(e) => setColor(e.target.value)}
      />
      {menu && (
        <MenuPanel x={menu.x} y={menu.y} items={menu.items} keep={bar} onClose={closeMenu} />
      )}
    </div>
  )

  return (
    <div
      className="write-panel"
      onKeyDown={(e) => {
        if (e.key === 'Escape' && !menu && !token && onClose) {
          e.stopPropagation()
          onClose()
        }
      }}
    >
      {title && (
        <div className="write-head">
          <h2>{title}</h2>
        </div>
      )}
      {toolbar}
      {quick && !code && (
        <WritingFormat
          key={quick.sample + serializeAttrs(quick.attrs)}
          initial={quick.attrs}
          sample={quick.sample}
          markup={quick.markup}
          fields={fields}
          saveFirst={quick.save}
          onSaved={(call) => {
            setQuick(null)
            pending.current = { style: false, result: call }
          }}
          onApply={(attrs) => {
            setQuick(null)
            editor.current?.focus()
            const next = serializeAttrs(attrs) || null
            editor.current?.span(() => next)
          }}
          onMore={(attrs) => {
            setFormat({ attrs, sample: quick.sample })
            setQuick(null)
          }}
          onCancel={() => {
            setQuick(null)
            editor.current?.focus()
          }}
        />
      )}
      {create && !code && (
        <WritingCreate
          request={create}
          onCancel={() => {
            setCreate(null)
            editor.current?.focus()
          }}
          onDone={(result) => {
            pending.current = { style: create.kind === 'style', result }
            setCreate(null)
          }}
        />
      )}
      {picking &&
        createPortal(
          <AssetPicker
            value=""
            onPick={(name) => {
              editor.current?.focus()
              insert(`{${name}}`)
            }}
            onClose={() => setPicking(false)}
          />,
          document.body
        )}
      {format &&
        createPortal(
          <FormatDialog
            mode="text"
            initial={format.attrs}
            sample={format.sample}
            onApply={(attrs) => {
              setFormat(null)
              editor.current?.focus()
              const next = serializeAttrs(attrs) || null
              editor.current?.span(() => next)
            }}
            onSaveStyle={
              saveStyle
                ? (name, attrs) => {
                    saveStyle(name, serializeAttrs(attrs))
                    setFormat(null)
                    pending.current = { style: true, result: name }
                  }
                : undefined
            }
            onClose={() => {
              setFormat(null)
              editor.current?.focus()
            }}
          />,
          document.body
        )}
      {value === null && <p className="write-note">{t('write.mixed')}</p>}
      {code ? (
        <MarkupTextarea
          className="write-code"
          value={value ?? ''}
          fields={fields}
          rows={12}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
          autoFocus
        />
      ) : (
        <WritingEditor
          ref={editor}
          value={value ?? ''}
          placeholder={placeholder || t('write.placeholder')}
          atomHtml={atomHtml}
          spanLook={spanLook}
          onChange={onChange}
          fields={fields}
          codeTyping={codeTyping}
          onAtom={(el, raw) => {
            const r = el.getBoundingClientRect()
            setToken({ el, raw, x: r.left, y: r.bottom + 6 })
          }}
        />
      )}
      <p className="muted small write-hint">{t('write.hint')}</p>
      {token && (
        <TokenPopover
          key={token.raw}
          token={token}
          fields={fields}
          onApply={(raw) => {
            editor.current?.replaceAtom(token.el, raw)
            setToken(null)
            editor.current?.focus()
          }}
          onClose={() => {
            setToken(null)
            editor.current?.focus()
          }}
        />
      )}
    </div>
  )
}

/** Si salva come stile una porzione con attributi che non siano già un solo stile */
function savableStyle(attrs: string | null): boolean {
  return !!attrs?.trim() && !/^\.[\w-]+$/.test(attrs.trim())
}

/** Un tasto della barra che non toglie il fuoco al testo */
function Tool({
  label,
  title,
  onClick,
  active,
  disabled
}: {
  label: React.ReactNode
  title: string
  onClick(e: React.MouseEvent): void
  active?: boolean
  disabled?: boolean
}): React.JSX.Element {
  return (
    <button
      type="button"
      className={'page-tool' + (active ? ' active' : '')}
      title={title}
      disabled={disabled}
      aria-pressed={active}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
    >
      {label}
    </button>
  )
}

/** Il riquadro di un gettone: i parametri di un testo salvato, il codice, Togli */
function TokenPopover({
  token,
  fields,
  onApply,
  onClose
}: {
  token: TokenEdit
  fields: string[]
  onApply(raw: string | null): void
  onClose(): void
}): React.JSX.Element {
  const { t } = useI18n()
  const variables = useContext(VariablesContext)
  const ref = refOf(token.raw)
  const v = ref ? variables[ref.name] : undefined
  const named = ref && !fields.includes(ref.name) ? parameterNames(v) : []
  // senza nomi: {1}, {2} nel testo, un valore per posto
  const numbered =
    ref && !named.length && !fields.includes(ref.name) && v?.type === 'text'
      ? numberedCount(v.text)
      : 0
  const params = named.length
    ? named
    : Array.from({ length: numbered }, (_, i) => t('write.token.arg', { n: i + 1 }))
  const start = useMemo(() => {
    if (!ref || !params.length || !ref.rest.startsWith(':')) return params.map(() => '')
    const args = argumentSegments(ref.rest.slice(1), named).map((a) => a.text)
    if (!named.length) return params.map((_, i) => args[i] ?? '')
    return placeArguments(args, params).map((x) => x ?? '')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token.raw])
  const [values, setValues] = useState<string[]>(start)
  const [raw, setRaw] = useState(token.raw)
  const box = useRef<HTMLDivElement>(null)
  const editVariable = useContext(EditVariableContext)
  // il riquadro compare dopo essersi messo al suo posto: il fuoco va al primo campo dopo
  useEffect(() => {
    const id = requestAnimationFrame(() => box.current?.querySelector('input')?.focus())
    return () => cancelAnimationFrame(id)
  }, [])
  const kind = !ref
    ? t('write.token.other')
    : fields.includes(ref.name)
      ? t('write.token.field')
      : v && variableKind(v) === 'image'
        ? t('write.token.icon')
        : v?.type === 'text' || v?.type === 'value'
          ? t('write.token.text')
          : v?.type === 'color'
            ? t('write.token.color')
            : t('write.token.unknown')

  const setValue = (i: number, x: string): void => {
    const next = values.map((y, k) => (k === i ? x : y))
    setValues(next)
    if (ref) setRaw(named.length ? callText(ref.name, named, next) : numberedCall(ref.name, next))
  }

  return (
    <MenuPanel x={token.x} y={token.y} keep={box} onClose={onClose}>
      <div
        className="write-token-box"
        ref={box}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault()
            onApply(raw.trim() || null)
          }
        }}
      >
        <h4>
          {kind}
          {ref ? ` «${ref.name}»` : ''}
        </h4>
        {params.map((p, i) => (
          <label key={p} className="write-token-row">
            <span>{p}</span>
            <input value={values[i] ?? ''} onChange={(e) => setValue(i, e.target.value)} />
          </label>
        ))}
        {v?.type === 'image' && ref && !ref.rest.trim().startsWith('*') && (
          <div className="write-token-row">
            <span>{t('write.token.tint')}</span>
            <Dots
              value={refTint(raw) ?? undefined}
              none={t('write.create.originalColors')}
              onChange={(c) => setRaw(withRefTint(raw, c ?? null))}
            />
          </div>
        )}
        <label className="write-token-row">
          <span>{t('write.token.code')}</span>
          <input
            className="write-token-code"
            value={raw}
            spellCheck={false}
            onChange={(e) => setRaw(e.target.value)}
          />
        </label>
        <div className="write-token-actions">
          <button type="button" className="danger" onClick={() => onApply(null)}>
            {t('write.token.remove')}
          </button>
          {editVariable && ref && v && !fields.includes(ref.name) && (
            <button
              type="button"
              onClick={() => {
                onClose()
                editVariable(ref.name)
              }}
            >
              {t('write.token.edit')}
            </button>
          )}
          <button type="button" className="primary" onClick={() => onApply(raw.trim() || null)}>
            {t('write.token.done')}
          </button>
        </div>
      </div>
    </MenuPanel>
  )
}

/**
 * Il campo testo nel modulo della carta: mostra il testo formattato, con i gettoni, e un clic
 * apre il pannello di scrittura
 */
export function WriteField({
  value,
  placeholder,
  fields,
  active,
  column,
  onOpen
}: {
  value: string
  placeholder?: string
  fields: string[]
  active: boolean
  column: string
  onOpen(): void
}): React.JSX.Element {
  const { t } = useI18n()
  const atomHtml = useAtomHtml(fields, splitLanguage(column).language ?? undefined)
  const spanLook = useSpanLook()
  const box = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const el = box.current
    if (!el) return
    el.replaceChildren()
    for (const l of cardLines(value)) {
      const line = document.createElement('div')
      line.className = 'write-line'
      const info = prefixInfo(l.prefix)
      const label = [
        info.block === 'number' ? `${info.number}.` : info.block === 'bullet' ? '•' : '',
        info.attrs ? `¶ ${info.attrs}` : ''
      ]
        .filter(Boolean)
        .join(' ')
      if (label) line.dataset.label = label
      if (info.block) line.dataset.block = info.block
      const st = info.attrs ? spanLook(info.attrs) : null
      if (st) Object.assign(line.style, st)
      fill(line, l.nodes, atomHtml, spanLook)
      if (!line.childNodes.length) line.appendChild(document.createElement('br'))
      el.appendChild(line)
    }
  }, [value, atomHtml, spanLook])
  return (
    <div
      className={'write-field' + (active ? ' active' : '') + (value ? '' : ' empty')}
      title={t('write.openHint')}
      onClick={(e) => {
        e.preventDefault()
        onOpen()
      }}
    >
      {/* il primo controllo del campo: un clic sull'etichetta apre il pannello */}
      <button
        type="button"
        className="write-field-open"
        data-column={column}
        aria-label={t('write.open')}
      >
        ✎
      </button>
      <div className="write-field-text" ref={box} />
      {!value && <span className="write-field-empty">{placeholder || t('write.placeholder')}</span>}
    </div>
  )
}
