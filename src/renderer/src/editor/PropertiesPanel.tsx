import { createPortal } from 'react-dom'
import { WRAP_MARGIN } from '../../../shared/model/textWrap'
import { WriteLayerContext } from '../components/writing'
import { SendPieceContext } from './libraryPiece'
import { WriteField } from '../components/WritingPanel'
import CombineButtons from './CombineButtons'
import {
  COMFORT_DEG,
  READING_DISTANCES,
  readableUpToCm,
  readingOf,
  textVerdict,
  xHeightMm
} from '../../../shared/model/legibility'
import { xRatio } from '../legibility/xRatio'
import {
  layerSegments,
  movePathPoint,
  pathPoint,
  shapeAsPath,
  withSegments
} from '../../../shared/model/pathEdit'
import {
  createContext,
  lazy,
  Suspense,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState
} from 'react'
import { IconEditorContext } from './iconEditor'
import { imageVariable } from '../../../shared/model/variables'
import SaveGroupIcon from './SaveGroupIcon'
import ExplodeImage from './ExplodeImage'
import AssetPicker from '../components/AssetPicker'
import HelpTip from '../components/HelpTip'
import Segmented from '../components/Segmented'
import { ImageIcon, SetsIcon } from '../components/icons'
import InsertCardDialog from '../components/InsertCardDialog'
import { isCardSource } from '../../../shared/model/document'
import { P, PropTabs, Section, type PropTab } from './advanced'
import { usePanelOpener } from './propArea'
import {
  flipSelection,
  rotateSelection,
  selectionBounds,
  transformSelection
} from '../../../shared/model/selection'
import type { Bounds } from '../../../shared/model/edit'
import {
  attachGridGroup,
  detachGridGroup,
  findLayer,
  findParent,
  cellBox,
  fitGroup,
  fitToCell,
  isNameTaken,
  anchoredResize,
  newLayer,
  patchLayers,
  uniqueName,
  type GridGroupTarget
} from '../../../shared/model/edit'
import { useLayerNames } from './layerNames'
import { assetRefName, isImageAsset, resolveAsset } from '../../../shared/model/assets'
import { numberFormatting } from '../../../shared/model/numberFormat'
import {
  COMPONENT_KINDS,
  hasNoBack,
  isStandee,
  kindOf,
  LIST_TYPES,
  listOptions,
  type ComponentKind
} from '../../../shared/model/template'
import {
  applyDie,
  DIE_TYPES,
  dieHeight,
  dieOf,
  dieOwnsShape,
  isCubeDie,
  type DieType
} from '../../../shared/model/dice'
import { BLEND_MODES } from '../../../shared/model/template'
import type {
  Anchor,
  CardShape,
  GridCell,
  GridLayer,
  GroupLayout,
  LayoutAlign,
  BlendMode,
  Constraints,
  FitText,
  GroupLayer,
  ImageLayer,
  Layer,
  LayerSnap,
  ShapeKind,
  ShapeLayer,
  ShapeRotation,
  Template,
  TextLayer,
  ValueLayer
} from '../../../shared/model/template'
import {
  isArranged,
  normalizeLayer,
  SNAP_DEFAULTS,
  walkLayers
} from '../../../shared/model/normalize'
import { gridGeometry } from '../../../shared/model/grid'
import { fitTextMin, padFromLayout } from '../../../shared/model/fitText'
import { ruleAnchor } from '../../../shared/model/cells'
import { baseLayer, baseTemplateValue, changedTemplateKeys } from '../../../shared/model/inherit'
import {
  INHERITABLE_TEMPLATE_KEYS,
  type InheritableTemplateKey
} from '../../../shared/model/template'
import { Inherit } from './inheritance'
import { InheritContext, type InheritCtx } from './inheritContext'
import {
  fromContent,
  hexagonFit,
  lineEnds,
  lineFromEnds,
  normalizeAngle,
  toContent,
  type Point
} from '../../../shared/model/geometry'
import { useI18n, type Translate } from '../i18n/context'
import { useLengthUnit } from '../units'
import { formatLength, toUnit } from '../../../shared/model/units'
import { evaluateFormula } from '../../../shared/model/formula'
import {
  cardFields,
  defaultValue,
  cellFields,
  rowToCard,
  sourceChoice,
  substituteFields,
  switchSource,
  type SourceChoice
} from '../../../shared/model/bind'
import type { MessageKey } from '../i18n/en'
import {
  AssetsContext,
  AllCardsContext,
  ProjectLanguagesContext,
  NumberSettingsContext,
  VariablesContext,
  assetUrl
} from '../render/assets'
import type { FormulaExpect } from '../components/FormulaDialog'
import { contentGrid } from '../../../shared/model/formulaAssist'
import CropDialog from '../components/CropDialog'
import SliceDialog from '../components/SliceDialog'
import { DisplayContext } from './displayContext'
import { cropText } from '../../../shared/model/crop'
import { traceImage } from '../render/traceImage'
import { filterProperties } from './propSearch'
import { ColorFieldsContext } from './colorFields'
import {
  CheckField,
  FontField,
  NumberField,
  SizeFields,
  FillField,
  FadeFields,
  Row,
  SelectField,
  TextAlignField,
  IconChoiceField,
  ShadowFields,
  BevelFields,
  FeaturesField,
  SliceFields,
  StrokeField,
  TextField
} from './fields'
import type { EditorAction, EditorState } from './useEditor'
import type { Commands } from './commands'
import PanelSideButton from '../components/PanelSideButton'
import AlignSection from './AlignSection'
import CellRules from './CellRules'
import ListOptions from './ListOptions'
import CellContentDialog, { type CellContentChoice } from './CellContentDialog'
import type { PanelSide } from '../components/usePanelWidth'
import { useRatioLock, type LockKind } from './ratioLock'
import TranslationFields from '../components/TranslationFields'
import { isCopiesName } from '../../../shared/model/copies'

// l'assistente formule si carica la prima volta che si apre
const FormulaDialog = lazy(() => import('../components/FormulaDialog'))

interface Props {
  state: EditorState
  dispatch: React.Dispatch<EditorAction>
  cmd: Commands
  /** Intestazioni dei fogli dei set che usano il template */
  sheets: { set: string; headers: string[]; rows: string[][] }[]
  width: number
  /** Cambio di formato: chiede se scalare i livelli */
  onResize(width: number, height: number, patch?: Partial<Template>): void
  side: PanelSide
  onToggleSide(): void
  /** Template base già risolto, se il template è derivato */
  base?: Template | null
}

export default function PropertiesPanel({
  state,
  dispatch,
  cmd,
  sheets,
  width,
  onResize,
  side: panelSide,
  onToggleSide,
  base = null
}: Props): React.JSX.Element {
  const { t } = useI18n()
  const { template: tpl, side, selection } = state
  const layer = selection.length === 1 ? findLayer(tpl[side], selection[0]) : null
  // con più livelli il pannello mostra i valori del primo e ogni modifica vale per tutti
  const many = selection.length > 1 ? selection.map((id) => findLayer(tpl[side], id)) : []
  const first = many.length && many.every(Boolean) ? many[0] : null
  // livello appena creato nelle caselle di una griglia: l'assistente si apre da solo
  // (lo stato sta qui perché il pannello del livello si rimonta a ogni selezione)
  const [fxFor, setFxFor] = useState<string | null>(null)
  // ricerca tra le proprietà: filtra il pannello già disegnato (vedi propSearch.ts)
  const [query, setQuery] = useState('')
  const bodyRef = useRef<HTMLDivElement>(null)
  const emptyRef = useRef<HTMLParagraphElement>(null)
  const filter = (): void => {
    if (!bodyRef.current) return
    const found = filterProperties(bodyRef.current, query)
    if (emptyRef.current) emptyRef.current.hidden = found
  }
  // dopo ogni disegno del pannello, e quando cambia una parte che si ridisegna da sola
  useLayoutEffect(filter)
  useEffect(() => {
    const body = bodyRef.current
    if (!body || !query.trim()) return
    const observer = new MutationObserver(filter)
    observer.observe(body, { childList: true, subtree: true })
    return () => observer.disconnect()
  })

  // nei colori si può richiamare un livello valore con {nome}
  const valueLayers = walkLayers([...tpl.front, ...tpl.back])
    .filter((x) => x.type === 'value')
    .map((x) => x.name)

  return (
    <ColorFieldsContext.Provider value={valueLayers}>
      <aside
        className={base ? 'properties derived' : 'properties'}
        data-side={panelSide}
        style={{ width }}
      >
        <PanelSideButton side={panelSide} onToggle={onToggleSide} className="corner" />
        <div className="prop-search">
          <input
            type="search"
            value={query}
            placeholder={t('editor.searchProperties')}
            title={t('editor.searchPropertiesHint')}
            aria-label={t('editor.searchProperties')}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape' && query) {
                e.stopPropagation()
                setQuery('')
              }
            }}
          />
        </div>
        <p ref={emptyRef} className="muted small prop-search-empty" hidden>
          {t('editor.searchPropertiesNone')}
        </p>
        <div ref={bodyRef} className={query.trim() ? 'props-body searching' : 'props-body'}>
          {selection.length > 1 ? (
            <>
              <h2>{t('editor.multiSelectionTitle', { n: selection.length })}</h2>
              {first ? (
                <LayerProperties
                  key={selection.join(',')}
                  layer={first}
                  targets={selection}
                  state={state}
                  dispatch={dispatch}
                  cmd={cmd}
                  sheets={sheets}
                />
              ) : (
                <div className="selection-actions">
                  <button onClick={cmd.duplicate} title={t('tip.duplicate')}>
                    {t('layers.duplicate')}
                  </button>
                  <button className="danger" onClick={cmd.remove} title={t('tip.delete')}>
                    {t('layers.delete')}
                  </button>
                </div>
              )}
            </>
          ) : layer ? (
            <>
              <PointsContext.Provider
                value={{
                  active: state.points === layer.id,
                  point: state.points === layer.id ? state.point : null,
                  toggle: () =>
                    dispatch({ type: 'points', id: state.points === layer.id ? null : layer.id })
                }}
              >
                <LayerProperties
                  key={layer.id}
                  layer={layer}
                  state={state}
                  dispatch={dispatch}
                  cmd={cmd}
                  sheets={sheets}
                  base={base}
                  fxFor={fxFor}
                  setFxFor={setFxFor}
                />
              </PointsContext.Provider>
            </>
          ) : (
            <TemplateProperties
              template={tpl}
              base={base}
              dispatch={dispatch}
              sheets={sheets}
              onResize={onResize}
            />
          )}
        </div>
      </aside>
    </ColorFieldsContext.Provider>
  )
}

function TemplateProperties({
  template: tpl,
  base,
  dispatch,
  sheets,
  onResize
}: {
  template: Template
  base: Template | null
  dispatch: React.Dispatch<EditorAction>
  sheets: Props['sheets']
  onResize(width: number, height: number, patch?: Partial<Template>): void
}): React.JSX.Element {
  const { t, lang } = useI18n()
  const lengthUnit = useLengthUnit()
  const [locked, setLocked] = useRatioLock('template')
  const die = dieOf(tpl)
  const set = (p: Partial<Template>, key: string): void =>
    dispatch({ type: 'change', template: { ...tpl, ...p }, key: `template.${key}` })
  // in un derivato ogni proprietà mostra se viene dal base o è cambiata
  const changed = base ? changedTemplateKeys(base, tpl) : []
  const inherit: InheritCtx | null = base && {
    status: (k) =>
      (INHERITABLE_TEMPLATE_KEYS as readonly string[]).includes(k)
        ? changed.includes(k as InheritableTemplateKey)
          ? 'changed'
          : 'inherited'
        : null,
    revert: (keys) =>
      set(
        Object.fromEntries(
          keys.map((k) => [k, baseTemplateValue(base, k as InheritableTemplateKey) ?? undefined])
        ),
        'revert'
      )
  }
  const icon = useContext(IconEditorContext)
  return (
    <InheritContext.Provider value={inherit}>
      <h2>{t('editor.templateProperties')}</h2>
      <div className="field">
        <span className="field-label">{t('prop.name')}</span>
        <span className="field-control">{tpl.name}</span>
      </div>
      {!icon && (
        <>
          <Inherit keys={['kind']}>
            <SelectField<ComponentKind>
              label={t('prop.kind')}
              help={t('prop.kindHint')}
              value={kindOf(tpl)}
              options={COMPONENT_KINDS.map((k) => [k, t(`kind.${k}`)] as [ComponentKind, string])}
              onChange={(kind) => set({ kind: kind === 'card' ? undefined : kind }, 'kind')}
            />
          </Inherit>
          {die && (
            <DieField
              template={tpl}
              die={die}
              // in un derivato il dado è quello del base, come le misure
              disabled={!!base}
              onChange={(d) => {
                const next = applyDie(tpl, d)
                const patch: Partial<Template> = {
                  die: next.die,
                  shape: next.shape,
                  shapePath: next.shapePath,
                  shapeRotation: next.shapeRotation,
                  shapeFlipH: next.shapeFlipH,
                  shapeFlipV: next.shapeFlipV
                }
                if (next.height !== tpl.height) onResize(next.width, next.height, patch)
                else set(patch, 'die')
              }}
            />
          )}
          {(kindOf(tpl) === 'token' || tpl.backFromFront) && !isStandee(tpl) && !hasNoBack(tpl) && (
            <Inherit keys={['backFromFront']}>
              <BackFromFrontField
                locked={!!tpl.backFromFront}
                onChange={(on) => set({ backFromFront: on || undefined }, 'backFromFront')}
              />
            </Inherit>
          )}
          <Inherit keys={['ttsTags']}>
            <TextField
              label={t('prop.ttsTags')}
              hint={t('editor.ttsTagsHint')}
              value={tpl.ttsTags ?? ''}
              onChange={(v) => set({ ttsTags: v.trim() ? v : undefined }, 'ttsTags')}
            />
          </Inherit>
        </>
      )}
      {base ? (
        // le misure della carta sono sempre quelle del base
        <div className="field" title={t('inherit.sizeFromBase')}>
          <span className="field-label">{t('prop.size')}</span>
          <span className="field-control muted">
            {toUnit(tpl.width, lengthUnit).toLocaleString(lang)} ×{' '}
            {formatLength(tpl.height, lengthUnit, lang)}
          </span>
        </div>
      ) : (
        <SizeFields
          labels={[t('prop.width'), t('prop.height')]}
          w={tpl.width}
          h={tpl.height}
          min={5}
          unit="mm"
          deferred
          layout="column"
          locked={locked}
          onLock={setLocked}
          // con il lucchetto l'altra misura si arrotonda al decimo di millimetro
          onChange={(w, h) => {
            // le facce di dado hanno la loro proporzione: l'altezza segue la larghezza
            if (die && !isCubeDie(die)) {
              const next = applyDie(tpl, die, w, w === tpl.width ? h : dieHeight(die, w, h))
              return onResize(next.width, next.height, { shapePath: next.shapePath })
            }
            return locked
              ? onResize(Math.round(w * 10) / 10, Math.round(h * 10) / 10)
              : onResize(w, h)
          }}
        />
      )}
      {!icon && (
        <>
          <Inherit keys={['bleed']}>
            <NumberField
              label={t('prop.bleed')}
              help={t('help.word.bleed')}
              value={tpl.bleed}
              min={0}
              unit="mm"
              onChange={(bleed) => set({ bleed }, 'bleed')}
            />
          </Inherit>
          <Inherit keys={['safeMargin']}>
            <NumberField
              label={t('prop.safeMargin')}
              help={t('help.word.safe')}
              value={tpl.safeMargin}
              min={0}
              unit="mm"
              onChange={(safeMargin) => set({ safeMargin }, 'safeMargin')}
            />
          </Inherit>
          {!dieOwnsShape(die) && (
            <>
              <Inherit keys={['shape']}>
                <SelectField<CardShape>
                  label={t('prop.cardShape')}
                  help={t('editor.cardShapeHint')}
                  value={tpl.shape ?? 'rect'}
                  options={options(t, 'cardShape', ['rect', 'ellipse', 'hexagon', 'path'] as const)}
                  onChange={(shape) => set({ shape }, 'shape')}
                />
              </Inherit>
              {(tpl.shape ?? 'rect') === 'rect' && (
                <Inherit keys={['cornerRadius']}>
                  <NumberField
                    label={t('prop.cornerRadius')}
                    value={tpl.cornerRadius}
                    min={0}
                    unit="mm"
                    onChange={(cornerRadius) => set({ cornerRadius }, 'cornerRadius')}
                  />
                </Inherit>
              )}
              {tpl.shape === 'hexagon' &&
                !base &&
                (() => {
                  const fit = hexagonFit(tpl.width, tpl.height)
                  if (fit.w === tpl.width && fit.h === tpl.height) return null
                  return (
                    <div className="field">
                      <span className="field-label" />
                      <div className="field-control">
                        <button type="button" onClick={() => onResize(fit.w, fit.h)}>
                          {t('editor.hexagonFit', {
                            w: toUnit(fit.w, lengthUnit).toLocaleString(lang),
                            h: formatLength(fit.h, lengthUnit, lang)
                          })}
                        </button>
                      </div>
                      <p className="field-note">{t('editor.hexagonFitHint')}</p>
                    </div>
                  )
                })()}
              {tpl.shape === 'path' && (
                <Inherit keys={['shapePath']}>
                  <OutlineField
                    hint={t('editor.cardOutlineHint')}
                    empty={!tpl.shapePath?.trim()}
                    onTraced={({ path }) => set({ shapePath: path }, 'shapePath')}
                  />
                </Inherit>
              )}
              <Inherit keys={['shapeRotation', 'shapeFlipH', 'shapeFlipV']}>
                <ShapeOrientation
                  template={tpl}
                  // in un derivato le misure sono quelle del base: niente quarti di giro
                  canTurn={!base}
                  onTurn={(by) => {
                    const shapeRotation = (((tpl.shapeRotation ?? 0) + by + 360) %
                      360) as ShapeRotation
                    // un quarto di giro scambia larghezza e altezza: il contenuto resta com'è, come quando
                    // si cambiano le misure
                    if (tpl.width === tpl.height)
                      set({ shapeRotation: shapeRotation || undefined }, 'shapeRotation')
                    else
                      onResize(tpl.height, tpl.width, { shapeRotation: shapeRotation || undefined })
                  }}
                  onHalfTurn={() =>
                    set(
                      {
                        shapeRotation:
                          ((((tpl.shapeRotation ?? 0) + 180) % 360) as ShapeRotation) || undefined
                      },
                      'shapeRotation'
                    )
                  }
                  onFlip={(key) => set({ [key]: tpl[key] ? undefined : true }, key)}
                />
              </Inherit>
            </>
          )}
        </>
      )}
      <Inherit keys={['guides']}>
        <GuideFields template={tpl} set={set} />
      </Inherit>
      {!icon && (
        <>
          <Inherit keys={['labelField']}>
            <SelectField<string>
              label={t('prop.labelField')}
              hint={t('editor.labelFieldHint')}
              value={tpl.labelField ?? ''}
              options={[
                ['', t('editor.labelFieldAuto')],
                ...labelChoices(tpl, sheets).map((f): [string, string] => [f, f])
              ]}
              onChange={(f) => set({ labelField: f || null }, 'labelField')}
            />
          </Inherit>
        </>
      )}
      <p className="muted small">{t('editor.noSelectionHint')}</p>
    </InheritContext.Provider>
  )
}

/** Campi che possono dare il nome alle carte: colonne dei fogli e livelli del template */
function labelChoices(tpl: Template, sheets: Props['sheets']): string[] {
  const headers = sheets
    .flatMap((s) => s.headers)
    .filter((h) => !isCopiesName(h) && !h.includes('.'))
  const layers = walkLayers([...tpl.front, ...tpl.back])
    .filter((l) => l.type !== 'group')
    .map((l) => l.name)
  const all = [...new Set([...headers, ...layers])]
  if (tpl.labelField && !all.includes(tpl.labelField)) all.push(tpl.labelField)
  return all
}

function LayerProperties({
  layer: l,
  targets,
  state,
  dispatch,
  cmd,
  sheets,
  base = null,
  fxFor = null,
  setFxFor
}: {
  layer: Layer
  /** Comandi della selezione: raggruppa, duplica, elimina, separa */
  cmd?: Commands
  /** Livelli selezionati quando sono più di uno: le modifiche valgono per tutti */
  targets?: string[]
  state: EditorState
  dispatch: React.Dispatch<EditorAction>
  sheets: Props['sheets']
  /** Base del template derivato */
  base?: Template | null
  /** Livello per cui aprire subito l'assistente formule */
  fxFor?: string | null
  setFxFor?(id: string | null): void
}): React.JSX.Element {
  const sendPiece = useContext(SendPieceContext)
  const { t } = useI18n()
  const { template: tpl, side } = state
  const ids = targets && targets.length > 1 ? targets : [l.id]
  const multi = ids.length > 1
  const layers = ids.flatMap((id) => findLayer(tpl[side], id) ?? [])
  // le proprietà di un tipo compaiono solo se i livelli sono tutti di quel tipo
  const same = layers.every((x) => x.type === l.type)
  const set = (patch: Partial<Layer>): void => {
    const key = `${ids.join('+')}.${Object.keys(patch).join(',')}`
    dispatch({ type: 'change', template: patchLayers(tpl, side, ids, l, patch), key })
  }
  /** Colonna del foglio che sovrascrive la proprietà */
  const col = (prop?: string): string =>
    t('editor.columnHint', { column: prop ? `${l.name}.${prop}` : l.name })

  const validateName = (name: string): string | null => {
    if (!name.trim() || name.trim() !== name) return t('editor.nameEmpty')
    if (/[.{}[\]]/.test(name)) return t('editor.nameChars')
    if (isNameTaken(tpl, name, l.id)) return t('editor.nameTaken')
    return null
  }

  // con una formula il valore principale è calcolato: il campo del valore non serve
  const computed = l.source.kind === 'formula'

  const names = useLayerNames()
  // la finestra «Inserisci un contenuto»: per tutte le caselle o per una regola
  const [contentFor, setContentFor] = useState<GridGroupTarget | null>(null)

  /**
   * Mette nella griglia il contenuto scelto: un testo con l'assistente, una forma, un'immagine
   * (grandi quanto la prima casella, in un gruppo nuovo) o un gruppo della lista
   */
  const insertCellContent = (target: GridGroupTarget, choice: CellContentChoice): void => {
    if (l.type !== 'grid') return
    let group: GroupLayer | null = null
    let first: Layer | null = null
    if (choice.kind === 'group') {
      const g = findLayer(tpl[side], choice.id)
      if (g?.type === 'group') group = g
    } else {
      const box = cellBox(l, target === 'content' ? 0 : ruleAnchor(l, target))
      if (!box) return
      const stem = target === 'content' ? `${l.name}_cell` : `${l.name}_rule${target + 1}`
      const layer =
        choice.kind === 'value'
          ? normalizeLayer(
              {
                type: 'text',
                name: uniqueName(tpl, `${l.name}_text`),
                text: '1',
                source: { kind: 'formula', expr: '={cell.index}' }
              },
              0
            )
          : choice.kind === 'shape'
            ? newLayer(tpl, 'shape', choice.shape, names)
            : { ...newLayer(tpl, 'image', undefined, names), src: choice.src }
      first = fitToCell(layer, box)
      const name = uniqueName({ ...tpl, front: [...tpl.front, first] }, stem)
      group = fitGroup({
        ...(normalizeLayer({ type: 'group', name, children: [] }, 0) as GroupLayer),
        children: [first]
      })
    }
    if (!group) return
    const next = attachGridGroup(tpl, side, l.id, target, group)
    dispatch({ type: 'change', template: next, selection: [first?.id ?? group.id] })
    if (choice.kind === 'value' && first) setFxFor?.(first.id)
  }

  /** I gruppi della lista che possono entrare nella griglia: non le contengono e non vi stanno già */
  const freeGroups = (): GroupLayer[] => {
    const inGrids = new Set(
      walkLayers(tpl[side])
        .flatMap((x) => (x.type === 'grid' ? walkLayers(x.groups) : []))
        .map((x) => x.id)
    )
    return walkLayers(tpl[side]).flatMap((x) =>
      x.type === 'group' && !inGrids.has(x.id) && !findLayer(x.children, l.id) ? [x] : []
    )
  }

  // livello ereditato da un base: ogni proprietà mostra se è del base o cambiata
  const from = base && !multi ? baseLayer(base, l.id) : null
  const inherit: InheritCtx | null = from && {
    status: (k) => {
      const a = (from as unknown as Record<string, unknown>)[k]
      const b = (l as unknown as Record<string, unknown>)[k]
      if (b === undefined) return null
      // il riquadro di un gruppo normale segue i figli
      if (l.type === 'group' && !isArranged(l) && ['x', 'y', 'w', 'h'].includes(k)) return null
      return JSON.stringify(a) === JSON.stringify(b) ? 'inherited' : 'changed'
    },
    revert: (keys) =>
      set(
        Object.fromEntries(
          keys.map((k) => [k, (from as unknown as Record<string, unknown>)[k]])
        ) as Partial<Layer>
      )
  }

  const siblings = ((): Layer[] => {
    const parent = findParent(tpl[side], l.id)
    return parent?.type === 'group' ? parent.children : tpl[side]
  })()
  const fitText = same &&
    !multi &&
    (l.type === 'image' || (l.type === 'shape' && l.shape !== 'line')) && (
      <FitTextProperties l={l} siblings={siblings} set={set} />
    )
  const drawn = layers.every((x) => x.type !== 'value')
  // più livelli si spostano, si ridimensionano, si ruotano e si specchiano come in un gruppo
  const group: SelectionOps | undefined = multi
    ? {
        box: selectionBounds(tpl, side, ids),
        template: tpl,
        side,
        ids,
        change: (template, what) =>
          dispatch({ type: 'change', template, key: `${ids.join('+')}.selection.${what}` })
      }
    : undefined

  /** La scheda «Livello»: uguale per tutti i tipi */
  const layerTop = (
    <>
      {multi && cmd && (
        <>
          <div className="selection-actions">
            <button disabled={!cmd.canGroup} onClick={cmd.group} title={t('tip.group')}>
              {t('layers.group')}
            </button>
            <button onClick={cmd.duplicate} title={t('tip.duplicate')}>
              {t('layers.duplicate')}
            </button>
            <button className="danger" onClick={cmd.remove} title={t('tip.delete')}>
              {t('layers.delete')}
            </button>
          </div>
          {cmd.canCombine && (
            <>
              <h3>{t('combine.title')}</h3>
              <p className="muted small">{t('combine.selectionHint')}</p>
              <CombineButtons value={null} onPick={cmd.combine} />
            </>
          )}
        </>
      )}
      {!multi && (
        <>
          <TextField
            label={t('prop.name')}
            // il nome di un livello ereditato è la sua colonna: si cambia nel base
            hint={from ? t('inherit.nameFromBase') : t('editor.nameHint')}
            disabled={!!from}
            value={l.name}
            validate={validateName}
            // si applica uscendo dal campo: i richiami {nome} e la colonna seguono il nome finito
            deferred
            onChange={(name) => set({ name })}
          />
          {base && !from && <p className="muted small">{t('inherit.addedLayer')}</p>}
        </>
      )}
      {drawn && <AlignSection state={state} dispatch={dispatch} />}
      {drawn && (
        <DrawnProperties l={l} set={set} col={col} multi={multi} group={group} part="box" />
      )}
      <Inherit keys={['visible']}>
        <VisibleField l={l} set={set} col={col} multi={multi} />
      </Inherit>
      <Inherit keys={['locked']}>
        <CheckField
          label={t('prop.locked')}
          hint={t('editor.lockedHint')}
          value={l.locked}
          onChange={(locked) => set({ locked })}
        />
      </Inherit>
      {multi && <p className="muted small">{t('editor.multiEdit', { name: l.name })}</p>}
      {sendPiece && drawn && (
        <div className="selection-actions">
          <button data-pieces="to-library" title={t('pieces.toLibraryHint')} onClick={sendPiece}>
            {t('pieces.toLibrary')}
          </button>
        </div>
      )}
    </>
  )
  const layerPanels = drawn && (
    <>
      <DrawnProperties l={l} set={set} col={col} multi={multi} group={group} part="transform" />
      <DrawnProperties l={l} set={set} col={col} multi={multi} part="effects" />
      <TableProperties
        l={l}
        set={set}
        snap={!multi && l.type !== 'snap'}
        writable={layers.every((x) => x.type === 'grid' || x.type === 'shape' || x.type === 'text')}
      />
    </>
  )

  /** La scheda del tipo: fonte, valore e le proprietà proprie del tipo */
  const typeTop = (
    <>
      {!multi && l.type === 'value' && (
        <TextField
          label={t('prop.name')}
          hint={from ? t('inherit.nameFromBase') : t('editor.nameHint')}
          disabled={!!from}
          value={l.name}
          validate={validateName}
          deferred
          onChange={(name) => set({ name })}
        />
      )}
      {!multi && l.type === 'group' && (
        <SaveGroupIcon
          group={l}
          template={tpl}
          side={side}
          onDone={(next, selection) => dispatch({ type: 'change', template: next, selection })}
        />
      )}
      {!multi && l.type === 'image' && !from && (
        <ExplodeImage
          key={l.id}
          layer={l}
          template={tpl}
          side={side}
          sheets={sheets}
          onDone={(next, selection) => dispatch({ type: 'change', template: next, selection })}
        />
      )}
      {!multi && (
        <Inherit keys={['source']}>
          <ValueSource
            key={l.id}
            layer={l}
            template={tpl}
            sheets={sheets}
            set={set}
            autoOpen={fxFor === l.id}
            onAutoOpened={() => setFxFor?.(null)}
            onVaryCells={l.type === 'grid' ? () => setContentFor('content') : undefined}
          />
        </Inherit>
      )}
      {/* il valore che la fonte decide, subito sotto la fonte */}
      {same && l.type === 'text' && (
        <TextProperties
          l={l}
          set={set}
          col={col}
          computed={computed}
          fields={labelChoices(tpl, sheets)}
          part="value"
        />
      )}
      {same && l.type === 'image' && (
        <ImageProperties l={l} set={set} col={col} computed={computed} part="value" />
      )}
      {same && l.type === 'shape' && (
        <ShapeProperties l={l} set={set} col={col} computed={computed} part="value" />
      )}
      {same && !multi && l.type === 'value' && (
        <ValueProperties l={l} set={set} col={col} computed={computed} />
      )}
      {same && !multi && l.type === 'snap' && <SnapProperties l={l} set={set} />}
      {!multi && l.type === 'group' && cmd && (
        <div className="selection-actions">
          <button onClick={cmd.ungroup} title={t('tip.ungroup')}>
            {t('layers.ungroup')}
          </button>
          {l.combine !== 'none' && (
            <button onClick={cmd.convertToPath} title={t('combine.convertHint')}>
              {t('combine.convert')}
            </button>
          )}
        </div>
      )}
    </>
  )
  const typePanels = (
    <>
      {same && l.type === 'text' && (
        <TextProperties
          l={l}
          set={set}
          col={col}
          computed={computed}
          fields={labelChoices(tpl, sheets)}
          part="rest"
          readingCm={readingOf(tpl).cm}
        />
      )}
      {same && l.type === 'image' && (
        <ImageProperties
          l={l}
          set={set}
          col={col}
          computed={computed}
          part="rest"
          fitText={fitText}
        />
      )}
      {same && l.type === 'shape' && (
        <ShapeProperties
          l={l}
          set={set}
          col={col}
          computed={computed}
          part="rest"
          fitText={fitText}
        />
      )}
      {same && l.type === 'grid' && (
        <GridProperties
          l={l}
          set={set}
          col={col}
          computed={computed}
          onInsert={() => setContentFor('content')}
          onSelect={(id) => dispatch({ type: 'select', ids: [id], scope: l.id })}
          onRemove={() =>
            dispatch({ type: 'change', template: detachGridGroup(tpl, side, l.id, 'content') })
          }
          rules={
            !multi && (
              <CellRules
                l={l}
                template={tpl}
                sheets={sheets}
                onChange={(cellRules) => set({ cellRules } as Partial<Layer>)}
                onContent={(k) => setContentFor(k)}
                onSelectGroup={(id) => dispatch({ type: 'select', ids: [id], scope: l.id })}
                onRemoveContent={(k) =>
                  dispatch({ type: 'change', template: detachGridGroup(tpl, side, l.id, k) })
                }
              />
            )
          }
        />
      )}
      {same && l.type === 'group' && <GroupProperties l={l as GroupLayer} set={set} col={col} />}
    </>
  )

  // le schede: quella del tipo (se i livelli sono dello stesso tipo) e «Livello»; un valore non
  // ha posizione né aspetto, e ha solo la sua
  const typeTitle = t(`layerType.${l.type}` as MessageKey)
  const typeTab: PropTab = {
    id: 'type',
    title: typeTitle,
    kind: l.type,
    top: typeTop,
    children: typePanels
  }
  const layerTab: PropTab = {
    id: 'layer',
    title: t('editor.layerTab'),
    kind: 'layer',
    top: layerTop,
    children: layerPanels
  }
  // Livello sta sempre a sinistra; si apre la scheda del tipo, tranne con più livelli, che la
  // scheda Livello tratta come un gruppo
  const tabs: PropTab[] = !drawn
    ? same
      ? [typeTab]
      : [layerTab]
    : !same
      ? [layerTab]
      : [layerTab, typeTab]
  const initial = multi ? 'layer' : 'type'

  return (
    <FormulaScopeContext.Provider value={{ template: tpl, sheets }}>
      <InheritContext.Provider value={inherit}>
        <PropTabs layerType={multi ? 'multi' : l.type} tabs={tabs} initial={initial} />
        {contentFor !== null && l.type === 'grid' && (
          <CellContentDialog
            title={
              contentFor === 'content'
                ? t('cellContent.title')
                : t('cellContent.ruleTitle', { n: contentFor + 1 })
            }
            groups={freeGroups()}
            onPick={(c) => insertCellContent(contentFor, c)}
            onClose={() => setContentFor(null)}
          />
        )}
      </InheritContext.Provider>
    </FormulaScopeContext.Provider>
  )
}

/**
 * Snap point di Tabletop Simulator: al centro del livello, o di ogni casella di una griglia. Il
 * livello snap point ce l'ha sempre; gli altri lo attivano qui
 */
function SnapProperties({ l, set }: { l: Layer; set: SetFn<Layer> }): React.JSX.Element {
  const { t } = useI18n()
  const snap = l.snap ?? null
  const own = l.type === 'snap'
  const change = (patch: Partial<LayerSnap>): void =>
    set({ snap: { ...(snap ?? SNAP_DEFAULTS), ...patch } })
  const content = (
    <Inherit keys={['snap']}>
      {own && <h3>{t('editor.ttsSnap')}</h3>}
      {!own && (
        <CheckField
          label={l.type === 'grid' ? t('prop.snapCells') : t('prop.snap')}
          hint={t('editor.snapPointHint')}
          value={!!snap}
          onChange={(on) => set({ snap: on ? { ...SNAP_DEFAULTS } : null })}
        />
      )}
      {snap && (
        <>
          <TextField
            label={t('prop.snapTags')}
            hint={t('editor.snapTagsHint')}
            value={snap.tags}
            onChange={(tags) => change({ tags })}
          />
          <CheckField
            label={t('prop.snapRotated')}
            hint={t('editor.snapRotatedHint')}
            value={snap.rotated}
            onChange={(rotated) => change({ rotated })}
          />
          {snap.rotated && (
            <>
              <CheckField
                label={t('prop.snapFollow')}
                value={snap.angle === null}
                onChange={(follow) => change({ angle: follow ? null : normalizeAngle(l.rotation) })}
              />
              {snap.angle !== null && (
                <NumberField
                  label={t('prop.snapAngle')}
                  value={snap.angle}
                  step={15}
                  unit="°"
                  onChange={(angle) => change({ angle: normalizeAngle(angle) })}
                />
              )}
            </>
          )}
        </>
      )}
    </Inherit>
  )
  // sui livelli che non sono snap point sta nella sezione Tavolo da gioco (TableProperties)
  return content
}

/**
 * Tavolo da gioco: nel tavolo di Stella i giocatori scrivono nelle caselle di una griglia, in una
 * forma o al posto di un testo; per Tabletop Simulator gli snap point. Sta nella scheda Livello,
 * nello stesso posto per tutti i tipi
 */
function TableProperties({
  l,
  set,
  snap,
  writable
}: {
  l: Layer
  set: SetFn<Layer>
  /** Mostra lo snap point di Tabletop Simulator */
  snap: boolean
  /** Mostra "Scrivibile sul tavolo" (griglie, forme e testi) */
  writable: boolean
}): React.JSX.Element | null {
  const { t } = useI18n()
  if (!snap && !writable) return null
  const on = 'writable' in l && !!l.writable
  const title = t('editor.tableSection')
  return (
    <Section scope="tts" title={on || (snap && l.snap) ? `${title} ✓` : title}>
      {writable && (
        <>
          <h4 className="prop-subhead">{t('editor.tableStella')}</h4>
          <P id="writable">
            <Inherit keys={['writable']}>
              <CheckField
                label={t('prop.writable')}
                hint={
                  l.type === 'grid'
                    ? t('editor.writableHint')
                    : l.type === 'text'
                      ? t('editor.writableTextHint')
                      : t('editor.writableShapeHint')
                }
                value={on}
                onChange={(v) => set({ writable: v || undefined } as Partial<Layer>)}
              />
            </Inherit>
          </P>
        </>
      )}
      {snap && (
        <>
          {writable && <h4 className="prop-subhead">{t('editor.tableTts')}</h4>}
          <SnapProperties l={l} set={set} />
        </>
      )}
    </Section>
  )
}

/** Forma presa dal contorno di un'immagine del progetto */
function OutlineField({
  hint,
  empty,
  onTraced
}: {
  hint: string
  empty: boolean
  onTraced(r: { path: string; ratio: number }): void
}): React.JSX.Element {
  const { t } = useI18n()
  const assets = useContext(AssetsContext)
  const [picking, setPicking] = useState(false)
  // messaggio d'errore: immagine senza contorno, o immagine che non si legge (con il motivo)
  const [error, setError] = useState('')
  const pick = async (name: string): Promise<void> => {
    setPicking(false)
    const r = resolveAsset(name, assets)
    if (!r.ok) {
      setError(t('editor.outlineUnreadable', { error: name }))
      return
    }
    let traced: { path: string; ratio: number }
    try {
      traced = await traceImage(assetUrl(r.path))
    } catch (e) {
      setError(t('editor.outlineUnreadable', { error: (e as Error)?.message || String(e) }))
      return
    }
    if (!traced.path) {
      setError(t('editor.outlineFailed'))
      return
    }
    setError('')
    onTraced(traced)
  }
  return (
    <>
      <div className="field">
        <span className="field-label">{t('prop.outline')}</span>
        <div className="field-control">
          <button type="button" className="small-btn" onClick={() => setPicking(true)}>
            {t('editor.outlinePick')}
          </button>
          {empty && <span className="muted small">{t('editor.outlineEmpty')}</span>}
        </div>
      </div>
      {error && <p className="field-error">{error}</p>}
      <p className="muted small">{hint}</p>
      {picking && <AssetPicker value="" onPick={pick} onClose={() => setPicking(false)} />}
    </>
  )
}

/** Guide manuali: si aggiungono qui e si spostano trascinandole sulla carta */
function GuideFields({
  template: tpl,
  set
}: {
  template: Template
  set(p: Partial<Template>, key: string): void
}): React.JSX.Element {
  const { t } = useI18n()
  const guides = tpl.guides ?? { x: [], y: [] }
  const change = (axis: 'x' | 'y', list: number[]): void =>
    set({ guides: { ...guides, [axis]: list } }, `guides.${axis}`)
  return (
    <>
      <h3>{t('editor.guides')}</h3>
      {(['x', 'y'] as const).map((axis) =>
        guides[axis].map((v, i) => (
          <div className="guide-row" key={`${axis}${i}`}>
            <NumberField
              label={t(axis === 'x' ? 'editor.guideV' : 'editor.guideH')}
              value={v}
              unit="mm"
              onChange={(n) =>
                change(
                  axis,
                  guides[axis].map((g, j) => (j === i ? n : g))
                )
              }
            />
            <button
              type="button"
              className="icon-btn"
              title={t('editor.guideRemove')}
              onClick={() =>
                change(
                  axis,
                  guides[axis].filter((_, j) => j !== i)
                )
              }
            >
              ×
            </button>
          </div>
        ))
      )}
      <div className="guide-buttons">
        <button
          type="button"
          className="small-btn"
          onClick={() => change('x', [...guides.x, tpl.width / 2])}
        >
          {t('editor.guideAddV')}
        </button>
        <button
          type="button"
          className="small-btn"
          onClick={() => change('y', [...guides.y, tpl.height / 2])}
        >
          {t('editor.guideAddH')}
        </button>
        <HelpTip text={t('editor.guidesHint')} />
      </div>
      {guides.x.length + guides.y.length > 0 && (
        <CheckField
          label={t('editor.guidesLock')}
          hint={t('editor.guidesLockHint')}
          value={!!guides.locked}
          onChange={(on) => {
            set(
              { guides: { x: guides.x, y: guides.y, ...(on ? { locked: true } : {}) } },
              'guides.locked'
            )
          }}
        />
      )}
    </>
  )
}

function GroupProperties({
  l,
  set,
  col
}: Omit<TypeProps<GroupLayer>, 'computed'>): React.JSX.Element {
  const { t } = useI18n()
  const arranged = l.layout !== 'none' || l.repeat.trim() !== '1'
  return (
    <>
      <Section scope="combine" title={t('combine.title')}>
        <p className="muted small">
          {t(l.combine === 'none' ? 'combine.groupHint' : 'combine.activeHint')}
        </p>
        <Inherit keys={['combine']}>
          <CombineButtons
            value={l.combine}
            onPick={(op) => set({ combine: op === l.combine ? 'none' : op })}
          />
        </Inherit>
        {l.combine !== 'none' && (
          <Inherit keys={['radius']}>
            <NumberField
              label={t('prop.radius')}
              hint={t('editor.pathRadiusHint')}
              value={l.radius}
              min={0}
              step={0.5}
              unit="mm"
              onChange={(radius) => set({ radius })}
            />
          </Inherit>
        )}
        {l.combine === 'none' && (
          <Inherit keys={['clip']}>
            <CheckField
              label={t('prop.clip')}
              hint={t('editor.clipHint')}
              value={l.clip}
              onChange={(clip) => set({ clip })}
            />
          </Inherit>
        )}
      </Section>
      <Section scope="layout" title={t('editor.layout')}>
        <Inherit keys={['layout']}>
          <SelectField<GroupLayout>
            label={t('prop.layout')}
            hint={t('editor.layoutHint')}
            value={l.layout}
            options={options(t, 'layout', ['none', 'row', 'column', 'grid'] as const)}
            onChange={(layout) => set({ layout })}
          />
        </Inherit>
        <Inherit keys={['repeat']}>
          <TextField
            label={t('prop.repeat')}
            hint={`${t('editor.repeatHint')} ${col('repeat')}`}
            value={l.repeat}
            placeholder="1"
            validate={(v) =>
              !v.trim() || /^\s*\d+\s*$/.test(v) || /\{[^}]+\}/.test(v)
                ? null
                : t('editor.repeatInvalid')
            }
            onChange={(repeat) => set({ repeat: repeat.trim() || '1' })}
          />
        </Inherit>
        {arranged && (
          <>
            <Inherit keys={['gap']}>
              <NumberField
                label={t('prop.gap')}
                value={l.gap}
                unit="mm"
                step={0.5}
                onChange={(gap) => set({ gap })}
              />
            </Inherit>
            {l.layout === 'grid' && (
              <NumberField
                label={t('prop.columns')}
                value={l.columns}
                step={1}
                min={1}
                onChange={(columns) => set({ columns: Math.max(1, Math.round(columns)) })}
              />
            )}
            <Inherit keys={['justify']}>
              <SelectField<LayoutAlign>
                label={t('prop.justify')}
                value={l.justify}
                options={options(t, l.layout === 'column' ? 'justifyV' : 'justifyH', ALIGNS)}
                onChange={(justify) => set({ justify })}
              />
            </Inherit>
            <Inherit keys={['alignItems']}>
              <SelectField<LayoutAlign>
                label={t('prop.alignItems')}
                value={l.alignItems}
                options={options(t, l.layout === 'column' ? 'justifyH' : 'justifyV', ALIGNS)}
                onChange={(alignItems) => set({ alignItems })}
              />
            </Inherit>
            <p className="muted small">{t('editor.arrangedHint')}</p>
          </>
        )}
      </Section>
    </>
  )
}

const ALIGNS = ['start', 'center', 'end'] as const

/**
 * Una proprietà numerica che accetta anche {campo} o =formula, con un solo livello scelto: il
 * valore sulle carte viene dai campi. Scrivere un numero toglie il campo (unbind).
 */
function bindable(
  l: Layer,
  set: (patch: Partial<Layer>) => void,
  multi: boolean,
  t: (key: MessageKey, params?: Record<string, string>) => string
): {
  field(key: string): { bound?: string; onBound?(text: string): void; hint: string }
  unbind(patch: Partial<Layer>, keys: string[]): Partial<Layer>
} {
  return {
    field: (key) =>
      multi
        ? { hint: t('editor.columnHint', { column: `${l.name}.${key}` }) }
        : {
            bound: l.bound?.[key],
            onBound: (text) => set({ bound: { ...l.bound, [key]: text } }),
            hint: t('editor.boundHint', { column: `${l.name}.${key}` })
          },
    unbind: (patch, keys) => {
      if (multi || !keys.some((k) => l.bound?.[k] !== undefined)) return patch
      const rest = Object.fromEntries(
        Object.entries(l.bound ?? {}).filter(([k]) => !keys.includes(k))
      )
      return { ...patch, bound: Object.keys(rest).length ? rest : undefined }
    }
  }
}

/** Ogni riflessione della selezione è una modifica a sé per l'annulla */
let flips = 0
const nextFlip = (): number => ++flips

/** Le due frecce opposte della riflessione, orizzontale o verticale */
function FlipIcon({ axis }: { axis: 'h' | 'v' }): React.JSX.Element {
  return (
    <svg width="1em" height="1em" viewBox="0 0 16 16" aria-hidden="true">
      <g transform={axis === 'v' ? 'rotate(90 8 8)' : undefined}>
        <path d="M8 1.5V14.5" stroke="currentColor" strokeWidth="1" strokeDasharray="1.5 1.5" />
        <path d="M6.5 3.5L1.5 12.5H6.5Z" fill="currentColor" />
        <path d="M9.5 3.5L14.5 12.5H9.5Z" fill="none" stroke="currentColor" strokeWidth="1.1" />
      </g>
    </svg>
  )
}

/** Righe di testo davanti al livello, intorno al riquadro o intorno alla forma */
function TextAroundIcon({ kind }: { kind: '' | 'box' | 'shape' }): React.JSX.Element {
  const line = (y: number, x1: number, x2: number): React.JSX.Element => (
    <rect
      key={`${y}-${x1}`}
      x={x1}
      y={y}
      width={x2 - x1}
      height="1.4"
      rx="0.6"
      fill="currentColor"
    />
  )
  const rows = [2, 5, 8, 11, 14]
  return (
    <svg width="1em" height="1em" viewBox="0 0 16 16" aria-hidden="true">
      {kind === 'shape' ? (
        <circle cx="8" cy="8.7" r="3.6" fill="none" stroke="currentColor" strokeWidth="1.1" />
      ) : (
        <rect
          x="4.5"
          y="5"
          width="7"
          height="7.4"
          fill={kind === '' ? 'currentColor' : 'none'}
          opacity={kind === '' ? 0.35 : 1}
          stroke="currentColor"
          strokeWidth="1.1"
        />
      )}
      {rows.map((y) =>
        kind === '' || y < 4 || y > 13
          ? line(y, 1, 15)
          : kind === 'box'
            ? [line(y, 1, 3.2), line(y, 12.8, 15)]
            : (() => {
                const d = Math.abs(y + 0.7 - 8.7)
                const half = d < 3.6 ? Math.sqrt(3.6 * 3.6 - d * d) + 1.2 : 0
                return half ? [line(y, 1, 8 - half), line(y, 8 + half, 15)] : line(y, 1, 15)
              })()
      )}
    </svg>
  )
}

/** Più livelli scelti trattati come un gruppo: il loro ingombro e come cambiarlo */
interface SelectionOps {
  box: Bounds | null
  template: Template
  side: 'front' | 'back'
  ids: string[]
  /** `what` distingue le modifiche per l'annulla: scrivere in un campo è una modifica sola */
  change(template: Template, what: string): void
}

function DrawnProperties({
  l,
  set,
  col,
  multi = false,
  group,
  part
}: Omit<TypeProps<Layer>, 'computed' | 'part'> & {
  /** Più livelli: con `group` si spostano e si ridimensionano insieme */
  multi?: boolean
  group?: SelectionOps
  /** Posizione e dimensioni in cima alla scheda Livello, poi i pannelli */
  part: 'box' | 'transform' | 'effects'
}): React.JSX.Element | null {
  const { t } = useI18n()
  const [locked, setLocked] = useRatioLock(multi ? 'group' : (l.type as LockKind))
  const line = l.type === 'shape' && l.shape === 'line'
  const [a, b] = lineEnds(l)
  const ends = (p: Point, q: Point): void => set(lineFromEnds(l, p, q))
  const r = (v: number): number => Math.round(v * 100) / 100
  const bf = bindable(l, set, multi, t)
  if (part === 'effects') return <AppearanceProperties l={l} set={set} col={col} multi={multi} />
  // più livelli: il riquadro che li contiene, come quello di un gruppo
  const sel = multi && group?.box ? group.box : null
  const toSel = (next: Bounds, what: string): void => {
    if (!sel || !group) return
    group.change(transformSelection(group.template, group.side, group.ids, sel, next), what)
  }
  if (part === 'box') {
    if (multi)
      return sel ? (
        <div className="field-grid">
          <NumberField
            label="X"
            value={r(sel.x)}
            unit="mm"
            onChange={(x) => toSel({ ...sel, x }, 'x')}
          />
          <NumberField
            label="Y"
            value={r(sel.y)}
            unit="mm"
            onChange={(y) => toSel({ ...sel, y }, 'y')}
          />
          <SizeFields
            labels={[t('prop.w'), t('prop.h')]}
            w={r(sel.w)}
            h={r(sel.h)}
            min={0.5}
            unit="mm"
            locked={locked}
            onLock={setLocked}
            onChange={(w, h, which) => toSel({ ...sel, w, h }, which)}
          />
        </div>
      ) : null
    return (
      <>
        {line ? (
          <Inherit keys={['x', 'y', 'w', 'rotation']}>
            <div className="field-grid">
              <NumberField
                label="Ax"
                value={r(a.x)}
                unit="mm"
                onChange={(x) => ends({ ...a, x }, b)}
              />
              <NumberField
                label="Ay"
                value={r(a.y)}
                unit="mm"
                onChange={(y) => ends({ ...a, y }, b)}
              />
              <NumberField
                label="Bx"
                value={r(b.x)}
                unit="mm"
                onChange={(x) => ends(a, { ...b, x })}
              />
              <NumberField
                label="By"
                value={r(b.y)}
                unit="mm"
                onChange={(y) => ends(a, { ...b, y })}
              />
              <NumberField
                label="L"
                hint={t('prop.length')}
                value={r(l.w)}
                min={0}
                unit="mm"
                onChange={(w) => set({ w })}
              />
            </div>
          </Inherit>
        ) : (
          <Inherit keys={['x', 'y', 'w', 'h']}>
            <div className="field-grid">
              <NumberField
                label="X"
                {...bf.field('x')}
                value={l.x}
                unit="mm"
                onChange={(x) => set(bf.unbind({ x }, ['x']))}
              />
              <NumberField
                label="Y"
                {...bf.field('y')}
                value={l.y}
                unit="mm"
                onChange={(y) => set(bf.unbind({ y }, ['y']))}
              />
              <SizeFields
                labels={[t('prop.w'), t('prop.h')]}
                hints={[bf.field('w').hint, bf.field('h').hint]}
                bounds={[bf.field('w').bound, bf.field('h').bound]}
                onBound={multi ? undefined : (which, text) => bf.field(which).onBound?.(text)}
                w={l.w}
                h={l.h}
                min={0.5}
                unit="mm"
                locked={locked}
                onLock={setLocked}
                // la misura di una griglia con la casella fissa viene dalle caselle
                disabled={l.type === 'grid' && !!l.cellSize}
                onChange={(w, h, which) => set(bf.unbind(anchoredResize(l, w, h), [which]))}
              />
            </div>
          </Inherit>
        )}
        {line && <p className="muted small">{t('editor.lineHint')}</p>}
      </>
    )
  }
  const rotate = (rotation: number): void => {
    if (!sel || !group) return
    const delta = rotation - l.rotation
    group.change(rotateSelection(group.template, group.side, group.ids, delta), 'rotation')
  }
  const flip = (axis: 'h' | 'v'): void => {
    if (!sel || !group) return
    group.change(
      flipSelection(group.template, group.side, group.ids, axis),
      `flip${axis}${nextFlip()}`
    )
  }
  return (
    <Section scope="transform" title={t('editor.transform')}>
      <P id="rotation">
        <NumberField
          label={t('prop.rotation')}
          {...bf.field('rotation')}
          hint={sel ? t('editor.selectionRotationHint') : bf.field('rotation').hint}
          value={l.rotation}
          step={1}
          min={-360}
          max={360}
          unit="°"
          onChange={(rotation) =>
            sel ? rotate(rotation) : set(bf.unbind({ rotation }, ['rotation']))
          }
        />
      </P>
      {/* specchia tutto il livello intorno al centro del riquadro (un'immagine dentro il riquadro);
          più livelli si specchiano insieme intorno al centro della selezione */}
      <P id="flip">
        <Row
          label={t('editor.flipSelection')}
          hint={sel ? t('editor.flipSelectionHint') : `${t('editor.flipHint')} ${col('flipH')}`}
        >
          <span
            className="segmented icon-choice"
            role="group"
            aria-label={t('editor.flipSelection')}
          >
            {(['h', 'v'] as const).map((axis) => {
              const on = !sel && (axis === 'h' ? l.flipH : l.flipV)
              const name = t(axis === 'h' ? 'prop.flipH' : 'prop.flipV')
              return (
                <button
                  key={axis}
                  type="button"
                  title={name}
                  aria-label={name}
                  aria-pressed={sel ? undefined : on}
                  className={on ? 'active' : ''}
                  onClick={() =>
                    sel ? flip(axis) : set(axis === 'h' ? { flipH: !l.flipH } : { flipV: !l.flipV })
                  }
                >
                  <FlipIcon axis={axis} />
                </button>
              )
            })}
          </span>
        </Row>
      </P>
      <P id="anchor">
        <SelectField<Anchor>
          label={t('prop.anchor')}
          hint={t('editor.anchorHint')}
          value={l.anchor}
          options={ANCHORS.map((a) => [a, t(`anchor.${a}` as MessageKey)])}
          onChange={(anchor) => set({ anchor })}
        />
      </P>
      <P id="constraintH">
        <SelectField<Constraints['h']>
          label={t('prop.constraintH')}
          hint={t('editor.constraintsHint')}
          value={l.constraints.h}
          options={options(t, 'constraintH', ['left', 'right', 'center', 'both', 'scale'] as const)}
          onChange={(h) => set({ constraints: { ...l.constraints, h } })}
        />
      </P>
      <P id="constraintV">
        <SelectField<Constraints['v']>
          label={t('prop.constraintV')}
          hint={t('editor.constraintsHint')}
          value={l.constraints.v}
          options={options(t, 'constraintV', ['top', 'bottom', 'center', 'both', 'scale'] as const)}
          onChange={(v) => set({ constraints: { ...l.constraints, v } })}
        />
      </P>
      {/* il testo con le funzioni avanzate che sta sotto gira intorno al livello (model/textWrap.ts) */}
      {!(l.type === 'text' && l.blocks) && (
        <P id="textAround">
          <IconChoiceField<'' | 'box' | 'shape'>
            label={t('prop.textAround')}
            hint={t('prop.textAroundHint')}
            value={l.textAround ?? ''}
            options={(
              [
                ['', t('prop.textAroundNone')],
                ['box', t('prop.textAroundBox')],
                ['shape', t('prop.textAroundShape')]
              ] as const
            ).map(([v, name]) => [v, <TextAroundIcon key={v} kind={v} />, name])}
            onChange={(v) => set({ textAround: v || undefined } as Partial<Layer>)}
          />
          {l.textAround && (
            <NumberField
              label={t('prop.textAroundMargin')}
              value={l.textAroundMargin ?? WRAP_MARGIN}
              step={0.5}
              min={0}
              unit="mm"
              onChange={(textAroundMargin) => set({ textAroundMargin } as Partial<Layer>)}
            />
          )}
        </P>
      )}
    </Section>
  )
}

function AppearanceProperties({
  l,
  set,
  col,
  multi = false
}: Omit<TypeProps<Layer>, 'computed'> & { multi?: boolean }): React.JSX.Element {
  const { t } = useI18n()
  const b = bindable(l, set, multi, t)
  return (
    <Section scope="effects" title={t('editor.effects')}>
      <P id="opacity">
        <NumberField
          label={t('prop.opacity')}
          {...b.field('opacity')}
          value={l.opacity}
          factor={100}
          step={5}
          min={0}
          max={1}
          unit="%"
          onChange={(opacity) => set(b.unbind({ opacity }, ['opacity']))}
        />
      </P>
      <P id="blend">
        <SelectField<BlendMode>
          label={t('prop.blend')}
          hint={col('blend')}
          value={l.blend}
          options={options(t, 'blend', BLEND_MODES)}
          onChange={(blend) => set({ blend })}
        />
      </P>
      <P id="fade">
        <FadeFields value={l.fade} hint={t('editor.fadeHint')} onChange={(fade) => set({ fade })} />
      </P>
      <P id="shadow">
        <ShadowFields
          value={l.shadow}
          strength
          hint={col('shadow')}
          onChange={(shadow) => set({ shadow })}
        />
      </P>
      <P id="innerShadow">
        <ShadowFields
          label={t('prop.innerShadow')}
          value={l.innerShadow ?? null}
          hint={col('innerShadow')}
          onChange={(innerShadow) => set({ innerShadow })}
        />
      </P>
      <P id="bevel">
        <BevelFields
          value={l.bevel ?? null}
          hint={col('bevel')}
          onChange={(bevel) => set({ bevel })}
        />
      </P>
      {multi && <p className="muted small">{t('editor.effectsEachHint')}</p>}
    </Section>
  )
}

/** Il template e i fogli del livello scelto: servono all'assistente delle formule */
const FormulaScopeContext = createContext<{ template: Template; sheets: Props['sheets'] } | null>(
  null
)

/**
 * I livelli che leggono una colonna e hanno un valore di base: con la cella vuota il campo con il
 * loro nome vale quello, anche in una condizione
 */
function baseValues(template: Template): Record<string, string> {
  const out: Record<string, string> = {}
  for (const l of walkLayers([...template.front, ...template.back])) {
    if (l.source.kind !== 'column') continue
    const v = defaultValue(l)
    if (v?.trim()) out[l.name] = v
  }
  return out
}

/**
 * Visibile: una spunta oppure una condizione (=formula) che decide carta per carta se il livello
 * si vede. La condizione sta in bound.visible; la colonna livello.visible del foglio vince
 */
function VisibleField({
  l,
  set,
  col,
  multi
}: {
  l: Layer
  set: SetFn<Layer>
  col(prop?: string): string
  multi: boolean
}): React.JSX.Element {
  const { t } = useI18n()
  const scope = useContext(FormulaScopeContext)
  const variables = useContext(VariablesContext)
  const numbers = numberFormatting(useContext(NumberSettingsContext))
  const [open, setOpen] = useState(false)
  // un gruppo con la fonte Formula decide già da sé se si vede
  const groupFormula = l.type === 'group' && l.source.kind === 'formula'
  const cond = multi || groupFormula ? undefined : l.bound?.visible
  const canCondition = !multi && !groupFormula && !!scope
  const setCondition = (expr: string | null): void => {
    const rest = Object.fromEntries(Object.entries(l.bound ?? {}).filter(([k]) => k !== 'visible'))
    const text = expr?.trim() ?? ''
    if (!text) set({ bound: Object.keys(rest).length ? rest : undefined })
    else set({ bound: { ...rest, visible: text.startsWith('=') ? text : `=${text}` } })
  }
  const dialog = (): React.JSX.Element | null => {
    if (!open || !scope) return null
    const { template, sheets } = scope
    const headers = [...new Set(sheets.flatMap((s) => s.headers))].filter(
      (h) => !isCopiesName(h) && !h.includes('.')
    )
    const sample = sheets.find((s) => s.rows.length)
    const fields = cardFields(
      template,
      sample ? rowToCard(sample.headers, sample.rows[0]) : { fields: {}, amount: 1 },
      variables,
      undefined,
      'front',
      numbers
    )
    // fuori dal pannello: la ricerca nelle proprietà nasconde ciò che non contiene la parola cercata
    return createPortal(
      <Suspense fallback={null}>
        <FormulaDialog
          title={t('prop.visibleCondition.title', { layer: l.name })}
          value={cond ?? ''}
          expect="bool"
          condition
          columns={headers}
          layers={walkLayers([...template.front, ...template.back])
            .filter((x) => x.id !== l.id && x.type !== 'group')
            .map((x) => x.name)}
          sample={fields}
          sampleLabel={sample ? t('fx.firstCardOf', { set: sample.set }) : undefined}
          baseValues={baseValues(template)}
          onApply={(expr) => setCondition(expr)}
          onClose={() => setOpen(false)}
        />
      </Suspense>,
      document.body
    )
  }
  if (cond !== undefined)
    return (
      <>
        <Row
          label={t('prop.visible')}
          hint={t('prop.visibleCondition.hint', { column: col('visible') })}
        >
          <span className="visible-condition">
            <button
              type="button"
              className="visible-condition-text"
              title={t('prop.visibleCondition.edit')}
              onClick={() => setOpen(true)}
            >
              {t('prop.visibleCondition.if')} <code>{cond.replace(/^=/, '')}</code>
            </button>
            <button
              type="button"
              className="visible-condition-remove"
              title={t('prop.visibleCondition.remove')}
              aria-label={t('prop.visibleCondition.remove')}
              onClick={() => setCondition(null)}
            >
              ×
            </button>
          </span>
        </Row>
        {dialog()}
      </>
    )
  return (
    <>
      {/* la condizione si aggiunge dal tasto accanto alla casella */}
      <Row label={t('prop.visible')} hint={l.type === 'group' ? col() : col('visible')}>
        <span className="visible-check">
          <input
            type="checkbox"
            checked={l.visible}
            disabled={groupFormula}
            onChange={(e) => set({ visible: e.target.checked })}
          />
          {canCondition && (
            <button
              type="button"
              className="visible-condition-add"
              title={t('prop.visibleCondition.addHint')}
              onClick={() => setOpen(true)}
            >
              {t('prop.visibleCondition.add')}
            </button>
          )}
        </span>
      </Row>
      {dialog()}
    </>
  )
}

type SetFn<T> = (patch: Partial<T>) => void
interface TypeProps<T> {
  l: T
  set: SetFn<Layer>
  col(prop?: string): string
  /** Il valore principale viene da una formula */
  computed: boolean
  /** Campi della carta, per l'aiuto alla scrittura del markup */
  fields?: string[]
  /**
   * 'value': solo il valore che la fonte decide (testo, immagine, riempimento), subito sotto la
   * fonte; 'rest': tutto il resto, dopo posizione e dimensioni
   */
  part?: 'value' | 'rest'
  /** Distanza da cui si legge di solito il componente (dal tipo), per i testi */
  readingCm?: number
}

function options<T extends string>(
  t: Translate,
  prefix: string,
  values: readonly T[]
): [T, string][] {
  return values.map((v) => [v, t(`${prefix}.${v}` as MessageKey)])
}

const ANCHORS: Anchor[] = [
  'top-left',
  'top',
  'top-right',
  'left',
  'center',
  'right',
  'bottom-left',
  'bottom',
  'bottom-right'
]
const WEIGHTS = [100, 200, 300, 400, 500, 600, 700, 800, 900]

/**
 * Occhiali accanto al corpo del testo: il suggerimento dice quanto è alta la x e come si legge
 * da ogni distanza. Arancioni se il testo è piccolo per la distanza solita del componente
 */
function LegibilityTip({ l, cm }: { l: TextLayer; cm?: number }): React.JSX.Element {
  const { t } = useI18n()
  const mm = xHeightMm(l.size, xRatio(l.font, l.weight, l.italic))
  const lines = [
    t('legibility.tipHead', { mm: mm.toFixed(1) }),
    ...READING_DISTANCES.map(
      (d) =>
        `${t(`legibility.dist.${d.id}`, { cm: d.cm })}: ${t(`legibility.verdict.${textVerdict(mm, d.cm)}`)}`
    ),
    t('legibility.tipUpTo', { cm: Math.floor(readableUpToCm(mm, COMFORT_DEG)) })
  ]
  const warn = cm !== undefined && textVerdict(mm, cm) !== 'ok'
  return (
    <span
      className={'legibility-glasses' + (warn ? ' warn' : '')}
      title={lines.join('\n')}
      aria-label={t('legibility.tipLabel')}
      role="img"
    >
      <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
        <circle cx="6.5" cy="14" r="4" fill="none" stroke="currentColor" strokeWidth="1.8" />
        <circle cx="17.5" cy="14" r="4" fill="none" stroke="currentColor" strokeWidth="1.8" />
        <path
          d="M10.5 13.5q1.5-1 3 0M2.5 13l1.5-6h2M21.5 13l-1.5-6h-2"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </svg>
    </span>
  )
}

function TextProperties({
  l,
  set: setLayer,
  col,
  computed,
  fields,
  part,
  readingCm
}: TypeProps<TextLayer>): React.JSX.Element {
  const { t } = useI18n()
  const set = setLayer as SetFn<TextLayer>
  const translatable = useContext(ProjectLanguagesContext).length > 1
  const writeLayer = useContext(WriteLayerContext)
  const openPanel = usePanelOpener()
  if (part === 'value')
    return (
      <>
        {/* con una formula il valore è il suo risultato: il campo non serve */}
        {!computed && (
          <Inherit keys={['text']}>
            {writeLayer ? (
              // il testo si vede formattato, con i gettoni; un clic apre il pannello di scrittura,
              // dove ‹/› Codice mostra il codice
              <div className="field" title={`${col()} ${t('prop.textFxHint')}`}>
                <span className="field-label">
                  {t(l.source.kind === 'column' ? 'prop.textDefault' : 'prop.text')}
                </span>
                <span className="field-control">
                  <WriteField
                    value={l.text}
                    fields={fields ?? []}
                    active={false}
                    column={l.id}
                    onOpen={() => writeLayer(l.id, fields ?? [])}
                  />
                </span>
              </div>
            ) : (
              <TextField
                label={t(l.source.kind === 'column' ? 'prop.textDefault' : 'prop.text')}
                hint={`${col()} ${t('prop.textFxHint')}`}
                value={l.text}
                multiline
                markupFields={fields}
                onChange={(text) => set({ text })}
              />
            )}
          </Inherit>
        )}
        {/* le traduzioni valgono solo per un testo fisso: una colonna si traduce con nome@lingua */}
        {l.source.kind === 'fixed' && translatable && (
          <Inherit keys={['texts']}>
            <TranslationFields
              label={t('prop.text')}
              value={l.texts}
              multiline
              markupFields={fields}
              onChange={(texts) => set({ texts })}
            />
          </Inherit>
        )}
      </>
    )
  return (
    <>
      <Section scope="align" title={t('editor.textAlign')}>
        <P id="textAlign">
          <TextAlignField
            label={t('prop.align')}
            hint={col('align')}
            align={l.align}
            valign={l.valign}
            names={{
              h: {
                left: t('align.left'),
                center: t('align.center'),
                right: t('align.right')
              },
              v: {
                top: t('valign.top'),
                middle: t('valign.middle'),
                bottom: t('valign.bottom')
              }
            }}
            justifyLabel={t('align.justify')}
            onChange={(align, valign) => set({ align, valign })}
          />
        </P>
        <P id="wrap" adv>
          <CheckField
            label={t('prop.wrap')}
            hint={col('wrap')}
            value={l.wrap}
            onChange={(wrap) => set({ wrap })}
          />
        </P>
        <P id="balance" adv>
          <CheckField
            label={t('prop.balance')}
            hint={col('balance')}
            value={l.balance}
            disabled={!l.wrap}
            onChange={(balance) => set({ balance })}
          />
        </P>
      </Section>
      <Section scope="paragraph" title={t('editor.paragraph')}>
        <P id="lineHeight">
          <NumberField
            label={t('prop.lineHeight')}
            hint={col('lineHeight')}
            value={l.lineHeight}
            step={0.05}
            min={0.5}
            onChange={(lineHeight) => set({ lineHeight })}
          />
        </P>
        <P id="letterSpacing" adv>
          <NumberField
            label={t('prop.letterSpacing')}
            hint={col('letterSpacing')}
            value={l.letterSpacing}
            step={10}
            onChange={(letterSpacing) => set({ letterSpacing })}
          />
        </P>
        <P id="paragraphSpacing" adv>
          <NumberField
            label={t('prop.paragraphSpacing')}
            hint={col('paragraphSpacing')}
            value={l.paragraphSpacing}
            min={0}
            unit="mm"
            onChange={(paragraphSpacing) => set({ paragraphSpacing })}
          />
        </P>
        <P id="indent" adv>
          <NumberField
            label={t('prop.indent')}
            hint={col('indent')}
            value={l.indent}
            unit="mm"
            onChange={(indent) => set({ indent })}
          />
        </P>
      </Section>
      <Section scope="fit" title={t('editor.textFit')}>
        <P id="fit">
          <SelectField
            label={t('prop.fit')}
            hint={col('fit')}
            value={l.fit}
            options={options(t, 'textFit', ['none', 'shrink', 'grow', 'truncate'] as const)}
            onChange={(fit) => set({ fit })}
          />
        </P>
        {(l.fit === 'shrink' || l.fit === 'grow') && (
          <P id="minSize">
            <NumberField
              label={t('prop.minSize')}
              hint={col('minSize')}
              value={l.minSize}
              min={1}
              unit="pt"
              onChange={(minSize) => set({ minSize })}
            />
          </P>
        )}
        {l.fit === 'grow' && (
          <P id="maxSize">
            <NumberField
              label={t('prop.maxSize')}
              hint={col('maxSize')}
              value={l.maxSize}
              min={1}
              unit="pt"
              onChange={(maxSize) => set({ maxSize })}
            />
          </P>
        )}
        <P id="padding" adv>
          <NumberField
            label={t('prop.padding')}
            hint={col('padding')}
            value={l.padding}
            min={0}
            unit="mm"
            disabled={!!l.paddingSides}
            onChange={(padding) => set({ padding })}
          />
        </P>
        <P id="paddingSides" adv>
          <CheckField
            label={t('prop.paddingSides')}
            hint={t('editor.paddingSidesHint')}
            value={!!l.paddingSides}
            onChange={(on) =>
              set({ paddingSides: on ? [l.padding, l.padding, l.padding, l.padding] : null })
            }
          />
          {l.paddingSides && (
            <div className="field-grid sides-grid">
              {(['top', 'right', 'bottom', 'left'] as const).map((side, i) => (
                <NumberField
                  key={side}
                  label={t(`side.${side}` as MessageKey)}
                  value={l.paddingSides![i]}
                  min={0}
                  unit="mm"
                  onChange={(v) => {
                    const next = [...l.paddingSides!] as [number, number, number, number]
                    next[i] = v
                    set({ paddingSides: next })
                  }}
                />
              ))}
            </div>
          )}
        </P>
      </Section>
      <Section scope="char" title={t('editor.character')}>
        <P id="font">
          <FontField
            label={t('prop.font')}
            hint={col('font')}
            value={l.font}
            onChange={(font) => set({ font })}
            extra={
              openPanel && (
                <button
                  type="button"
                  className="icon-btn prop-detail"
                  title={t('editor.charDetail')}
                  aria-label={t('editor.charDetail')}
                  onClick={() => openPanel('char')}
                >
                  ⋯
                </button>
              )
            }
          />
        </P>
        <P id="size">
          <NumberField
            label={t('prop.size')}
            hint={col('size')}
            value={l.size}
            min={1}
            unit="pt"
            onChange={(size) => set({ size })}
            extra={
              <>
                <LegibilityTip l={l} cm={readingCm} />
                {openPanel && (
                  <button
                    type="button"
                    className="icon-btn prop-detail"
                    title={t('editor.fitDetail')}
                    aria-label={t('editor.fitDetail')}
                    onClick={() => openPanel('fit')}
                  >
                    ⋯
                  </button>
                )}
              </>
            }
          />
        </P>
        <P id="color">
          <FillField
            label={t('prop.color')}
            hint={col('color')}
            value={l.color}
            fallback="#000000"
            required
            onChange={(color) => color && set({ color })}
          />
        </P>
        <P id="stroke" adv>
          <StrokeField
            label={t('prop.stroke')}
            hint={col('stroke')}
            value={l.stroke}
            allowPercent
            gradient
            onChange={(stroke) => set({ stroke })}
          />
        </P>
        <P id="weight">
          <SelectField<number>
            label={t('prop.weight')}
            hint={col('weight')}
            value={l.weight}
            options={WEIGHTS.map((w) => [w, `${w} · ${t(`weight.${w}` as MessageKey)}`])}
            onChange={(weight) => set({ weight })}
          />
        </P>
        <P id="italic">
          <CheckField
            label={t('prop.italic')}
            hint={col('italic')}
            value={l.italic}
            onChange={(italic) => set({ italic })}
          />
        </P>
        <P id="underline" adv>
          <CheckField
            label={t('prop.underline')}
            hint={col('underline')}
            value={l.underline}
            onChange={(underline) => set({ underline })}
          />
        </P>
        <P id="strike" adv>
          <CheckField
            label={t('prop.strike')}
            hint={col('strike')}
            value={l.strike}
            onChange={(strike) => set({ strike })}
          />
        </P>
        <P id="transform" adv>
          <SelectField
            label={t('prop.transform')}
            hint={col('transform')}
            value={l.transform}
            options={options(t, 'transform', [
              'none',
              'upper',
              'lower',
              'capitalize',
              'smallcaps'
            ] as const)}
            onChange={(transform) => set({ transform })}
          />
        </P>
        <P id="curve">
          <NumberField
            label={t('prop.curve')}
            hint={`${t('prop.curveHint')} ${col('curve')}`}
            value={l.curve ?? 0}
            step={5}
            min={-100}
            max={100}
            unit="%"
            onChange={(curve) => set({ curve: Math.max(-100, Math.min(100, curve)) })}
          />
        </P>
        <P id="features" adv>
          <FeaturesField
            label={t('prop.features')}
            hint={`${t('prop.featuresHint')} ${col('features')}`}
            value={l.features ?? ''}
            onChange={(features) => set({ features })}
          />
        </P>
      </Section>
      <Section scope="advanced" title={t('editor.textAdvanced')}>
        {/* i blocchi del documento: riquadri, tabelle, immagini, carte, anatomie, schemi */}
        <P id="blocks">
          {!l.curve && (
            <Inherit keys={['blocks']}>
              <CheckField
                label={t('prop.blocks')}
                hint={t('prop.blocksHint')}
                value={!!l.blocks}
                onChange={(blocks) => set({ blocks: blocks || undefined })}
              />
            </Inherit>
          )}
          {/* testo che continua nelle pagine dopo con la cella vuota (model/textFlow.ts) */}
          {!l.curve && l.blocks && (
            <Inherit keys={['flow']}>
              <CheckField
                label={t('prop.flow')}
                hint={t('prop.flowHint')}
                value={!!l.flow}
                onChange={(flow) => set({ flow: flow || undefined })}
              />
            </Inherit>
          )}
        </P>
      </Section>
    </>
  )
}

/** Nomi brevi dei file immagine: è come si scrivono nel foglio */
function useAssetNames(): string[] {
  const assets = useContext(AssetsContext)
  return useMemo(
    () => [...new Set(assets.filter(isImageAsset).map((a) => assetRefName(a, assets)))].sort(),
    [assets]
  )
}

function ImageProperties({
  l,
  set: setLayer,
  col,
  computed,
  part,
  fitText
}: TypeProps<ImageLayer> & {
  /** Adatta al testo: sta in «Bordi e angoli» */
  fitText?: React.ReactNode
}): React.JSX.Element {
  const { t } = useI18n()
  const set = setLayer as SetFn<ImageLayer>
  const names = useAssetNames()
  const assets = useContext(AssetsContext)
  const variables = useContext(VariablesContext)
  const res = resolveAsset(l.src, assets)
  // un'icona composta ({costo:3}) non è un file
  const layered = !!imageVariable(l.src.replace(/^\{/, '').split(':')[0], variables)?.layers
  const listId = `assets-${l.id}`
  const [picking, setPicking] = useState(false)
  const [pickingCard, setPickingCard] = useState(false)
  const cards = useContext(AllCardsContext)
  const [cropping, setCropping] = useState(false)
  const [slicing, setSlicing] = useState(false)
  const display = useContext(DisplayContext)
  // l'immagine da ritagliare: quella del livello, o quella della carta mostrata se il livello la
  // prende da una colonna, o la prima del foglio di un set
  const cropSrc = ((): string | null => {
    if (res.ok) return assetUrl(res.path)
    const shown = display.template
      ? walkLayers([...display.template.front, ...display.template.back]).find((x) => x.id === l.id)
      : undefined
    const candidates = [shown?.type === 'image' ? shown.src : '']
    const column = l.source.kind === 'column' ? (l.source.column ?? l.name) : null
    if (column)
      for (const s of display.sheets) {
        const i = s.headers.indexOf(column)
        if (i >= 0) candidates.push(...s.rows.map((r) => r[i] ?? ''))
      }
    for (const c of candidates) {
      const r = c.trim() ? resolveAsset(c, assets) : null
      if (r?.ok) return assetUrl(r.path)
    }
    return null
  })()
  if (part === 'value')
    return (
      <>
        {/* con una formula il valore è il suo risultato: il campo non serve */}
        {!computed && (
          <Inherit keys={['src']}>
            <TextField
              label={t(l.source.kind === 'column' ? 'prop.srcDefault' : 'prop.src')}
              hint={col()}
              value={l.src}
              list={listId}
              placeholder={t('editor.srcPlaceholder')}
              onChange={(src) => set({ src })}
              action={
                <>
                  <button
                    className="pick-btn"
                    title={t('assetPicker.open')}
                    onClick={() => setPicking(true)}
                  >
                    <ImageIcon />
                  </button>
                  {cards && (
                    <button
                      className="pick-btn"
                      title={t('editor.pickComponent')}
                      onClick={() => setPickingCard(true)}
                    >
                      <SetsIcon />
                    </button>
                  )}
                </>
              }
            />
          </Inherit>
        )}
        {pickingCard && cards && (
          <InsertCardDialog
            pick={isCardSource(l.src) ? l.src.trim().replace(/^card:/i, '') : ''}
            bare
            sets={cards.sets}
            templates={cards.templates}
            project={cards.project ?? ''}
            onInsert={(ref) => {
              setPickingCard(false)
              // la misura la dà il riquadro del livello
              const src = ref.replace(/([?&])width=[^&]*&?/i, '$1').replace(/[?&]$/, '')
              set({ src: `card:${src}`, fit: l.fit === 'cover' ? 'contain' : l.fit })
            }}
            onClose={() => setPickingCard(false)}
          />
        )}
        {picking && (
          <AssetPicker
            value={l.src}
            extras="variables"
            onPick={(src) => set({ src })}
            onComponent={
              cards
                ? () => {
                    setPicking(false)
                    setPickingCard(true)
                  }
                : undefined
            }
            onClose={() => setPicking(false)}
          />
        )}
        <datalist id={listId}>
          {/* le variabili immagine prima, tra graffe: scrivendo { il campo propone quelle */}
          {Object.keys(variables)
            .filter((v) => variables[v].type === 'image')
            .sort()
            .map((v) => (
              <option key={`{${v}}`} value={`{${v}}`} />
            ))}
          {names.map((n) => (
            <option key={n} value={n} />
          ))}
        </datalist>
        {!computed &&
          !layered &&
          !isCardSource(l.src) &&
          !res.ok &&
          res.reason !== 'empty' &&
          !l.src.includes('{') && (
            <p className="field-note">
              {res.reason === 'ambiguous'
                ? t('editor.srcAmbiguous', { files: res.candidates.join(', ') })
                : t('editor.srcMissing')}
            </p>
          )}
      </>
    )
  return (
    <>
      {cropping && cropSrc && (
        <CropDialog
          url={cropSrc}
          value={l.crop}
          frame={{ w: l.w, h: l.h }}
          onApply={(crop) => {
            set({ crop })
            setCropping(false)
          }}
          onClose={() => setCropping(false)}
        />
      )}
      {slicing && cropSrc && l.slice && (
        <SliceDialog
          url={cropSrc}
          crop={l.crop}
          value={l.slice}
          onApply={(src) => {
            if (l.slice) set({ slice: { ...l.slice, src } })
            setSlicing(false)
          }}
          onClose={() => setSlicing(false)}
        />
      )}
      <Section scope="frame" title={t('editor.imageFrame')}>
        <P id="crop">
          <Row label={t('prop.crop')} hint={`${t('editor.cropHint')} ${col('crop')}`}>
            <span className="crop-summary">
              {l.crop ? cropText(l.crop).replace(/ /g, ' · ') : t('crop.none')}
            </span>
            <button disabled={!cropSrc} onClick={() => setCropping(true)}>
              {t('crop.open')}
            </button>
            {l.crop && (
              <button
                className="icon-btn"
                title={t('crop.remove')}
                onClick={() => set({ crop: null })}
              >
                ×
              </button>
            )}
          </Row>
        </P>
        <P id="missing" adv>
          <SelectField
            label={t('prop.missing')}
            hint={col('missing')}
            value={l.missing}
            options={options(t, 'missing', ['placeholder', 'hide'] as const)}
            onChange={(missing) => set({ missing })}
          />
        </P>
        <P id="fit">
          <SelectField
            label={t('prop.fit')}
            hint={col('fit')}
            value={l.fit}
            options={options(t, 'imageFit', [
              'cover',
              'overflow',
              'contain',
              'stretch',
              'original',
              'tile'
            ] as const)}
            onChange={(fit) => set({ fit })}
          />
        </P>
        {l.fit !== 'stretch' && (
          <P id="align">
            <SelectField<Anchor>
              label={t('prop.imageAlign')}
              hint={col('align')}
              value={l.align}
              options={ANCHORS.map((a) => [a, t(`anchor.${a}` as MessageKey)])}
              onChange={(align) => set({ align })}
            />
          </P>
        )}
        <P id="zoom">
          <NumberField
            label={t('prop.zoom')}
            hint={`${t('editor.zoomImageHint')} ${col('zoom')}`}
            value={l.zoom}
            factor={100}
            step={5}
            min={0.01}
            unit="%"
            onChange={(zoom) => set({ zoom })}
          />
        </P>
        <P id="imageRotation">
          <NumberField
            label={t('prop.imageRotation')}
            hint={`${t('editor.imageRotationHint')} ${col('imageRotation')}`}
            value={l.imageRotation}
            step={90}
            min={-360}
            max={360}
            unit="°"
            onChange={(imageRotation) => set({ imageRotation })}
          />
        </P>
        <P id="offsetX">
          <NumberField
            label={t('prop.offsetX')}
            hint={col('offsetX')}
            value={l.offsetX}
            unit="mm"
            onChange={(offsetX) => set({ offsetX })}
          />
        </P>
        <P id="offsetY">
          <NumberField
            label={t('prop.offsetY')}
            hint={col('offsetY')}
            value={l.offsetY}
            unit="mm"
            onChange={(offsetY) => set({ offsetY })}
          />
        </P>
      </Section>
      <Section scope="colors" title={t('editor.imageColors')}>
        <P id="tint">
          <FillField
            label={t('prop.tint')}
            hint={col('tint')}
            value={l.tint}
            fallback="#000000"
            onChange={(tint) => set({ tint })}
          />
        </P>
        <P id="grayscale" adv>
          <CheckField
            label={t('prop.grayscale')}
            hint={col('grayscale')}
            value={l.grayscale}
            onChange={(grayscale) => set({ grayscale })}
          />
        </P>
        <P id="brightness" adv>
          <NumberField
            label={t('prop.brightness')}
            hint={col('brightness')}
            value={l.brightness}
            factor={100}
            step={5}
            min={0}
            unit="%"
            onChange={(brightness) => set({ brightness })}
          />
        </P>
        <P id="contrast" adv>
          <NumberField
            label={t('prop.contrast')}
            hint={col('contrast')}
            value={l.contrast}
            factor={100}
            step={5}
            min={0}
            unit="%"
            onChange={(contrast) => set({ contrast })}
          />
        </P>
        {!l.grayscale && (
          <P id="saturation" adv>
            <NumberField
              label={t('prop.saturation')}
              hint={col('saturation')}
              value={l.saturation}
              factor={100}
              step={5}
              min={0}
              unit="%"
              onChange={(saturation) => set({ saturation })}
            />
          </P>
        )}
      </Section>
      <Section scope="edges" title={t('editor.edges')}>
        <P id="radius" adv>
          <NumberField
            label={t('prop.radius')}
            hint={col('radius')}
            value={l.radius}
            min={0}
            unit="mm"
            onChange={(radius) => set({ radius })}
          />
        </P>
        <P id="stroke" adv>
          <StrokeField
            label={t('prop.stroke')}
            hint={col('stroke')}
            value={l.stroke}
            gradient
            onChange={(stroke) => set({ stroke })}
          />
        </P>
        <P id="slice" adv>
          <SliceFields
            value={l.slice ?? null}
            hint={`${t('prop.sliceHint')} ${col('slice')}`}
            defaultBorder={Math.round(Math.min(l.w, l.h) * 0.15 * 10) / 10}
            onChange={(slice) => set({ slice })}
            onGuides={cropSrc ? () => setSlicing(true) : undefined}
          />
        </P>
        {fitText}
      </Section>
    </>
  )
}

function ValueProperties({
  l,
  set: setLayer,
  col,
  computed
}: TypeProps<ValueLayer>): React.JSX.Element {
  const { t } = useI18n()
  const set = setLayer as SetFn<ValueLayer>
  const translatable = useContext(ProjectLanguagesContext).length > 1
  return (
    <>
      {/* con una formula il valore è il suo risultato: il campo non serve */}
      {!computed && (
        <Inherit keys={['value']}>
          <TextField
            label={t(l.source.kind === 'column' ? 'prop.valueDefault' : 'prop.value')}
            hint={col()}
            value={l.value}
            onChange={(value) => set({ value })}
          />
        </Inherit>
      )}
      {l.source.kind === 'fixed' && translatable && (
        <Inherit keys={['values']}>
          <TranslationFields
            label={t('prop.value')}
            value={l.values}
            onChange={(values) => set({ values })}
          />
        </Inherit>
      )}
      <p className="small muted">{t('editor.valueHint', { name: l.name })}</p>
    </>
  )
}

const SHAPES: ShapeKind[] = ['rect', 'ellipse', 'polygon', 'star', 'line', 'path']

/** Modifica dei punti della forma selezionata sulla tela: se è attiva e come cambiarla */
const PointsContext = createContext<{
  active: boolean
  /** Il punto scelto sulla tela (indice del segmento), se ce n'è uno */
  point: number | null
  toggle: () => void
} | null>(null)

/** Il raggio dell'angolo del punto scelto sulla tela, mentre si modificano i punti */
function PointCornerField({
  l,
  set
}: {
  l: ShapeLayer
  set: SetFn<ShapeLayer>
}): React.JSX.Element | null {
  const { t } = useI18n()
  const points = useContext(PointsContext)
  if (!points?.active || points.point === null) return null
  const key = String(points.point)
  return (
    <NumberField
      label={t('prop.pointRadius')}
      hint={t('editor.pointRadiusHint')}
      value={l.corners?.[key] ?? 0}
      min={0}
      step={0.5}
      unit="mm"
      onChange={(r) => {
        const corners = { ...l.corners }
        if (r > 0) corners[key] = r
        else delete corners[key]
        const next = Object.keys(corners).length ? corners : undefined
        // una forma regolare diventa un tracciato, come quando si sposta un punto
        if (l.shape !== 'path')
          set({ shape: 'path', path: shapeAsPath(l), radius: 0, corners: next })
        else set({ corners: next })
      }}
    />
  )
}

/**
 * X e Y del punto scelto sulla tela, mentre si modificano i punti: misurati come X e Y del
 * livello (sulla carta, o nel gruppo che lo contiene), con rotazione e riflessione del livello
 */
function PointPositionFields({
  l,
  set
}: {
  l: ShapeLayer
  set: SetFn<ShapeLayer>
}): React.JSX.Element | null {
  const { t } = useI18n()
  const points = useContext(PointsContext)
  if (!points?.active || points.point === null) return null
  const seg = points.point
  // come sulla tela: una forma regolare si modifica come tracciato
  const base: ShapeLayer =
    l.shape === 'path' ? l : { ...l, shape: 'path', path: shapeAsPath(l), radius: 0 }
  const segs = layerSegments(base)
  const at = pathPoint(segs, seg)
  if (!at) return null
  const shown = fromContent(base, at)
  const r = (v: number): number => Math.round(v * 100) / 100
  const move = (to: Point): void => {
    const next = withSegments(
      base,
      movePathPoint(segs, seg, segs[seg].pts.length - 1, toContent(base, to))
    )
    set({ x: next.x, y: next.y, w: next.w, h: next.h, shape: 'path', path: next.path, radius: 0 })
  }
  return (
    <>
      <p className="small muted">{t('prop.pointPosition')}</p>
      <div className="field-grid">
        <NumberField
          label="X"
          hint={t('editor.pointPositionHint')}
          value={r(shown.x)}
          unit="mm"
          onChange={(x) => move({ x, y: shown.y })}
        />
        <NumberField
          label="Y"
          hint={t('editor.pointPositionHint')}
          value={r(shown.y)}
          unit="mm"
          onChange={(y) => move({ x: shown.x, y })}
        />
      </div>
    </>
  )
}

/** Il pulsante grande che apre e chiude la modifica dei punti sulla tela */
function EditPointsButton(): React.JSX.Element | null {
  const { t } = useI18n()
  const points = useContext(PointsContext)
  if (!points) return null
  return (
    <>
      <div className="selection-actions">
        <button
          type="button"
          className={points.active ? 'primary' : undefined}
          aria-pressed={points.active}
          title={t('editor.editPointsHint')}
          onClick={points.toggle}
        >
          {t(points.active ? 'editor.editPointsDone' : 'editor.editPoints')}
        </button>
      </div>
      <p className="muted small">
        {t(points.active ? 'editor.editPointsHelp' : 'editor.editPointsHint')}
      </p>
    </>
  )
}

function ShapeProperties({
  l,
  set: setLayer,
  col,
  computed,
  part,
  fitText
}: TypeProps<ShapeLayer> & {
  /** Adatta al testo: sta con angoli, lati e punti */
  fitText?: React.ReactNode
}): React.JSX.Element {
  const { t } = useI18n()
  const set = setLayer as SetFn<ShapeLayer>
  // il riempimento è il valore che la fonte decide: sta sotto la fonte
  // in cima: prima la forma, poi il riempimento (il valore che la fonte decide)
  if (part === 'value')
    return (
      <>
        <P id="shape">
          <SelectField<ShapeKind>
            label={t('prop.shape')}
            hint={col('shape')}
            value={l.shape}
            options={options(t, 'shape', SHAPES)}
            onChange={(shape) => set({ shape })}
          />
        </P>
        {!computed && (
          <P id="fill">
            <FillField
              label={t(l.source.kind === 'column' ? 'prop.fillDefault' : 'prop.fill')}
              hint={col()}
              value={l.fill}
              fallback="#CCCCCC"
              onChange={(fill) => set({ fill })}
            />
          </P>
        )}
      </>
    )
  return (
    <>
      <Section scope="shape" title={t('editor.shapeDetails')}>
        <P id="stroke">
          <StrokeField
            label={t('prop.stroke')}
            hint={col('stroke')}
            value={l.stroke}
            dashable
            gradient
            onChange={(stroke) => set({ stroke })}
          />
        </P>
        {(l.shape === 'rect' ||
          l.shape === 'polygon' ||
          l.shape === 'star' ||
          l.shape === 'path') && (
          <P id="radius">
            <NumberField
              label={t('prop.radius')}
              hint={
                l.shape === 'path'
                  ? `${t('editor.pathRadiusHint')} ${col('radius')}`
                  : col('radius')
              }
              value={l.radius}
              min={0}
              unit="mm"
              onChange={(radius) => set({ radius })}
            />
          </P>
        )}
        {(l.shape === 'polygon' || l.shape === 'star') && (
          <P id="sides">
            <NumberField
              label={l.shape === 'star' ? t('prop.points') : t('prop.sides')}
              hint={col('sides')}
              value={l.sides}
              step={1}
              min={3}
              max={64}
              onChange={(sides) => set({ sides: Math.round(sides) })}
            />
            {Math.abs(l.w - l.h) > 1e-6 && (
              <button
                type="button"
                title={t('editor.regularHint')}
                // poligono regolare: riquadro quadrato, con il lato più lungo, intorno allo stesso centro
                onClick={() => {
                  const s = Math.max(l.w, l.h)
                  set({ x: l.x + (l.w - s) / 2, y: l.y + (l.h - s) / 2, w: s, h: s })
                }}
              >
                {t('editor.regular')}
              </button>
            )}
          </P>
        )}
        {l.shape === 'star' && (
          <P id="innerRatio">
            <NumberField
              label={t('prop.innerRatio')}
              hint={col('innerRatio')}
              value={l.innerRatio}
              factor={100}
              step={5}
              min={0.05}
              max={1}
              unit="%"
              onChange={(innerRatio) => set({ innerRatio })}
            />
          </P>
        )}
        {l.shape === 'line' && (
          <P id="bend">
            <NumberField
              label={t('prop.bend')}
              hint={`${t('editor.bendHint')} ${col('bend')}`}
              value={l.bend}
              unit="mm"
              onChange={(bend) => set({ bend })}
            />
            {l.bend !== 0 && (
              <NumberField
                label={t('prop.bendShift')}
                hint={`${t('editor.bendShiftHint')} ${col('bendShift')}`}
                value={l.bendShift}
                unit="mm"
                onChange={(bendShift) => set({ bendShift })}
              />
            )}
          </P>
        )}
        {l.shape !== 'line' && !l.locked && <EditPointsButton />}
        {l.shape !== 'line' && !l.locked && <PointPositionFields l={l} set={set} />}
        {l.shape !== 'line' && !l.locked && <PointCornerField l={l} set={set} />}
        {l.shape === 'path' && (
          <Inherit keys={['path']}>
            <OutlineField
              hint={t('editor.outlineHint')}
              empty={!l.path.trim()}
              // l'altezza segue le proporzioni dell'immagine
              onTraced={({ path, ratio }) =>
                set({ path, h: Math.round((l.w / ratio) * 100) / 100 })
              }
            />
          </Inherit>
        )}
        {fitText}
      </Section>
    </>
  )
}

/**
 * Il riquadro di un'immagine o di una forma che segue l'altezza di un testo dello stesso gruppo
 * (model/fitText.ts): testo, da che parte cresce, spazio intorno, altezza minima e massima
 */
function FitTextProperties({
  l,
  siblings,
  set
}: {
  l: ImageLayer | ShapeLayer
  siblings: Layer[]
  set: SetFn<Layer>
}): React.JSX.Element {
  const { t } = useI18n()
  const texts = siblings.filter(
    (x): x is TextLayer => x.type === 'text' && !x.curve && !x.blocks && x.id !== l.id
  )
  const f = l.fitText ?? null
  const change = (patch: Partial<FitText>): void => {
    if (f) set({ fitText: { ...f, ...patch } } as Partial<Layer>)
  }
  /** Spazio intorno preso da dove sta ora il testo, se sta dentro il riquadro */
  const padFor = (x: TextLayer): FitText['pad'] => {
    const inside =
      x.x >= l.x - 0.01 &&
      x.y >= l.y - 0.01 &&
      x.x + x.w <= l.x + l.w + 0.01 &&
      x.y + x.h <= l.y + l.h + 0.01
    return inside ? padFromLayout(l, x) : [2, 2, 2, 2]
  }
  const turnOn = (): void => {
    // il testo che sta dentro il riquadro, se c'è, se no il primo
    const inside = texts.find((x) => padFor(x).some((p) => p > 0)) ?? texts[0]
    if (!inside) return
    set({
      fitText: {
        textLayer: inside.name,
        pad: padFor(inside),
        grow: 'up',
        min: null,
        max: null
      }
    } as Partial<Layer>)
  }
  const sides = ['top', 'right', 'bottom', 'left'] as const
  return (
    <P id="fitText">
      <CheckField
        label={t('prop.fitText')}
        hint={t('prop.fitTextHint')}
        value={!!f}
        disabled={!f && !texts.length}
        onChange={(on) => (on ? turnOn() : set({ fitText: null } as Partial<Layer>))}
      />
      {!f && !texts.length && <p className="field-note">{t('prop.fitTextNone')}</p>}
      {f && (
        <div className="field-group">
          <SelectField
            label={t('prop.fitTextLayer')}
            value={f.textLayer}
            options={[
              ...texts.map((x): [string, string] => [x.name, x.name]),
              // un nome che non c'è più resta visibile, per sceglierne un altro
              ...(texts.some((x) => x.name === f.textLayer)
                ? []
                : [[f.textLayer, `${f.textLayer} ✕`] as [string, string]])
            ]}
            onChange={(name) => {
              const x = texts.find((y) => y.name === name)
              change({ textLayer: name, ...(x ? { pad: padFor(x) } : {}) })
            }}
          />
          <SelectField<FitText['grow']>
            label={t('prop.fitTextGrow')}
            hint={t('prop.fitTextGrowHint')}
            value={f.grow}
            options={options(t, 'fitTextGrow', ['up', 'down', 'both'] as const)}
            onChange={(grow) => change({ grow })}
          />
          <Row label={t('prop.fitTextPad')} hint={t('prop.fitTextPadHint')}>
            <span />
          </Row>
          <div className="field-grid sides-grid">
            {sides.map((side, i) => (
              <NumberField
                key={side}
                label={t(`side.${side}` as MessageKey)}
                value={f.pad[i]}
                min={0}
                unit="mm"
                onChange={(v) => {
                  const pad = [...f.pad] as FitText['pad']
                  pad[i] = v
                  change({ pad })
                }}
              />
            ))}
          </div>
          <NumberField
            label={t('prop.fitTextMin')}
            hint={t('prop.fitTextMinHint')}
            value={f.min ?? fitTextMin(l)}
            min={0}
            unit="mm"
            onChange={(min) => change({ min })}
          />
          <NumberField
            label={t('prop.fitTextMax')}
            hint={t('prop.fitTextMaxHint')}
            value={f.max ?? 0}
            min={0}
            unit="mm"
            onChange={(max) => change({ max: max > 0 ? max : null })}
          />
        </div>
      )}
    </P>
  )
}

const GRID_CELLS: GridCell[] = ['square', 'circle', 'hex', 'triangle', 'diamond', 'path']

/** Griglia: caselle, disposizione, misura nel riquadro, colori; vedi model/grid.ts */
function GridProperties({
  l,
  set: setLayer,
  col,
  computed,
  onInsert,
  onSelect,
  onRemove,
  rules
}: TypeProps<GridLayer> & {
  /** Apre la finestra «Inserisci un contenuto» */
  onInsert(): void
  /** Seleziona il gruppo del contenuto */
  onSelect(id: string): void
  /** Il gruppo esce dalla griglia */
  onRemove(): void
  /** Le regole delle caselle, nel loro pannello */
  rules?: React.ReactNode
}): React.JSX.Element {
  const { t } = useI18n()
  const set = setLayer as SetFn<GridLayer>
  const count = (v: number): number => Math.max(1, Math.round(v))
  const content = l.groups.find((g) => g.name === l.content.trim())
  // esagoni e triangoli hanno le proporzioni fisse
  const ratio =
    l.cell === 'square' || l.cell === 'circle' || l.cell === 'diamond' || l.cell === 'path'
  return (
    <>
      <Section scope="grid" title={t('editor.gridCells')}>
        <P id="cell">
          <SelectField<GridCell>
            label={t('prop.cell')}
            hint={col('cell')}
            value={l.cell}
            options={options(t, 'gridCell', GRID_CELLS)}
            onChange={(cell) => set({ cell })}
          />
        </P>
        <P id="rows">
          <NumberField
            label={t('prop.rows')}
            hint={col('rows')}
            value={l.rows}
            step={1}
            min={1}
            onChange={(rows) => set({ rows: count(rows) })}
          />
        </P>
        <P id="columns">
          <NumberField
            label={t('prop.columns')}
            hint={col('columns')}
            value={l.columns}
            step={1}
            min={1}
            onChange={(columns) => set({ columns: count(columns) })}
          />
        </P>
        <P id="cellSize">
          <CheckField
            label={t('prop.autoSize')}
            hint={t('editor.autoSizeHint')}
            value={!l.cellSize}
            onChange={(auto) => {
              if (auto) return set({ cellSize: null })
              // si parte dalla casella di adesso: la griglia non cambia
              const { cell } = gridGeometry(l)
              const round = (v: number): number => Math.round(v * 100) / 100
              const side = l.cell === 'hex' ? (l.orientation === 'flat' ? cell.h : cell.w) : cell.w
              set({
                cellSize:
                  l.cell === 'hex' || l.cell === 'triangle'
                    ? { w: round(side), h: round(side) }
                    : { w: round(cell.w), h: round(cell.h) }
              })
            }}
          />
          {l.cellSize &&
            (l.cell === 'hex' || l.cell === 'triangle' ? (
              <NumberField
                label={t(l.cell === 'hex' ? 'prop.cellAcross' : 'prop.cellSide')}
                value={l.cellSize.w}
                min={0.5}
                unit="mm"
                onChange={(w) => set({ cellSize: { w, h: w } })}
              />
            ) : (
              <>
                <NumberField
                  label={t('prop.cellWidth')}
                  value={l.cellSize.w}
                  min={0.5}
                  unit="mm"
                  onChange={(w) => set({ cellSize: { w, h: l.cellSize!.h } })}
                />
                <NumberField
                  label={t('prop.cellHeight')}
                  value={l.cellSize.h}
                  min={0.5}
                  unit="mm"
                  onChange={(h) => set({ cellSize: { w: l.cellSize!.w, h } })}
                />
              </>
            ))}
        </P>
        <P id="interlock">
          <CheckField
            label={t('prop.interlock')}
            hint={`${t(`editor.interlockHint.${l.cell}` as MessageKey)} ${col('interlock')}`}
            value={l.interlock}
            onChange={(interlock) => set({ interlock })}
          />
        </P>
        {l.cell === 'path' && (
          <OutlineField
            hint={t('editor.cellOutlineHint')}
            empty={!l.cellPath.trim()}
            // le caselle prendono le proporzioni dell'immagine
            onTraced={({ path, ratio }) => set({ cellPath: path, cellRatio: ratio })}
          />
        )}
        <P id="cellRotation">
          <NumberField
            label={t('prop.cellRotation')}
            hint={`${t('editor.cellRotationHint')} ${col('cellRotation')}`}
            value={l.cellRotation}
            step={15}
            unit="°"
            onChange={(cellRotation) => set({ cellRotation: ((cellRotation % 360) + 360) % 360 })}
          />
        </P>
        {l.cell === 'hex' && (
          <P id="orientation">
            <SelectField<GridLayer['orientation']>
              label={t('prop.orientation')}
              hint={col('orientation')}
              value={l.orientation}
              options={options(t, 'gridOrientation', ['pointy', 'flat'] as const)}
              onChange={(orientation) => set({ orientation })}
            />
          </P>
        )}
        <P id="gap">
          <NumberField
            label={l.rowGap === null ? t('prop.gap') : t('prop.columnGap')}
            hint={col('gap')}
            value={l.gap}
            min={-50}
            step={0.5}
            unit="mm"
            onChange={(gap) => set({ gap })}
          />
        </P>
        <P id="rowGap">
          <CheckField
            label={t('prop.separateGaps')}
            value={l.rowGap !== null}
            onChange={(on) => set({ rowGap: on ? l.gap : null })}
          />
          {l.rowGap !== null && (
            <NumberField
              label={t('prop.rowGap')}
              hint={col('rowGap')}
              value={l.rowGap}
              min={-50}
              step={0.5}
              unit="mm"
              onChange={(rowGap) => set({ rowGap })}
            />
          )}
        </P>
        {ratio && !l.cellSize && (
          <P id="cellRatio" adv>
            <NumberField
              label={t('prop.cellRatio')}
              hint={`${t('editor.cellRatioHint')} ${col('cellRatio')}`}
              value={l.cellRatio}
              factor={100}
              step={5}
              min={0.05}
              unit="%"
              onChange={(cellRatio) => set({ cellRatio })}
            />
          </P>
        )}
        {!l.cellSize && (
          <>
            <P id="zoom" adv>
              <NumberField
                label={t('prop.zoom')}
                hint={`${t('editor.gridZoomHint')} ${col('zoom')}`}
                value={l.zoom}
                factor={100}
                step={5}
                min={0.01}
                unit="%"
                onChange={(zoom) => set({ zoom })}
              />
            </P>
            <P id="gridAlign" adv>
              <SelectField<LayoutAlign>
                label={t('prop.alignX')}
                hint={col('alignX')}
                value={l.alignX}
                options={options(t, 'justifyH', ALIGNS)}
                onChange={(alignX) => set({ alignX })}
              />
              <SelectField<LayoutAlign>
                label={t('prop.alignY')}
                hint={col('alignY')}
                value={l.alignY}
                options={options(t, 'justifyV', ALIGNS)}
                onChange={(alignY) => set({ alignY })}
              />
            </P>
          </>
        )}
      </Section>
      <Section scope="gridFrame" title={t('editor.gridFrame')}>
        <P id="background">
          <FillField
            label={t('prop.gridBackground')}
            hint={`${t('editor.gridBackgroundHint')} ${col('background')}`}
            value={l.background}
            fallback="#EEEEEE"
            onChange={(background) => set({ background })}
          />
        </P>
        <P id="border">
          <StrokeField
            label={t('prop.gridBorder')}
            hint={col('border')}
            value={l.border}
            dashable
            gradient
            onChange={(border) => set({ border })}
          />
        </P>
        <P id="padding" adv>
          <NumberField
            label={t('prop.padding')}
            hint={`${t('editor.gridPaddingHint')} ${col('padding')}`}
            value={l.padding}
            min={0}
            step={0.5}
            unit="mm"
            onChange={(padding) => set({ padding })}
          />
        </P>
        <P id="backgroundRadius" adv>
          <NumberField
            label={t('prop.backgroundRadius')}
            hint={col('backgroundRadius')}
            value={l.backgroundRadius}
            min={0}
            step={0.5}
            unit="mm"
            onChange={(backgroundRadius) => set({ backgroundRadius })}
          />
        </P>
        <P id="clip" adv>
          <CheckField
            label={t('prop.gridClip')}
            hint={col('clip')}
            value={l.clip}
            onChange={(clip) => set({ clip })}
          />
        </P>
      </Section>
      <Section scope="cellLook" title={t('editor.cellLook')}>
        {!computed && (
          <P id="fill">
            <FillField
              label={t('prop.cellFill')}
              hint={col()}
              value={l.fill}
              fallback="#FFFFFF"
              onChange={(fill) => set({ fill })}
            />
          </P>
        )}
        <P id="stroke">
          <StrokeField
            label={t('prop.cellStroke')}
            hint={col('stroke')}
            value={l.stroke}
            dashable
            gradient
            onChange={(stroke) => set({ stroke })}
          />
        </P>
        {l.cell !== 'circle' && l.cell !== 'path' && (
          <P id="radius">
            <NumberField
              label={t('prop.radius')}
              hint={col('radius')}
              value={l.radius}
              min={0}
              step={0.5}
              unit="mm"
              onChange={(radius) => set({ radius })}
            />
          </P>
        )}
      </Section>
      <Section scope="content" title={t('editor.gridContent')}>
        {content ? (
          <div className="grid-content">
            <div className="grid-content-head">
              <span className="grid-content-name">{content.name}</span>
              <button type="button" onClick={() => onSelect(content.id)}>
                {t('editor.gridContentSelect')}
              </button>
              <button type="button" onClick={onInsert}>
                {t('editor.gridContentChange')}
              </button>
              <button type="button" title={t('editor.gridContentRemoveHint')} onClick={onRemove}>
                {t('editor.gridContentRemove')}
              </button>
            </div>
            <p className="muted small">{t('editor.gridContentRepeat')}</p>
            <CheckField
              label={t('prop.centered')}
              hint={t('editor.centeredHint')}
              value={l.centered}
              onChange={(centered) => set({ centered })}
            />
            <CheckField
              label={t('prop.clipCells')}
              hint={t('editor.clipCellsHint')}
              value={l.clipCells}
              onChange={(clipCells) => set({ clipCells })}
            />
          </div>
        ) : (
          <>
            {l.content.trim() && (
              <p className="field-error">
                {t('editor.gridContentMissing', { name: l.content.trim() })}
              </p>
            )}
            <button type="button" className="primary wide" onClick={onInsert}>
              {t('editor.gridContentInsert')}
            </button>
          </>
        )}
      </Section>
      {rules && (
        <Section scope="rules" title={t('editor.cellRules')}>
          {rules}
        </Section>
      )}
    </>
  )
}

/** Valore principale sulle carte: colonna del foglio, valore fisso o formula */
function ValueSource({
  layer: l,
  template,
  sheets,
  set,
  autoOpen = false,
  onAutoOpened,
  onVaryCells
}: {
  layer: Layer
  template: Template
  sheets: Props['sheets']
  set(patch: Partial<Layer>): void
  /** Apre l'assistente appena il livello compare (testo creato nelle caselle) */
  autoOpen?: boolean
  onAutoOpened?(): void
  /** Su una griglia: crea il contenuto delle caselle al posto della formula */
  onVaryCells?(): void
}): React.JSX.Element {
  const { t } = useI18n()
  const src = l.source
  const column = src.kind === 'column' && src.column ? src.column : l.name
  const options = listOptions(l)
  const found = sheets.filter((s) => s.headers.includes(column)).map((s) => s.set)
  const others = [
    ...new Set(sheets.flatMap((s) => s.headers.filter((h) => h.startsWith(column + '.'))))
  ]
  const headers = [...new Set(sheets.flatMap((s) => s.headers))].filter(
    (h) => !isCopiesName(h) && !h.includes('.')
  )
  // anteprima della formula sulla prima riga disponibile, o con i soli valori del template
  const sample = sheets.find((s) => s.rows.length)
  const variables = useContext(VariablesContext)
  // come sulla carta nella lingua principale: 2,5 se usa la virgola
  const numbers = numberFormatting(useContext(NumberSettingsContext))
  const cells = contentGrid(template, l.id)
  const fields = {
    ...cardFields(
      template,
      sample ? rowToCard(sample.headers, sample.rows[0]) : { fields: {}, amount: 1 },
      variables,
      undefined,
      'front',
      numbers
    ),
    // nel contenuto di una griglia l'anteprima è quella della prima casella
    ...(cells && cellFields(cells.grid, 0, cells.columns, cells.rows * cells.columns))
  }
  const result =
    src.kind === 'formula'
      ? evaluateFormula(
          src.expr,
          fields,
          numbers && (l.type === 'text' ? numbers : { decimalComma: numbers.decimalComma })
        )
      : null
  // come sulla carta: i {campo} rimasti nel risultato si sostituiscono
  const preview = result && { ...result, value: substituteFields(result.value, fields) }
  // il componente è montato per livello (key), quindi l'apertura automatica è lo stato iniziale
  const [assistant, setAssistant] = useState(autoOpen)
  const close = (): void => {
    setAssistant(false)
    onAutoOpened?.()
  }
  const fx = (
    <button
      type="button"
      className="pick-btn fx-button"
      title={t('fx.open')}
      onClick={() => setAssistant(true)}
    >
      fx
    </button>
  )
  const listId = `columns-${l.id}`

  return (
    <div className="value-source">
      {/* da dove viene il valore: una riga sola, sempre in cima alle proprietà del livello */}
      <div className="field source-line">
        <span className="source-head">
          <span className="field-label">{t('source.label')}</span>
          {fx}
        </span>
        <span className="field-control">
          <Segmented<SourceChoice>
            value={sourceChoice(l)}
            options={[
              ['column', t('source.short.column'), t('source.kind.column')],
              ...(LIST_TYPES.includes(l.type)
                ? [
                    ['list', t('source.kind.list'), t('source.listNote')] as [
                      SourceChoice,
                      string,
                      string
                    ]
                  ]
                : []),
              ['fixed', t('source.kind.fixed'), t('source.fixedNote')],
              ['formula', t('source.kind.formula'), t('source.formulaNote')]
            ]}
            onChange={(kind) => set({ source: switchSource(l, kind) })}
          />
        </span>
      </div>
      {src.kind === 'column' && (
        <>
          <TextField
            label={t('source.column')}
            value={src.column ?? ''}
            placeholder={l.name}
            list={listId}
            hint={t('source.columnHint')}
            onChange={(c) =>
              set({
                source: {
                  kind: 'column',
                  column: c.trim() || null,
                  ...(options ? { options } : {})
                }
              })
            }
          />
          <datalist id={listId}>
            {headers.map((h) => (
              <option key={h} value={h} />
            ))}
          </datalist>
          {options && <ListOptions layer={l} options={options} set={set} />}
        </>
      )}
      {src.kind === 'formula' && (
        <TextField
          label={t('source.formula')}
          value={src.expr}
          hint={t('source.formulaHint')}
          multiline
          rows={3}
          onChange={(expr) => set({ source: { kind: 'formula', expr } })}
          action={<HelpTip text={t('source.formulaHelp')} />}
        />
      )}
      {assistant && (
        <Suspense fallback={null}>
          <FormulaDialog
            value={src.kind === 'formula' ? src.expr : ''}
            expect={FORMULA_EXPECT[l.type]}
            columns={headers}
            layers={walkLayers([...template.front, ...template.back])
              .filter((x) => x.id !== l.id && x.type !== 'group')
              .map((x) => x.name)}
            sample={fields}
            sampleLabel={sample ? t('fx.firstCardOf', { set: sample.set }) : undefined}
            cells={cells}
            startScreen={autoOpen}
            onVaryCells={
              onVaryCells &&
              (() => {
                close()
                onVaryCells()
              })
            }
            onApply={(expr) => set({ source: { kind: 'formula', expr } })}
            onClose={close}
          />
        </Suspense>
      )}
      <p className="small muted">
        {src.kind === 'fixed'
          ? t('source.fixedNote')
          : src.kind === 'formula'
            ? preview?.error
              ? t('source.formulaError', { error: preview.error })
              : sample
                ? t('source.formulaPreview', { value: preview?.value || '∅', set: sample.set })
                : t('source.formulaPreviewDefaults', { value: preview?.value || '∅' })
            : l.type === 'value' && !found.length && !src.column
              ? t('source.valueColumn', { column })
              : found.length
                ? t('source.columnFound', { column, sets: found.join(', ') })
                : t('source.columnMissing', { column })}
        {others.length > 0 && (
          <>
            <br />
            {t('source.properties', { columns: others.join(', ') })}
          </>
        )}
      </p>
    </div>
  )
}

/** Cosa dà la formula di un livello: il valore principale del suo tipo */
const FORMULA_EXPECT: Record<Layer['type'], FormulaExpect> = {
  text: 'text',
  image: 'image',
  shape: 'color',
  grid: 'color',
  group: 'bool',
  value: 'value',
  snap: 'bool'
}

/**
 * Orientamento della forma della carta: quarti di giro (scambiano le misure), mezzo giro e
 * specchi. Gira solo il contorno, non i livelli
 */
function ShapeOrientation({
  template: tpl,
  canTurn,
  onTurn,
  onHalfTurn,
  onFlip
}: {
  template: Template
  canTurn: boolean
  onTurn(by: 90 | -90): void
  onHalfTurn(): void
  onFlip(key: 'shapeFlipH' | 'shapeFlipV'): void
}): React.JSX.Element {
  const { t } = useI18n()
  const state = [
    tpl.shapeRotation ? `${tpl.shapeRotation}°` : '',
    tpl.shapeFlipH ? t('editor.shapeFlippedH') : '',
    tpl.shapeFlipV ? t('editor.shapeFlippedV') : ''
  ]
    .filter(Boolean)
    .join(', ')
  return (
    <div className="field">
      <span className="field-label">
        {t('prop.shapeOrientation')}
        <HelpTip text={t('editor.shapeOrientationHint')} />
      </span>
      <div className="field-control shape-orientation">
        <button
          type="button"
          disabled={!canTurn}
          title={t('editor.shapeTurnLeft')}
          aria-label={t('editor.shapeTurnLeft')}
          onClick={() => onTurn(-90)}
        >
          ⟲
        </button>
        <button
          type="button"
          disabled={!canTurn}
          title={t('editor.shapeTurnRight')}
          aria-label={t('editor.shapeTurnRight')}
          onClick={() => onTurn(90)}
        >
          ⟳
        </button>
        <button
          type="button"
          title={t('editor.shapeHalfTurn')}
          aria-label={t('editor.shapeHalfTurn')}
          onClick={onHalfTurn}
        >
          180°
        </button>
        <button
          type="button"
          className={tpl.shapeFlipH ? 'active' : ''}
          aria-pressed={!!tpl.shapeFlipH}
          title={t('editor.shapeFlipH')}
          aria-label={t('editor.shapeFlipH')}
          onClick={() => onFlip('shapeFlipH')}
        >
          ⇆
        </button>
        <button
          type="button"
          className={tpl.shapeFlipV ? 'active' : ''}
          aria-pressed={!!tpl.shapeFlipV}
          title={t('editor.shapeFlipV')}
          aria-label={t('editor.shapeFlipV')}
          onClick={() => onFlip('shapeFlipV')}
        >
          ⇅
        </button>
        {state && <span className="muted small">{state}</span>}
      </div>
    </div>
  )
}

/** Il dado della faccia; per il d4 lo schema dei vertici e come si compila il set */
/** Retro uguale al fronte, con il lucchetto: chiuso il retro copia il fronte, aperto si disegna */
function BackFromFrontField({
  locked,
  onChange
}: {
  locked: boolean
  onChange(locked: boolean): void
}): React.JSX.Element {
  const { t } = useI18n()
  return (
    <div className="field">
      <span className="field-label">
        {t('prop.backFromFront')} <HelpTip text={t('prop.backFromFrontHint')} />
      </span>
      <span className="field-control back-from-front">
        <button
          type="button"
          className={locked ? 'ratio-lock on' : 'ratio-lock'}
          aria-pressed={locked}
          title={locked ? t('tip.backLocked') : t('tip.backUnlocked')}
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
        <span>{t(locked ? 'prop.backSame' : 'prop.backOwn')}</span>
      </span>
    </div>
  )
}

function DieField({
  template: tpl,
  die,
  disabled,
  onChange
}: {
  template: Template
  die: DieType
  disabled: boolean
  onChange(d: DieType): void
}): React.JSX.Element {
  const { t } = useI18n()
  return (
    <>
      <SelectField<DieType>
        label={t('prop.die')}
        help={t('prop.dieHint')}
        disabled={disabled}
        value={die}
        options={DIE_TYPES.map((d) => [d, `${d} · ${t(`die.${d}.faces`)}`] as [DieType, string])}
        onChange={onChange}
      />
      {die === 'd4' && (
        <div className="die-explain">
          <svg viewBox="0 0 100 92" aria-hidden="true">
            <path d="M50 8L92 82H8z" className="die-explain-face" />
            {/* lo spicchio del template, e gli altri due che Stella ricava dalle righe vicine */}
            <path d="M50 8L71 45L50 57.3L29 45z" className="die-explain-wedge" />
            <path d="M50 57.3L50 82M50 57.3L29 45M50 57.3L71 45" className="die-explain-cut" />
            {(
              [
                [50, 8],
                [8, 82],
                [92, 82]
              ] as const
            ).map(([x, y], i) => (
              <g key={i}>
                <circle cx={x} cy={y} r={8} className="die-explain-dot" />
                <text
                  x={x}
                  y={y}
                  className="die-explain-n"
                  textAnchor="middle"
                  dominantBaseline="central"
                >
                  {i + 1}
                </text>
              </g>
            ))}
          </svg>
          <p>
            <b>{t('die.d4.explainTitle')}</b>{' '}
            {t('die.d4.explain', { field: tpl.labelField || 'value' })}
          </p>
        </div>
      )}
    </>
  )
}
