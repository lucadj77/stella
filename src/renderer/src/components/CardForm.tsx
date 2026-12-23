import { useCopiesColumn } from '../set/copiesContext'
import { kindWords } from '../i18n/kinds'
import { dragHasFiles, importDropped } from './dropImages'
import { Fragment, useContext, useEffect, useMemo, useRef, useState } from 'react'
import type { Sheet } from '../../../shared/project'
import {
  boolText,
  colorColumns,
  listColumns,
  type ListColumn,
  parseBool,
  propertyColumns,
  writeCells,
  type ColumnInfo
} from '../../../shared/model/sheet'
import { walkLayers } from '../../../shared/model/normalize'
import { flowPiece } from '../../../shared/model/textFlow'
import { splitLanguage } from '../../../shared/model/language'
import {
  kindOf,
  PRIMARY_PROPERTY,
  type Crop,
  type ImageLayer,
  type Layer,
  type Template
} from '../../../shared/model/template'
import { TEMPLATE_COLUMN } from '../../../shared/model/inherit'
import { useI18n } from '../i18n/context'
import MarkupTextarea from './MarkupTextarea'
import { WriteField } from './WritingPanel'
import AssetPicker from './AssetPicker'
import ListChoice from './ListChoice'
import { ColorSwatch } from './ColorPicker'
import { EyeIcon, EyeOffIcon, ImageIcon, PinIcon, SetsIcon, SlidersIcon } from './icons'
import InsertCardDialog from './InsertCardDialog'
import { isCardSource } from '../../../shared/model/document'
import { colorPartOf, propControl, propLabel } from './cardProps'
import CropDialog from './CropDialog'
import VariantChoice from './VariantChoice'
import { cropText, parseCrop } from '../../../shared/model/crop'
import { resolveAsset } from '../../../shared/model/assets'
import { AllCardsContext, AssetsContext, assetUrl } from '../render/assets'

interface Props {
  sheet: Sheet
  row: number
  /** Carte selezionate quando sono più di una: ogni campo scrive in tutte */
  rows?: number[]
  template: Template | null
  /** Template che una carta può usare al posto di quello del set (colonna template) */
  templateChoices?: string[]
  /** Template del set: vale per le carte con la colonna template vuota */
  setTemplate?: string
  /**
   * Il template del set e le sue varianti, già legati ai dati della carta: si scelgono con le
   * miniature. Vuoto se il template non ha varianti.
   */
  variants?: { name: string; template: Template }[]
  /** Colonne da mostrare, già senza quelle nascoste (vedi setColumns) */
  columns: ColumnInfo[]
  /** Colonne vero/falso, con il valore del template per le celle vuote */
  booleans: Map<string, boolean | null>
  /** Valori dei livelli fissi e con formula di una riga */
  computed(row: number): Record<string, string>
  /** Colonna da mettere a fuoco, per esempio dopo un clic su un livello della carta */
  focus: { column: string; seq: number } | null
  /** Campi con i dettagli del livello aperti */
  details: Set<string>
  onToggleDetails(column: string): void
  /** Proprietà fissate (livello.proprietà): si vedono anche con i dettagli chiusi */
  pinned: Set<string>
  onTogglePin(column: string): void
  onChange(sheet: Sheet, key?: string): void
  /**
   * Apre il pannello di scrittura per un campo di testo: il campo nel modulo mostra il testo
   * formattato. Senza, il campo è il testo con il markup (nella finestra della carta grande)
   */
  onWrite?(column: string): void
  /** Il campo aperto nel pannello di scrittura */
  writing?: string | null
  /** Seleziona un'altra carta (riga, da 0): la pagina da cui continua un testo */
  onShowRow?(row: number): void
  /** Aggiunge `n` pagine in fondo al testo che continua dalla riga `start` (colonna `field`) */
  onAddFlowPages?(field: string, start: number, n: number): void
}

/**
 * Campi della carta selezionata: è la sua riga del foglio, modificabile accanto all'anteprima.
 * Le colonne dei livelli di testo hanno un campo su più righe.
 */
function CardForm({
  sheet,
  row,
  rows,
  template,
  templateChoices = [],
  setTemplate,
  variants = [],
  columns,
  booleans,
  computed,
  focus,
  details,
  onToggleDetails,
  pinned,
  onTogglePin,
  onChange,
  onWrite,
  onShowRow,
  onAddFlowPages,
  writing
}: Props): React.JSX.Element {
  const { t } = useI18n()
  const copiesCol = useCopiesColumn()
  const words = kindWords(t, template)
  const boxRef = useRef<HTMLDivElement>(null)
  const columnsOf = (type: 'text' | 'image'): Set<string> => {
    const out = new Set(
      template
        ? walkLayers([...template.front, ...template.back])
            .filter((l) => l.type === type && l.source.kind === 'column')
            .map((l) => (l.source.kind === 'column' && l.source.column) || l.name)
        : []
    )
    // le traduzioni (nome@en) si scrivono come la loro colonna
    for (const h of sheet.headers) if (out.has(splitLanguage(h).base)) out.add(h)
    return out
  }
  const textColumns = columnsOf('text')
  const imageColumns = columnsOf('image')
  /** Colonna di cui si sta scegliendo l'immagine */
  const [picking, setPicking] = useState<string | null>(null)
  const [pickingCard, setPickingCard] = useState<string | null>(null)
  const cards = useContext(AllCardsContext)
  /**
   * Il campo in cui si sta scrivendo: resta un campo da scrivere anche quando il testo prende
   * una «{» o un «*» (altrimenti diventerebbe il riquadro formattato e si perderebbero il fuoco
   * e i suggerimenti). Diventa formattato quando si esce dal campo
   */
  const [typing, setTyping] = useState<string | null>(null)
  /** Colonna del ritaglio (livello.crop) che si sta modificando nella finestra */
  const [cropping, setCropping] = useState<string | null>(null)
  const assets = useContext(AssetsContext)

  const colors = template ? colorColumns(template) : new Map<string, string | null>()
  const lists = useMemo(
    () => (template ? listColumns(template) : new Map<string, ListColumn>()),
    [template]
  )

  useEffect(() => {
    if (!focus) return
    const el = boxRef.current?.querySelector<HTMLElement>(
      `[data-column="${CSS.escape(focus.column)}"]`
    )
    el?.focus()
    if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) el.select()
  }, [focus])

  const fields = [
    ...new Set([
      ...sheet.headers.filter((h) => h !== copiesCol && !h.includes('.')),
      ...(template
        ? walkLayers([...template.front, ...template.back])
            .filter((l) => l.type !== 'group')
            .map((l) => l.name)
        : [])
    ])
  ]
  const targets = rows && rows.length > 1 ? rows : [row]
  const multi = targets.length > 1
  // con più carte un campo mostra il valore solo se è uguale in tutte; vuoto vuol dire "diversi"
  const same = (vs: string[]): string | null => (new Set(vs).size === 1 ? vs[0] : null)
  const valueOf = (h: string, calc = false): string | null => {
    const index = sheet.headers.indexOf(h)
    return same(
      targets.map((r) =>
        calc ? (computed(r)[h] ?? '') : index < 0 ? '' : (sheet.rows[r]?.[index] ?? '')
      )
    )
  }
  // ordine delle proprietà di un livello fissato alla prima modifica, finché si resta sulla
  // stessa carta: altrimenti la proprietà appena cambiata salterebbe in cima all'elenco
  const cardKey = targets.join(',')
  const [frozen, setFrozen] = useState<{ card: string; order: Record<string, string[]> } | null>(
    null
  )
  const write = (h: string, v: string): void => {
    const column = h.includes('.') ? h.slice(0, h.indexOf('.')) : null
    if (column && details.has(column)) {
      const order = frozen?.card === cardKey ? frozen.order : {}
      if (!order[column])
        setFrozen({ card: cardKey, order: { ...order, [column]: propertiesOf(column) } })
    }
    onChange(writeCells(sheet, targets, h, v), `cell:${cardKey}:${h}`)
  }

  // livello di ogni campo: le sue proprietà si aprono con l'icona accanto al campo
  const layerOf = new Map<string, Layer>()
  for (const l of template ? walkLayers([...template.front, ...template.back]) : []) {
    if (l.type === 'group') continue
    const column = l.source.kind === 'column' && l.source.column ? l.source.column : l.name
    if (!layerOf.has(column)) layerOf.set(column, l)
  }
  /**
   * Testo che continua (TextLayer.flow): una pagina con la cella vuota mostra il seguito del testo
   * di una pagina prima. Il numero di quella pagina (da 1), o null.
   */
  const flowOf = (column: string): ReturnType<typeof flowPiece> => {
    const l = layerOf.get(column)
    if (l?.type !== 'text' || !l.blocks || !l.flow || (rows?.length ?? 0) > 1) return null
    return flowPiece(sheet, column, row)
  }
  // le pagine che mancano le misura il disegno dell'ultima pagina del filo (DocTextLayer), che sta
  // nella griglia o nell'anteprima: si leggono i suoi attributi quando cambiano
  const [flowMissing, setFlowMissing] = useState<Record<string, number>>({})
  useEffect(() => {
    const read = (): void => {
      const next: Record<string, number> = {}
      document.querySelectorAll<SVGElement>('[data-flow-more]').forEach((el) => {
        const key = `${el.dataset.flowField}:${el.dataset.flowStart}`
        next[key] = Math.max(next[key] ?? 0, Number(el.dataset.flowMore) || 0)
      })
      setFlowMissing((old) => (JSON.stringify(old) === JSON.stringify(next) ? old : next))
    }
    read()
    const mo = new MutationObserver(read)
    mo.observe(document.body, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ['data-flow-more']
    })
    return () => mo.disconnect()
  }, [])
  /**
   * Un testo lungo, su più righe (la descrizione, gli effetti): nel modulo si vede formattato e
   * si scrive nel pannello. I testi corti (nome, numeri) restano un campo da scrivere al volo, o
   * quelli già scritti con il markup
   */
  const longText = (h: string): boolean => {
    // una traduzione (effetto@en) è lunga come la sua colonna
    const l = layerOf.get(h) ?? layerOf.get(splitLanguage(h).base)
    if (l?.type !== 'text') return false
    if (typing === h) return false
    const v = valueOf(h) ?? ''
    if (/[{}*[\]\n]/.test(v)) return true
    return l.wrap && l.h >= l.size * 0.3528 * (l.lineHeight || 1.2) * 2.5
  }

  /** Immagine della carta mostrata per un livello immagine: quella della sua colonna o del template */
  const cropImage = (l: ImageLayer): string | null => {
    const column = l.source.kind === 'column' ? (l.source.column ?? l.name) : null
    const index = column ? sheet.headers.indexOf(column) : -1
    const src = (index >= 0 && sheet.rows[row]?.[index]?.trim()) || l.src
    const r = resolveAsset(src, assets)
    return r.ok ? assetUrl(r.path) : null
  }
  const shown = new Set(columns.map((c) => c.header))
  const baseOf = (h: string): string => h.slice(0, h.indexOf('.'))
  // le colonne delle proprietà stanno nei dettagli del loro campo, se il campo è mostrato
  const inDetails = (h: string): boolean =>
    h.includes('.') && shown.has(baseOf(h)) && layerOf.has(baseOf(h))

  /** Proprietà del livello modificabili carta per carta, prima quelle già usate */
  const propertiesOf = (column: string): string[] => {
    const l = layerOf.get(column)
    if (!l || !template) return []
    // il valore principale è già il campo stesso
    const keys = propertyColumns(template, l.name)
      .map((c) => c.slice(c.indexOf('.') + 1))
      .filter((k) => k !== PRIMARY_PROPERTY[l.type] && k !== 'visible')
    const own = keys.filter((k) => !COMMON_KEYS.includes(k))
    const common = COMMON_KEYS.filter((k) => keys.includes(k))
    const all = [...own, ...common].map((k) => `${column}.${k}`)
    const kept = frozen?.card === cardKey ? frozen.order[column] : undefined
    if (kept)
      return [...kept.filter((h) => all.includes(h)), ...all.filter((h) => !kept.includes(h))]
    const used = all.filter((h) => valueOf(h)?.trim())
    return [...used, ...all.filter((h) => !used.includes(h))]
  }
  const usedProperties = (column: string): number =>
    sheet.headers.filter((h) => h.startsWith(column + '.') && valueOf(h)?.trim()).length

  const field = (
    h: string,
    opts: { index: number; calc: boolean; prop?: boolean }
  ): React.JSX.Element | null => {
    const { index, calc } = opts
    const value = valueOf(h, calc)
    const dot = h.indexOf('.')
    const layer = dot > 0 ? layerOf.get(h.slice(0, dot)) : undefined
    // valore del template per le proprietà: suggerimento nel campo vuoto
    const fallback =
      layer && dot > 0 ? (layer as unknown as Record<string, unknown>)[h.slice(dot + 1)] : undefined
    const hint =
      fallback === undefined || fallback === null
        ? ''
        : typeof fallback === 'object'
          ? h.endsWith('.crop')
            ? cropText(fallback as Crop)
            : ''
          : String(fallback)
    const common = {
      'data-column': h,
      value: value ?? '',
      placeholder: value === null ? t('cardForm.mixed') : hint,
      onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
        write(h, e.target.value)
    }
    const className = ['field', h.includes('.') && 'prop-field', calc && 'calc-field']
      .filter(Boolean)
      .join(' ')
    const propKey = h.slice(dot + 1)
    const labelKey = opts.prop && layer ? propLabel(layer, propKey) : null
    const label =
      h === copiesCol ? t('cardForm.amount') : opts.prop ? (labelKey ? t(labelKey) : propKey) : h
    const labelTitle = h === copiesCol ? t('cardForm.amountHint') : undefined
    // visibilità del livello su questa carta: la colonna livello.visible
    const visibleColumn = `${h}.visible`
    const ownVisible = layerOf.has(h) ? parseBool(valueOf(visibleColumn) ?? '') : null
    const isVisible = ownVisible ?? layerOf.get(h)?.visible ?? true
    const pinTool = opts.prop && (
      <span className="field-tools">
        <button
          // fuori dal Tab: Tab passa da un campo al successivo, il mouse li usa
          tabIndex={-1}
          className={'icon-btn' + (pinned.has(h) ? ' on' : '')}
          aria-pressed={pinned.has(h)}
          title={t(pinned.has(h) ? 'cardForm.unpin' : 'cardForm.pin')}
          onClick={(e) => {
            e.preventDefault()
            onTogglePin(h)
          }}
        >
          <PinIcon />
        </button>
      </span>
    )
    const tools = opts.prop ? (
      pinTool
    ) : (
      <span className="field-tools">
        {layerOf.has(h) && !calc && (
          <button
            // fuori dal Tab: Tab passa da un campo al successivo, il mouse li usa
            tabIndex={-1}
            className={'icon-btn' + (details.has(h) ? ' on' : '')}
            aria-expanded={details.has(h)}
            title={t('cardForm.details')}
            onClick={(e) => {
              // i pulsanti sono dentro l'etichetta: senza questo il clic va al campo
              e.preventDefault()
              onToggleDetails(h)
            }}
          >
            <SlidersIcon />
            {usedProperties(h) > 0 && <span className="field-count">{usedProperties(h)}</span>}
          </button>
        )}
        {layerOf.has(h) && !calc && (
          <button
            // fuori dal Tab: Tab passa da un campo al successivo, il mouse li usa
            tabIndex={-1}
            className={'icon-btn' + (isVisible ? '' : ' off')}
            aria-pressed={!isVisible}
            title={t('cardForm.toggleVisible')}
            onClick={(e) => {
              e.preventDefault()
              // tornando come nel template la cella si svuota
              write(
                visibleColumn,
                !isVisible === (layerOf.get(h)?.visible ?? true)
                  ? ''
                  : boolText(sheet, visibleColumn, !isVisible)
              )
            }}
          >
            {isVisible ? <EyeIcon /> : <EyeOffIcon />}
          </button>
        )}
      </span>
    )
    if (h === TEMPLATE_COLUMN && templateChoices.length) {
      // il template della carta si sceglie tra quelli con le misure del set
      const own = value?.trim() ?? ''
      // le varianti del template del set: miniature della carta con ciascuna
      const family = variants.map((v) => v.name)
      const others = templateChoices.filter((n) => n !== setTemplate && !family.includes(n))
      if (family.length) {
        const chosen = value === null ? null : own || setTemplate || ''
        return (
          <div key={h} className={className + ' variant-field'}>
            <span className="field-label" title={t('cardForm.variantHint')}>
              {t('cardForm.variant')}
            </span>
            <VariantChoice
              variants={variants}
              chosen={chosen}
              column={h}
              onPick={(n) => write(h, n === setTemplate ? '' : n)}
            />
            {(others.length > 0 || (own && !family.includes(own))) && (
              <select
                className={family.includes(own) || !own ? 'from-template' : undefined}
                value={family.includes(own) ? '' : own}
                title={t('cardForm.templateHint')}
                onChange={(e) => write(h, e.target.value)}
              >
                <option value="">{t('cardForm.otherTemplate')}</option>
                {others.map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
                {own && !family.includes(own) && !others.includes(own) && (
                  <option value={own}>{own}</option>
                )}
              </select>
            )}
          </div>
        )
      }
      // il template della singola carta si sceglie dal menu ⋯ della carta; il campo resta in
      // vista quando la carta (o una delle carte scelte) ne ha già uno suo
      if (!own && value !== null) return null
      return (
        <label key={h} className={className} title={t('cardForm.templateHint')}>
          <span className="field-label">{t('cardForm.template')}</span>
          <span className="field-control">
            <select
              data-column={h}
              className={own ? undefined : 'from-template'}
              value={own}
              onChange={(e) => write(h, e.target.value)}
            >
              <option value="">{t('cardForm.setTemplate', { name: setTemplate ?? '' })}</option>
              {templateChoices
                .filter((n) => n !== setTemplate)
                .map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              {own && !templateChoices.includes(own) && <option value={own}>{own}</option>}
            </select>
          </span>
        </label>
      )
    }
    if (calc)
      return (
        <label key={h} className={className} title={t('table.computedHint')}>
          <span className="field-label">ƒ {label}</span>
          <span className="field-control">
            <input {...common} placeholder="" readOnly onChange={undefined} />
          </span>
          {tools}
        </label>
      )
    const control = opts.prop && layer ? propControl(layer, propKey) : null
    if (control?.kind === 'select' || control?.kind === 'number' || control?.kind === 'text') {
      const colorPart = control.kind === 'text' ? colorPartOf(propKey, value ?? '', fallback) : null
      const optionLabel = (v: string): string => {
        const found = control.kind === 'select' && control.options.find(([o]) => o === v)
        return found && found[1] ? t(found[1]) : v
      }
      return (
        <label key={h} className={className}>
          <span className="field-label" title={labelTitle}>
            {label}
          </span>
          <span className="field-control">
            {control.kind === 'select' ? (
              <select
                data-column={h}
                className={value?.trim() ? undefined : 'from-template'}
                value={value ?? ''}
                onChange={(e) => write(h, e.target.value)}
              >
                {/* vuoto: vale il template */}
                <option value="">
                  {t('cardProps.fromTemplate', { value: optionLabel(hint) })}
                </option>
                {control.options.map(([v, key]) => (
                  <option key={v} value={v}>
                    {key ? t(key) : v}
                  </option>
                ))}
              </select>
            ) : (
              <input
                {...common}
                type={control.kind === 'number' ? 'number' : undefined}
                className={control.kind === 'number' ? 'num' : undefined}
                step={control.kind === 'number' ? control.step : undefined}
                title={control.kind === 'text' && control.hint ? t(control.hint) : undefined}
                placeholder={
                  value === null
                    ? t('cardForm.mixed')
                    : hint || (control.kind === 'text' && control.hint ? t(control.hint) : '')
                }
              />
            )}
            {colorPart && (
              <ColorSwatch
                title={t('cardForm.pickColor')}
                value={colorPart.color}
                onChange={(c) => write(h, colorPart.set(c))}
              />
            )}
            {layer?.type === 'image' && propKey === 'crop' && (
              <button
                className="pick-btn"
                disabled={!cropImage(layer)}
                onClick={(e) => {
                  e.preventDefault()
                  setCropping(h)
                }}
              >
                {t('crop.open')}
              </button>
            )}
          </span>
          {tools}
        </label>
      )
    }
    const boolDefault = booleans.has(h)
      ? booleans.get(h)
      : typeof fallback === 'boolean'
        ? fallback
        : undefined
    if (boolDefault !== undefined) {
      const own = value === null ? null : parseBool(value)
      return (
        <label key={h} className={className}>
          <span className="field-label" title={labelTitle}>
            {label}
          </span>
          <span className="field-control">
            <input
              type="checkbox"
              data-column={h}
              className={value?.trim() ? undefined : 'bool-default'}
              title={value?.trim() ? value : t('table.boolDefault')}
              checked={own ?? (value === null ? false : (boolDefault ?? false))}
              ref={(el) => {
                if (el) el.indeterminate = value === null
              }}
              onChange={(e) => write(h, boolText(sheet, h, e.target.checked))}
            />
          </span>
          {tools}
        </label>
      )
    }
    // un livello con l'elenco: si sceglie tra le voci, non si scrive
    const list = !opts.prop && !calc ? lists.get(h) : undefined
    if (list)
      return (
        <label key={h} className={className + ' list-field'}>
          <span className="field-label" title={labelTitle}>
            {label}
          </span>
          <span className="field-control">
            <ListChoice list={list} value={value} column={h} onChange={(v) => write(h, v)} />
          </span>
          {tools}
        </label>
      )
    // contorno, bordo e ombra scritti come testo anche fuori dai dettagli: il colore è la prima parte
    const strokePart =
      dot > 0 && !colors.has(h) ? colorPartOf(propKey, common.value, fallback) : null
    const flow = !opts.prop ? flowOf(h) : null
    const flowFrom = flow && flow.column > 0 ? flow.start + 1 : null
    const flowMore = flow ? (flowMissing[`${h}:${flow.start}`] ?? 0) : 0
    return (
      <label key={h} className={index < 0 && !opts.prop ? className + ' new-field' : className}>
        <span className="field-label" title={labelTitle}>
          {label}
        </span>
        <span className="field-control">
          {flowFrom !== null && (
            <span className="field-note flow-note">
              {t('cardForm.flowFrom', { n: flowFrom })}{' '}
              {onShowRow && (
                <button
                  type="button"
                  className="link-btn"
                  onClick={(e) => {
                    e.preventDefault()
                    onShowRow(flowFrom - 1)
                  }}
                >
                  {t('cardForm.flowGo', { n: flowFrom })}
                </button>
              )}
            </span>
          )}
          {flow && flowMore > 0 && (
            <span className="field-note flow-note warn">
              {t('cardForm.flowMissing', { n: flowMore })}{' '}
              {onAddFlowPages && (
                <button
                  type="button"
                  className="link-btn"
                  onClick={(e) => {
                    e.preventDefault()
                    onAddFlowPages(h, flow.start, flowMore)
                  }}
                >
                  {t('cardForm.flowAdd')}
                </button>
              )}
            </span>
          )}
          {textColumns.has(h) && onWrite && !opts.prop && longText(h) ? (
            <WriteField
              column={h}
              value={common.value}
              placeholder={common.placeholder}
              fields={fields}
              active={writing === h}
              onOpen={() => onWrite(h)}
            />
          ) : textColumns.has(h) ? (
            <>
              <MarkupTextarea
                {...common}
                onKeyDown={(e) => {
                  // ⌘/Ctrl+Invio apre il pannello di scrittura, come la matita
                  if (onWrite && !opts.prop && isOpenKey(e)) {
                    e.preventDefault()
                    onWrite(h)
                  }
                }}
                onFocus={() => setTyping(h)}
                onBlur={() => setTyping((v) => (v === h ? null : v))}
                fields={fields}
                rows={Math.min(8, Math.max(2, common.value.split('\n').length))}
              />
              {onWrite && !opts.prop && (
                <button
                  type="button"
                  className="pick-btn"
                  tabIndex={-1}
                  title={t('cardForm.writeTip')}
                  onClick={(e) => {
                    e.preventDefault()
                    onWrite(h)
                  }}
                >
                  ✎
                </button>
              )}
            </>
          ) : colors.has(h) ? (
            <span className="color-cell">
              <input
                {...common}
                placeholder={value === null ? common.placeholder : (colors.get(h) ?? '')}
              />
              <ColorSwatch
                title={t('cardForm.pickColor')}
                // senza valore nella cella il selettore parte dal colore del template
                value={common.value.trim() || colors.get(h) || ''}
                onChange={(v) => write(h, v)}
              />
            </span>
          ) : strokePart ? (
            <span className="color-cell">
              <input {...common} />
              <ColorSwatch
                title={t('cardForm.pickColor')}
                value={strokePart.color}
                onChange={(c) => write(h, strokePart.set(c))}
              />
            </span>
          ) : imageColumns.has(h) ? (
            <>
              <input
                {...common}
                onKeyDown={(e) => {
                  // ⌘/Ctrl+Invio apre la scelta delle immagini, come il pulsante
                  if (isOpenKey(e)) {
                    e.preventDefault()
                    setPicking(h)
                  }
                }}
                onDragOver={(e) => {
                  if (dragHasFiles(e)) e.preventDefault()
                }}
                onDrop={async (e) => {
                  if (!dragHasFiles(e)) return
                  e.preventDefault()
                  const [name] = await importDropped(e)
                  if (name) write(h, name)
                }}
              />
              <button
                className="pick-btn"
                tabIndex={-1}
                title={t('cardForm.pickImageTip')}
                onClick={(e) => {
                  e.preventDefault()
                  setPicking(h)
                }}
              >
                <ImageIcon />
              </button>
              {/* un livello che nel template mostra un componente: si sceglie anche la carta */}
              {cards &&
                (() => {
                  const l = layerOf.get(h)
                  return l?.type === 'image' && isCardSource(l.src)
                })() && (
                  <button
                    className="pick-btn"
                    tabIndex={-1}
                    title={t('editor.pickComponent')}
                    onClick={(e) => {
                      e.preventDefault()
                      setPickingCard(h)
                    }}
                  >
                    <SetsIcon />
                  </button>
                )}
            </>
          ) : (
            <input {...common} />
          )}
        </span>
        {tools}
      </label>
    )
  }

  return (
    <div className="card-form" ref={boxRef}>
      <h3>
        {multi
          ? t('cardForm.multiTitle', { what: words.count(targets.length) })
          : t('cardForm.title', { what: words.title, n: row + 1 })}
      </h3>
      {multi && <p className="muted small">{t('cardForm.multiHint')}</p>}
      {/* il template della carta è sempre a portata di mano, anche senza la colonna nel foglio */}
      {templateChoices.some((n) => n !== setTemplate) &&
        field(TEMPLATE_COLUMN, { index: sheet.headers.indexOf(TEMPLATE_COLUMN), calc: false })}
      {columns
        .filter(
          (c) =>
            !inDetails(c.header) &&
            !(c.header === TEMPLATE_COLUMN && templateChoices.some((n) => n !== setTemplate)) &&
            // una pagina non ha copie: si esporta una volta, nell'ordine delle righe
            !(c.header === copiesCol && kindOf(template) === 'page')
        )
        .map(({ header: h, index, computed: calc }) => (
          <Fragment key={h}>
            {field(h, { index, calc })}
            {layerOf.has(h) &&
              (() => {
                // con i dettagli aperti tutte le proprietà; chiusi, solo quelle fissate
                const all = propertiesOf(h)
                const list = details.has(h) ? all : all.filter((p) => pinned.has(p))
                if (!list.length) return null
                return (
                  <div className={details.has(h) ? 'field-details' : 'field-details pinned'}>
                    {list.map((p) =>
                      field(p, { index: sheet.headers.indexOf(p), calc: false, prop: true })
                    )}
                  </div>
                )
              })()}
          </Fragment>
        ))}
      {cropping !== null &&
        (() => {
          const l = layerOf.get(baseOf(cropping))
          const url = l?.type === 'image' ? cropImage(l) : null
          if (!l || l.type !== 'image' || !url) return null
          const own = valueOf(cropping)?.trim()
          return (
            <CropDialog
              url={url}
              value={own ? (parseCrop(own) ?? null) : l.crop}
              frame={{ w: l.w, h: l.h }}
              onApply={(c) => {
                // senza ritaglio: "none" se il template ne ha uno, altrimenti la cella vuota
                write(cropping, c ? cropText(c) : l.crop ? 'none' : '')
                setCropping(null)
              }}
              onClose={() => setCropping(null)}
            />
          )
        })()}
      {pickingCard !== null && cards && (
        <InsertCardDialog
          pick={(valueOf(pickingCard) ?? '').trim().replace(/^card:/i, '')}
          bare
          sets={cards.sets}
          templates={cards.templates}
          project={cards.project ?? ''}
          onInsert={(ref) => {
            const h = pickingCard
            setPickingCard(null)
            // la misura la dà il riquadro del livello
            write(h, `card:${ref.replace(/([?&])width=[^&]*&?/i, '$1').replace(/[?&]$/, '')}`)
          }}
          onClose={() => setPickingCard(null)}
        />
      )}
      {picking !== null && (
        <AssetPicker
          value={valueOf(picking) ?? ''}
          extras="variables"
          onPick={(name) => write(picking, name)}
          onComponent={
            cards
              ? () => {
                  setPicking(null)
                  setPickingCard(picking)
                }
              : undefined
          }
          onClose={() => setPicking(null)}
        />
      )}
    </div>
  )
}

/** Proprietà comuni a tutti i livelli: nei dettagli vengono dopo quelle del tipo */
const COMMON_KEYS = [
  'opacity',
  'x',
  'y',
  'w',
  'h',
  'rotation',
  'anchor',
  'blend',
  'shadow',
  'innerShadow',
  'bevel'
]

export default CardForm

/** ⌘/Ctrl+Invio in un campo: apre il pannello di scrittura o la scelta delle immagini */
function isOpenKey(e: React.KeyboardEvent): boolean {
  return e.key === 'Enter' && (e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey
}
