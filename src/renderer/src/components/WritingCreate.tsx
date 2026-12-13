import { useContext, useEffect, useRef, useState } from 'react'
import { BUILTIN_SHAPES, BUILTIN_STYLES } from '../../../shared/model/markup'
import {
  nameFromImage,
  numbersIn,
  numbersToParams,
  textVariableCall
} from '../../../shared/model/cardInlineEdit'
import {
  isValidVariableName,
  palette,
  resolveColor,
  type Flip,
  type ImageVariable,
  type Variables
} from '../../../shared/model/variables'
import { useI18n } from '../i18n/context'
import MarkupText from '../render/MarkupText'
import { SaveStyleContext, StylesContext, VariablesContext } from '../render/assets'
import AssetPicker from './AssetPicker'
import Segmented from './Segmented'
import { NumberField, StrokeField } from '../editor/fields'
import { BACKDROP_PAD } from '../../../shared/model/shapes'
import { fieldNames, SaveVariableContext, useSpanLook } from './writing'
import { substituteFields } from '../../../shared/model/bind'

// Creare sul posto, dal pannello di scrittura: una nuova icona, una variabile dal testo scelto,
// uno stile dalla porzione dove sta il cursore. Il riquadro si apre dentro il pannello, sopra il
// testo, così l'anteprima della carta resta in vista; alla fine il gettone (o lo stile) va nel
// testo al posto della scelta.

export type CreateRequest =
  | { kind: 'icon' }
  /** Il testo scelto, con il markup, e i campi che richiama */
  | { kind: 'text'; text: string; fields: string[] }
  /** Gli attributi della porzione e il suo testo, per l'anteprima */
  | { kind: 'style'; attrs: string; sample: string }

interface Props {
  request: CreateRequest
  onCancel(): void
  /** Il gettone da inserire (icona, variabile) o il nome dello stile salvato */
  onDone(result: string): void
}

/** Colori proposti per l'icona e per il suo sfondo, oltre a quelli del progetto */
const BASE_COLORS = ['#000000', '#ffffff', '#c0392b', '#2e86de', '#27ae60', '#f1c40f']
const SIZES = [0.8, 1, 1.25, 1.5]
const STYLE_NAME = /^[A-Za-z][\w-]*$/
/** Nome provvisorio della variabile nell'anteprima: non può esistere nel progetto */
const DRAFT = '__write_new__'

export default function WritingCreate({ request, onCancel, onDone }: Props): React.JSX.Element {
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    box.current?.querySelector<HTMLElement>('input, button.primary')?.focus()
  }, [])
  return (
    <div
      className="write-create"
      ref={box}
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          e.stopPropagation()
          onCancel()
        }
      }}
    >
      {request.kind === 'icon' ? (
        <NewIcon onCancel={onCancel} onDone={onDone} />
      ) : request.kind === 'text' ? (
        <NewText request={request} onCancel={onCancel} onDone={onDone} />
      ) : (
        <NewStyle request={request} onCancel={onCancel} onDone={onDone} />
      )}
    </div>
  )
}

/** Pallini di colore: i colori del progetto, alcuni di base e «Altro» */
export function Dots({
  value,
  none,
  onChange
}: {
  value: string | undefined
  /** Etichetta della scelta «nessun colore» */
  none: string
  onChange(c: string | undefined): void
}): React.JSX.Element {
  const { t } = useI18n()
  const variables = useContext(VariablesContext)
  const pal = palette(variables)
  const named = Object.keys(pal).sort((a, b) => a.localeCompare(b))
  const input = useRef<HTMLInputElement>(null)
  const custom = value && !named.includes(value) && !BASE_COLORS.includes(value) ? value : null
  const dot = (c: string, title: string): React.JSX.Element => (
    <button
      key={c}
      type="button"
      className={'write-dot' + (value === c ? ' on' : '')}
      title={title}
      aria-label={title}
      aria-pressed={value === c}
      style={{ background: resolveColor(c, pal) }}
      onClick={() => onChange(c)}
    />
  )
  return (
    <span className="write-dots">
      <button
        type="button"
        className={'write-dot none' + (value ? '' : ' on')}
        title={none}
        aria-label={none}
        aria-pressed={!value}
        onClick={() => onChange(undefined)}
      />
      {named.map((n) => dot(n, n))}
      {BASE_COLORS.map((c) => dot(c, c))}
      {custom && dot(custom, custom)}
      <button type="button" className="write-dot-more" onClick={() => input.current?.click()}>
        {t('write.otherColor')}
      </button>
      <input
        ref={input}
        type="color"
        className="write-color-input"
        tabIndex={-1}
        aria-hidden
        onChange={(e) => onChange(e.target.value)}
      />
    </span>
  )
}

export function Row({
  label,
  children
}: {
  label: string
  children: React.ReactNode
}): React.JSX.Element {
  return (
    <div className="write-create-row">
      <span className="write-create-label">{label}</span>
      <span className="write-create-control">{children}</span>
    </div>
  )
}

/** Nome della cosa da creare, con l'errore sotto */
function NameRow({
  value,
  error,
  onChange,
  onEnter
}: {
  value: string
  error: string | null
  onChange(v: string): void
  onEnter(): void
}): React.JSX.Element {
  const { t } = useI18n()
  return (
    <Row label={t('write.create.name')}>
      <input
        className={'write-create-name' + (error ? ' invalid' : '')}
        value={value}
        spellCheck={false}
        onChange={(e) => onChange(e.target.value.trim())}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault()
            onEnter()
          }
        }}
      />
      {error && <span className="field-error">{error}</span>}
    </Row>
  )
}

export function Buttons({
  ok,
  disabled,
  onCancel,
  onOk
}: {
  ok: string
  disabled: boolean
  onCancel(): void
  onOk(): void
}): React.JSX.Element {
  const { t } = useI18n()
  return (
    <div className="write-create-actions">
      <button type="button" onClick={onCancel}>
        {t('write.create.cancel')}
      </button>
      <button type="button" className="primary" disabled={disabled} onClick={onOk}>
        {ok}
      </button>
    </div>
  )
}

function useVariableName(): [string, (n: string) => void, string | null, (n: string) => boolean] {
  const { t } = useI18n()
  const variables = useContext(VariablesContext)
  const [name, setName] = useState('')
  const taken = (n: string): boolean => n in variables
  const error = !name
    ? null
    : !isValidVariableName(name)
      ? t('variable.invalidName')
      : taken(name)
        ? t('variable.exists')
        : null
  return [name, setName, error, taken]
}

function NewIcon({ onCancel, onDone }: Omit<Props, 'request'>): React.JSX.Element {
  const { t } = useI18n()
  const variables = useContext(VariablesContext)
  const save = useContext(SaveVariableContext)
  const [v, setV] = useState<ImageVariable>({ type: 'image', src: '' })
  const [name, setName, error, taken] = useVariableName()
  const [picking, setPicking] = useState(false)
  const [pickingBg, setPickingBg] = useState(false)
  const [more, setMore] = useState(false)
  const bgIsShape = !v.bg || (BUILTIN_SHAPES as readonly string[]).includes(v.bg)
  const draft: Variables = { ...variables, [DRAFT]: v }
  const ready = !!v.src && !!name && !error && !!save

  const pick = (src: string): void => {
    setV((cur) => ({ ...cur, src }))
    setName(name || nameFromImage(src, taken))
  }
  const create = (): void => {
    if (!ready) return
    const out: ImageVariable = { type: 'image', src: v.src }
    if (v.tint) out.tint = v.tint
    if (v.scale && v.scale !== 1) out.scale = v.scale
    if (v.raise) out.raise = v.raise
    if (v.rotate) out.rotate = v.rotate
    if (v.flip) out.flip = v.flip
    if (v.opacity !== undefined && v.opacity !== 1) out.opacity = v.opacity
    if (v.stroke) out.stroke = v.stroke
    if (v.bg) out.bg = v.bg
    if (v.bg && v.bgColor) out.bgColor = v.bgColor
    if (v.bg && v.bgPad !== undefined && v.bgPad !== BACKDROP_PAD) out.bgPad = v.bgPad
    save(name, out)
    onDone(`{${name}}`)
  }

  return (
    <>
      <h4>{t('write.create.iconTitle')}</h4>
      <div className="write-create-body">
        <div className="write-create-preview">
          {v.src ? (
            <VariablesContext.Provider value={draft}>
              <MarkupText text={`Aa {${DRAFT}} Aa`} unit={6} ratio={1} paragraphSpacing={0} />
            </VariablesContext.Provider>
          ) : (
            <span className="muted">{t('write.create.noImage')}</span>
          )}
        </div>
        <div className="write-create-fields">
          <Row label={t('write.create.image')}>
            <button type="button" onClick={() => setPicking(true)}>
              {v.src ? v.src : t('write.create.pickImage')}
            </button>
          </Row>
          <Row label={t('write.create.color')}>
            <Dots
              value={v.tint ?? undefined}
              none={t('write.create.originalColors')}
              onChange={(tint) => setV({ ...v, tint })}
            />
          </Row>
          <Row label={t('write.create.background')}>
            <span className="write-shapes">
              {(['', ...BUILTIN_SHAPES] as const).map((s) => (
                <button
                  key={s || 'none'}
                  type="button"
                  className={'write-shape' + ((v.bg ?? '') === s ? ' on' : '')}
                  title={s ? t(`write.shape.${s}`) : t('write.create.noBackground')}
                  aria-label={s ? t(`write.shape.${s}`) : t('write.create.noBackground')}
                  aria-pressed={(v.bg ?? '') === s}
                  onClick={() => setV({ ...v, bg: s || undefined })}
                >
                  <ShapeGlyph shape={s} />
                </button>
              ))}
              <button
                type="button"
                className={'write-shape' + (bgIsShape ? '' : ' on')}
                title={t('write.create.backgroundImageHint')}
                aria-pressed={!bgIsShape}
                onClick={() => setPickingBg(true)}
              >
                {bgIsShape ? t('write.create.backgroundImage') : v.bg}
              </button>
            </span>
          </Row>
          {v.bg && (
            <Row label={t('write.create.backgroundColor')}>
              <Dots
                value={v.bgColor}
                none={t('write.create.textColor')}
                onChange={(bgColor) => setV({ ...v, bgColor })}
              />
            </Row>
          )}
          <Row label={t('write.create.size')}>
            <span className="write-shapes">
              {SIZES.map((s) => (
                <button
                  key={s}
                  type="button"
                  className={'write-size' + ((v.scale ?? 1) === s ? ' on' : '')}
                  aria-pressed={(v.scale ?? 1) === s}
                  onClick={() => setV({ ...v, scale: s })}
                >
                  {Math.round(s * 100)}%
                </button>
              ))}
            </span>
          </Row>
          <NameRow value={name} error={error} onChange={setName} onEnter={create} />
          <button
            type="button"
            className="write-create-more"
            aria-expanded={more}
            onClick={() => setMore(!more)}
          >
            {more ? '▾' : '▸'} {t('write.create.more')}
          </button>
          {more && (
            <div className="write-create-advanced">
              <NumberField
                label={t('variable.scale')}
                hint={t('variable.scaleHint')}
                value={v.scale ?? 1}
                factor={100}
                step={5}
                min={0.1}
                unit="%"
                onChange={(scale) => setV({ ...v, scale })}
              />
              <NumberField
                label={t('variable.raise')}
                hint={t('variable.raiseHint')}
                value={v.raise ?? 0}
                step={5}
                unit="%"
                onChange={(raise) => setV({ ...v, raise })}
              />
              <NumberField
                label={t('variable.rotate')}
                hint={t('variable.rotateHint')}
                value={v.rotate ?? 0}
                step={15}
                unit="°"
                onChange={(rotate) => setV({ ...v, rotate })}
              />
              <div className="field">
                <span className="field-label">{t('variable.flip')}</span>
                <span className="field-control">
                  <Segmented<Flip | 'none'>
                    value={v.flip ?? 'none'}
                    options={(['none', 'h', 'v', 'hv'] as const).map((x) => [
                      x,
                      t(`variable.flip.${x}`)
                    ])}
                    onChange={(f) => setV({ ...v, flip: f === 'none' ? undefined : f })}
                  />
                </span>
              </div>
              <NumberField
                label={t('variable.opacity')}
                value={v.opacity ?? 1}
                factor={100}
                step={5}
                min={0}
                max={1}
                unit="%"
                onChange={(opacity) => setV({ ...v, opacity })}
              />
              <StrokeField
                label={t('variable.stroke')}
                hint={t('variable.strokeHint')}
                value={v.stroke ?? null}
                allowPercent
                widthTitle={t('variable.strokeWidth')}
                onChange={(stroke) => setV({ ...v, stroke: stroke ?? undefined })}
              />
              {v.bg && (
                <NumberField
                  label={t('variable.bgPad')}
                  hint={t('variable.bgPadHint')}
                  value={v.bgPad ?? BACKDROP_PAD}
                  factor={100}
                  step={2}
                  min={0}
                  max={0.45}
                  unit="%"
                  onChange={(bgPad) => setV({ ...v, bgPad })}
                />
              )}
            </div>
          )}
        </div>
      </div>
      <p className="muted small">{t('write.create.iconHint')}</p>
      <Buttons ok={t('write.create.iconOk')} disabled={!ready} onCancel={onCancel} onOk={create} />
      {pickingBg && (
        <AssetPicker
          extras
          value={v.bg ?? ''}
          onPick={(bg) => setV({ ...v, bg })}
          onClose={() => setPickingBg(false)}
        />
      )}
      {picking && <AssetPicker value={v.src} onPick={pick} onClose={() => setPicking(false)} />}
    </>
  )
}

/** Le forme di sfondo disegnate piccole, come si vedranno */
export function ShapeGlyph({ shape }: { shape: string }): React.JSX.Element {
  const common = { fill: 'currentColor' }
  return (
    <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden>
      {shape === 'circle' && <circle cx="10" cy="10" r="8" {...common} />}
      {shape === 'square' && <rect x="2" y="2" width="16" height="16" {...common} />}
      {shape === 'rounded' && <rect x="2" y="2" width="16" height="16" rx="4" {...common} />}
      {shape === 'hexagon' && (
        <polygon points="10,1.5 17.5,5.75 17.5,14.25 10,18.5 2.5,14.25 2.5,5.75" {...common} />
      )}
      {shape === 'diamond' && <polygon points="10,1.5 18.5,10 10,18.5 1.5,10" {...common} />}
      {!shape && (
        <path d="M4 4 L16 16 M16 4 L4 16" stroke="currentColor" strokeWidth="1.6" fill="none" />
      )}
    </svg>
  )
}

function NewText({
  request,
  onCancel,
  onDone
}: Omit<Props, 'request'> & {
  request: Extract<CreateRequest, { kind: 'text' }>
}): React.JSX.Element {
  const { t } = useI18n()
  const variables = useContext(VariablesContext)
  const save = useContext(SaveVariableContext)
  const [name, setName, error] = useVariableName()
  // i numeri scritti nel testo: quelli scelti diventano parametri, con un nome
  const numbers = numbersIn(request.text)
  const [picks, setPicks] = useState<{ on: boolean; name: string }[]>(() =>
    numbers.map((_, i) => ({ on: false, name: i ? `n${i + 1}` : 'n' }))
  )
  const chosen = numbers.map((n, i) => ({ ...n, ...picks[i] })).filter((p) => p.on && p.name)
  const paramError = chosen.some(
    (p, i) =>
      !isValidVariableName(p.name) ||
      chosen.findIndex((q) => q.name === p.name) !== i ||
      request.fields.includes(p.name)
  )
    ? t('write.create.paramName')
    : null
  const text = numbersToParams(request.text, chosen)
  const values = Object.fromEntries(chosen.map((p) => [p.name, p.value]))
  const fieldParams = textVariableCall(DRAFT, text, request.fields).params
  const ready = !!name && !error && !paramError && !!save
  const draft: Variables = {
    ...variables,
    [DRAFT]: { type: 'text', text: request.text }
  }
  const create = (): void => {
    if (!ready) return
    const { params, call } = textVariableCall(name, text, request.fields, values)
    save(name, { type: 'text', text, ...(params.length ? { params } : {}) })
    onDone(call)
  }
  return (
    <>
      <h4>{t('write.create.textTitle')}</h4>
      <div className="write-create-body">
        <div className="write-create-preview text">
          <VariablesContext.Provider value={draft}>
            <MarkupText
              text={substituteFields(request.text, fieldNames(request.fields))}
              unit={4}
              ratio={1}
              paragraphSpacing={0}
            />
          </VariablesContext.Provider>
        </div>
        <div className="write-create-fields">
          <NameRow value={name} error={error} onChange={setName} onEnter={create} />
          {numbers.map((n, i) => (
            <Row key={n.at} label={i ? '' : t('write.create.numbers')}>
              <label className="write-create-check">
                <input
                  type="checkbox"
                  checked={picks[i].on}
                  onChange={(e) =>
                    setPicks(picks.map((p, k) => (k === i ? { ...p, on: e.target.checked } : p)))
                  }
                />
                {t('write.create.numberParam', { value: n.value })}
              </label>
              {picks[i].on && (
                <input
                  className="write-create-param"
                  value={picks[i].name}
                  spellCheck={false}
                  aria-label={t('write.create.paramNameLabel')}
                  onChange={(e) =>
                    setPicks(
                      picks.map((p, k) => (k === i ? { ...p, name: e.target.value.trim() } : p))
                    )
                  }
                />
              )}
            </Row>
          ))}
          {paramError && <span className="field-error">{paramError}</span>}
          {fieldParams.length > 0 && (
            <p className="muted small">
              {t('write.create.params', {
                params: fieldParams.map((p) => `{${p}}`).join(', ')
              })}
            </p>
          )}
        </div>
      </div>
      <p className="muted small">{t('write.create.textHint')}</p>
      <Buttons ok={t('write.create.textOk')} disabled={!ready} onCancel={onCancel} onOk={create} />
    </>
  )
}

function NewStyle({
  request,
  onCancel,
  onDone
}: Omit<Props, 'request'> & {
  request: Extract<CreateRequest, { kind: 'style' }>
}): React.JSX.Element {
  const { t } = useI18n()
  const styles = useContext(StylesContext)
  const save = useContext(SaveStyleContext)
  const look = useSpanLook()
  const [name, setName] = useState('')
  const error = !name
    ? null
    : !STYLE_NAME.test(name)
      ? t('format.invalidName')
      : name in styles || name in BUILTIN_STYLES
        ? t('format.styleExists')
        : null
  const ready = !!name && !error && !!save
  const create = (): void => {
    if (!ready) return
    save(name, request.attrs)
    onDone(name)
  }
  return (
    <>
      <h4>{t('write.create.styleTitle')}</h4>
      <div className="write-create-body">
        <div className="write-create-preview text">
          <span style={(look(request.attrs) ?? undefined) as React.CSSProperties | undefined}>
            {request.sample || 'Aa'}
          </span>
        </div>
        <div className="write-create-fields">
          <NameRow value={name} error={error} onChange={setName} onEnter={create} />
        </div>
      </div>
      <p className="muted small">{t('write.create.styleHint')}</p>
      <Buttons ok={t('write.create.styleOk')} disabled={!ready} onCancel={onCancel} onOk={create} />
    </>
  )
}
