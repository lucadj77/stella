// L'immagine di presentazione: i componenti del gioco su un piano, come in una foto dall'alto.
// Si parte da una posa fatta da Stella (i soli componenti, o la disposizione di un tavolo di
// gioco) e si sistema a mano; del tavolo restano i pezzi, non le aree né i comandi.
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import type { LoadedProject } from '../../../shared/project'
import type { ProjectMeta } from '../../../shared/model/system'
import { isPageSet } from '../../../shared/model/template'
import { messageFromError, type Message } from '../../../shared/messages'
import {
  componentsItems,
  frameScene,
  PROMO_FORMATS,
  SURFACE_COLOR,
  tableItems,
  type PromoFormat,
  type PromoItem,
  type PromoScene,
  type PromoSurface
} from '../../../shared/promo'
import { SEAT_COLORS, type TableState } from '../../../shared/table'
import { backRows } from '../../../shared/tableFilter'
import { Dialog } from '../editor/dialogs'
import { useI18n } from '../i18n/context'
import { useBindContext } from '../render/assets'
import FaceBitmapBaker from '../table/FaceBitmapBaker'
import { faceBitmapsFor, type BakedFace } from '../table/faceBitmaps'
import { layoutTable, startTable, tableSources } from '../table/start'
import { drawScene, UNDER_STEP } from './draw'
import { paintSurface, shadowOf } from './surface'

type Mode = 'components' | 'table' | 'position'

interface Options {
  mode: Mode
  table: string
  players: number
  perSet: number
  seed: number
  format: PromoFormat
  surface: PromoSurface
  color: string
  shadow: number
  width: number
}

interface Saved extends Options {
  size: { width: number; height: number }
  items: PromoItem[]
}

const SURFACES: PromoSurface[] = ['wood', 'felt', 'slate', 'paper', 'plain']
const WIDTHS = [1600, 2400, 3840]

const storeKey = (project: LoadedProject): string => `stella.promo.${project.file.name}`

function readSaved(project: LoadedProject): Saved | null {
  try {
    const v = JSON.parse(localStorage.getItem(storeKey(project)) ?? 'null') as Saved | null
    if (!v || !Array.isArray(v.items) || !v.size) return null
    // i pezzi di set che non ci sono più, o di righe tolte, si lasciano cadere
    const items = v.items.filter((it) => {
      const set = project.sets.find((s) => s.name === it.card?.set)
      return !!set?.data && it.card.row >= 1 && it.card.row <= set.data.rows.length
    })
    return items.length ? { ...v, items } : null
  } catch {
    return null
  }
}

export default function PromoDialog({
  project,
  position,
  onClose
}: {
  project: LoadedProject
  /** Aperta dal tavolo di gioco: la disposizione che si vede in quel momento */
  position?: TableState
  onClose(): void
}): React.JSX.Element {
  const { t } = useI18n()
  const { sets, templates } = project
  const meta = useMemo<ProjectMeta>(
    () => ({
      name: project.file.name,
      ...(project.file.author ? { author: project.file.author } : {}),
      ...(project.file.version ? { version: project.file.version } : {})
    }),
    [project.file.name, project.file.author, project.file.version]
  )
  // le stesse immagini delle facce che usa il tavolo di gioco (si veda useTableView): se il tavolo
  // le ha già disegnate, qui sono pronte
  const bindCtx = useBindContext()
  const store = useMemo(() => {
    const s = faceBitmapsFor([
      sets,
      templates,
      meta.name,
      meta.author,
      meta.version,
      project.fonts,
      bindCtx.assets,
      bindCtx.styles,
      bindCtx.variables,
      bindCtx.hasFont,
      bindCtx.localization,
      JSON.stringify(bindCtx.numbers ?? null)
    ])
    const backs = new Map<string, number[]>()
    for (const st of sets)
      backs.set(
        st.name,
        backRows(
          st.data,
          templates.find((x) => x.name === st.template)
        )
      )
    s.backs = backs
    return s
  }, [sets, templates, meta, project.fonts, bindCtx])
  const waiting = useSyncExternalStore(store.subscribe, store.next)
  // le facce arrivano una alla volta: ognuna ridisegna l'anteprima
  const [, setTick] = useState(0)
  useEffect(() => store.subscribe(() => setTick((n) => n + 1)), [store])

  const tables = useMemo(
    () =>
      tableSources(project.documents ?? [], project.tables ?? []).filter((s) => s.kind === 'table'),
    [project.documents, project.tables]
  )
  const shown = useMemo(
    () => sets.filter((s) => s.data?.rows.length && !isPageSet(s, templates)),
    [sets, templates]
  )

  /** La posa fatta da Stella per queste scelte */
  const compose = (o: Options): { size: { width: number; height: number }; items: PromoItem[] } => {
    const ratio = PROMO_FORMATS[o.format]
    let items: PromoItem[] = []
    if (o.mode === 'position' && position) items = tableItems(position, o.seed)
    else if (o.mode === 'table') {
      const source = tables.find((s) => s.doc === o.table) ?? tables[0]
      if (source?.kind === 'table') {
        const layout = layoutTable(
          source.schema,
          o.players,
          sets,
          templates,
          (n) => t('table.seat', { n: n + 1 }),
          (n) => SEAT_COLORS[n % SEAT_COLORS.length],
          project.file.variables
        )
        items = tableItems(startTable(layout, sets, o.seed), o.seed)
      }
    } else items = componentsItems(sets, templates, { perSet: o.perSet, seed: o.seed, ratio })
    const f = frameScene(items, ratio)
    return { size: { width: f.width, height: f.height }, items: f.items }
  }

  const [start] = useState(() => {
    const saved = position ? null : readSaved(project)
    if (saved) return saved
    const first = tables[0]
    const o: Options = {
      mode: position ? 'position' : 'components',
      table: first?.doc ?? '',
      players:
        first?.kind === 'table'
          ? Math.max(first.schema.players.min, Math.min(2, first.schema.players.max))
          : 2,
      perSet: 4,
      seed: 1,
      format: 'wide',
      surface: 'wood',
      color: SURFACE_COLOR.wood,
      shadow: 0.6,
      width: 2400
    }
    return { ...o, ...compose(o) }
  })
  const [opt, setOpt] = useState<Options>(start)
  const [size, setSize] = useState(start.size)
  const [items, setItems] = useState<PromoItem[]>(start.items)
  const [selected, setSelected] = useState<string | null>(null)
  const [addFrom, setAddFrom] = useState('')
  const [saved, setSaved] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<Message | null>(null)

  // la disposizione resta per la prossima volta (non quella presa dal tavolo aperto)
  useEffect(() => {
    if (position) return
    try {
      localStorage.setItem(
        storeKey(project),
        JSON.stringify({ ...opt, size, items } satisfies Saved)
      )
    } catch {
      // senza memoria locale la disposizione non si ricorda: non è un errore da mostrare
    }
  }, [opt, size, items, position, project])

  /** Cambia una scelta; quelle che decidono la posa la rifanno */
  const change = (patch: Partial<Options>, redo = false): void => {
    const next = { ...opt, ...patch }
    setOpt(next)
    setSaved(null)
    setCopied(false)
    if (redo) {
      const c = compose(next)
      setSize(c.size)
      setItems(c.items)
      setSelected(null)
    }
  }
  const reframe = (format = opt.format): void => {
    const f = frameScene(items, PROMO_FORMATS[format])
    setSize({ width: f.width, height: f.height })
    setItems(f.items)
  }
  const edit = (id: string, fn: (it: PromoItem) => PromoItem): void => {
    setItems((list) => list.map((it) => (it.id === id ? fn(it) : it)))
    setSaved(null)
    setCopied(false)
  }
  const current = items.find((it) => it.id === selected) ?? null
  const freeId = (): string => {
    let n = items.length + 1
    while (items.some((it) => it.id === `m${n}`)) n++
    return `m${n}`
  }
  const act = {
    turn: (by: number) =>
      current &&
      edit(current.id, (it) => ({ ...it, rotate: (((it.rotate + by) % 360) + 360) % 360 })),
    flip: () => current && edit(current.id, (it) => ({ ...it, faceUp: !it.faceUp })),
    front: () => current && setItems((l) => [...l.filter((it) => it.id !== current.id), current]),
    back: () => current && setItems((l) => [current, ...l.filter((it) => it.id !== current.id)]),
    copy: () => {
      if (!current) return
      const id = freeId()
      setItems((l) => [...l, { ...current, id, x: current.x + 8, y: current.y + 8 }])
      setSelected(id)
    },
    remove: () => {
      if (!current) return
      setItems((l) => l.filter((it) => it.id !== current.id))
      setSelected(null)
    }
  }
  const add = (): void => {
    const set = shown.find((s) => s.name === (addFrom || shown[0]?.name))
    const tpl = set && templates.find((x) => x.name === set.template)
    if (!set?.data || !tpl) return
    // la prima riga del set che nell'immagine non c'è ancora; se ci sono tutte, di nuovo la prima
    const used = new Set(items.filter((it) => it.card.set === set.name).map((it) => it.card.row))
    let row = 1
    while (row <= set.data.rows.length && used.has(row)) row++
    if (row > set.data.rows.length) row = 1
    const id = freeId()
    setItems((l) => [
      ...l,
      {
        id,
        card: { set: set.name, row },
        faceUp: true,
        x: size.width / 2,
        y: size.height / 2,
        w: tpl.width,
        h: tpl.height,
        rotate: 0
      }
    ])
    setSelected(id)
  }

  // le facce che servono: si chiedono al negozio delle immagini, che le disegna una alla volta
  const keys = useMemo(
    () => [...new Set(items.map((it) => store.keyOf(it.card, it.faceUp)))],
    [items, store]
  )
  useEffect(() => {
    for (const k of keys) store.want(k)
  }, [keys, store])
  const faceOf = (it: PromoItem): BakedFace | null =>
    store.get(store.keyOf(it.card, it.faceUp)) ?? null
  const ready = !waiting && items.length > 0

  // il piano dell'anteprima: lo stesso dell'immagine salvata, a una misura da schermo
  const ground = useMemo(() => {
    const w = 1400
    const canvas = document.createElement('canvas')
    canvas.width = w
    canvas.height = Math.round((w * size.height) / size.width)
    const ctx = canvas.getContext('2d')
    if (!ctx) return ''
    paintSurface(ctx, canvas.width, canvas.height, opt.surface, opt.color, w / size.width, opt.seed)
    return canvas.toDataURL('image/jpeg', 0.9)
  }, [size.width, size.height, opt.surface, opt.color, opt.seed])

  const svg = useRef<SVGSVGElement>(null)
  const drag = useRef<{ id: string; dx: number; dy: number } | null>(null)
  const point = (e: React.PointerEvent): { x: number; y: number } => {
    const el = svg.current
    const m = el?.getScreenCTM()
    if (!el || !m) return { x: 0, y: 0 }
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse())
    return { x: p.x, y: p.y }
  }
  const down = (e: React.PointerEvent, it: PromoItem): void => {
    e.stopPropagation()
    const p = point(e)
    drag.current = { id: it.id, dx: it.x - p.x, dy: it.y - p.y }
    setSelected(it.id)
    svg.current?.setPointerCapture(e.pointerId)
  }
  const move = (e: React.PointerEvent): void => {
    const d = drag.current
    if (!d) return
    const p = point(e)
    edit(d.id, (it) => ({ ...it, x: p.x + d.dx, y: p.y + d.dy }))
  }
  const up = (): void => {
    drag.current = null
  }
  const key = (e: React.KeyboardEvent): void => {
    if (!current) return
    const k = e.key.toLowerCase()
    if (k === 'q') act.turn(-15)
    else if (k === 'e') act.turn(15)
    else if (k === 'f') act.flip()
    else if (k === 'delete' || k === 'backspace') act.remove()
    else return
    e.preventDefault()
    e.stopPropagation()
  }

  const scene: PromoScene = {
    width: size.width,
    height: size.height,
    surface: opt.surface,
    color: opt.color,
    shadow: opt.shadow,
    items
  }
  const picture = async (): Promise<Blob> => {
    const canvas = await drawScene(scene, faceOf, opt.width, opt.seed)
    const blob = await new Promise<Blob | null>((ok) => canvas.toBlob(ok, 'image/png'))
    if (!blob) throw new Error('png')
    return blob
  }
  const run = async (what: 'save' | 'copy'): Promise<void> => {
    setBusy(true)
    setError(null)
    try {
      const blob = await picture()
      if (what === 'save') {
        setSaved(await window.api.savePromoImage(new Uint8Array(await blob.arrayBuffer())))
      } else {
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })])
        setCopied(true)
      }
    } catch (e) {
      setError(messageFromError(e))
    } finally {
      setBusy(false)
    }
  }

  const tableSource = tables.find((s) => s.doc === opt.table) ?? tables[0]
  const seats = tableSource?.kind === 'table' ? tableSource.schema.players : { min: 1, max: 4 }
  const height = Math.round((opt.width * size.height) / size.width)

  return (
    <Dialog title={t('promo.title')} onClose={onClose}>
      <div className="promo-dialog">
        <div className="promo-side dialog-form">
          <p className="muted small">{t('promo.intro')}</p>
          {position ? (
            <p className="small">{t('promo.mode.position')}</p>
          ) : (
            <label>
              {t('promo.mode')}
              <select
                data-promo="mode"
                value={opt.mode}
                onChange={(e) => change({ mode: e.target.value as Mode }, true)}
              >
                <option value="components">{t('promo.mode.components')}</option>
                <option value="table" disabled={!tables.length}>
                  {t('promo.mode.table')}
                </option>
              </select>
            </label>
          )}
          {opt.mode === 'table' && tables.length > 0 && (
            <>
              <label>
                {t('promo.table')}
                <select
                  data-promo="table"
                  value={tableSource?.doc ?? ''}
                  onChange={(e) => change({ table: e.target.value }, true)}
                >
                  {tables.map((s) => (
                    <option key={s.doc} value={s.doc}>
                      {s.doc}
                    </option>
                  ))}
                </select>
              </label>
              {seats.max > seats.min && (
                <label>
                  {t('promo.players')}
                  <select
                    value={Math.max(seats.min, Math.min(seats.max, opt.players))}
                    onChange={(e) => change({ players: Number(e.target.value) }, true)}
                  >
                    {Array.from({ length: seats.max - seats.min + 1 }, (_, i) => seats.min + i).map(
                      (n) => (
                        <option key={n} value={n}>
                          {n}
                        </option>
                      )
                    )}
                  </select>
                </label>
              )}
            </>
          )}
          {opt.mode === 'components' && (
            <label>
              {t('promo.perSet')}
              <input
                type="number"
                min={1}
                max={9}
                value={opt.perSet}
                onChange={(e) =>
                  change({ perSet: Math.max(1, Math.min(9, Number(e.target.value) || 1)) }, true)
                }
              />
            </label>
          )}
          <button data-promo="shuffle" onClick={() => change({ seed: opt.seed + 1 }, true)}>
            {t('promo.shuffle')}
          </button>
          <label>
            {t('promo.format')}
            <select
              data-promo="format"
              value={opt.format}
              onChange={(e) => {
                const format = e.target.value as PromoFormat
                change({ format })
                reframe(format)
              }}
            >
              <option value="wide">{t('promo.format.wide')}</option>
              <option value="square">{t('promo.format.square')}</option>
              <option value="tall">{t('promo.format.tall')}</option>
            </select>
          </label>
          <label>
            {t('promo.surface')}
            <select
              data-promo="surface"
              value={opt.surface}
              onChange={(e) => {
                const surface = e.target.value as PromoSurface
                change({ surface, color: SURFACE_COLOR[surface] })
              }}
            >
              {SURFACES.map((s) => (
                <option key={s} value={s}>
                  {t(`promo.surface.${s}`)}
                </option>
              ))}
            </select>
          </label>
          <label className="promo-inline">
            {t('promo.color')}
            <input
              type="color"
              value={opt.color}
              onChange={(e) => change({ color: e.target.value })}
            />
          </label>
          <label>
            {t('promo.shadow')}
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={opt.shadow}
              onChange={(e) => change({ shadow: Number(e.target.value) })}
            />
          </label>
          {shown.length > 0 && (
            <label>
              {t('promo.add')}
              <span className="promo-add">
                <select
                  value={addFrom || shown[0].name}
                  onChange={(e) => setAddFrom(e.target.value)}
                >
                  {shown.map((s) => (
                    <option key={s.name} value={s.name}>
                      {s.name}
                    </option>
                  ))}
                </select>
                <button data-promo="add" onClick={add}>
                  {t('promo.addButton')}
                </button>
              </span>
            </label>
          )}
          <button title={t('promo.reframeHint')} onClick={() => reframe()}>
            {t('promo.reframe')}
          </button>
        </div>
        <div className="promo-main">
          {items.length === 0 ? (
            <p className="promo-empty muted">
              {opt.mode === 'table' ? t('promo.emptyTable') : t('promo.empty')}
            </p>
          ) : (
            <svg
              ref={svg}
              className="promo-preview"
              data-ready={ready ? 'yes' : 'no'}
              viewBox={`0 0 ${size.width} ${size.height}`}
              style={{ aspectRatio: `${size.width} / ${size.height}` }}
              tabIndex={0}
              onPointerDown={() => setSelected(null)}
              onPointerMove={move}
              onPointerUp={up}
              onPointerCancel={up}
              onKeyDown={key}
            >
              <defs>
                {[20, 60, 200].map((s) => {
                  const sh = shadowOf(opt.shadow, s)
                  return (
                    <filter
                      key={s}
                      id={`promo-shadow-${s}`}
                      x="-30%"
                      y="-30%"
                      width="160%"
                      height="160%"
                    >
                      <feDropShadow
                        dx={sh.d}
                        dy={sh.d}
                        stdDeviation={sh.blur / 2}
                        floodColor="#000"
                        floodOpacity={sh.alpha}
                      />
                    </filter>
                  )
                })}
              </defs>
              <image
                href={ground}
                x={0}
                y={0}
                width={size.width}
                height={size.height}
                preserveAspectRatio="none"
              />
              {items.map((it) => {
                const f = faceOf(it)
                const big = Math.max(it.w, it.h)
                const filter = `url(#promo-shadow-${big <= 30 ? 20 : big < 60 ? 60 : 200})`
                const face = (k: number): React.JSX.Element =>
                  f ? (
                    <image
                      key={k}
                      href={f.url}
                      x={-it.w / 2 - f.m + k * UNDER_STEP}
                      y={-it.h / 2 - f.m + k * UNDER_STEP}
                      width={it.w + 2 * f.m}
                      height={it.h + 2 * f.m}
                      preserveAspectRatio="none"
                    />
                  ) : (
                    <rect
                      key={k}
                      className="promo-wait"
                      x={-it.w / 2 + k * UNDER_STEP}
                      y={-it.h / 2 + k * UNDER_STEP}
                      width={it.w}
                      height={it.h}
                      rx={Math.min(3, it.w / 8)}
                    />
                  )
                return (
                  <g
                    key={it.id}
                    data-promo-item={`${it.card.set}:${it.card.row}`}
                    className={it.id === selected ? 'promo-item selected' : 'promo-item'}
                    transform={`translate(${it.x} ${it.y})`}
                    filter={opt.shadow ? filter : undefined}
                    onPointerDown={(e) => down(e, it)}
                  >
                    <g transform={`rotate(${it.rotate})`}>
                      {Array.from({ length: (it.under ?? 0) + 1 }, (_, i) =>
                        face((it.under ?? 0) - i)
                      )}
                      {it.id === selected && (
                        <rect
                          className="promo-outline"
                          x={-it.w / 2 - 1}
                          y={-it.h / 2 - 1}
                          width={it.w + 2}
                          height={it.h + 2}
                          rx={2}
                        />
                      )}
                    </g>
                  </g>
                )
              })}
            </svg>
          )}
          <div className="promo-piece">
            {current ? (
              <>
                <button title="Q" onClick={() => act.turn(-15)}>
                  ⟲ {t('promo.piece.left')}
                </button>
                <button title="E" onClick={() => act.turn(15)}>
                  ⟳ {t('promo.piece.right')}
                </button>
                <button title="F" data-promo="flip" onClick={act.flip}>
                  {t('promo.piece.flip')}
                </button>
                <button onClick={act.front}>{t('promo.piece.front')}</button>
                <button onClick={act.back}>{t('promo.piece.back')}</button>
                <button onClick={act.copy}>{t('promo.piece.copy')}</button>
                <button data-promo="remove" onClick={act.remove}>
                  {t('promo.piece.remove')}
                </button>
              </>
            ) : (
              <span className="muted small">{t('promo.pieceHint')}</span>
            )}
          </div>
          <div className="promo-out">
            <label className="promo-inline">
              {t('promo.width')}
              <select value={opt.width} onChange={(e) => change({ width: Number(e.target.value) })}>
                {WIDTHS.map((w) => (
                  <option key={w} value={w}>
                    {t('promo.pixels', { w, h: Math.round((w * size.height) / size.width) })}
                  </option>
                ))}
              </select>
            </label>
            <button disabled={!ready || busy} onClick={() => void run('copy')}>
              {copied ? t('promo.copied') : t('promo.copy')}
            </button>
            <button
              className="primary"
              data-promo="save"
              disabled={!ready || busy}
              onClick={() => void run('save')}
            >
              {t('promo.save')}
            </button>
          </div>
          {waiting && items.length > 0 && <p className="muted small">{t('promo.waiting')}</p>}
          {saved && (
            <p className="small promo-saved" data-size={`${opt.width}x${height}`}>
              {t('promo.saved', { file: saved })}{' '}
              <button className="link-button" onClick={() => void window.api.showFolder(saved)}>
                {t('promo.show')}
              </button>
            </p>
          )}
          {error && <p className="playtest-bad">✗ {t(error)}</p>}
        </div>
      </div>
      <FaceBitmapBaker
        store={store}
        sets={sets}
        templates={templates}
        project={meta}
        fonts={project.fonts}
      />
    </Dialog>
  )
}
