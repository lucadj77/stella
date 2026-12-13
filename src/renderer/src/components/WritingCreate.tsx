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
  type Variable,
  type Variables,
  variableFields
} from '../../../shared/model/variables'
import { substituteFields } from '../../../shared/model/bind'
import { starterIcon } from '../../../shared/model/iconLayers'
import IconLayersEditor from './IconLayersEditor'
import { useI18n } from '../i18n/context'
import MarkupText from '../render/MarkupText'
import { SaveStyleContext, StylesContext, VariablesContext } from '../render/assets'
import { ColorPopover } from './ColorPicker'
import AssetPicker from './AssetPicker'
import { NumberField, StrokeField } from '../editor/fields'
import { BACKDROP_PAD } from '../../../shared/model/shapes'
import {
  BADGE_PARAM,
  SaveVariableContext,
  badgeText,
  useSpanLook,
  useVariableName
} from './writing'

// Creare sul posto, dal pannello di scrittura: una nuova icona, una variabile dal testo scelto,
// uno stile dalla porzione dove sta il cursore. Il riquadro si apre dentro il pannello, sopra il
// testo, così l'anteprima della carta resta in vista; alla fine il gettone (o lo stile) va nel
// testo al posto della scelta.

export type CreateRequest =
  | { kind: 'icon' }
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
  exclude,
  onChange
}: {
  value: string | undefined
  /** Etichetta della scelta «nessun colore»; senza, la scelta non c'è */
  none?: string
  /** Un colore del progetto da non offrire: quello che si sta cambiando */
  exclude?: string
  onChange(c: string | undefined): void
}): React.JSX.Element {
  const { t } = useI18n()
  const variables = useContext(VariablesContext)
  const pal = palette(variables)
  const named = Object.keys(pal)
    .filter((n) => n !== exclude)
    .sort((a, b) => a.localeCompare(b))
  // «Altro colore…» apre il selettore di Stella, con OK e «Salva come colore del progetto…»
  const [anchor, setAnchor] = useState<HTMLElement | null>(null)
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
      {none !== undefined && (
        <button
          type="button"
          className={'write-dot none' + (value ? '' : ' on')}
          title={none}
          aria-label={none}
          aria-pressed={!value}
          onClick={() => onChange(undefined)}
        />
      )}
      {named.map((n) => dot(n, n))}
      {BASE_COLORS.map((c) => dot(c, c))}
      {custom && dot(custom, custom)}
      <button
        type="button"
        className="write-dot-more"
        onClick={(e) => setAnchor(anchor ? null : e.currentTarget)}
      >
        {t('write.otherColor')}
      </button>
      {anchor && (
        <ColorPopover
          anchor={anchor}
          value={value ?? '#000000'}
          palette={pal}
          onChange={(c) => onChange(c)}
          onClose={() => setAnchor(null)}
        />
      )}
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
export function NameRow({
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

function NewIcon(props: Omit<Props, 'request'>): React.JSX.Element {
  const [kind, setKind] = useState<IconKind | null>(null)
  if (!kind) return <IconKindChooser onPick={setKind} />
  if (kind === 'badge') return <NewBadge {...props} onBack={() => setKind(null)} />
  if (kind === 'composite') return <NewComposite {...props} onBack={() => setKind(null)} />
  return <NewSimpleIcon {...props} />
}

/**
 * Un'icona composta: si parte da un cerchio con il numero n, e i livelli si cambiano nell'editor
 * dei template, a tutto schermo. Salvando l'editor l'icona entra nel progetto e nel testo
 */
function NewComposite({
  onCancel,
  onDone,
  onBack
}: Omit<Props, 'request'> & { onBack(): void }): React.JSX.Element {
  const { t } = useI18n()
  const variables = useContext(VariablesContext)
  const save = useContext(SaveVariableContext)
  const [name, setName, error] = useVariableName()
  const [icon, setIcon] = useState(() => starterIcon())
  const [editing, setEditing] = useState(false)
  const v: ImageVariable = { type: 'image', src: '', layers: icon, params: ['n'] }
  const draft: Variables = { ...variables, [DRAFT]: v }
  const ready = !!name && !error && !!save
  const create = (): void => {
    if (!ready) return
    save(name, v)
    onDone(`{${name}:3}`)
  }
  return (
    <>
      <h4>{t('write.iconKind.composite')}</h4>
      <div className="write-create-body">
        <div className="write-create-preview">
          <VariablesContext.Provider value={draft}>
            <MarkupText text={`Aa {${DRAFT}:3} Aa`} unit={6} ratio={1} paragraphSpacing={0} />
          </VariablesContext.Provider>
        </div>
        <div className="write-create-fields">
          <Row label={t('iconLayers.layers')}>
            <button type="button" onClick={() => setEditing(true)}>
              {t('iconLayers.edit')}
            </button>
          </Row>
          <NameRow value={name} error={error} onChange={setName} onEnter={create} />
        </div>
      </div>
      <p className="muted small">{t('iconLayers.newHint')}</p>
      <Buttons ok={t('write.create.iconOk')} disabled={!ready} onCancel={onCancel} onOk={create} />
      <button type="button" className="write-create-more" onClick={onBack}>
        ‹ {t('write.iconKind.back')}
      </button>
      {editing && (
        <IconLayersEditor
          name={name}
          icon={icon}
          params={['n']}
          tries={{ n: '3' }}
          onSave={(next) => {
            setIcon(next)
            setEditing(false)
          }}
          onClose={() => setEditing(false)}
        />
      )}
    </>
  )
}

/**
 * Un numero o un testo sopra un'immagine: una variabile di testo [{n}]{bg=immagine color=white}
 * con il parametro n. Poi si cambia come gli altri testi formattati.
 */
function NewBadge({
  onCancel,
  onDone,
  onBack
}: Omit<Props, 'request'> & { onBack(): void }): React.JSX.Element {
  const { t } = useI18n()
  const variables = useContext(VariablesContext)
  const save = useContext(SaveVariableContext)
  const [bg, setBg] = useState('')
  const [color, setColor] = useState('white')
  const [sample, setSample] = useState('3')
  const [name, setName, error, taken] = useVariableName()
  const [picking, setPicking] = useState(true)
  const v: Variable = {
    type: 'text',
    text: badgeText(bg || 'circle', color),
    params: [BADGE_PARAM]
  }
  const draft: Variables = { ...variables, [DRAFT]: v }
  const ready = !!bg && !!name && !error && !!save

  const picked = useRef(false)
  const pick = (src: string): void => {
    picked.current = true
    setBg(src)
    setName(name || nameFromImage(src, taken))
  }
  const create = (): void => {
    if (!ready) return
    save(name, v)
    onDone(`{${name}:${sample.trim().replace(/:/g, '\\:') || '3'}}`)
  }
  const preview = substituteFields(`Aa {${DRAFT}:${sample || ' '}} Aa`, variableFields(draft))

  return (
    <>
      <h4>{t('write.iconKind.badge')}</h4>
      <div className="write-create-body">
        <div className="write-create-preview">
          {bg ? (
            <VariablesContext.Provider value={draft}>
              <MarkupText text={preview} unit={6} ratio={1} paragraphSpacing={0} />
            </VariablesContext.Provider>
          ) : (
            <span className="muted">{t('write.create.noImage')}</span>
          )}
        </div>
        <div className="write-create-fields">
          <Row label={t('write.iconKind.under')}>
            <button type="button" onClick={() => setPicking(true)}>
              {bg || t('write.create.pickImage')}
            </button>
          </Row>
          <Row label={t('write.iconKind.textColor')}>
            <Dots value={color} onChange={(c) => setColor(c || 'white')} />
          </Row>
          <Row label={t('write.iconKind.sample')}>
            <input
              type="text"
              value={sample}
              aria-label={t('write.iconKind.sample')}
              onChange={(e) => setSample(e.target.value)}
            />
          </Row>
          <NameRow value={name} error={error} onChange={setName} onEnter={create} />
        </div>
      </div>
      <p className="muted small">{t('write.iconKind.badgeDone')}</p>
      <Buttons ok={t('write.create.iconOk')} disabled={!ready} onCancel={onCancel} onOk={create} />
      <button type="button" className="write-create-more" onClick={onBack}>
        ‹ {t('write.iconKind.back')}
      </button>
      {picking && (
        <AssetPicker
          extras
          value={bg}
          onPick={pick}
          onClose={() => {
            setPicking(false)
            if (!picked.current) onBack()
          }}
        />
      )}
    </>
  )
}

function NewSimpleIcon({ onCancel, onDone }: Omit<Props, 'request'>): React.JSX.Element {
  const { t } = useI18n()
  const variables = useContext(VariablesContext)
  const save = useContext(SaveVariableContext)
  const [v, setV] = useState<ImageVariable>({ type: 'image', src: '' })
  const [name, setName, error, taken] = useVariableName()
  const [picking, setPicking] = useState(false)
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
          <IconFields v={v} onChange={setV} />
          <NameRow value={name} error={error} onChange={setName} onEnter={create} />
          <IconMore v={v} onChange={setV} />
        </div>
      </div>
      <p className="muted small">{t('write.create.iconHint')}</p>
      <Buttons ok={t('write.create.iconOk')} disabled={!ready} onCancel={onCancel} onOk={create} />
      {picking && <AssetPicker value={v.src} onPick={pick} onClose={() => setPicking(false)} />}
    </>
  )
}

export type IconKind = 'simple' | 'badge' | 'composite'

/**
 * Prima di creare un'icona: immagine semplice, con un numero o un testo sopra (un testo con
 * sfondo, vedi isBadgeText), o composta da più livelli
 */
export function IconKindChooser({ onPick }: { onPick(kind: IconKind): void }): React.JSX.Element {
  const { t } = useI18n()
  const kinds: { kind: IconKind; glyph: React.ReactNode; soon?: boolean }[] = [
    {
      kind: 'simple',
      glyph: (
        <svg viewBox="0 0 20 20" width="22" height="22" aria-hidden>
          <rect x="2" y="3" width="16" height="14" rx="2" fill="none" stroke="currentColor" />
          <path d="M4 15 L8.5 9.5 L11.5 12.5 L13.5 10.5 L16 15 Z" fill="currentColor" />
          <circle cx="13.5" cy="6.8" r="1.5" fill="currentColor" />
        </svg>
      )
    },
    {
      kind: 'badge',
      glyph: (
        <svg viewBox="0 0 20 20" width="22" height="22" aria-hidden>
          <circle cx="10" cy="10" r="8.5" fill="currentColor" />
          <text
            x="10"
            y="14"
            textAnchor="middle"
            fontSize="11"
            fontWeight="700"
            fill="var(--bg, #fff)"
          >
            3
          </text>
        </svg>
      )
    },
    {
      kind: 'composite',
      glyph: (
        <svg viewBox="0 0 20 20" width="22" height="22" aria-hidden>
          <rect x="2" y="6" width="11" height="11" rx="2" fill="none" stroke="currentColor" />
          <rect x="7" y="2" width="11" height="11" rx="2" fill="currentColor" opacity=".5" />
        </svg>
      )
    }
  ]
  return (
    <div className="icon-kinds" role="group" aria-label={t('write.iconKind.title')}>
      <p className="muted small">{t('write.iconKind.title')}</p>
      {kinds.map((k) => (
        <button
          key={k.kind}
          type="button"
          className="icon-kind"
          disabled={k.soon}
          onClick={() => onPick(k.kind)}
        >
          <span className="icon-kind-glyph">{k.glyph}</span>
          <span>
            <b>{t(`write.iconKind.${k.kind}`)}</b>
            {k.soon && <span className="icon-kind-soon"> {t('write.iconKind.soon')}</span>}
            <span className="muted small">{t(`write.iconKind.${k.kind}Hint`)}</span>
          </span>
        </button>
      ))}
    </div>
  )
}

/** Le scelte di tutti i giorni di un'icona: colore, sfondo (forma o immagine) e misura */
export function IconFields({
  v,
  onChange: setV
}: {
  v: ImageVariable
  onChange(v: ImageVariable): void
}): React.JSX.Element {
  const { t } = useI18n()
  const [pickingBg, setPickingBg] = useState(false)
  const bgIsShape = !v.bg || (BUILTIN_SHAPES as readonly string[]).includes(v.bg)
  return (
    <>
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
      {pickingBg && (
        <AssetPicker
          extras
          value={v.bg ?? ''}
          onPick={(bg) => setV({ ...v, bg })}
          onClose={() => setPickingBg(false)}
        />
      )}
    </>
  )
}

/** «Altro» di un'icona: le regolazioni rare, chiuse di base */
export function IconMore({
  v,
  open,
  onChange: setV
}: {
  v: ImageVariable
  /** Già dentro un «Altro» aperto: niente pulsante per aprirlo */
  open?: boolean
  onChange(v: ImageVariable): void
}): React.JSX.Element {
  const { t } = useI18n()
  const [shown, setMore] = useState(false)
  const more = open || shown
  return (
    <>
      {!open && (
        <button
          type="button"
          className="write-create-more"
          aria-expanded={more}
          onClick={() => setMore(!more)}
        >
          {more ? '▾' : '▸'} {t('write.create.more')}
        </button>
      )}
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
              <span className="write-shapes">
                {(['none', 'h', 'v', 'hv'] as const).map((x) => (
                  <button
                    key={x}
                    type="button"
                    className={'write-shape' + ((v.flip ?? 'none') === x ? ' on' : '')}
                    title={t(`variable.flip.${x}`)}
                    aria-label={t(`variable.flip.${x}`)}
                    aria-pressed={(v.flip ?? 'none') === x}
                    onClick={() => setV({ ...v, flip: x === 'none' ? undefined : x })}
                  >
                    <FlipGlyph flip={x} />
                  </button>
                ))}
              </span>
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
    </>
  )
}

/** Le forme di sfondo disegnate piccole, come si vedranno */
/** Ribaltamento: nessuno, orizzontale, verticale, entrambi */
function FlipGlyph({ flip }: { flip: Flip | 'none' }): React.JSX.Element {
  const line = { stroke: 'currentColor', strokeWidth: 1.6, fill: 'none' } as const
  return (
    <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden>
      {flip === 'none' && <path d="M4 4 L16 16 M16 4 L4 16" {...line} />}
      {(flip === 'h' || flip === 'hv') && (
        <path d="M2.5 10 H17.5 M5.5 7 L2.5 10 L5.5 13 M14.5 7 L17.5 10 L14.5 13" {...line} />
      )}
      {(flip === 'v' || flip === 'hv') && (
        <path d="M10 2.5 V17.5 M7 5.5 L10 2.5 L13 5.5 M7 14.5 L10 17.5 L13 14.5" {...line} />
      )}
    </svg>
  )
}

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

/**
 * Salvare come variabile di testo: il nome, i numeri del testo che diventano parametri (se si
 * sceglie) e i campi della carta che lo diventano da soli. `text` è già il testo da salvare,
 * con la sua formattazione; alla fine il richiamo prende il posto del testo scelto.
 */
export function SaveAsVariable({
  text: source,
  fields,
  onCancel,
  onDone
}: {
  text: string
  fields: string[]
  onCancel(): void
  onDone(call: string): void
}): React.JSX.Element {
  const { t } = useI18n()
  const save = useContext(SaveVariableContext)
  const [name, setName, error] = useVariableName()
  // i numeri scritti nel testo: quelli scelti diventano parametri, con un nome
  const numbers = numbersIn(source)
  const [picks, setPicks] = useState<{ on: boolean; name: string }[]>(() =>
    numbers.map((_, i) => ({ on: numbers.length === 1, name: i ? `n${i + 1}` : 'n' }))
  )
  const chosen = numbers.map((n, i) => ({ ...n, ...picks[i] })).filter((p) => p.on && p.name)
  const paramError = chosen.some(
    (p, i) =>
      !isValidVariableName(p.name) ||
      chosen.findIndex((q) => q.name === p.name) !== i ||
      fields.includes(p.name)
  )
    ? t('write.create.paramName')
    : null
  const text = numbersToParams(source, chosen)
  const values = Object.fromEntries(chosen.map((p) => [p.name, p.value]))
  const fieldParams = textVariableCall(DRAFT, text, fields).params
  const ready = !!name && !error && !paramError && !!save && !!source
  const create = (): void => {
    if (!ready) return
    const { params, call } = textVariableCall(name, text, fields, values)
    save(name, { type: 'text', text, ...(params.length ? { params } : {}) })
    onDone(call)
  }
  // il riquadro si apre in fondo: si porta in vista e il fuoco va al nome
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    box.current?.scrollIntoView({ block: 'nearest' })
    box.current?.querySelector<HTMLInputElement>('.write-create-name')?.focus()
  }, [])
  return (
    <div className="write-create-save" ref={box}>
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
                setPicks(picks.map((p, k) => (k === i ? { ...p, name: e.target.value.trim() } : p)))
              }
            />
          )}
        </Row>
      ))}
      {paramError && <span className="field-error">{paramError}</span>}
      {fieldParams.length > 0 && (
        <p className="muted small">
          {t('write.create.params', { params: fieldParams.map((p) => `{${p}}`).join(', ') })}
        </p>
      )}
      <p className="muted small">{t('write.create.textHint')}</p>
      <Buttons ok={t('write.create.textOk')} disabled={!ready} onCancel={onCancel} onOk={create} />
    </div>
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
