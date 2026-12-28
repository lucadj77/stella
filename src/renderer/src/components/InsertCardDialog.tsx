import { copiesColumn, isCopiesName } from '../../../shared/model/copies'
import type { ProjectMeta } from '../../../shared/model/system'
import { Fragment, useMemo, useRef, useState } from 'react'
import NumInput from './NumInput'
import { useUndo } from './useUndo'
import type { LoadedSet } from '../../../shared/project'
import { isDrawn, type Layer, type Side, type Template } from '../../../shared/model/template'
import { bindRow } from '../../../shared/model/bind'
import { systemOfSet } from '../../../shared/model/system'
import {
  anatomySource,
  cardRefSource,
  findCard,
  parseDocument,
  isMessage,
  parseCardRef,
  anatomyCardSource,
  calloutFace,
  gridContent,
  layerBounds,
  type Anatomy,
  type CardRef
} from '../../../shared/model/document'
import { BLOCK_FONT, BLOCK_LABELS, BLOCK_WIDTH, WRAP_WIDTH } from '../../../shared/model/setup'
import { gridSize } from '../../../shared/model/grid'
import { Dialog } from '../editor/dialogs'
import { useI18n } from '../i18n/context'
import CardSvg from '../render/CardSvg'
import AnatomyCanvas from './AnatomyCanvas'
import BlockCodeField from './BlockCodeField'
import { useBindContext } from '../render/assets'
import Segmented from './Segmented'
import WrapField, { type WrapSide } from './WrapField'
import CaptionField from './CaptionField'
import InlineField from './InlineField'
import { parseInlineHeight } from '../../../shared/model/docInline'
import FormattedField, { TextFormatBar } from './TextFormatBar'
import { rowLetters } from '../../../shared/model/rowLetters'

/**
 * Chiave dell'etichetta di un livello: con fronte e retro lo stesso nome può stare su entrambi;
 * un elemento di una griglia ha un'etichetta per ogni casella indicata (oltre la prima, #n)
 */
const labelKey = (face: Side, layer: string, cell = 1): string =>
  `${face}:${layer}${cell > 1 ? `#${cell}` : ''}`

/** Le etichette di un livello, con la casella di ciascuna, nell'ordine in cui sono state scritte */
function labelsOf(
  labels: Map<string, string>,
  face: Side,
  layer: string
): { key: string; cell: number }[] {
  const base = labelKey(face, layer)
  return [...labels.keys()].flatMap((key) =>
    key === base
      ? [{ key, cell: 1 }]
      : key.startsWith(`${base}#`) && /^\d+$/.test(key.slice(base.length + 1))
        ? [{ key, cell: Number(key.slice(base.length + 1)) }]
        : []
  )
}

/** Carte mostrate al massimo nella griglia: con un set grande si cerca per nome */
const MAX_SHOWN = 60

/**
 * Nomi dei livelli disegnati, anche dentro i gruppi e le griglie, con la profondità; `cells` è
 * il numero di caselle per gli elementi del contenuto di una griglia
 */
function layerNames(
  layers: Layer[],
  depth = 0,
  cells = 0
): { name: string; depth: number; cells: number }[] {
  return layers.filter(isDrawn).flatMap((l) => {
    const content = l.type === 'grid' ? gridContent(l) : null
    const size = l.type === 'grid' ? gridSize(l) : null
    return [
      { name: l.name, depth, cells },
      ...(l.type === 'group' ? layerNames(l.children, depth + 1, cells) : []),
      // il contenuto delle caselle: l'etichetta indica l'elemento in una casella scelta
      ...(content && size ? layerNames([content], depth + 1, size.rows * size.columns) : [])
    ]
  })
}

/**
 * Sceglie una carta del progetto e scrive nel documento il riferimento ![nome](card:…), senza
 * doverne ricordare la sintassi. Con `anatomy` scrive invece l'anatomia della carta: si
 * scelgono i livelli da spiegare e il testo delle etichette. Con `pick` sceglie soltanto la carta
 * (per lo schema del tavolo) e restituisce il riferimento senza card:.
 */
export default function InsertCardDialog({
  sets,
  templates,
  project,
  anatomy,
  initial,
  pick,
  edit,
  multiple = false,
  bare = false,
  pageWidth = 174,
  pageFont = (11 * 0.88 * 25.4) / 72,
  pageFamily,
  onInsert,
  onClose
}: {
  sets: LoadedSet[]
  templates: Template[]
  project: string | ProjectMeta
  anatomy?: boolean
  /** L'anatomia da modificare */
  initial?: Anatomy
  /** Sceglie solo la carta: il riferimento scritto ora, o '' per una nuova */
  pick?: string
  /** Il componente del documento da modificare, come è scritto: ![didascalia](card:…) */
  edit?: { alt: string; src: string }
  /**
   * Con pick: si scelgono più carte dello stesso set (Maiuscolo e ⌘/Ctrl + clic, «Tutte»);
   * onInsert riceve i riferimenti separati da virgole
   */
  multiple?: boolean
  /** Con pick: senza larghezza e senza il riferimento scritto, come per la copertina */
  bare?: boolean
  /**
   * Larghezza del testo della pagina e corpo di base delle etichette, in mm, come nel documento:
   * l'anatomia nella finestra è disposta come nel regolamento, solo più grande o più piccola
   */
  pageWidth?: number
  pageFont?: number
  /** Famiglia di caratteri del documento: le etichette vanno a capo come nella pagina */
  pageFamily?: string
  /**
   * Il testo da inserire: ![didascalia](card:…) o il blocco ```anatomy; `inline` se la carta va
   * al cursore, in linea con il testo
   */
  onInsert(text: string, inline?: boolean): void
  onClose(): void
}): React.JSX.Element {
  const { t } = useI18n()
  // la carta dell'anatomia da modificare, se si trova ancora
  const start = (() => {
    const card = initial?.card ?? edit?.src ?? pick
    if (!card) return null
    const ref = parseCardRef(anatomyCardSource(card))
    if (isMessage(ref)) return null
    const found = findCard(ref, sets)
    return isMessage(found) ? null : { ref, set: found.set.name, row: found.row }
  })()
  const [setName, setSetName] = useState(start?.set ?? '')
  const bindCtx = useBindContext()
  const { usable, set, template, cards } = useMemo(() => {
    const usable = sets.filter((s) => s.data?.rows.length)
    const set = usable.find((s) => s.name === setName) ?? usable[0]
    const template = set && templates.find((x) => x.name === set.template)
    const info = set ? systemOfSet(project, set) : null
    const cards =
      set?.data && template && info
        ? set.data.rows.map((row, i) =>
            bindRow(set.data!.headers, row, template, templates, {
              ...bindCtx,
              system: { ...info, number: i + 1 }
            })
          )
        : []
    return { usable, set, template, cards }
  }, [sets, setName, templates, bindCtx, project])
  const headers = (set?.data?.headers ?? []).filter(
    (h) => h && !isCopiesName(h) && h !== copiesColumn(set) && !h.includes('.')
  )

  const [query, setQuery] = useState('')
  /** Con multiple: le righe scelte, nell'ordine del set */
  const [picked, setPicked] = useState<number[]>(() => (start ? [start.row] : [0]))
  const [row, setRow] = useState(start?.row ?? 0)
  // di base si cerca la carta per il campo del nome: il riferimento regge se le righe cambiano ordine
  const defaultKey =
    (template?.labelField && headers.includes(template.labelField)
      ? template.labelField
      : headers[0]) ?? ''
  const [keyChoice, setKey] = useState<string | null>(start ? (start.ref.field ?? '') : null)
  const key =
    keyChoice !== null && (keyChoice === '' || headers.includes(keyChoice)) ? keyChoice : defaultKey
  const [side, setSide] = useState<Side>(start?.ref.side ?? 'front')
  /** Anatomia con fronte e retro affiancati */
  const [both, setBoth] = useState(initial?.both ?? false)
  const [width, setWidth] = useState(start?.ref.width ? String(start.ref.width) : '')
  /** Larghezza massima dell'anatomia nel documento e corpo delle etichette, in % (width: e font:) */
  const [blockWidth, setBlockWidth] = useState(String(Math.round((initial?.width ?? 1) * 100)))
  const [blockFont, setBlockFont] = useState(String(Math.round((initial?.font ?? 1) * 100)))
  /** Larghezza delle etichette in mm (labels:); vuoto = quella di base */
  const [blockLabels, setBlockLabels] = useState(initial?.labels ? String(initial.labels) : '')
  /** Etichette dell'anatomia per faccia e livello (labelKey); un livello senza voce non si spiega */
  const [labels, setLabels] = useState<Map<string, string>>(
    () =>
      new Map(
        initial?.callouts.map((c) => [
          labelKey(calloutFace(initial, c, start?.ref.side ?? 'front'), c.layer, c.cell),
          c.label
        ]) ?? []
      )
  )
  /** Il cursore nel campo di un'etichetta appena aggiunta (clic sulla carta o spunta) */
  const focusLabel = (key: string): void => {
    // dopo che il campo è comparso
    setTimeout(() => {
      const box = document.querySelector(`[data-label-key="${CSS.escape(key)}"]`)
      const el = box?.querySelector('textarea')
      if (!el) return
      el.scrollIntoView({ block: 'nearest' })
      el.focus()
      el.select()
    }, 0)
  }
  /** Punti spostati delle etichette (at), per labelKey */
  const [points, setPoints] = useState<Map<string, { x: number; y: number }>>(
    () =>
      new Map(
        initial?.callouts.flatMap((c) =>
          c.at
            ? [
                [
                  labelKey(calloutFace(initial, c, start?.ref.side ?? 'front'), c.layer, c.cell),
                  c.at
                ]
              ]
            : []
        ) ?? []
      )
  )
  /** Altezze scelte delle etichette (label N%), per labelKey */
  const [heights, setHeights] = useState<Map<string, number>>(
    () =>
      new Map(
        initial?.callouts.flatMap((c) =>
          c.labelY !== undefined
            ? [
                [
                  labelKey(calloutFace(initial, c, start?.ref.side ?? 'front'), c.layer, c.cell),
                  c.labelY
                ] as [string, number]
              ]
            : []
        ) ?? []
      )
  )
  /** Lato scelto delle etichette (left/right), per labelKey */
  const [sides, setSides] = useState<Map<string, 'left' | 'right'>>(
    () =>
      new Map(
        initial?.callouts.flatMap((c) =>
          c.side
            ? [
                [
                  labelKey(calloutFace(initial, c, start?.ref.side ?? 'front'), c.layer, c.cell),
                  c.side
                ] as [string, 'left' | 'right']
              ]
            : []
        ) ?? []
      )
  )
  const [caption, setCaption] = useState<string | null>(
    initial ? initial.caption : edit ? edit.alt : null
  )
  /** Didascalia sopra il disegno invece che sotto */
  const [captionTop, setCaptionTop] = useState(
    initial?.captionTop ?? start?.ref.captionTop ?? false
  )
  /** Testo che scorre accanto, con la carta o l'anatomia a sinistra o a destra */
  /** La carta va in linea con il testo, alta quanto `inlineHeight` (vuota: come un'icona) */
  const [inline, setInline] = useState(false)
  const [inlineHeight, setInlineHeight] = useState('')
  const [wrap, setWrapSide] = useState<WrapSide>((initial ? initial.wrap : start?.ref.wrap) ?? null)
  // un'anatomia a tutta riga non lascia posto al testo: si parte da metà
  const setWrap = (w: WrapSide): void => {
    setWrapSide(w)
    if (w && anatomy && Number(blockWidth) >= 100) setBlockWidth('50')
  }
  useUndo(
    [
      setName,
      row,
      keyChoice,
      side,
      both,
      width,
      labels,
      caption,
      captionTop,
      points,
      heights,
      sides
    ],
    (s) => {
      setSetName(s[0])
      setRow(s[1])
      setKey(s[2])
      setSide(s[3])
      setBoth(s[4])
      setWidth(s[5])
      setLabels(s[6])
      setCaption(s[7])
      setCaptionTop(s[8])
      setPoints(s[9])
      setHeights(s[10])
      setSides(s[11])
    }
  )
  /** L'ultima etichetta dell'anatomia in cui si è scritto: la barra di formattazione agisce lì */
  const labelField = useRef<HTMLTextAreaElement | null>(null)

  const shown = cards
    .map((c, i) => ({ c, i }))
    .filter(({ c }) => !query.trim() || c.label.toLowerCase().includes(query.trim().toLowerCase()))
  const current = cards[row] ? row : 0
  const col = set?.data?.headers.indexOf(key) ?? -1
  const value = col >= 0 ? (set?.data?.rows[current]?.[col] ?? '').trim() : ''
  const repeated =
    col >= 0 &&
    value !== '' &&
    (set?.data?.rows.filter((r) => (r[col] ?? '').trim() === value).length ?? 0) > 1
  // per campo solo se il valore c'è e distingue la carta; altrimenti per numero
  const byField = key !== '' && value !== '' && !repeated
  const ref: CardRef | null = set
    ? {
        set: set.name,
        ...(byField ? { field: key, value } : { row: current + 1 }),
        side: anatomy && both ? 'front' : side,
        ...(Number(width) > 0 ? { width: Number(width) } : {}),
        // l'allineamento non ha un campo qui: un componente modificato tiene quello di prima
        ...(edit && start?.ref.align ? { align: start.ref.align } : {}),
        ...(!anatomy && pick === undefined && !inline && captionTop ? { captionTop: true } : {}),
        ...(!anatomy && pick === undefined && !inline && wrap ? { wrap } : {}),
        ...(!anatomy && pick === undefined && inline && parseInlineHeight(inlineHeight)
          ? { height: parseInlineHeight(inlineHeight)! }
          : {})
      }
    : null
  /** Il riferimento di una carta del set, come `ref` per quella scelta */
  const refFor = (i: number): string => {
    if (!set) return ''
    const v = col >= 0 ? (set.data?.rows[i]?.[col] ?? '').trim() : ''
    const unique =
      v !== '' && (set.data?.rows.filter((r) => (r[col] ?? '').trim() === v).length ?? 0) === 1
    return cardRefSource({
      set: set.name,
      ...(key !== '' && unique ? { field: key, value: v } : { row: i + 1 }),
      side
    }).replace(/^card:/i, '')
  }
  const many = multiple && pick !== undefined
  const chosenRows = many ? picked.filter((i) => cards[i]).sort((a, b) => a - b) : []
  const alt = caption ?? cards[current]?.label ?? ''
  /** Le facce di cui si spiegano i livelli, ciascuna con i suoi */
  const faces: { face: Side; layers: ReturnType<typeof layerNames> }[] = template
    ? (anatomy && both ? (['front', 'back'] as Side[]) : [side]).map((face) => ({
        face,
        layers: layerNames(face === 'front' ? template.front : template.back)
      }))
    : []
  /** L'elemento più piccolo della faccia che contiene il punto (mm): nome, casella e riquadro */
  const layerAtPoint = (
    face: Side,
    x: number,
    y: number
  ): { name: string; cell: number; b: { x: number; y: number; w: number; h: number } } | null => {
    if (!template) return null
    const list = face === 'front' ? template.front : template.back
    let best: {
      name: string
      cell: number
      b: { x: number; y: number; w: number; h: number }
    } | null = null
    for (const l of layerNames(list)) {
      for (let cell = 1; cell <= Math.max(1, l.cells); cell++) {
        const b = layerBounds(list, l.name, cell)
        if (!b || b.w <= 0 || b.h <= 0) continue
        if (x < b.x || y < b.y || x > b.x + b.w || y > b.y + b.h) continue
        if (!best || b.w * b.h < best.b.w * best.b.h) best = { name: l.name, cell, b }
      }
    }
    return best
  }
  const text = !ref
    ? ''
    : pick !== undefined
      ? cardRefSource(ref).replace(/^card:/i, '')
      : anatomy
        ? anatomySource(
            cardRefSource(ref),
            faces.flatMap(({ face, layers }) =>
              layers.flatMap((l) =>
                labelsOf(labels, face, l.name).map(({ key, cell }) => ({
                  layer: l.name,
                  label: labels.get(key)!.trim() || l.name,
                  face,
                  side: sides.get(key),
                  ...(points.has(key) ? { at: points.get(key) } : {}),
                  ...(heights.has(key) ? { labelY: heights.get(key) } : {}),
                  ...(cell > 1 ? { cell } : {})
                }))
              )
            ),
            both,
            {
              width: percent(blockWidth, BLOCK_WIDTH),
              font: percent(blockFont, BLOCK_FONT),
              labels: millimeters(blockLabels, BLOCK_LABELS),
              caption: caption ?? '',
              captionTop,
              wrap
            }
          )
        : `![${alt.replace(/[[\]]/g, '')}](${cardRefSource(ref)})`

  /** Il codice ```anatomy scritto a mano: rimette la finestra come dice; false se non si capisce */
  const applyCode = (code: string): boolean => {
    const a = parseDocument(code.trim())[0]
    if (a?.kind !== 'anatomy' || a.bad.length) return false
    const r = parseCardRef(anatomyCardSource(a.card))
    if (isMessage(r)) return false
    const found = findCard(r, sets)
    if (isMessage(found)) return false
    const face = r.side ?? 'front'
    const map = <V,>(value: (c: Anatomy['callouts'][number]) => V | undefined): Map<string, V> =>
      new Map(
        a.callouts.flatMap((c) => {
          const v = value(c)
          return v === undefined ? [] : [[labelKey(calloutFace(a, c, face), c.layer, c.cell), v]]
        })
      )
    setSetName(found.set.name)
    setRow(found.row)
    setKey(r.field ?? '')
    setSide(face)
    setBoth(a.both)
    setWidth(r.width ? String(r.width) : '')
    setBlockWidth(String(Math.round((a.width ?? 1) * 100)))
    setBlockFont(String(Math.round((a.font ?? 1) * 100)))
    setLabels(map((c) => c.label))
    setPoints(map((c) => c.at))
    setHeights(map((c) => c.labelY))
    setSides(map((c) => c.side))
    setCaption(a.caption)
    setCaptionTop(a.captionTop)
    setWrapSide(a.wrap ?? null)
    return true
  }

  // l'anatomia come uscirà nel documento, aggiornata mentre si scelgono livelli ed etichette
  const block = anatomy && text ? parseDocument(text)[0] : undefined
  const preview = block?.kind === 'anatomy' ? block : undefined

  const [enlarged, setEnlarged] = useState(false)
  /** La chiave dell'etichetta `index` dell'anatomia mostrata */
  const keyOf = (index: number): string | null => {
    const c = preview?.callouts[index]
    return preview && c ? labelKey(calloutFace(preview, c, side), c.layer, c.cell) : null
  }
  /** L'anatomia da modificare sul disegno, grande `unit` pixel per mm */
  const canvas = (unit: number): React.JSX.Element | null =>
    preview ? (
      <div style={{ fontFamily: pageFamily, display: 'contents' }}>
        <AnatomyCanvas
          anatomy={preview}
          sets={sets}
          templates={templates}
          project={project}
          unit={unit}
          maxWidth={pageWidth * (preview.width ?? (preview.wrap ? WRAP_WIDTH : 1))}
          font={pageFont * (preview.font ?? 1)}
          layerAt={(face, x, y) => layerAtPoint(face, x, y)?.b ?? null}
          onPickLayer={(face, x, y) => {
            const hit = layerAtPoint(face, x, y)
            if (!hit) return
            const key = labelKey(face, hit.name, hit.cell)
            if (!labels.has(key)) setLabels(new Map(labels).set(key, hit.name))
            focusLabel(key)
          }}
          onMovePoint={(index, at) => {
            const key = keyOf(index)
            if (!key) return
            setPoints((m) => {
              const next = new Map(m)
              if (at) next.set(key, at)
              else next.delete(key)
              return next
            })
          }}
          onMoveLabel={(index, y) => {
            const key = keyOf(index)
            if (!key) return
            setHeights((m) => {
              const next = new Map(m)
              if (y !== undefined) next.set(key, y)
              else next.delete(key)
              return next
            })
          }}
          onLabel={(index, text) => {
            const key = keyOf(index)
            if (key) setLabels((m) => new Map(m).set(key, text))
          }}
        />
      </div>
    ) : null

  const choose = set && (
    <div className="dialog-row">
      <label>
        {t('documents.set')}
        <select
          value={set.name}
          onChange={(e) => {
            setSetName(e.target.value)
            setRow(0)
            setPicked([0])
            setKey(null)
            if (!anatomy) setCaption(null)
          }}
        >
          {usable.map((s) => (
            <option key={s.name}>{s.name}</option>
          ))}
        </select>
      </label>
      <label className="grow">
        {t('documents.search')}
        <input
          autoFocus
          value={query}
          placeholder={t('documents.searchHint')}
          onChange={(e) => setQuery(e.target.value)}
        />
      </label>
    </div>
  )
  const grid = (
    <div className="insert-card-grid">
      {shown.slice(0, MAX_SHOWN).map(({ c, i }) => (
        <button
          key={i}
          className={(many ? picked.includes(i) : i === current) ? 'active' : ''}
          title={c.label}
          onClick={(e) => {
            if (many && (e.metaKey || e.ctrlKey))
              setPicked((p) => (p.includes(i) ? p.filter((x) => x !== i) : [...p, i]))
            else if (many && e.shiftKey) {
              // l'intervallo tra l'ultima scelta e questa, nell'ordine in cui si vedono
              const order = shown.map((x) => x.i)
              const a = order.indexOf(current)
              const b = order.indexOf(i)
              const range = a < 0 ? [i] : order.slice(Math.min(a, b), Math.max(a, b) + 1)
              setPicked((p) => [...new Set([...p, ...range])])
            } else setPicked([i])
            setRow(i)
            setCaption(null)
          }}
        >
          <CardSvg template={c.template} side={side} scale={80 / c.template.width} />
          <span>{c.label || rowLetters(i)}</span>
        </button>
      ))}
      {shown.length > MAX_SHOWN && (
        <p className="muted small">{t('documents.more', { n: shown.length - MAX_SHOWN })}</p>
      )}
    </div>
  )
  const manyBar = many && (
    <div className="dialog-row">
      <button onClick={() => setPicked(shown.map((x) => x.i).slice(0, 60))}>
        {t('documents.pickAll')}
      </button>
      <span className="muted small grow">{t('documents.pickManyHint')}</span>
    </div>
  )
  const options = (
    <>
      <div className="dialog-row card-side-row">
        <label className="card-side-field">
          {t('documents.side')}
          {anatomy ? (
            <Segmented<Side | 'both'>
              value={both ? 'both' : side}
              options={[
                ['front', t('documents.front')],
                ['back', t('documents.back')],
                ['both', t('documents.bothSides')]
              ]}
              onChange={(v) => {
                setBoth(v === 'both')
                if (v !== 'both') setSide(v)
              }}
            />
          ) : (
            <Segmented<Side>
              value={side}
              options={[
                ['front', t('documents.front')],
                ['back', t('documents.back')]
              ]}
              onChange={setSide}
            />
          )}
        </label>
        {!bare && (
          <label>
            {t('documents.width')}
            <NumInput
              allowEmpty
              className="num"
              min={5}
              value={width}
              placeholder={template ? String(template.width) : ''}
              onChange={(e) => setWidth(e.target.value)}
            />
          </label>
        )}
        <label className="grow">
          {t('documents.findBy')}
          <select value={key} onChange={(e) => setKey(e.target.value)}>
            <option value="">{t('documents.byNumber')}</option>
            {headers.map((h) => (
              <option key={h} value={h}>
                {h}
              </option>
            ))}
          </select>
        </label>
      </div>
      {anatomy && (
        <div className="dialog-row" title={t('documents.blockSizeHint')}>
          <label>
            {t('documents.blockWidth')}
            <NumInput
              allowEmpty
              className="num"
              min={10}
              max={100}
              value={blockWidth}
              onChange={(e) => setBlockWidth(e.target.value)}
            />
          </label>
          <label>
            {t('documents.blockFont')}
            <NumInput
              allowEmpty
              className="num"
              min={30}
              max={300}
              value={blockFont}
              onChange={(e) => setBlockFont(e.target.value)}
            />
          </label>
          <label title={t('documents.anatomyLabelsHint')}>
            {t('documents.anatomyLabels')}
            <NumInput
              allowEmpty
              className="num"
              min={BLOCK_LABELS.min}
              max={BLOCK_LABELS.max}
              value={blockLabels}
              placeholder="42"
              onChange={(e) => setBlockLabels(e.target.value)}
            />
          </label>
        </div>
      )}
      {anatomy && (
        <div className="dialog-row">
          <WrapField value={wrap} onChange={setWrap} />
        </div>
      )}
      {anatomy && (
        <CaptionField
          value={caption ?? ''}
          top={captionTop}
          onChange={setCaption}
          onTop={setCaptionTop}
        />
      )}
      {key !== '' && !byField && (
        <p className="muted small">
          {t(repeated ? 'documents.repeatedValue' : 'documents.emptyValue', { field: key })}
        </p>
      )}
    </>
  )
  const layerList = (
    <div className="anatomy-layers">
      <p className="muted small">{t('documents.anatomyHint')}</p>
      {labels.size > 0 && <TextFormatBar editor={labelField} />}
      {faces.map(({ face, layers }) => (
        <Fragment key={face}>
          {faces.length > 1 && (
            <h4>{t(face === 'front' ? 'documents.front' : 'documents.back')}</h4>
          )}
          {layers.map((l) => {
            const k = labelKey(face, l.name)
            const own = labelsOf(labels, face, l.name)
            const field = (key: string): React.JSX.Element => (
              <span data-label-key={key} className="anatomy-label-field">
                <FormattedField
                  singleLine
                  value={labels.get(key) ?? ''}
                  placeholder={t('documents.anatomyLabel')}
                  onFocus={(el) => {
                    labelField.current = el
                  }}
                  onChange={(v) => setLabels(new Map(labels).set(key, v))}
                />
                {/* il lato dell'etichetta: di base quello più vicino alla sua parte */}
                <Segmented<'auto' | 'left' | 'right'>
                  value={sides.get(key) ?? 'auto'}
                  options={[
                    ['left', '←', t('documents.anatomySideLeft')],
                    ['auto', t('documents.anatomySideAuto'), t('documents.anatomySideAutoHint')],
                    ['right', '→', t('documents.anatomySideRight')]
                  ]}
                  onChange={(v) => {
                    const next = new Map(sides)
                    if (v === 'auto') next.delete(key)
                    else next.set(key, v)
                    setSides(next)
                  }}
                />
              </span>
            )
            /** Sposta l'etichetta su un'altra casella, al suo posto nell'ordine */
            const moveTo = (key: string, cell: number): void => {
              const to = labelKey(face, l.name, cell)
              if (to === key || labels.has(to)) return
              setLabels(new Map([...labels].map(([k2, v]) => [k2 === key ? to : k2, v])))
            }
            return (
              <div key={k} className="anatomy-layer" style={{ paddingLeft: l.depth * 14 }}>
                <label>
                  <input
                    type="checkbox"
                    checked={own.length > 0}
                    onChange={(e) => {
                      const next = new Map(labels)
                      if (e.target.checked) next.set(k, l.name)
                      else own.forEach((o) => next.delete(o.key))
                      setLabels(next)
                      if (e.target.checked) focusLabel(k)
                    }}
                  />
                  {l.name}
                </label>
                {own.length > 0 && l.cells === 0 && field(k)}
                {own.length > 0 && l.cells > 0 && (
                  <div className="anatomy-cells">
                    {own.map(({ key, cell }) => (
                      <div key={key} className="anatomy-cell">
                        <label title={t('documents.anatomyCellHint', { n: l.cells })}>
                          {t('documents.anatomyCell')}
                          <NumInput
                            className="num"
                            min={1}
                            max={l.cells}
                            value={String(cell)}
                            onChange={(e) => {
                              const n = Number(e.target.value)
                              if (Number.isInteger(n) && n >= 1 && n <= l.cells) moveTo(key, n)
                            }}
                          />
                        </label>
                        {field(key)}
                        {own.length > 1 && (
                          <button
                            type="button"
                            className="icon-btn"
                            title={t('documents.anatomyCellRemove')}
                            onClick={() => {
                              const next = new Map(labels)
                              next.delete(key)
                              setLabels(next)
                            }}
                          >
                            ×
                          </button>
                        )}
                      </div>
                    ))}
                    {own.length < l.cells && (
                      <button
                        type="button"
                        className="link"
                        onClick={() => {
                          let n = 1
                          while (own.some((o) => o.cell === n)) n++
                          setLabels(new Map(labels).set(labelKey(face, l.name, n), l.name))
                        }}
                      >
                        {t('documents.anatomyCellAdd')}
                      </button>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </Fragment>
      ))}
    </div>
  )

  return (
    <Dialog
      title={t(
        pick !== undefined
          ? 'documents.pickCard'
          : edit
            ? 'documents.editCard'
            : anatomy
              ? initial
                ? 'documents.editAnatomy'
                : 'documents.insertAnatomy'
              : 'documents.insertCard'
      )}
      onClose={onClose}
      videos={anatomy ? 'anatomy' : 'insertCard'}
    >
      <div className={anatomy ? 'dialog-form insert-card anatomy-mode' : 'dialog-form insert-card'}>
        {!set ? (
          <p className="muted">{t('documents.noCards')}</p>
        ) : anatomy ? (
          // l'anatomia ha due colonne: a sinistra la carta da scegliere, a destra la carta scelta
          // con i livelli da spiegare; ciascuna scorre per conto suo e la finestra sta nello schermo
          <>
            <div className="anatomy-columns">
              <div className="anatomy-pick">
                {choose}
                {grid}
                {options}
              </div>
              <div className="anatomy-detail">
                {preview && (
                  <div className="anatomy-card">
                    {canvas(4.5)}
                    <button
                      type="button"
                      className="anatomy-enlarge"
                      title={t('documents.anatomy.enlargeHint')}
                      onClick={() => setEnlarged(true)}
                    >
                      ⤢ {t('documents.anatomy.enlarge')}
                    </button>
                  </div>
                )}
                {layerList}
              </div>
            </div>
            <BlockCodeField value={text} onApply={applyCode} />
            {enlarged && preview && (
              <Dialog
                title={t('documents.anatomy.enlarged')}
                onClose={() => setEnlarged(false)}
                videos="anatomy"
              >
                <div className="anatomy-big">
                  <p className="muted small">{t('documents.anatomy.bigHint')}</p>
                  <div className="anatomy-card">{canvas(8)}</div>
                  <div className="dialog-buttons">
                    <button className="primary" onClick={() => setEnlarged(false)}>
                      {t('dialog.close')}
                    </button>
                  </div>
                </div>
              </Dialog>
            )}
          </>
        ) : (
          <>
            {choose}
            {manyBar}
            {grid}
            {options}
            {pick !== undefined ? null : (
              <>
                {!edit && (
                  <InlineField
                    inline={inline}
                    height={inlineHeight}
                    onInline={setInline}
                    onHeight={setInlineHeight}
                  />
                )}
                {!inline && (
                  <>
                    <CaptionField
                      value={alt}
                      top={captionTop}
                      onChange={setCaption}
                      onTop={setCaptionTop}
                    />
                    <div className="dialog-row">
                      <WrapField value={wrap} onChange={setWrap} />
                    </div>
                  </>
                )}
              </>
            )}
            {!bare && <code className="insert-card-code">{text}</code>}
          </>
        )}
        <div className="dialog-buttons">
          <button onClick={onClose}>{t('dialog.cancel')}</button>
          <button
            className="primary"
            disabled={many ? !chosenRows.length : !text || (anatomy && !labels.size)}
            onClick={() => onInsert(many ? chosenRows.map(refFor).join(',') : text, inline)}
          >
            {many
              ? t('documents.addCards', { n: chosenRows.length })
              : t(
                  pick !== undefined
                    ? 'documents.pick'
                    : edit
                      ? 'documents.saveCard'
                      : initial
                        ? 'documents.saveAnatomy'
                        : 'documents.insert'
                )}
          </button>
        </div>
      </div>
    </Dialog>
  )
}

/** Un campo in % come frazione dentro i limiti, o null se è vuoto o fuori */
/** Misura in mm scritta in un campo; null se vuota o fuori dai limiti */
function millimeters(text: string, lim: { min: number; max: number }): number | null {
  const n = Number(text.replace(',', '.'))
  return text.trim() !== '' && n >= lim.min && n <= lim.max ? n : null
}

function percent(text: string, lim: { min: number; max: number }): number | null {
  const n = Number(text.replace(',', '.')) / 100
  return text.trim() !== '' && n >= lim.min && n <= lim.max ? n : null
}
