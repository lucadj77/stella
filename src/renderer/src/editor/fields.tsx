import { fieldMath } from '../../../shared/fieldMath'
import type { MessageKey } from '../i18n/en'
import NumInput from '../components/NumInput'
import HelpTip from '../components/HelpTip'
import { useContext, useId, useMemo, useState } from 'react'
import { smoothCss } from '../render/smoothGradient'
import { palette, resolveColor, resolveFont } from '../../../shared/model/variables'
import { VariablesContext } from '../render/assets'
import { ColorFieldsContext } from './colorFields'
import type { Bevel, Fade, Shadow, Slice, Stroke } from '../../../shared/model/template'
import { parseSlice, sliceText } from '../../../shared/model/slice'
import {
  isGradient,
  parseGradient,
  serializeGradient,
  type Gradient
} from '../../../shared/model/gradient'
import { useI18n } from '../i18n/context'
import { useLengthUnit } from '../units'
import { MM_PER_UNIT, UNIT_LABEL, unitStep } from '../../../shared/model/units'
import { isBinding } from '../../../shared/model/normalize'
import { badFeatures } from '../../../shared/model/fontFeatures'
import MarkupTextarea from '../components/MarkupTextarea'
import { APP_FONTS, useProjectFonts } from '../render/fonts'
import FontPicker from '../components/FontPicker'
import { ColorPopover, ColorSwatch } from '../components/ColorPicker'

// Campi del pannello proprietà. Ogni modifica si applica subito, mentre si scrive: cambiare
// selezione o fare clic sulla carta non la perde. Annulla (⌘Z) torna indietro.

interface Base {
  label: string
  /** Suggerimento al passaggio del mouse: di solito la colonna del foglio */
  hint?: string
  /** Spiegazione di un campo tecnico, dietro un «?» accanto al controllo */
  help?: string
  disabled?: boolean
  /** Accanto al controllo, prima del «?»: per esempio un'icona con un suggerimento */
  extra?: React.ReactNode
}

export function Row({
  label,
  hint,
  help,
  disabled,
  extra,
  labelProps,
  children
}: Base & {
  children: React.ReactNode
  /** Per esempio il trascinamento dell'etichetta nei campi numerici */
  labelProps?: React.HTMLAttributes<HTMLSpanElement>
}): React.JSX.Element {
  return (
    // un div e non un label: con più controlli il clic sull'etichetta attiverebbe il primo
    <div className={disabled ? 'field disabled' : 'field'} title={hint}>
      <span className="field-label" {...labelProps}>
        {label}
      </span>
      <span className="field-control">
        {children}
        {extra}
        {help && <HelpTip text={help} />}
      </span>
    </div>
  )
}

/**
 * Testo del campo mentre lo si modifica. Finché il campo ha il fuoco mostra ciò che si è
 * scritto (anche "1," a metà di un numero); `apply` riceve ogni versione valida.
 */
function useLive(
  value: string,
  apply: (text: string) => void,
  valid: (text: string) => boolean = () => true,
  /** Applica solo uscendo dal campo: per i valori che aprono una richiesta, come il formato */
  deferred = false
): {
  text: string
  set(text: string): void
  bind: {
    value: string
    onFocus(): void
    onBlur(): void
    onChange(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>): void
  }
} {
  const [editing, setEditing] = useState<string | null>(null)
  const text = editing ?? value
  const set = (t: string): void => {
    setEditing(t)
    if (!deferred && valid(t)) apply(t)
  }
  return {
    text,
    set,
    bind: {
      value: text,
      onFocus: () => setEditing(value),
      onBlur: () => {
        if (deferred && editing !== null && valid(editing)) apply(editing)
        setEditing(null)
      },
      onChange: (e) => set(e.target.value)
    }
  }
}

function parseNumber(s: string): number | null {
  const n = Number(s.trim().replace(',', '.'))
  return s.trim() !== '' && Number.isFinite(n) ? n : null
}

const round = (n: number): number => Math.round(n * 1000) / 1000

/** Invio conferma uscendo dal campo, come nei programmi di grafica */
const blurOnEnter = (e: React.KeyboardEvent<HTMLInputElement>): void => {
  if (e.key === 'Enter') e.currentTarget.blur()
}

export function NumberField({
  label,
  hint,
  help,
  disabled,
  value,
  onChange,
  step: stepProp = 0.5,
  min,
  max,
  unit: unitProp,
  factor: factorProp = 1,
  deferred,
  bound,
  onBound,
  extra
}: Base & {
  value: number
  deferred?: boolean
  onChange(v: number): void
  /** Testo con un campo ({or}) o una formula (=...) che dà il valore sulle carte */
  bound?: string
  /** Con questo il campo accetta anche {campo} e =formula al posto del numero */
  onBound?(text: string): void
  step?: number
  min?: number
  max?: number
  /** "mm" mostra la misura nell'unità scelta nelle impostazioni */
  unit?: string
  /** Moltiplicatore per la visualizzazione, per esempio 100 per le percentuali */
  factor?: number
}): React.JSX.Element {
  const lengthUnit = useLengthUnit()
  const isLength = unitProp === 'mm'
  const unit = isLength ? UNIT_LABEL[lengthUnit] : unitProp
  const factor = isLength ? factorProp / MM_PER_UNIT[lengthUnit] : factorProp
  const step = isLength ? unitStep(stepProp, lengthUnit) : stepProp
  const clamp = (n: number): number => {
    let v = n / factor
    if (min !== undefined) v = Math.max(min, v)
    if (max !== undefined) v = Math.min(max, v)
    return v
  }
  const isBound = (text: string): boolean => !!onBound && isBinding(text)
  const live = useLive(
    bound ?? String(round(value * factor)),
    (text) => {
      if (isBound(text)) {
        if (text.trim() !== bound) onBound!(text.trim())
        return
      }
      const v = clamp(parseNumber(text)!)
      // un numero scritto al posto di un campo toglie il campo
      if (v !== value || bound !== undefined) onChange(v)
    },
    (text) => parseNumber(text) !== null || isBound(text),
    // un campo o una formula si applicano uscendo dal campo, non a ogni lettera
    deferred || bound !== undefined
  )
  const { t } = useI18n()
  /** Valore mostrato (moltiplicato per factor) applicato al modello */
  const applyShown = (shown: number): void => {
    const v = clamp(round(shown))
    if (v !== value) onChange(v)
  }
  // trascinando l'etichetta a destra o a sinistra il valore cresce o cala come con un cursore:
  // un passo ogni 4 pixel, Maiusc per passi da 10, Alt per decimi di passo
  const scrub = (e: React.PointerEvent<HTMLSpanElement>): void => {
    if (disabled || deferred || bound !== undefined || e.button !== 0) return
    e.preventDefault()
    const el = e.currentTarget
    el.setPointerCapture(e.pointerId)
    const startX = e.clientX
    const start = value * factor
    // il passo si arrotonda al suo ordine di grandezza, così i valori restano puliti
    const move = (ev: PointerEvent): void => {
      const k = ev.shiftKey ? 10 : ev.altKey ? 0.1 : 1
      const steps = Math.round((ev.clientX - startX) / 4)
      const s = step * k
      applyShown(Math.round((start + steps * s) / s) * s)
    }
    const up = (): void => {
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerup', up)
      el.removeEventListener('pointercancel', up)
    }
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerup', up)
    el.addEventListener('pointercancel', up)
  }
  const bounded = min !== undefined && max !== undefined && !deferred && bound === undefined
  return (
    <Row
      label={label}
      hint={hint}
      extra={extra}
      help={help}
      disabled={disabled}
      labelProps={
        disabled || deferred
          ? undefined
          : { className: 'field-label scrub', onPointerDown: scrub, title: t('field.scrubHint') }
      }
    >
      {bounded && (
        <input
          type="range"
          className="num-slider"
          disabled={disabled}
          min={min * factor}
          max={max * factor}
          step={step}
          value={round(value * factor)}
          onChange={(e) => applyShown(Number(e.target.value))}
        />
      )}
      <input
        className={bound !== undefined ? 'num bound' : 'num'}
        disabled={disabled}
        title={bound !== undefined ? t('field.boundHint') : undefined}
        {...live.bind}
        onBlur={() => {
          // un conto scritto nel campo («60*3») diventa il suo risultato uscendo o con Invio
          const sum =
            parseNumber(live.text) === null && !isBound(live.text) ? fieldMath(live.text) : null
          if (sum !== null) {
            const v = clamp(round(sum))
            if (v !== value || bound !== undefined) onChange(v)
          }
          live.bind.onBlur()
        }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
            e.preventDefault()
            const s = step * (e.shiftKey ? 10 : 1) * (e.key === 'ArrowUp' ? 1 : -1)
            live.set(String(round((parseNumber(live.text) ?? value * factor) + s)))
          } else blurOnEnter(e)
        }}
      />
      {unit && <span className="unit">{unit}</span>}
    </Row>
  )
}

export function TextField({
  label,
  hint,
  disabled,
  value,
  onChange,
  multiline,
  rows = 4,
  list,
  validate,
  placeholder,
  markupFields,
  action,
  deferred
}: Base & {
  value: string
  onChange(v: string): void
  /** Applica solo uscendo dal campo (o con Invio): per i nomi, che si portano dietro i richiami */
  deferred?: boolean
  multiline?: boolean
  /** Testo con markup: aiuto alla scrittura con questi campi */
  markupFields?: string[]
  rows?: number
  list?: string
  /** Messaggio di errore, oppure null se il valore va bene: un valore non valido non si applica */
  validate?(v: string): string | null
  placeholder?: string
  /** Pulsante accanto al campo, per esempio per scegliere un file */
  action?: React.ReactNode
}): React.JSX.Element {
  const live = useLive(
    value,
    (t) => t !== value && onChange(t),
    (t) => !validate || validate(t) === null,
    deferred
  )
  const error = validate && live.text !== value ? validate(live.text) : null
  const common = {
    ...live.bind,
    placeholder,
    disabled,
    className: error ? 'invalid' : undefined
  }
  return (
    <Row label={label} hint={error ?? hint} disabled={disabled}>
      {multiline && markupFields ? (
        <MarkupTextarea {...common} rows={rows} fields={markupFields} />
      ) : multiline ? (
        <textarea {...common} rows={rows} />
      ) : (
        <input {...common} list={list} onKeyDown={blurOnEnter} />
      )}
      {action}
      {error && <span className="field-error">{error}</span>}
    </Row>
  )
}

/** Famiglia di font: propone quelle del progetto e avvisa se il font non c'è */
export function FontField({
  label,
  hint,
  value,
  placeholder,
  onChange,
  extra
}: Base & {
  value: string
  placeholder?: string
  onChange(v: string): void
  /** Dopo il tasto Aa: il tasto che apre il pannello Carattere */
  extra?: React.ReactNode
}): React.JSX.Element {
  const { t } = useI18n()
  const fonts = useProjectFonts()
  const listId = useId()
  const [picking, setPicking] = useState(false)
  const variables = useContext(VariablesContext)
  const families = [...new Set([...fonts.families, ...APP_FONTS])]
  // le variabili di testo si propongono come {nome}: cambiandole cambia il font di tutti i livelli
  const textVars = Object.entries(variables ?? {})
    .filter(([, v]) => v.type === 'text')
    .map(([name]) => `{${name}}`)
  const resolved = resolveFont(value, variables)
  return (
    <>
      <TextField
        label={label}
        hint={hint}
        value={value}
        list={listId}
        placeholder={placeholder}
        onChange={onChange}
        action={
          <>
            <button
              className="pick-btn"
              title={t('fonts.openPicker')}
              onClick={() => setPicking(true)}
            >
              Aa
            </button>
            {extra}
          </>
        }
      />
      {picking && <FontPicker value={value} onPick={onChange} onClose={() => setPicking(false)} />}
      <datalist id={listId}>
        {[...textVars, ...families].map((f) => (
          <option key={f} value={f} />
        ))}
      </datalist>
      {resolved !== value && (
        <p className="field-note">{t('editor.fontFromVariable', { font: resolved })}</p>
      )}
      {resolved.trim() && !/^\{.*\}$/.test(resolved.trim()) && !fonts.has(resolved) && (
        <p className="field-note">{t('editor.fontMissing')}</p>
      )}
    </>
  )
}

export function SelectField<T extends string | number>({
  label,
  hint,
  help,
  disabled,
  value,
  options,
  onChange
}: Base & {
  value: T
  options: [T, string][]
  onChange(v: T): void
}): React.JSX.Element {
  return (
    <Row label={label} hint={hint} help={help} disabled={disabled}>
      <select
        value={String(value)}
        disabled={disabled}
        onChange={(e) => {
          const found = options.find(([v]) => String(v) === e.target.value)
          if (found) onChange(found[0])
        }}
      >
        {options.map(([v, text]) => (
          <option key={String(v)} value={String(v)}>
            {text}
          </option>
        ))}
      </select>
    </Row>
  )
}

/** Una scelta fra poche opzioni come pulsanti a icona: si vede subito ed è un clic solo */
export function IconChoiceField<T extends string>({
  label,
  hint,
  help,
  disabled,
  value,
  options,
  onChange
}: Base & {
  value: T
  /** Valore, icona e nome (il nome è il suggerimento del pulsante) */
  options: [T, React.ReactNode, string][]
  onChange(v: T): void
}): React.JSX.Element {
  return (
    <Row label={label} hint={hint} help={help} disabled={disabled}>
      <span className="segmented icon-choice" role="group" aria-label={label}>
        {options.map(([v, icon, name]) => (
          <button
            key={v}
            type="button"
            title={name}
            aria-label={name}
            aria-pressed={v === value}
            className={v === value ? 'active' : ''}
            disabled={disabled}
            onClick={() => onChange(v)}
          >
            {icon}
          </button>
        ))}
      </span>
    </Row>
  )
}

/** Righe di testo allineate, o un riquadro con la riga in alto, al centro o in basso */
export function AlignIcon({
  kind
}: {
  kind: 'left' | 'center' | 'right' | 'justify' | 'top' | 'middle' | 'bottom'
}): React.JSX.Element {
  const lines: [number, number][] =
    kind === 'left'
      ? [
          [2, 14],
          [2, 10],
          [2, 14],
          [2, 8]
        ]
      : kind === 'center'
        ? [
            [2, 14],
            [4, 12],
            [2, 14],
            [5, 11]
          ]
        : kind === 'right'
          ? [
              [2, 14],
              [6, 14],
              [2, 14],
              [8, 14]
            ]
          : [
              [2, 14],
              [2, 14],
              [2, 14],
              [2, 14]
            ]
  if (kind === 'top' || kind === 'middle' || kind === 'bottom') {
    const y = kind === 'top' ? 4 : kind === 'middle' ? 7 : 10
    return (
      <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
        <rect x="1.5" y="1.5" width="13" height="13" rx="1.5" fill="none" stroke="currentColor" />
        <rect x="4" y={y} width="8" height="2" rx="0.5" fill="currentColor" />
      </svg>
    )
  }
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
      {lines.map(([a, b], i) => (
        <rect
          key={i}
          x={a}
          y={2.5 + i * 3.25}
          width={b - a}
          height="1.6"
          rx="0.5"
          fill="currentColor"
        />
      ))}
    </svg>
  )
}

type TextH = 'left' | 'center' | 'right'
type TextV = 'top' | 'middle' | 'bottom'

/**
 * Allineamento di un testo: nove tasti (orizzontale per colonna, verticale per riga) e la spunta
 * Giustificato, che allinea le righe ai due lati e tiene la riga scelta. Un tasto toglie la spunta
 */
export function TextAlignField({
  label,
  hint,
  disabled,
  align,
  valign,
  names,
  justifyLabel,
  onChange
}: Base & {
  align: TextH | 'justify'
  valign: TextV
  /** I nomi delle posizioni, per i suggerimenti dei tasti */
  names: { h: Record<TextH, string>; v: Record<TextV, string> }
  justifyLabel: string
  onChange(align: TextH | 'justify', valign: TextV): void
}): React.JSX.Element {
  const H: TextH[] = ['left', 'center', 'right']
  const V: TextV[] = ['top', 'middle', 'bottom']
  const justify = align === 'justify'
  return (
    <Row label={label} hint={hint} disabled={disabled}>
      <span className="text-align-field">
        <span className="text-align-grid" role="group" aria-label={label}>
          {V.map((v) =>
            H.map((h) => {
              const on = valign === v && (justify || align === h)
              const name = `${names.v[v]}, ${names.h[h]}`
              return (
                <button
                  key={`${v}-${h}`}
                  type="button"
                  title={name}
                  aria-label={name}
                  aria-pressed={on}
                  className={on ? 'active' : ''}
                  disabled={disabled}
                  onClick={() => onChange(justify ? 'justify' : h, v)}
                >
                  <TextAlignIcon h={justify ? 'justify' : h} v={v} />
                </button>
              )
            })
          )}
        </span>
        <label className="text-align-justify">
          <input
            type="checkbox"
            checked={justify}
            disabled={disabled}
            onChange={(e) => onChange(e.target.checked ? 'justify' : 'left', valign)}
          />
          {justifyLabel}
        </label>
      </span>
    </Row>
  )
}

/** Tre righe nel riquadro, nella posizione del tasto */
function TextAlignIcon({ h, v }: { h: TextH | 'justify'; v: TextV }): React.JSX.Element {
  const top = v === 'top' ? 2.5 : v === 'middle' ? 5.5 : 8.5
  const widths = h === 'justify' ? [11, 11, 11] : [11, 7, 9]
  const x = (w: number): number => (h === 'right' ? 13.5 - w : h === 'center' ? 8 - w / 2 : 2.5)
  return (
    <svg width="1em" height="1em" viewBox="0 0 16 16" aria-hidden="true">
      {widths.map((w, i) => (
        <rect
          key={i}
          x={x(w)}
          y={top + i * 2.5}
          width={w}
          height="1.4"
          rx="0.6"
          fill="currentColor"
        />
      ))}
    </svg>
  )
}

export function CheckField({
  label,
  hint,
  disabled,
  value,
  onChange
}: Base & { value: boolean; onChange(v: boolean): void }): React.JSX.Element {
  return (
    <Row label={label} hint={hint} disabled={disabled}>
      <input
        type="checkbox"
        checked={value}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
      />
    </Row>
  )
}

/**
 * Codice esadecimale completo, rgb()/rgba()/hsl()/hsla() chiusi, nome di colore o colore del
 * progetto: le versioni a metà non si applicano
 */
const isColor = (t: string): boolean =>
  /^#([0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(t.trim()) ||
  /^(rgba?|hsla?)\([^()]*\)$/i.test(t.trim()) ||
  /^\{?[\p{L}_][\p{L}\p{N}_-]*\}?$/u.test(t.trim())

function ColorInput({
  value,
  onChange,
  disabled,
  swatch
}: {
  value: string
  onChange(v: string): void
  disabled?: boolean
  /** false: senza campione (lo mette chi lo usa) */
  swatch?: false
}): React.JSX.Element {
  const live = useLive(value, (t) => t.trim() !== value && onChange(t.trim()), isColor)
  // i colori del progetto si scrivono per nome: il campione mostra il colore che indicano
  const variables = useContext(VariablesContext)
  const pal = useMemo(() => palette(variables), [variables])
  const listId = useId()
  const fields = useContext(ColorFieldsContext)
  return (
    <>
      {swatch !== false && <ColorSwatch value={value} disabled={disabled} onChange={onChange} />}
      <input
        className="color-text"
        disabled={disabled}
        list={listId}
        {...live.bind}
        onKeyDown={blurOnEnter}
      />
      <datalist id={listId}>
        {Object.keys(pal).map((n) => (
          <option key={n} value={n} />
        ))}
        {fields.map((n) => (
          <option key={`{${n}}`} value={`{${n}}`} />
        ))}
      </datalist>
    </>
  )
}

export function ColorField({
  label,
  hint,
  disabled,
  value,
  onChange,
  nullable,
  fallback = '#000000'
}: Base & {
  value: string | null
  onChange(v: string | null): void
  nullable?: boolean
  /** Colore proposto quando si riattiva un colore assente */
  fallback?: string
}): React.JSX.Element {
  const { t } = useI18n()
  return (
    <Row label={label} hint={hint} disabled={disabled}>
      {nullable && (
        <input
          type="checkbox"
          checked={value !== null}
          disabled={disabled}
          title={t('field.enabled')}
          onChange={(e) => onChange(e.target.checked ? fallback : null)}
        />
      )}
      {value !== null ? (
        <ColorInput value={value} onChange={onChange} disabled={disabled} />
      ) : (
        <span className="muted">{t('field.none')}</span>
      )}
    </Row>
  )
}

export function StrokeField({
  label,
  hint,
  value,
  onChange,
  allowPercent,
  dashable,
  widthTitle,
  gradient: canGradient
}: Base & {
  value: Stroke | null
  onChange(v: Stroke | null): void
  /** Il contorno può essere sfumato */
  gradient?: boolean
  /** Il testo accetta lo spessore in % della dimensione */
  allowPercent?: boolean
  /** Linea continua, tratteggiata o a punti (non per il contorno del testo) */
  dashable?: boolean
  /** Spiegazione dello spessore, se non è quella del testo (con allowPercent) */
  widthTitle?: string
}): React.JSX.Element {
  const { t } = useI18n()
  const isPercent = (s: string): boolean => !!allowPercent && /^\d+([.,]\d+)?%$/.test(s.trim())
  const width = useLive(
    String(value?.width ?? ''),
    (s) => {
      if (!value) return
      const w = isPercent(s) ? s.trim().replace(',', '.') : parseNumber(s)!
      if (w !== value.width) onChange({ ...value, width: w })
    },
    (s) => isPercent(s) || (parseNumber(s) ?? -1) >= 0
  )
  const setColor = (color: string): void => {
    if (value) onChange({ ...value, color })
  }
  return (
    <>
      <Row label={label} hint={hint}>
        <input
          type="checkbox"
          checked={value !== null}
          title={t('field.enabled')}
          onChange={(e) => onChange(e.target.checked ? { color: '#000000', width: 0.3 } : null)}
        />
        {value ? (
          <>
            {canGradient ? (
              <PaintInput value={value.color} onChange={setColor} />
            ) : (
              <ColorInput value={value.color} onChange={setColor} />
            )}
            <input
              className="num narrow"
              title={
                widthTitle ??
                (allowPercent ? t('field.strokeWidthPercent') : t('field.strokeWidth'))
              }
              {...width.bind}
              onKeyDown={blurOnEnter}
            />
          </>
        ) : (
          <span className="muted">{t('field.none')}</span>
        )}
      </Row>
      {/* tipo di linea e capi tondi: sotto il contorno, solo quando c'è */}
      {value && dashable && (
        <div className="field-group">
          <Row label={t('field.dash')}>
            <span className="segmented icon-choice" role="group" aria-label={t('field.dash')}>
              {(['solid', 'dashed', 'dotted'] as const).map((d) => (
                <button
                  key={d}
                  type="button"
                  className={(value.dash ?? 'solid') === d ? 'active' : ''}
                  title={t(`dash.${d}`)}
                  aria-label={t(`dash.${d}`)}
                  aria-pressed={(value.dash ?? 'solid') === d}
                  onClick={() => {
                    const { dash: _old, ...rest } = value
                    void _old
                    onChange(d === 'solid' ? rest : { ...rest, dash: d })
                  }}
                >
                  <DashIcon dash={d} />
                </button>
              ))}
            </span>
            <label className="check" title={t('field.strokeRoundHint')}>
              <input
                type="checkbox"
                checked={!!value.round}
                onChange={(e) => {
                  const { round: _old, ...rest } = value
                  void _old
                  onChange(e.target.checked ? { ...rest, round: true } : rest)
                }}
              />
              {t('field.strokeRound')}
            </label>
          </Row>
        </div>
      )}
    </>
  )
}

/** Linea continua, tratteggiata o a punti */
function DashIcon({ dash }: { dash: 'solid' | 'dashed' | 'dotted' }): React.JSX.Element {
  return (
    <svg width="22" height="12" viewBox="0 0 22 12" aria-hidden="true">
      <line
        x1="2"
        y1="6"
        x2="20"
        y2="6"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap={dash === 'dotted' ? 'round' : 'butt'}
        strokeDasharray={dash === 'dashed' ? '5 3' : dash === 'dotted' ? '0.1 4' : undefined}
      />
    </svg>
  )
}

export function ShadowFields({
  value,
  onChange,
  hint,
  label,
  strength
}: {
  value: Shadow | null
  onChange(v: Shadow | null): void
  hint?: string
  /** Etichetta del colore: per l'ombra interna */
  label?: string
  /** Mostra l'intensità (solo l'ombra esterna) */
  strength?: boolean
}): React.JSX.Element {
  const { t } = useI18n()
  return (
    <>
      <ColorField
        label={label ?? t('prop.shadow')}
        hint={hint}
        value={value?.color ?? null}
        nullable
        fallback={strength ? '#000000B3' : '#00000080'}
        onChange={(color) =>
          onChange(
            color === null
              ? null
              : strength
                ? { blur: 1, dx: 0.6, dy: 0.6, ...value, color }
                : { blur: 0.5, dx: 0.3, dy: 0.3, ...value, color }
          )
        }
      />
      {value && (
        <div className="field-group">
          <NumberField
            label={t('prop.shadowBlur')}
            value={value.blur}
            min={0}
            step={0.1}
            unit="mm"
            onChange={(blur) => onChange({ ...value, blur })}
          />
          <NumberField
            label={t('prop.shadowDx')}
            value={value.dx}
            step={0.1}
            unit="mm"
            onChange={(dx) => onChange({ ...value, dx })}
          />
          <NumberField
            label={t('prop.shadowDy')}
            value={value.dy}
            step={0.1}
            unit="mm"
            onChange={(dy) => onChange({ ...value, dy })}
          />
          {strength && (
            <NumberField
              label={t('prop.shadowStrength')}
              hint={t('prop.shadowStrengthHint')}
              value={value.strength ?? 1}
              min={1}
              max={5}
              step={0.5}
              onChange={(k) => {
                const { strength: _drop, ...rest } = value
                void _drop
                onChange(k > 1 ? { ...rest, strength: Math.min(5, k) } : rest)
              }}
            />
          )}
        </div>
      )}
    </>
  )
}

/** Cornice a 9 sezioni: bordi dell'immagine in % e loro spessore nel riquadro in mm */
export function SliceFields({
  value,
  onChange,
  hint,
  defaultBorder,
  onGuides
}: {
  value: Slice | null
  onChange(v: Slice | null): void
  hint?: string
  /** Spessore proposto quando si accende, in mm */
  defaultBorder: number
  /** Apre la finestra con le linee da trascinare sull'immagine; manca se l'immagine non c'è */
  onGuides?: () => void
}): React.JSX.Element {
  const { t } = useI18n()
  const [srcText, borderText] = sliceText(value).split(' / ')
  const part = (i: 0 | 1, text: string): Slice | undefined => {
    const both = i === 0 ? `${text} / ${borderText}` : `${srcText} / ${text}`
    return parseSlice(both) ?? undefined
  }
  return (
    <>
      <CheckField
        label={t('prop.slice')}
        hint={hint}
        value={value !== null}
        onChange={(on) =>
          onChange(
            on
              ? {
                  src: [0.3, 0.3, 0.3, 0.3],
                  border: [defaultBorder, defaultBorder, defaultBorder, defaultBorder]
                }
              : null
          )
        }
      />
      {value && (
        <div className="field-group">
          <TextField
            label={t('prop.sliceSrc')}
            hint={t('prop.sliceSrcHint')}
            value={srcText}
            validate={(v) => (part(0, v) ? null : '✕')}
            onChange={(v) => {
              const s = part(0, v)
              if (s) onChange(s)
            }}
            action={
              <button disabled={!onGuides} onClick={onGuides}>
                {t('prop.sliceGuides')}
              </button>
            }
          />
          <TextField
            label={t('prop.sliceBorder')}
            hint={t('prop.sliceBorderHint')}
            value={borderText}
            validate={(v) => (part(1, v) ? null : '✕')}
            onChange={(v) => {
              const s = part(1, v)
              if (s) onChange(s)
            }}
          />
        </div>
      )}
    </>
  )
}

/** Caratteristiche OpenType ("lnum smcp"), con le più usate tra i suggerimenti */
export function FeaturesField({
  label,
  hint,
  value,
  onChange,
  separator = ' '
}: Base & { value: string; onChange(v: string): void; separator?: string }): React.JSX.Element {
  const { t } = useI18n()
  const listId = useId()
  return (
    <>
      <TextField
        label={label}
        hint={hint}
        value={value}
        list={listId}
        validate={(v) => {
          const bad = badFeatures(v)
          return bad.length ? t('prop.featuresBad', { list: bad.join(' ') }) : null
        }}
        onChange={(v) =>
          onChange(
            v
              .trim()
              .split(/[\s,+]+/)
              .filter(Boolean)
              .join(separator)
          )
        }
      />
      <datalist id={listId}>
        {FEATURE_PRESETS.map((f) => (
          <option key={f} value={f} />
        ))}
      </datalist>
    </>
  )
}

const FEATURE_PRESETS = [
  'lnum',
  'lnum tnum',
  'onum',
  'smcp',
  'c2sc smcp',
  'swsh',
  'dlig',
  'frac',
  '-liga'
]

/** Rilievo dei bordi: spessore, direzione della luce, intensità */
export function BevelFields({
  value,
  onChange,
  hint
}: {
  value: Bevel | null
  onChange(v: Bevel | null): void
  hint?: string
}): React.JSX.Element {
  const { t } = useI18n()
  return (
    <>
      <CheckField
        label={t('prop.bevel')}
        hint={hint}
        value={value !== null}
        onChange={(on) => onChange(on ? { size: 0.6, angle: 120, strength: 0.6 } : null)}
      />
      {value && (
        <div className="field-group">
          <NumberField
            label={t('prop.bevelSize')}
            value={value.size}
            min={0.05}
            step={0.1}
            unit="mm"
            onChange={(size) => onChange({ ...value, size })}
          />
          <NumberField
            label={t('prop.bevelAngle')}
            value={value.angle}
            step={15}
            unit="°"
            onChange={(angle) => onChange({ ...value, angle })}
          />
          <NumberField
            label={t('prop.bevelStrength')}
            value={Math.round(value.strength * 100)}
            min={0}
            max={100}
            step={5}
            unit="%"
            onChange={(p) => onChange({ ...value, strength: Math.max(0, Math.min(1, p / 100)) })}
          />
        </div>
      )}
    </>
  )
}

/** Lucchetto classico tra larghezza e altezza: chiuso, le due misure cambiano in proporzione */
export function RatioLock({
  locked,
  onChange
}: {
  locked: boolean
  onChange(locked: boolean): void
}): React.JSX.Element {
  const { t } = useI18n()
  return (
    <button
      type="button"
      className={locked ? 'ratio-lock on' : 'ratio-lock'}
      aria-pressed={locked}
      title={locked ? t('tip.ratioLocked') : t('tip.ratioUnlocked')}
      onClick={() => onChange(!locked)}
    >
      <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden>
        <rect x="3" y="7" width="10" height="7" rx="1.5" fill="currentColor" />
        <path
          d={locked ? 'M5.5 7V5a2.5 2.5 0 0 1 5 0v2' : 'M5.5 7V5a2.5 2.5 0 0 1 5 0'}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          transform={locked ? undefined : 'translate(2.5 -1.5)'}
        />
      </svg>
    </button>
  )
}

/**
 * Larghezza e altezza con il lucchetto: `row` le mette affiancate (geometria dei livelli),
 * `column` una sotto l'altra con il lucchetto a destra (formato del template).
 */
export function SizeFields({
  labels,
  hints,
  w,
  h,
  min,
  unit,
  deferred,
  layout = 'row',
  locked,
  onLock,
  disabled,
  onChange,
  bounds,
  onBound
}: {
  labels: [string, string]
  hints?: [string, string]
  /** Misura che si ricava da altro: si legge ma non si cambia */
  disabled?: boolean
  w: number
  h: number
  min?: number
  unit?: string
  deferred?: boolean
  layout?: 'row' | 'column'
  locked: boolean
  onLock(locked: boolean): void
  /** which: la misura scritta a mano (l'altra può cambiare con le proporzioni bloccate) */
  onChange(w: number, h: number, which: 'w' | 'h'): void
  /** Campi o formule che danno larghezza e altezza sulle carte */
  bounds?: [string | undefined, string | undefined]
  onBound?(which: 'w' | 'h', text: string): void
}): React.JSX.Element {
  // l'altra misura non si limita al minimo: cambierebbe le proporzioni
  const other = (size: number, from: number, to: number): number =>
    from > 0 ? round((size * to) / from) : to
  return (
    <div className={`size-fields ${layout}`}>
      <NumberField
        label={labels[0]}
        hint={hints?.[0]}
        value={w}
        min={min}
        unit={unit}
        deferred={deferred}
        disabled={disabled}
        bound={bounds?.[0]}
        onBound={onBound && ((text) => onBound('w', text))}
        onChange={(v) => onChange(v, locked && bounds?.[1] === undefined ? other(v, w, h) : h, 'w')}
      />
      {!disabled && <RatioLock locked={locked} onChange={onLock} />}
      <NumberField
        label={labels[1]}
        hint={hints?.[1]}
        value={h}
        min={min}
        unit={unit}
        deferred={deferred}
        disabled={disabled}
        bound={bounds?.[1]}
        onBound={onBound && ((text) => onBound('h', text))}
        onChange={(v) => onChange(locked && bounds?.[0] === undefined ? other(v, h, w) : w, v, 'h')}
      />
    </div>
  )
}

/**
 * Campione di un colore che può essere sfumato: il clic apre la finestrella con la scelta tra
 * colore e sfumatura, e sotto il selettore del colore o i colori della sfumatura
 */
function PaintSwatch({
  value,
  onChange
}: {
  value: string
  onChange(v: string): void
}): React.JSX.Element {
  const { t } = useI18n()
  const variables = useContext(VariablesContext)
  const pal = useMemo(() => palette(variables), [variables])
  const [anchor, setAnchor] = useState<HTMLElement | null>(null)
  const g = isGradient(value) ? parseGradient(value) : null
  const solid = g ? g.stops[0].color : value
  // i colori del progetto si scrivono per nome: nel campione vale il colore che indicano
  const shown = g
    ? smoothCss(
        g.kind,
        g.angle,
        g.stops.map((x) => ({ ...x, color: resolveColor(x.color, pal) }))
      )
    : gradientCss(resolveColor(value, pal), pal)
  // un colore del progetto che è una sfumatura
  const namedGradient = !g && isGradient(resolveColor(value, pal))
  const tabs = (
    <div className="segmented paint-mode" role="tablist">
      <button
        type="button"
        role="tab"
        aria-selected={!g}
        className={!g ? 'active' : ''}
        onClick={() => g && onChange(solid)}
      >
        {t('fill.color')}
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={!!g}
        className={g ? 'active' : ''}
        onClick={() => {
          if (g) return
          // un colore del progetto che è già una sfumatura si stacca e si modifica qui
          const named = resolveColor(value, pal)
          onChange(namedGradient ? named : serializeGradient(gradientFrom(value)))
        }}
      >
        {t('fill.gradient')}
      </button>
    </div>
  )
  return (
    <>
      <button
        type="button"
        className="color-swatch"
        title={t('color.open')}
        onClick={(e) => {
          e.preventDefault()
          setAnchor(anchor ? null : e.currentTarget)
        }}
      >
        <span
          style={{
            background: g || namedGradient || cssColorOk(shown) ? shown : 'transparent'
          }}
        />
      </button>
      {anchor && (
        <ColorPopover
          anchor={anchor}
          value={solid}
          palette={pal}
          onChange={onChange}
          onClose={() => setAnchor(null)}
          header={tabs}
          wide={!!g}
          saveValue={g ? value : undefined}
          body={
            g ? (
              <GradientEditor g={g} onChange={(next) => onChange(serializeGradient(next))} />
            ) : undefined
          }
        />
      )}
    </>
  )
}

/** Un colore del progetto che è una sfumatura, in CSS per un campione; altrimenti com'è */
function gradientCss(c: string, pal: Record<string, string>): string {
  const g = isGradient(c) ? parseGradient(c) : null
  return g
    ? smoothCss(
        g.kind,
        g.angle,
        g.stops.map((x) => ({ ...x, color: resolveColor(x.color, pal) }))
      )
    : c
}

const cssColorOk = (c: string): boolean => typeof CSS === 'undefined' || CSS.supports('color', c)

/** Colore o sfumatura: campione con la finestrella; il codice si scrive solo per un colore */
function PaintInput({
  value,
  onChange
}: {
  value: string
  onChange(v: string): void
}): React.JSX.Element {
  const { t } = useI18n()
  // il campione resta lo stesso elemento: passando a sfumatura la finestrella resta aperta
  return (
    <>
      <PaintSwatch value={value} onChange={onChange} />
      {isGradient(value) ? (
        <span className="muted paint-gradient-label">{t('fill.gradient')}</span>
      ) : (
        <ColorInput value={value} onChange={onChange} swatch={false} />
      )}
    </>
  )
}

/**
 * Riempimento di una forma: nessuno, un colore o una sfumatura. La sfumatura ha tipo, angolo
 * (lineare) e almeno due colori, ciascuno con la sua posizione.
 */
export function FillField({
  label,
  hint,
  value,
  fallback,
  onChange,
  required
}: Base & {
  value: string | null
  fallback: string
  onChange(v: string | null): void
  /** Senza «Nessuno»: il colore del testo c'è sempre */
  required?: boolean
}): React.JSX.Element {
  const { t } = useI18n()
  return (
    <Row label={label} hint={hint}>
      {!required && (
        <input
          type="checkbox"
          checked={value !== null}
          title={t('field.enabled')}
          onChange={(e) => onChange(e.target.checked ? fallback : null)}
        />
      )}
      {value !== null ? (
        <PaintInput value={value} onChange={onChange} />
      ) : (
        <span className="muted">{t('field.none')}</span>
      )}
    </Row>
  )
}

/** Tipo, angolo e colori di una sfumatura: per il riempimento e per il contorno */
function GradientEditor({
  g,
  onChange: setG
}: {
  g: Gradient
  onChange(g: Gradient): void
}): React.JSX.Element {
  const { t } = useI18n()
  const variables = useContext(VariablesContext)
  const pal = useMemo(() => palette(variables), [variables])
  const shown = g.stops.map((x) => ({ ...x, color: resolveColor(x.color, pal) }))
  // trascinando un colore sopra un altro i colori cambiano ordine; le posizioni (%) restano
  const [drag, setDrag] = useState<number | null>(null)
  const [over, setOver] = useState<number | null>(null)
  const move = (from: number, to: number): void => {
    if (from === to) return
    const colors = g.stops.map((x) => x.color)
    const [c] = colors.splice(from, 1)
    colors.splice(to, 0, c)
    setG({ ...g, stops: g.stops.map((x, k) => ({ ...x, color: colors[k] })) })
  }
  return (
    <div className="gradient-field">
      <div className="gradient-preview" style={{ background: smoothCss(g.kind, g.angle, shown) }} />
      <Row label={t('fill.kind')}>
        <select
          value={g.kind}
          onChange={(e) => setG({ ...g, kind: e.target.value as Gradient['kind'] })}
        >
          <option value="linear">{t('fill.linear')}</option>
          <option value="radial">{t('fill.radial')}</option>
        </select>
        {g.kind === 'linear' && (
          <>
            <NumInput
              className="num narrow"
              step={15}
              title={t('fill.angle')}
              value={g.angle}
              onChange={(e) => {
                const a = parseNumber(e.target.value)
                if (a !== null) setG({ ...g, angle: a })
              }}
            />
            <span className="unit">°</span>
          </>
        )}
      </Row>
      {g.stops.map((s, i) => (
        <div
          key={i}
          className={
            'gradient-stop' + (drag !== null && over === i && drag !== i ? ' drop-target' : '')
          }
          onDragOver={(e) => {
            if (drag === null) return
            e.preventDefault()
            e.dataTransfer.dropEffect = 'move'
            setOver(i)
          }}
          onDragLeave={() => setOver((o) => (o === i ? null : o))}
          onDrop={(e) => {
            e.preventDefault()
            if (drag !== null) move(drag, i)
            setDrag(null)
            setOver(null)
          }}
        >
          <span
            className="drag-handle"
            draggable
            title={t('fill.dragStop')}
            aria-label={t('fill.dragStop')}
            onDragStart={(e) => {
              e.dataTransfer.effectAllowed = 'move'
              e.dataTransfer.setData('text/plain', String(i))
              setDrag(i)
            }}
            onDragEnd={() => {
              setDrag(null)
              setOver(null)
            }}
          >
            ⠿
          </span>
          <Row label={t('fill.stop', { n: i + 1 })}>
            <ColorInput
              value={s.color}
              onChange={(color) =>
                setG({ ...g, stops: g.stops.map((x, k) => (k === i ? { ...x, color } : x)) })
              }
            />
            <NumInput
              className="num narrow"
              min={0}
              max={100}
              title={t('fill.position')}
              value={Math.round(s.at * 100)}
              onChange={(e) => {
                const p = parseNumber(e.target.value)
                if (p === null) return
                const at = Math.max(0, Math.min(1, p / 100))
                setG({ ...g, stops: g.stops.map((x, k) => (k === i ? { ...x, at } : x)) })
              }}
            />
            <span className="unit">%</span>
            {g.stops.length > 2 && (
              <button
                type="button"
                className="icon-btn"
                title={t('fill.removeStop')}
                onClick={() => setG({ ...g, stops: g.stops.filter((_, k) => k !== i) })}
              >
                ×
              </button>
            )}
          </Row>
        </div>
      ))}
      <button
        type="button"
        className="small-btn"
        onClick={() => {
          // il nuovo colore va a metà tra gli ultimi due
          const a = g.stops[g.stops.length - 2]
          const b = g.stops[g.stops.length - 1]
          const stops = [...g.stops]
          stops.splice(stops.length - 1, 0, { color: b.color, at: (a.at + b.at) / 2 })
          setG({ ...g, stops })
        }}
      >
        {t('fill.addStop')}
      </button>
    </div>
  )
}

/** Una sfumatura nuova che parte dal colore dato */
const gradientFrom = (color: string): Gradient => ({
  kind: 'linear',
  angle: 180,
  stops: [
    { color, at: 0 },
    { color: '#FFFFFF', at: 1 }
  ]
})

/** Dissolvenza dell'opacità del livello */
type FadeDirection = 'down' | 'up' | 'right' | 'left' | 'angle' | 'out' | 'in'

const FADE_ANGLES: Partial<Record<FadeDirection, number>> = {
  down: 180,
  up: 0,
  right: 90,
  left: 270
}

/** Direzione della dissolvenza come la si sceglie nel pannello */
function fadeDirection(f: Fade): FadeDirection {
  if (f.kind === 'radial') return f.from >= f.to ? 'out' : 'in'
  const d = (Object.keys(FADE_ANGLES) as FadeDirection[]).find(
    (k) => FADE_ANGLES[k] === ((f.angle % 360) + 360) % 360
  )
  return d ?? 'angle'
}

/**
 * Dissolvenza: il livello diventa trasparente in una direzione. Si scelgono la direzione, dove
 * comincia e dove finisce la dissolvenza, e quanto resta visibile alla fine.
 */
export function FadeFields({
  value,
  onChange,
  hint
}: {
  value: Fade | null
  onChange(v: Fade | null): void
  hint?: string
}): React.JSX.Element {
  const { t } = useI18n()
  const pct = (v: number): number => Math.round(v * 100)
  const dir = value ? fadeDirection(value) : 'down'
  // il lato trasparente: 'to' per tutte le direzioni tranne "dai bordi verso il centro"
  const faint = value ? (dir === 'in' ? value.from : value.to) : 0
  const setDir = (d: FadeDirection): void => {
    if (!value) return
    if (d === 'out') onChange({ ...value, kind: 'radial', from: 1, to: faint })
    else if (d === 'in') onChange({ ...value, kind: 'radial', from: faint, to: 1 })
    else
      onChange({
        ...value,
        kind: 'linear',
        angle: FADE_ANGLES[d] ?? value.angle,
        from: 1,
        to: faint
      })
  }
  const setFaint = (v: number): void => {
    if (!value) return
    onChange(dir === 'in' ? { ...value, from: v } : { ...value, to: v })
  }
  const slider = (label: MessageKey, v: number, set: (n: number) => void): React.JSX.Element => (
    <Row label={t(label)}>
      <span className="slider-row">
        <input
          type="range"
          min={0}
          max={100}
          value={pct(v)}
          onChange={(e) => set(Number(e.target.value) / 100)}
        />
        <NumInput
          className="num narrow"
          min={0}
          max={100}
          value={pct(v)}
          onChange={(e) => {
            const n = parseNumber(e.target.value)
            if (n !== null) set(Math.max(0, Math.min(1, n / 100)))
          }}
        />
        <span className="unit">%</span>
      </span>
    </Row>
  )
  const a = value ? pct(value.from) / 100 : 1
  const b = value ? pct(value.to) / 100 : 0
  return (
    <>
      <Row label={t('prop.fade')} hint={hint}>
        <input
          type="checkbox"
          checked={value !== null}
          title={t('field.enabled')}
          onChange={(e) =>
            onChange(
              e.target.checked
                ? { kind: 'linear', angle: 180, from: 1, to: 0, start: 0.5, end: 1 }
                : null
            )
          }
        />
        {value ? (
          <select value={dir} onChange={(e) => setDir(e.target.value as FadeDirection)}>
            {(['down', 'up', 'right', 'left', 'out', 'in', 'angle'] as const).map((d) => (
              <option key={d} value={d}>
                {t(`fade.dir.${d}` as MessageKey)}
              </option>
            ))}
          </select>
        ) : (
          <span className="muted">{t('field.none')}</span>
        )}
      </Row>
      {value && (
        <div className="field-group">
          {dir === 'angle' && (
            <Row label={t('fill.angle')}>
              <NumInput
                className="num narrow"
                step={15}
                value={value.angle}
                onChange={(e) => {
                  const n = parseNumber(e.target.value)
                  if (n !== null) onChange({ ...value, angle: n })
                }}
              />
              <span className="unit">°</span>
            </Row>
          )}
          {slider('fade.start', value.start, (start) =>
            onChange({ ...value, start: Math.min(start, value.end) })
          )}
          {slider('fade.end', value.end, (end) =>
            onChange({ ...value, end: Math.max(end, value.start) })
          )}
          {slider('fade.faint', faint, setFaint)}
          <div
            className="fade-preview"
            title={t('fade.preview')}
            style={{
              backgroundImage: `linear-gradient(to right, rgba(60,60,60,${a}) ${pct(value.start)}%, rgba(60,60,60,${b}) ${pct(value.end)}%), linear-gradient(45deg, #ccc 25%, transparent 25%, transparent 75%, #ccc 75%), linear-gradient(45deg, #ccc 25%, transparent 25%, transparent 75%, #ccc 75%)`
            }}
          />
          <p className="muted small">
            {t(dir === 'out' || dir === 'in' ? 'fade.radialHint' : 'fade.linearHint')}
          </p>
        </div>
      )}
    </>
  )
}
