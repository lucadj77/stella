import { useContext, useEffect, useMemo, useRef, useState } from 'react'
import UsagesSection, { type UsagesNav } from './UsagesSection'
import GroupField from './GroupField'
import { substituteFields } from '../../../shared/model/bind'
import { plainText } from '../../../shared/model/markup'
import {
  VARIABLE_TYPES,
  emptyVariable,
  hasParameters,
  isValidVariableName,
  parameterNames,
  renameParameter,
  palette,
  resolveColor,
  variableFields,
  variableKind,
  type Variable,
  type VariableType,
  type Variables
} from '../../../shared/model/variables'
import { nameFromImage } from '../../../shared/model/cardInlineEdit'
import { isLayeredIcon, renameIconParameter, starterIcon } from '../../../shared/model/iconLayers'
import IconLayersEditor from './IconLayersEditor'
import { BACKDROP_PAD } from '../../../shared/model/shapes'
import { Dialog } from '../editor/dialogs'
import { isGradient } from '../../../shared/model/gradient'
import { FillField, TextField } from '../editor/fields'
import { useI18n } from '../i18n/context'
import MarkupText from '../render/MarkupText'
import { VariablesContext } from '../render/assets'
import TranslationFields from './TranslationFields'
import AssetPicker from './AssetPicker'
import IconBrowser from './IconBrowser'
import WritingPanel from './WritingPanel'
import { BADGE_PARAM, PLACEHOLDER, badgeText, numberedCount } from './writing'
import {
  Dots,
  IconFields,
  IconKindChooser,
  IconMore,
  NameRow,
  Row,
  type IconKind
} from './WritingCreate'

// Editor di una variabile del progetto (docs/specifica.md, 6.1), con l'anteprima in una frase.

export default function VariableDialog({
  name: initialName,
  group: initialGroup = '',
  groups = [],
  usages,
  fieldNames,
  onSave,
  onDelete,
  onClose,
  onDraft,
  type: initialType = 'image'
}: {
  /** '' per una variabile nuova */
  name: string
  /** Gruppo nella barra laterale e gruppi già usati */
  group?: string
  groups?: string[]
  /** Dove è usata la variabile, per una variabile che esiste già */
  usages?: UsagesNav
  /** Nomi dei livelli e delle colonne del progetto: una variabile con lo stesso nome resta nascosta */
  fieldNames?: Set<string>
  onSave(name: string, v: Variable, group: string): void
  onDelete(): void
  onClose(): void
  /** La versione in modifica, perché l'anteprima dell'app la mostri subito (null alla chiusura) */
  onDraft?(v: Variable | null): void
  /** Il tipo di partenza di una variabile nuova: quello scelto nella barra laterale */
  type?: VariableType
}): React.JSX.Element {
  const { t } = useI18n()
  const variables = useContext(VariablesContext)
  const [name, setName] = useState(initialName)
  const [group, setGroup] = useState(initialGroup)
  const [v, setV] = useState<Variable>(variables[initialName] ?? emptyVariable(initialType))
  // un'icona nuova: prima si sceglie se semplice, con un numero sopra o composta
  const [iconKind, setIconKind] = useState<IconKind | null>(initialName ? 'simple' : null)
  const [pickingBadge, setPickingBadge] = useState(false)
  const [editingLayers, setEditingLayers] = useState(false)
  const badgePicked = useRef(false)
  const choosing = !initialName && v.type === 'image' && !iconKind
  const kind = variableKind(v)
  // si tiene il contenuto di ogni tipo, così cambiare tipo per prova non lo perde
  // parametri per l'anteprima di una variabile di testo con {1}, {2}: {raccogli:2}
  const [tryWith, setTryWith] = useState<string[]>([])
  // valori di prova dei parametri con nome, per nome
  // i valori base dei parametri (si salvano nella variabile); l'anteprima usa 2 dove mancano
  const baseValues = (v.type === 'text' || v.type === 'image') && v.defaults ? v.defaults : {}
  const tries: Record<string, string> = Object.fromEntries(
    Object.entries(baseValues).filter(([, x]) => x !== '')
  )
  const setBase = (p: string, value: string): void =>
    setV((cur) => {
      if (cur.type !== 'text' && cur.type !== 'image') return cur
      const next = { ...(cur.defaults ?? {}), [p]: value }
      if (value === '') delete next[p]
      return { ...cur, defaults: Object.keys(next).length ? next : undefined }
    })
  const [byType, setByType] = useState<Partial<Record<VariableType, Variable>>>({})
  const [picking, setPicking] = useState(false)
  const [more, setMore] = useState(false)
  const [code, setCode] = useState(false)
  const [importing, setImporting] = useState(false)
  const pickImage = (src: string): void => {
    setV((cur) => (cur.type === 'image' ? { ...cur, src } : cur))
    // una variabile nuova senza nome prende quello dell'immagine
    setName((n) => n || (isValidVariableName(src) && !(src in variables) ? src : n))
  }
  const changeType = (type: VariableType): void => {
    setByType((b) => ({ ...b, [v.type]: v }))
    setV(byType[type] ?? emptyVariable(type))
  }

  // la carta nell'anteprima dell'app cambia mentre si sceglie: la finestra non la copre
  useEffect(() => {
    if (initialName) onDraft?.(clean(v))
  }, [v, initialName, onDraft])
  useEffect(() => () => onDraft?.(null), [onDraft])

  const nameError = !name
    ? null
    : !isValidVariableName(name)
      ? t('variable.invalidName')
      : name !== initialName && name in variables
        ? t('variable.exists')
        : null
  const nameWarning =
    !nameError && name && fieldNames?.has(name) ? t('variable.fieldName', { name }) : null

  // l'anteprima usa la versione in modifica al posto di quella salvata
  const draft = useMemo<Variables>(() => {
    const out = { ...variables }
    delete out[initialName]
    out[name || '_'] = v
    return out
  }, [variables, initialName, name, v])
  const params = parameterNames(v)
  const layered = isLayeredIcon(v)
  const parametric =
    (v.type === 'text' && hasParameters(v.text, params)) || (layered && params.length > 0)
  // {1}, {2} nel testo senza nomi: si possono convertire in parametri con nome
  const numbered =
    v.type === 'text' && !params.length
      ? [...new Set([...v.text.matchAll(/(?<!\\)\{(\d+)[|}]/g)].map((m) => Number(m[1])))].sort(
          (a, b) => a - b
        )
      : []
  // i valori di prova di {1}, {2}…: «2» dove non se n'è scritto uno
  function numberedTries(): string[] {
    const max = numbered.length ? numbered[numbered.length - 1] : 1
    return Array.from({ length: max }, (_, i) => tryWith[i] ?? '2')
  }

  const call = params.length
    ? params.map((p) => `${p}=${(tries[p] ?? '2').replace(/:/g, '\\:')}`).join(':')
    : numberedTries().join(':')
  const ref = parametric ? `{${name || '_'}:${call}}` : `{${name || '_'}}`
  /** Testo e traduzioni con una modifica: rinomina o numerazione dei parametri */
  const mapTexts = (f: (text: string) => string): void =>
    setV((cur) =>
      cur.type === 'text'
        ? {
            ...cur,
            text: f(cur.text),
            ...(cur.texts && {
              texts: Object.fromEntries(Object.entries(cur.texts).map(([l, x]) => [l, f(x)]))
            })
          }
        : cur
    )
  const setParams = (next: string[]): void =>
    setV((cur) =>
      cur.type === 'text' || (cur.type === 'image' && cur.layers)
        ? { ...cur, params: next.length ? next : undefined }
        : cur
    )
  /** Il parametro i prende un nome nuovo, e il testo lo segue */
  const renameParam = (i: number, to: string): void => {
    const from = params[i]
    if (to === from || !isValidVariableName(to) || params.includes(to)) return
    mapTexts((x) => renameParameter(x, from, to))
    setV((cur) =>
      cur.type === 'image' && cur.layers
        ? { ...cur, layers: renameIconParameter(cur.layers, from, to) }
        : cur
    )
    setParams(params.map((p, k) => (k === i ? to : p)))
    // il valore base segue il parametro
    const base = baseValues[from]
    setBase(from, '')
    if (base) setBase(to, base)
  }
  const addParam = (): void => {
    let n = params.length + 1
    while (params.includes(`${t('variable.paramDefault')}${n}`)) n++
    setParams([...params, `${t('variable.paramDefault')}${n}`])
  }
  /** {1}, {2} → {param1}, {param2}: poi si rinominano */
  const nameNumbered = (): void => {
    const max = numbered[numbered.length - 1]
    const names = Array.from({ length: max }, (_, i) => `${t('variable.paramDefault')}${i + 1}`)
    // {1}, {1|carta|carte} e il {1} dentro le forme
    const back = (x: string): string =>
      x.replace(/(?<!\\)\{(\d+)([|}])/g, (m, n: string, after: string) =>
        Number(n) >= 1 && Number(n) <= max ? `{${names[Number(n) - 1]}${after}` : m
      )
    mapTexts(back)
    setParams(names)
  }
  const sample =
    v.type === 'color'
      ? `[${t('variable.sampleText')}]{color=${name || '_'}} [ 7 ]{bg=circle bg-color=${name || '_'} color=white}`
      : // solo un'icona sta dentro una frase; un testo o un valore si mostra da solo, come lo scrive
        substituteFields(
          v.type === 'image'
            ? `${t('variable.sampleBefore')} ${ref} ${t('variable.sampleAfter')}`
            : ref,
          { ...variableFields(draft) }
        )

  const kindButtons = (
    <div className="variable-kinds" role="radiogroup" aria-label={t('variable.type')}>
      {VARIABLE_TYPES.map((x) => (
        <button
          key={x}
          type="button"
          role="radio"
          aria-checked={kind === x}
          className={'variable-kind' + (kind === x ? ' on' : '')}
          onClick={() => {
            if (kind === x) return
            // un numero sopra un'immagine è un testo: «Testo» ne comincia uno vuoto
            if (v.type === x) setV(emptyVariable(x))
            else changeType(x)
            if (x === 'image' && !initialName) setIconKind(null)
          }}
        >
          <span className="variable-kind-glyph" aria-hidden>
            {KIND_GLYPH[x]}
          </span>
          {t(`variable.type.${x}`)}
        </button>
      ))}
    </div>
  )

  return (
    <Dialog title={t(`variable.type.${kind}`)} onClose={onClose} videos="variable" docked>
      {choosing ? (
        <div className="variable-panel">
          {kindButtons}
          <IconKindChooser
            onPick={(k) => {
              setIconKind(k)
              if (k === 'badge') setPickingBadge(true)
              if (k === 'composite') {
                setV({ type: 'image', src: '', layers: starterIcon(), params: ['n'] })
                setEditingLayers(true)
              }
            }}
          />
          <div className="dialog-buttons">
            <button onClick={onClose}>{t('format.cancel')}</button>
          </div>
        </div>
      ) : (
        <div className="variable-panel">
          <div className="variable-big-preview">
            <VariablesContext.Provider value={draft}>
              <MarkupText text={sample} unit={6} ratio={1} paragraphSpacing={0} />
            </VariablesContext.Provider>
          </div>
          {initialName && <p className="muted small">{t('variable.liveHint')}</p>}
          {!initialName && kindButtons}
          <div className="write-create-fields variable-fields">
            <NameRow value={name} error={nameError} onChange={setName} onEnter={() => {}} />
            {nameWarning && <span className="field-error">{nameWarning}</span>}
            {layered && (
              <Row label={t('iconLayers.layers')}>
                <button type="button" onClick={() => setEditingLayers(true)}>
                  {t('iconLayers.edit')}
                </button>
              </Row>
            )}
            {v.type === 'image' && !layered && (
              <>
                <Row label={t('write.create.image')}>
                  <button type="button" onClick={() => setPicking(true)}>
                    {v.src ? v.src : t('write.create.pickImage')}
                  </button>
                  <button type="button" onClick={() => setImporting(true)}>
                    {t('assetPicker.importIcons')}
                  </button>
                </Row>
                <IconFields v={v} onChange={setV} />
              </>
            )}
            {v.type === 'color' &&
              (isGradient(v.color) ? (
                // una sfumatura salvata come colore del progetto
                <FillField
                  label={t('variable.color')}
                  value={v.color}
                  fallback="#000000"
                  required
                  onChange={(color) => color && setV({ ...v, color })}
                />
              ) : (
                <Row label={t('variable.color')}>
                  <Dots
                    value={v.color}
                    exclude={initialName}
                    onChange={(color) => color && setV({ ...v, color })}
                  />
                </Row>
              ))}
            {v.type === 'value' && (
              <TextField
                label={t('variable.value')}
                hint={t('variable.valueHint')}
                value={v.value}
                onChange={(value) => setV({ ...v, value })}
              />
            )}
          </div>
          {v.type === 'text' && (
            <div className="variable-writing">
              <WritingPanel
                params
                value={v.text}
                fields={params.length ? params : numbered.map(String)}
                base={baseValues}
                onChange={(text) => setV({ ...v, text })}
              />
            </div>
          )}
          {(v.type === 'text' || layered) && (
            <div className="variable-params">
              {numbered.map((n, i) => (
                <div
                  key={`n${n}`}
                  className="field"
                  title={t('variable.numberedHint', { param: `{${n}}` })}
                >
                  <span className="field-label">{i === 0 ? t('variable.params') : ''}</span>
                  <span className="field-control variable-param">
                    <span className="write-chip field variable-param-number">{`{${n}}`}</span>
                    <span className="muted small">{t('variable.paramTest')}</span>
                    <input
                      className="variable-param-test"
                      aria-label={t('variable.paramTest')}
                      value={numberedTries()[n - 1]}
                      onChange={(e) => {
                        const next = numberedTries()
                        next[n - 1] = e.target.value
                        setTryWith(next)
                      }}
                    />
                  </span>
                </div>
              ))}
              {params.map((p, i) => (
                <ParameterRow
                  key={i}
                  first={i === 0}
                  name={p}
                  taken={params.filter((_, k) => k !== i)}
                  test={baseValues[p] ?? ''}
                  onRename={(to) => renameParam(i, to)}
                  onTest={(x) => setBase(p, x)}
                  onRemove={() => {
                    setBase(p, '')
                    setParams(params.filter((_, k) => k !== i))
                  }}
                />
              ))}
              <div className="field">
                <span className="field-label">
                  {params.length || numbered.length ? '' : t('variable.params')}
                </span>
                <span className="field-control">
                  <button onClick={addParam} title={t('variable.addParamHint')}>
                    {t('variable.addParam')}
                  </button>
                  {numbered.length > 0 && (
                    <button onClick={nameNumbered} title={t('variable.nameNumberedHint')}>
                      {t('variable.nameNumbered')}
                    </button>
                  )}
                </span>
              </div>
            </div>
          )}
          {usages && <UsagesSection {...usages} />}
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
              {initialName && kindButtons}
              <GroupField value={group} groups={groups} onChange={setGroup} />
              {v.type === 'image' && !layered && (
                <>
                  <label className="check variable-text-color" title={t('variable.textColorHint')}>
                    <input
                      type="checkbox"
                      checked={v.tint === TEXT_COLOR}
                      onChange={(e) =>
                        setV({ ...v, tint: e.target.checked ? TEXT_COLOR : undefined })
                      }
                    />
                    {t('variable.textColor')}
                  </label>
                  <IconMore v={v} onChange={setV} open />
                </>
              )}
              {v.type === 'color' && (
                <FillField
                  label={t('variable.color')}
                  value={v.color}
                  fallback="#000000"
                  required
                  onChange={(color) => setV({ ...v, color: color ?? '#000000' })}
                />
              )}
              {v.type === 'text' && (
                <TranslationFields
                  label={t('variable.text')}
                  value={v.texts}
                  multiline
                  markupFields={params}
                  onChange={(texts) => setV({ ...v, texts })}
                />
              )}
              {v.type === 'value' && (
                <TranslationFields
                  label={t('variable.value')}
                  value={v.values}
                  onChange={(values) => setV({ ...v, values })}
                />
              )}
            </div>
          )}
          <button
            type="button"
            className="write-create-more"
            aria-expanded={code}
            onClick={() => setCode(!code)}
          >
            {code ? '▾' : '▸'} ‹/› {t('variable.code')}
          </button>
          {code && (
            <div className="write-create-advanced variable-code">
              <p className="muted small">{t('variable.codeHint')}</p>
              <code>{ref}</code>
              {v.type === 'image' && <p className="muted small">{t('variable.attrsHint')}</p>}
            </div>
          )}
          <div className="dialog-buttons">
            {initialName && (
              <button className="spacer-right danger" onClick={onDelete}>
                {t('variable.delete')}
              </button>
            )}
            <button onClick={onClose}>{t('format.cancel')}</button>
            <button
              className="primary"
              disabled={!name || !!nameError}
              onClick={() => onSave(name, clean(v), group)}
            >
              {t('variable.save')}
            </button>
          </div>
        </div>
      )}
      {editingLayers && v.type === 'image' && v.layers && (
        <IconLayersEditor
          name={name}
          icon={v.layers}
          params={params}
          tries={tries}
          onSave={(layers) => {
            setV((cur) => (cur.type === 'image' ? { ...cur, layers } : cur))
            setEditingLayers(false)
          }}
          onClose={() => setEditingLayers(false)}
        />
      )}
      {pickingBadge && (
        <AssetPicker
          extras
          value=""
          onPick={(bg) => {
            badgePicked.current = true
            setV({ type: 'text', text: badgeText(bg), params: [BADGE_PARAM] })
            setName((n) => n || nameFromImage(bg, (x) => x in variables))
          }}
          onClose={() => {
            setPickingBadge(false)
            // chiusa senza scegliere: si torna alla scelta del tipo
            if (!badgePicked.current) setIconKind(null)
          }}
        />
      )}
      {picking && (
        <AssetPicker
          value={v.type === 'image' ? v.src : ''}
          onPick={pickImage}
          onClose={() => setPicking(false)}
        />
      )}
      {importing && (
        <IconBrowser
          onImported={(names) => names.length === 1 && pickImage(names[0])}
          onClose={() => setImporting(false)}
        />
      )}
    </Dialog>
  )
}

const KIND_GLYPH: Record<VariableType, string> = {
  image: '★',
  text: 'Aa',
  color: '●',
  value: '#'
}

/**
 * Un parametro con nome: il nome (si applica uscendo dal campo o con Invio, se è valido e non
 * doppio, e il testo lo segue), il valore per l'anteprima e il pulsante per toglierlo
 */
function ParameterRow({
  first,
  name,
  taken,
  test,
  onRename,
  onTest,
  onRemove
}: {
  first: boolean
  name: string
  taken: string[]
  test: string
  onRename(to: string): void
  onTest(v: string): void
  onRemove(): void
}): React.JSX.Element {
  const { t } = useI18n()
  const [draft, setDraft] = useState<string | null>(null)
  const value = draft ?? name
  const error =
    draft === null || draft === name
      ? null
      : !isValidVariableName(draft.trim())
        ? t('variable.invalidParam')
        : taken.includes(draft.trim())
          ? t('variable.paramExists')
          : null
  const commit = (): void => {
    if (draft !== null && !error) onRename(draft.trim())
    setDraft(null)
  }
  return (
    <div className="field" title={t('variable.paramHint', { param: name })}>
      <span className="field-label">{first ? t('variable.params') : ''}</span>
      <span className="field-control variable-param">
        <input
          className={error ? 'invalid' : undefined}
          aria-label={t('variable.paramName')}
          value={value}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === 'Enter') commit()
            if (e.key === 'Escape' && draft !== null) {
              e.stopPropagation()
              setDraft(null)
            }
          }}
        />
        <span className="muted small">{t('variable.paramTest')}</span>
        <input
          className="variable-param-test"
          aria-label={t('variable.paramTest')}
          value={test}
          onChange={(e) => onTest(e.target.value)}
        />
        <button title={t('variable.removeParam')} onClick={onRemove}>
          {t('variable.removeShort')}
        </button>
        {error && <span className="field-error">{error}</span>}
      </span>
    </div>
  )
}

/** I valori base dei parametri che ci sono ancora, solo quelli scritti */
function baseOf(
  v: { defaults?: Record<string, string> },
  params: string[]
): Record<string, string> | undefined {
  const out = Object.fromEntries(
    params.filter((p) => v.defaults?.[p]).map((p) => [p, v.defaults![p]])
  )
  return Object.keys(out).length ? out : undefined
}

/** Nel file si scrivono solo i valori diversi dai default */
function clean(v: Variable): Variable {
  if (v.type === 'text') {
    const params = parameterNames(v)
    const out: Variable = { type: 'text', text: v.text }
    if (v.texts) out.texts = v.texts
    if (params.length) out.params = params
    const defaults = baseOf(v, params)
    if (defaults) out.defaults = defaults
    return out
  }
  if (v.type !== 'image') return v
  const out: Variable = { type: 'image', src: v.src.trim() }
  if (v.layers) {
    out.layers = v.layers
    const params = parameterNames(v)
    if (params.length) out.params = params
    const defaults = baseOf(v, params)
    if (defaults) out.defaults = defaults
  }
  if (v.tint) out.tint = v.tint
  if (v.scale !== undefined && v.scale !== 1) out.scale = v.scale
  if (v.raise) out.raise = v.raise
  if (v.rotate) out.rotate = v.rotate
  if (v.flip) out.flip = v.flip
  if (v.opacity !== undefined && v.opacity !== 1) out.opacity = v.opacity
  if (v.stroke) out.stroke = { color: v.stroke.color, width: v.stroke.width }
  if (v.bg?.trim()) {
    out.bg = v.bg.trim()
    if (v.bgColor) out.bgColor = v.bgColor
    if (v.bgPad !== undefined && v.bgPad !== BACKDROP_PAD) out.bgPad = v.bgPad
  }
  return out
}

/** Anteprima di una riga nell'elenco della barra laterale */
export function VariableSwatch({
  v,
  variables
}: {
  v: Variable
  variables: Variables
}): React.JSX.Element {
  if (v.type === 'color')
    return (
      <span
        className="variable-swatch"
        style={{ background: resolveColor(v.color, palette(variables)) }}
      />
    )
  if (v.type === 'image')
    return (
      <span className="variable-icon">
        <VariablesContext.Provider value={{ ...variables, _: v }}>
          <MarkupText text="{_}" unit={3} ratio={1} paragraphSpacing={0} />
        </VariablesContext.Provider>
      </span>
    )
  // il testo senza il codice della formattazione: si vede la frase
  return (
    <span className="muted small variable-text">
      {v.type === 'text'
        ? plainText(
            substituteFields(v.text, {
              ...variableFields(variables),
              ...Object.fromEntries(parameterNames(v).map((p) => [p, p])),
              ...Object.fromEntries(
                Array.from({ length: numberedCount(v.text) }, (_, i) => [
                  String(i + 1),
                  PLACEHOLDER
                ])
              )
            })
          )
        : v.value}
    </span>
  )
}

/** Tinta che prende il colore del testo in cui l'icona è inserita */
const TEXT_COLOR = 'currentColor'
