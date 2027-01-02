// Le scelte del blocco «Contenuto della scatola»: quali set, in che ordine e con che parole,
// elenco o figure, quanto è largo e se il testo gli scorre accanto.
import NumInput from './NumInput'
import AssetPicker from './AssetPicker'
import { useContext, useMemo, useState } from 'react'
import type { LoadedSet } from '../../../shared/project'
import {
  PICTURES_AUTO,
  PICTURE_HEIGHT,
  PICTURE_SIZE,
  FACES_DEFAULT,
  ITEM_COLOR,
  ITEM_KINDS,
  ITEM_SIZE,
  boxContents,
  itemKey,
  overlapOf,
  parseContents,
  type ContentsItem,
  type ContentsOptions,
  type FacesSpec,
  type ItemKind
} from '../../../shared/model/boxContents'
import { resolveAsset } from '../../../shared/model/assets'
import { AssetsContext, assetUrl } from '../render/assets'
import ItemArt from '../render/ItemArt'
import { PIECE_COLORS } from '../../../shared/table'
import type { Template } from '../../../shared/model/template'
import { Dialog } from '../editor/dialogs'
import { useI18n } from '../i18n/context'

/** Una riga della finestra: un set del progetto, o un materiale del blocco (`item`) */
interface Line {
  /** Il nome del set; per i materiali una chiave della finestra */
  set: string
  item?: ContentsItem
  count: number
  kind: string
  rows: number
  shown: boolean
  label: string
  picture: number
  /** Le facce da mostrare (solo set) */
  faces: FacesSpec
  /** Il template del set ha un retro */
  hasBack: boolean
  /** Lo zoom della figura, in percentuale */
  zoom: number
}

/** Le scelte delle facce nella finestra, nell'ordine del menu */
const FACE_CHOICES = ['front', 'back', 'side', 'overlap'] as const
const faceChoice = (f: FacesSpec): (typeof FACE_CHOICES)[number] =>
  f.show === 'both' ? (f.overlap ? 'overlap' : 'side') : f.show

/** Le figure dei materiali nella finestra: alte 30 px, o larghe 30 px se sono più larghe che alte */
const itemThumb = (kind: ItemKind): number => {
  const [w, h] = ITEM_SIZE[kind]
  return w >= h ? 30 : (30 * w) / h
}

export default function ContentsDialog({
  initial,
  sets,
  templates,
  onSave,
  onClose
}: {
  initial: ContentsOptions
  sets: LoadedSet[]
  templates: Template[]
  onSave(options: ContentsOptions): void
  onClose(): void
}): React.JSX.Element {
  const { t } = useI18n()
  const assets = useContext(AssetsContext)
  /** Le voci come sarebbero senza nascondere nulla, nell'ordine scelto */
  const all = useMemo(
    () =>
      boxContents(sets, templates, {
        ...parseContents([]).options,
        order: initial.order,
        // anche i materiali a zero restano nella finestra, per poterli rimettere
        items: initial.items.map((it) => ({ ...it, count: Math.max(1, it.count) }))
      }),
    [sets, templates, initial.order, initial.items]
  )
  /** Il set ha un template con il retro */
  const hasBack = (name: string): boolean => {
    const tpl = templates.find((x) => x.name === sets.find((s) => s.name === name)?.template)
    return !!tpl?.back?.length
  }
  /** Le chiavi nuove dei materiali aggiunti, che non si ripetono */
  const [next, setNext] = useState(initial.items.length + 1)
  const [adding, setAdding] = useState(false)
  const [picking, setPicking] = useState<number | null>(null)
  const [lines, setLines] = useState<Line[]>(() =>
    all.map((e) => {
      // un materiale torna com'è scritto, anche con zero pezzi
      const item = e.item ? initial.items[Number(e.set.slice(1)) - 1] : undefined
      return {
        set: e.set,
        ...(item ? { item } : {}),
        count: item ? item.count : e.count,
        kind: e.kind,
        rows: sets.find((s) => s.name === e.set)?.data?.rows.length ?? 1,
        shown: !initial.hide.includes(e.set),
        label: item ? item.label : (initial.labels[e.set] ?? ''),
        picture: initial.picture[e.set] ?? 1,
        faces: initial.faces[e.set] ?? FACES_DEFAULT,
        hasBack: hasBack(e.set),
        zoom: Math.round(((item ? item.zoom : initial.zoom[e.set]) ?? 1) * 100)
      }
    })
  )
  /** Il nome di base di un materiale, con la forma per uno e per tanti */
  const itemName = (kind: ItemKind): string => {
    // nel dizionario «uno|tanti»: nel blocco diventa {uno|tanti}, che segue il numero
    const v = t(`docContents.item.${kind}` as 'docContents.item.cube')
    return v.includes('|') ? `{${v}}` : v
  }
  const addItem = (kind: ItemKind): void => {
    const key = `@new${next}`
    setNext((n) => n + 1)
    setAdding(false)
    setLines((l) => [
      ...l,
      {
        set: key,
        item: { count: 1, kind, label: kind === 'other' ? '' : itemName(kind), colors: [] },
        count: 1,
        kind: 'token',
        rows: 1,
        shown: true,
        label: kind === 'other' ? '' : itemName(kind),
        picture: 1,
        faces: FACES_DEFAULT,
        hasBack: false,
        zoom: 100
      }
    ])
  }
  const editItem = (i: number, c: Partial<ContentsItem>): void =>
    setLines((l) => l.map((x, k) => (k === i && x.item ? { ...x, item: { ...x.item, ...c } } : x)))
  /** Quante figure mostra un materiale: i colori si allungano con la tavolozza dei pezzi */
  const setFigures = (i: number, n: number): void =>
    setLines((l) =>
      l.map((x, k) => {
        if (k !== i || !x.item) return x
        // senza colori scelti le figure prendono la tavolozza dei pezzi: rosso, blu, verde…
        const base = x.item.colors
        const colors = n <= 1 ? base.slice(0, 1) : base.slice(0, n)
        // le figure nuove prendono i colori della tavolozza non ancora usati
        while (colors.length < n && n > 1)
          colors.push(
            PIECE_COLORS.find((c) => !colors.includes(c)) ??
              PIECE_COLORS[colors.length % PIECE_COLORS.length]
          )
        return {
          ...x,
          item: {
            ...x.item,
            colors: n <= 1 && colors[0] === ITEM_COLOR[x.item.kind] ? [] : colors
          }
        }
      })
    )
  const setColor = (i: number, j: number, c: string): void =>
    setLines((l) =>
      l.map((x, k) => {
        if (k !== i || !x.item) return x
        const colors = x.item.colors.length ? [...x.item.colors] : [ITEM_COLOR[x.item.kind]]
        colors[j] = c
        return { ...x, item: { ...x.item, colors } }
      })
    )
  const remove = (i: number): void => setLines((l) => l.filter((_, k) => k !== i))
  const imageUrl = (src?: string): string | null => {
    if (!src) return null
    const r = resolveAsset(src, assets ?? [])
    return r.ok ? assetUrl(r.path) : null
  }
  const [pictures, setPictures] = useState(initial.pictures !== 0)
  const [size, setSize] = useState(initial.pictures > 0 ? String(initial.pictures) : '')
  const [same, setSame] = useState(initial.same)
  const [captionsWrap, setCaptionsWrap] = useState(initial.captionsWrap)
  const [textSize, setTextSize] = useState(String(Math.round(initial.textSize * 100)))
  const [sizes, setSizes] = useState(initial.sizes)
  const [width, setWidth] = useState(initial.width ? String(Math.round(initial.width * 100)) : '')
  const [wrap, setWrap] = useState(initial.wrap ?? '')

  const edit = (i: number, c: Partial<Line>): void =>
    setLines((l) => l.map((x, k) => (k === i ? { ...x, ...c } : x)))
  const move = (i: number, by: number): void =>
    setLines((l) => {
      const j = i + by
      if (j < 0 || j >= l.length) return l
      const next = [...l]
      ;[next[i], next[j]] = [next[j], next[i]]
      return next
    })
  /** «carte Personaggi»: il tipo davanti al nome, dove il testo non è ancora stato scritto */
  const addKinds = (): void =>
    setLines((l) =>
      l.map((x) =>
        x.label.trim() || x.item
          ? x
          : {
              ...x,
              // un set di facce è un dado: «1 dado», non «6 facce»
              label: `${t(
                x.kind === 'die'
                  ? x.count === 1
                    ? 'docContents.die.one'
                    : 'docContents.die.many'
                  : (`kind.${x.kind}.${x.count === 1 ? 'one' : 'many'}` as 'kind.card.one')
              )} ${x.set}`
            }
      )
    )

  const save = (): void => {
    // i materiali prendono il numero nell'ordine della finestra: #1, #2…
    let k = 0
    const keyed = lines.map((l) => (l.item ? { ...l, key: itemKey(k++) } : { ...l, key: l.set }))
    const items: ContentsItem[] = keyed
      .filter((l) => l.item)
      .map((l) => {
        const it = l.item!
        const label = l.label.trim() || itemName(it.kind)
        const plain = it.colors.length === 1 && it.colors[0] === ITEM_COLOR[it.kind]
        return {
          count: Math.max(0, Math.round(l.count)),
          kind: it.kind,
          label,
          colors: it.kind === 'other' || plain ? [] : it.colors,
          ...(l.zoom !== 100 ? { zoom: l.zoom / 100 } : {}),
          ...(it.kind === 'other' && it.image ? { image: it.image } : {})
        }
      })
    const names = keyed.map((l) => l.key)
    const setLinesOnly = keyed.filter((l) => !l.item)
    // l'ordine di base: i set come nel progetto, poi i materiali come sono scritti
    const natural = [
      ...sets.filter((s) => setLinesOnly.some((l) => l.set === s.name)).map((s) => s.name),
      ...items.map((_, i) => itemKey(i))
    ]
    const isNatural =
      all.filter((e) => !e.item).length === setLinesOnly.length &&
      natural.length === names.length &&
      natural.every((s, i) => s === names[i])
    const n = Number(size.replace(',', '.'))
    const w = Number(width.replace(',', '.'))
    onSave({
      hide: setLinesOnly.filter((l) => !l.shown).map((l) => l.set),
      labels: Object.fromEntries(
        setLinesOnly.filter((l) => l.label.trim()).map((l) => [l.set, l.label.trim()])
      ),
      sizes,
      pictures: !pictures ? 0 : n >= 8 ? Math.min(180, n) : PICTURES_AUTO,
      same: pictures && same,
      picture: pictures
        ? Object.fromEntries(
            setLinesOnly.filter((l) => l.picture > 1).map((l) => [l.set, l.picture])
          )
        : initial.picture,
      // l'ordine si scrive solo se non è quello di base
      order: isNatural ? [] : names,
      width: w >= 10 && w < 100 ? w / 100 : null,
      wrap: wrap === 'left' || wrap === 'right' ? wrap : null,
      captionsWrap: pictures && captionsWrap,
      textSize: Math.min(3, Math.max(0.3, Number(textSize.replace(',', '.')) / 100 || 1)),
      items,
      faces: pictures
        ? Object.fromEntries(
            setLinesOnly
              .filter((l) => l.hasBack && l.faces.show !== 'front')
              .map((l) => [l.set, l.faces])
          )
        : initial.faces,
      zoom: pictures
        ? Object.fromEntries(
            setLinesOnly.filter((l) => l.zoom !== 100).map((l) => [l.set, l.zoom / 100])
          )
        : initial.zoom
    })
  }

  return (
    <Dialog title={t('docContents.title')} onClose={onClose}>
      <div className="dialog-form contents-dialog">
        {!lines.length && <p className="muted">{t('docContents.emptyDialog')}</p>}
        {lines.length > 0 && (
          <>
            <p className="muted small">{t('docContents.linesHint')}</p>
            <div className="contents-lines">
              {lines.map((l, i) => (
                <div key={l.set} className="contents-entry" data-entry={l.set}>
                  <div className={l.shown ? 'contents-line' : 'contents-line off'} data-set={l.set}>
                    <button
                      title={t('docContents.up')}
                      disabled={i === 0}
                      onClick={() => move(i, -1)}
                    >
                      ↑
                    </button>
                    <button
                      title={t('docContents.down')}
                      disabled={i === lines.length - 1}
                      onClick={() => move(i, 1)}
                    >
                      ↓
                    </button>
                    {l.item ? (
                      <>
                        <span
                          className="contents-item-art"
                          title={t(`docContents.kind.${l.item.kind}` as 'docContents.kind.cube')}
                        >
                          <ItemArt
                            item={l.item}
                            width={itemThumb(l.item.kind)}
                            unit={1}
                            image={imageUrl(l.item.image)}
                          />
                        </span>
                        <NumInput
                          className="contents-item-count"
                          data-contents="item-count"
                          min={0}
                          value={l.count}
                          title={t('docContents.itemCount')}
                          onChange={(e) =>
                            edit(i, { count: Math.max(0, Math.round(Number(e.target.value)) || 0) })
                          }
                        />
                      </>
                    ) : (
                      <>
                        <input
                          type="checkbox"
                          title={t('docContents.show')}
                          checked={l.shown}
                          onChange={(e) => edit(i, { shown: e.target.checked })}
                        />
                        <span className="contents-count">{l.count}</span>
                      </>
                    )}
                    <input
                      className="contents-label"
                      value={l.label}
                      placeholder={
                        l.item
                          ? l.item.kind === 'other'
                            ? t('docContents.otherName')
                            : itemName(l.item.kind)
                          : l.set
                      }
                      title={t(l.item ? 'docContents.itemLabelHint' : 'docContents.labelHint')}
                      onChange={(e) => edit(i, { label: e.target.value })}
                    />
                    {l.item?.kind === 'other' && (
                      <button
                        data-contents="item-image"
                        title={t('docContents.itemImageHint')}
                        onClick={() => setPicking(i)}
                      >
                        {t(l.item.image ? 'docContents.itemImageChange' : 'docContents.itemImage')}
                      </button>
                    )}
                    {l.item && (
                      <button
                        className="contents-remove"
                        data-contents="item-remove"
                        title={t('docContents.itemRemove')}
                        onClick={() => remove(i)}
                      >
                        ✕
                      </button>
                    )}
                  </div>
                  {pictures && l.shown && (
                    <div className="contents-sub">
                      {!l.item && l.rows > 1 && (
                        <label className="contents-row" title={t('docContents.rowHint')}>
                          {t('docContents.row')}
                          <NumInput
                            min={1}
                            max={l.rows}
                            value={l.picture}
                            onChange={(e) =>
                              edit(i, {
                                picture: Math.max(
                                  1,
                                  Math.min(l.rows, Math.round(Number(e.target.value)) || 1)
                                )
                              })
                            }
                          />
                        </label>
                      )}
                      {!l.item && l.hasBack && (
                        <label title={t('docContents.facesHint')}>
                          {t('docContents.faces')}
                          <select
                            data-contents="faces"
                            value={faceChoice(l.faces)}
                            onChange={(e) => {
                              const v = e.target.value as (typeof FACE_CHOICES)[number]
                              edit(i, {
                                faces: {
                                  show: v === 'side' || v === 'overlap' ? 'both' : v,
                                  overlap: v === 'overlap',
                                  top: l.faces.top
                                }
                              })
                            }}
                          >
                            {FACE_CHOICES.map((c) => (
                              <option key={c} value={c}>
                                {t(`docContents.faces.${c}` as 'docContents.faces.front')}
                              </option>
                            ))}
                          </select>
                        </label>
                      )}
                      {!l.item && l.faces.show === 'both' && (
                        <label>
                          {t(l.faces.overlap ? 'docContents.top' : 'docContents.first')}
                          <select
                            data-contents="top"
                            value={l.faces.top}
                            onChange={(e) =>
                              edit(i, {
                                faces: { ...l.faces, top: e.target.value as 'front' | 'back' }
                              })
                            }
                          >
                            <option value="front">{t('docContents.faces.front')}</option>
                            <option value="back">{t('docContents.faces.back')}</option>
                          </select>
                        </label>
                      )}
                      {!l.item && l.faces.show === 'both' && l.faces.overlap && (
                        <label title={t('docContents.offsetHint')}>
                          {t('docContents.offset')}
                          <NumInput
                            data-contents="offset"
                            min={3}
                            max={95}
                            value={Math.round(overlapOf(l.faces).x * 100)}
                            onChange={(e) =>
                              edit(i, {
                                faces: {
                                  ...l.faces,
                                  offset:
                                    Math.max(
                                      3,
                                      Math.min(95, Math.round(Number(e.target.value)) || 32)
                                    ) / 100
                                }
                              })
                            }
                          />
                        </label>
                      )}
                      {l.item && l.item.kind !== 'other' && (
                        <>
                          <label title={t('docContents.figuresHint')}>
                            {t('docContents.figures')}
                            <NumInput
                              data-contents="item-figures"
                              min={1}
                              max={12}
                              value={Math.max(1, l.item.colors.length)}
                              onChange={(e) =>
                                setFigures(
                                  i,
                                  Math.max(1, Math.min(12, Math.round(Number(e.target.value)) || 1))
                                )
                              }
                            />
                          </label>
                          <span className="contents-colors">
                            {(l.item.colors.length ? l.item.colors : [ITEM_COLOR[l.item.kind]]).map(
                              (c, j) => (
                                <input
                                  key={j}
                                  type="color"
                                  data-contents="item-color"
                                  title={t('docContents.itemColor')}
                                  value={c}
                                  onChange={(e) => setColor(i, j, e.target.value)}
                                />
                              )
                            )}
                          </span>
                        </>
                      )}
                      <label title={t('docContents.zoomHint')}>
                        {t('docContents.zoom')}
                        <NumInput
                          data-contents="zoom"
                          min={10}
                          max={400}
                          value={l.zoom}
                          onChange={(e) =>
                            edit(i, {
                              zoom: Math.max(
                                10,
                                Math.min(400, Math.round(Number(e.target.value)) || 100)
                              )
                            })
                          }
                        />
                      </label>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </>
        )}
        <div className="contents-add-row">
          <button
            className="primary"
            data-contents="add"
            title={t('docContents.addHint')}
            onClick={() => setAdding((a) => !a)}
          >
            {t('docContents.add')}
          </button>
          {lines.some((l) => !l.item) && (
            <button data-contents="kinds" title={t('docContents.kindsHint')} onClick={addKinds}>
              {t('docContents.kinds')}
            </button>
          )}
        </div>
        {adding && (
          <div className="contents-add-grid" data-contents="add-grid">
            {ITEM_KINDS.map((kind) => (
              <button key={kind} data-item={kind} onClick={() => addItem(kind)}>
                <span className="contents-item-art">
                  <ItemArt
                    item={{ count: 1, kind, label: '', colors: [] }}
                    width={itemThumb(kind)}
                    unit={1}
                  />
                </span>
                <span>{t(`docContents.kind.${kind}` as 'docContents.kind.cube')}</span>
              </button>
            ))}
          </div>
        )}
        <div className="contents-options">
          <label className="contents-check">
            <input
              type="checkbox"
              data-contents="pictures"
              checked={pictures}
              onChange={(e) => setPictures(e.target.checked)}
            />
            {t('docContents.pictures')}
          </label>
          {pictures && (
            <>
              <label title={t(same ? 'docContents.sizeSameHint' : 'docContents.sizeHint')}>
                {t(same ? 'docContents.sizeSame' : 'docContents.size')}
                <NumInput
                  allowEmpty
                  min={8}
                  max={180}
                  value={size}
                  placeholder={String(same ? PICTURE_HEIGHT : PICTURE_SIZE)}
                  onChange={(e) => setSize(e.target.value)}
                />
              </label>
              <label className="contents-check" title={t('docContents.sameHint')}>
                <input type="checkbox" checked={same} onChange={(e) => setSame(e.target.checked)} />
                {t('docContents.same')}
              </label>
            </>
          )}
          <label className="contents-check">
            <input type="checkbox" checked={sizes} onChange={(e) => setSizes(e.target.checked)} />
            {t('docContents.sizes')}
          </label>
        </div>
        <div className="contents-options">
          <label title={t('docContents.textSizeHint')}>
            {t('docContents.textSize')}
            <NumInput
              data-contents="text-size"
              min={30}
              max={300}
              value={textSize}
              onChange={(e) => setTextSize(e.target.value)}
            />
          </label>
          {pictures && (
            <label className="contents-check" title={t('docContents.captionsWrapHint')}>
              <input
                type="checkbox"
                data-contents="captions-wrap"
                checked={captionsWrap}
                onChange={(e) => setCaptionsWrap(e.target.checked)}
              />
              {t('docContents.captionsWrap')}
            </label>
          )}
        </div>
        <div className="contents-options">
          <label title={t('docContents.widthHint')}>
            {t('docContents.width')}
            <NumInput
              allowEmpty
              data-contents="width"
              min={10}
              max={100}
              value={width}
              placeholder={wrap ? '50' : '100'}
              onChange={(e) => setWidth(e.target.value)}
            />
          </label>
          <label title={t('docContents.wrapHint')}>
            {t('docContents.wrap')}
            <select data-contents="wrap" value={wrap} onChange={(e) => setWrap(e.target.value)}>
              <option value="">{t('docContents.wrap.none')}</option>
              <option value="left">{t('docContents.wrap.left')}</option>
              <option value="right">{t('docContents.wrap.right')}</option>
            </select>
          </label>
        </div>
        {picking !== null && (
          <AssetPicker
            value={lines[picking]?.item?.image ?? ''}
            onPick={(name) => {
              editItem(picking, { image: name })
              setPicking(null)
            }}
            onClose={() => setPicking(null)}
          />
        )}
        <div className="dialog-buttons">
          <span className="spacer" />
          <button onClick={onClose}>{t('dialog.cancel')}</button>
          <button className="primary" data-contents="save" onClick={save}>
            {t('docImage.save')}
          </button>
        </div>
      </div>
    </Dialog>
  )
}
