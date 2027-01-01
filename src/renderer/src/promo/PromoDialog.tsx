// L'immagine di presentazione: i componenti del gioco su un piano, come in una foto dall'alto.
// Si parte da una posa fatta da Stella (i soli componenti, o la disposizione di un tavolo di
// gioco) e si sistema a mano; del tavolo restano i pezzi, non le aree né i comandi.
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import type { LoadedProject } from '../../../shared/project'
import type { ProjectMeta } from '../../../shared/model/system'
import { isPageSet, kindOf, type ComponentKind } from '../../../shared/model/template'
import { messageFromError, type Message } from '../../../shared/messages'
import {
  alignItems,
  frameScene,
  PROMO_AS,
  PROMO_FORMATS,
  sceneBounds,
  SURFACE_COLOR,
  dieCards,
  volumeOf,
  type PromoFormat,
  type PromoAs,
  type PromoItem,
  type PromoMode,
  type PromoOptions,
  type PromoLight,
  type PromoScene,
  type PromoSurface
} from '../../../shared/promo'
import { genericOf, type TableState } from '../../../shared/table'
import { backRows } from '../../../shared/tableFilter'
import type { PromoSaved, SavedPromo } from '../../../shared/materials'
import { useMaterials } from '../app/materials'
import { Dialog } from '../editor/dialogs'
import { useI18n } from '../i18n/context'
import { useBindContext } from '../render/assets'
import FaceBitmapBaker from '../table/FaceBitmapBaker'
import { faceBitmapsFor, type BakedFace } from '../table/faceBitmaps'
import { GenericFace } from '../table/GenericFace'
import { tableSources } from '../table/start'
import { composePromo, withDice } from './compose'
import { drawScene, UNDER_STEP } from './draw'
import { isPale, paintGround, paintLight, shadowOf } from './surface'

type Mode = PromoMode
type Options = PromoOptions

type Saved = PromoSaved

const SURFACES: PromoSurface[] = [
  'wood',
  'felt',
  'slate',
  'marble',
  'concrete',
  'linen',
  'cork',
  'paper',
  'plain'
]
const LIGHTS: PromoLight[] = ['day', 'warm', 'cool', 'spot', 'flat']
/** Da dove viene la luce: gradi in senso orario da «in alto» */
const LIGHT_FROM = [-45, 0, 45, -90, 90, -135, 135]
/** Le scelte che le disposizioni salvate prima non avevano */
const LATER = {
  sets: [] as string[],
  light: 'day' as PromoLight,
  lightFrom: -45,
  tilt: 0,
  turn: 0,
  zoom: 1,
  panX: 0,
  panY: 0
}
const WIDTHS = [1600, 2400, 3840]

const storeKey = (project: LoadedProject): string => `stella.promo.${project.file.name}`

/** Una disposizione salvata, senza i pezzi di set che non ci sono più o di righe tolte */
function usable(project: LoadedProject, v: Saved | null | undefined): Saved | null {
  if (!v || !Array.isArray(v.items) || !v.size) return null
  const items = v.items.filter((it) => {
    const set = project.sets.find((s) => s.name === it.card?.set)
    return !!set?.data && it.card.row >= 1 && it.card.row <= set.data.rows.length
  })
  return items.length ? { ...LATER, ...v, items } : null
}

function readSaved(project: LoadedProject): Saved | null {
  try {
    return usable(project, JSON.parse(localStorage.getItem(storeKey(project)) ?? 'null') as Saved)
  } catch {
    return null
  }
}

/** Quanto è larga l'immagine dentro la sua tela: la tela può essere più larga, con fasce ai lati */
function shownWidth(el: HTMLCanvasElement): number {
  const ratio = el.width / Math.max(1, el.height)
  return Math.max(1, Math.min(el.clientWidth, el.clientHeight * ratio))
}

/** Un gruppo di proprietà che si apre e si chiude, come nella finestra della scatola */
function Group({
  name,
  title,
  children
}: {
  name: string
  title: string
  children: React.ReactNode
}): React.JSX.Element {
  return (
    <details className="tuck-group" data-promo-group={name} open>
      <summary>{title}</summary>
      <div className="tuck-group-body">{children}</div>
    </details>
  )
}

export default function PromoDialog({
  project,
  position,
  saved: kept,
  onClose: shut
}: {
  /** Un'immagine tenuta nel progetto, da riaprire */
  saved?: SavedPromo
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

  const kindOfSet = (name: string): ComponentKind =>
    kindOf(templates.find((x) => x.name === sets.find((s) => s.name === name)?.template))

  /** La posa fatta da Stella per queste scelte */
  const compose = (o: Options): { size: { width: number; height: number }; items: PromoItem[] } =>
    composePromo(project, o, (n) => t('table.seat', { n: n + 1 }), position)

  const [start] = useState(() => {
    // quella riaperta; altrimenti, finché il progetto non ne tiene nessuna, l'ultima fatta qui
    const saved = kept
      ? usable(project, kept.scene)
      : position || project.file.promos?.length
        ? null
        : readSaved(project)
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
      ...LATER,
      width: 2400
    }
    return { ...o, ...compose(o) }
  })
  const materials = useMaterials()
  const [name, setName] = useState(kept?.name ?? '')
  /** Qualcosa è stato fatto nella finestra: chiudendo, l'immagine resta nel progetto */
  const touched = useRef(false)
  const touch = (): void => {
    touched.current = true
  }
  const [opt, setOpt] = useState<Options>(start)
  const [size, setSize] = useState(start.size)
  const [items, setItems] = useState<PromoItem[]>(start.items)
  /** I pezzi scelti: l'ultimo è quello a cui si riferiscono i comandi sotto l'immagine */
  const [picked, setPicked] = useState<string[]>([])
  const selected = picked[picked.length - 1] ?? null
  const setSelected = (id: string | null): void => setPicked(id ? [id] : [])
  const [addFrom, setAddFrom] = useState('')
  const [saved, setSaved] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<Message | null>(null)

  // la disposizione resta per la prossima volta (non quella presa dal tavolo aperto)
  // si scrive quando ci si ferma, non a ogni passo di un trascinamento; chiudendo, subito
  const unsaved = useRef<(() => void) | null>(null)
  useEffect(() => {
    if (position) return
    const write = (): void => {
      unsaved.current = null
      try {
        localStorage.setItem(
          storeKey(project),
          JSON.stringify({ ...opt, size, items } satisfies Saved)
        )
      } catch {
        // senza memoria locale la disposizione non si ricorda: non è un errore da mostrare
      }
    }
    unsaved.current = write
    const timer = setTimeout(write, 300)
    return () => clearTimeout(timer)
  }, [opt, size, items, position, project])
  useEffect(() => () => unsaved.current?.(), [])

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
  const current = items.find((it) => it.id === selected) ?? null
  const freeId = (): string => {
    let n = items.length + 1
    while (items.some((it) => it.id === `m${n}`)) n++
    return `m${n}`
  }
  const chosen = (it: PromoItem): boolean => picked.includes(it.id)
  /** Cambia tutti i pezzi scelti */
  const editPicked = (fn: (it: PromoItem) => PromoItem): void => {
    setItems((list) => list.map((it) => (picked.includes(it.id) ? fn(it) : it)))
    setSaved(null)
    setCopied(false)
  }
  const act = {
    turn: (by: number) =>
      current && editPicked((it) => ({ ...it, rotate: (((it.rotate + by) % 360) + 360) % 360 })),
    flip: () => current && editPicked((it) => ({ ...it, faceUp: !it.faceUp })),
    front: () =>
      current && setItems((l) => [...l.filter((it) => !chosen(it)), ...l.filter(chosen)]),
    back: () => current && setItems((l) => [...l.filter(chosen), ...l.filter((it) => !chosen(it))]),
    copy: () => {
      if (!current) return
      let n = items.length
      const copies = items.filter(chosen).map((it) => {
        do n++
        while (items.some((x) => x.id === `m${n}`))
        return { ...it, id: `m${n}`, x: it.x + 8, y: it.y + 8 }
      })
      setItems((l) => [...l, ...copies])
      setPicked(copies.map((c) => c.id))
    },
    align: () => {
      // in file dritte, dove stanno ora: larghe quanto serve per le proporzioni dell'immagine
      const group = items.filter(chosen)
      if (group.length < 2) return
      const b = sceneBounds(group)
      const area = group.reduce((n, it) => n + (it.w + 6) * (it.h + 6), 0)
      const width = Math.max(
        ...group.map((it) => it.w),
        Math.sqrt(area * PROMO_FORMATS[opt.format])
      )
      const placed = new Map(
        alignItems(group, width, b.x + b.w / 2, b.y + b.h / 2).map((it) => [it.id, it])
      )
      setItems((l) => l.map((it) => placed.get(it.id) ?? it))
      setSaved(null)
      setCopied(false)
    },
    remove: () => {
      if (!current) return
      setItems((l) => l.filter((it) => !chosen(it)))
      setPicked([])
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
    () => [
      ...new Set(
        withDice(project, items)
          .filter((it) => !genericOf(it.card))
          .flatMap((it) => [
            store.keyOf(it.card, it.faceUp),
            // di un dado servono tutte le facce
            ...(dieCards(it)?.cards ?? []).map((c) => store.keyOf(c, true))
          ])
      )
    ],
    [items, store, project]
  )
  useEffect(() => {
    for (const k of keys) store.want(k)
  }, [keys, store])
  const faceOf = (it: PromoItem): BakedFace | null =>
    genericOf(it.card) ? null : (store.get(store.keyOf(it.card, it.faceUp)) ?? null)
  const ready = !waiting && items.length > 0

  // il piano dell'anteprima: lo stesso dell'immagine salvata, a una misura da schermo
  const ground = useMemo(() => {
    const w = 1400
    const canvas = document.createElement('canvas')
    canvas.width = w
    canvas.height = Math.round((w * size.height) / size.width)
    const ctx = canvas.getContext('2d')
    if (!ctx) return ''
    paintGround(ctx, canvas.width, canvas.height, opt.surface, opt.color, w / size.width, opt.seed)
    return canvas.toDataURL('image/jpeg', 0.9)
  }, [size.width, size.height, opt.surface, opt.color, opt.seed])
  // e la luce, che sta sopra i pezzi
  const lit = useMemo(() => {
    const w = 700
    const canvas = document.createElement('canvas')
    canvas.width = w
    canvas.height = Math.round((w * size.height) / size.width)
    const ctx = canvas.getContext('2d')
    if (!ctx) return ''
    paintLight(ctx, canvas.width, canvas.height, opt.light, opt.lightFrom, isPale(opt.surface))
    return canvas.toDataURL('image/png')
  }, [size.width, size.height, opt.light, opt.lightFrom, opt.surface])

  const svg = useRef<SVGSVGElement>(null)
  /** Sistemare i pezzi dall'alto, o guardare la foto con la sua inquadratura */
  const [view, setView] = useState<'arrange' | 'shot'>(
    start.tilt || start.turn || start.zoom !== 1 || start.panX || start.panY ? 'shot' : 'arrange'
  )
  const shot = useRef<HTMLCanvasElement>(null)
  const orbit = useRef<{
    x: number
    y: number
    tilt: number
    turn: number
    panX: number
    panY: number
    pan: boolean
  } | null>(null)
  /** Che cosa fa il trascinamento sulla foto: gira attorno al tavolo, o sposta l'inquadratura */
  const [dragShot, setDragShot] = useState<'turn' | 'move'>('turn')
  /** Quante volte la foto è stata ridisegnata: lo leggono le prove */
  const [drawn, setDrawn] = useState(0)
  /** Il trascinamento in corso: dei pezzi scelti (da dove sono partiti) o di un riquadro di scelta */
  const drag = useRef<{
    from: { x: number; y: number }
    origin?: Map<string, { x: number; y: number }>
    add?: string[]
  } | null>(null)
  const [marquee, setMarquee] = useState<{ x: number; y: number; w: number; h: number } | null>(
    null
  )
  const point = (e: React.PointerEvent): { x: number; y: number } => {
    const el = svg.current
    const m = el?.getScreenCTM()
    if (!el || !m) return { x: 0, y: 0 }
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse())
    return { x: p.x, y: p.y }
  }
  const down = (e: React.PointerEvent, it: PromoItem): void => {
    e.stopPropagation()
    const more = e.shiftKey || e.metaKey || e.ctrlKey
    let next = picked
    if (more) next = chosen(it) ? picked.filter((id) => id !== it.id) : [...picked, it.id]
    else if (!chosen(it)) next = [it.id]
    // il pezzo toccato diventa l'ultimo: è quello dei comandi
    else next = [...picked.filter((id) => id !== it.id), it.id]
    setPicked(next)
    drag.current = {
      from: point(e),
      origin: new Map(
        items.filter((x) => next.includes(x.id)).map((x) => [x.id, { x: x.x, y: x.y }])
      )
    }
    svg.current?.setPointerCapture(e.pointerId)
  }
  /** Sul piano vuoto: si tira un riquadro che sceglie i pezzi che tocca */
  const downEmpty = (e: React.PointerEvent): void => {
    const more = e.shiftKey || e.metaKey || e.ctrlKey
    if (!more) setPicked([])
    drag.current = { from: point(e), add: more ? picked : [] }
    svg.current?.setPointerCapture(e.pointerId)
  }
  /** Si stanno trascinando dei pezzi: le loro ombre sfumate, care da ridisegnare, aspettano */
  const [dragging, setDragging] = useState(false)
  const moveTo = useRef<{ x: number; y: number } | null>(null)
  const moveFrame = useRef<number | null>(null)
  const move = (e: React.PointerEvent): void => {
    const d = drag.current
    if (!d) return
    const p = point(e)
    const origin = d.origin
    if (origin) {
      // un ridisegno per fotogramma: il puntatore manda più posizioni di quante se ne vedano
      moveTo.current = p
      if (!dragging) setDragging(true)
      if (moveFrame.current === null)
        moveFrame.current = requestAnimationFrame(() => {
          moveFrame.current = null
          const q = moveTo.current
          if (!q) return
          setItems((list) =>
            list.map((it) => {
              const o = origin.get(it.id)
              return o ? { ...it, x: o.x + q.x - d.from.x, y: o.y + q.y - d.from.y } : it
            })
          )
          setSaved(null)
          setCopied(false)
        })
      return
    }
    const box = {
      x: Math.min(p.x, d.from.x),
      y: Math.min(p.y, d.from.y),
      w: Math.abs(p.x - d.from.x),
      h: Math.abs(p.y - d.from.y)
    }
    setMarquee(box)
    const inBox = items
      .filter((it) => {
        const b = sceneBounds([it])
        return b.x < box.x + box.w && b.x + b.w > box.x && b.y < box.y + box.h && b.y + b.h > box.y
      })
      .map((it) => it.id)
    setPicked([...(d.add ?? []).filter((id) => !inBox.includes(id)), ...inBox])
  }
  const up = (): void => {
    drag.current = null
    setMarquee(null)
    setDragging(false)
  }
  const key = (e: React.KeyboardEvent): void => {
    const k = e.key.toLowerCase()
    if (k === 'a' && (e.metaKey || e.ctrlKey)) setPicked(items.map((it) => it.id))
    else if (!current) return
    else if (k === 'q') act.turn(-15)
    else if (k === 'e') act.turn(15)
    else if (k === 'f') act.flip()
    else if (k === 'delete' || k === 'backspace') act.remove()
    else if (k === 'escape' && picked.length > 1) setPicked([])
    else if (k.startsWith('arrow')) {
      const step = e.shiftKey ? 5 : 1
      const dx = k === 'arrowleft' ? -step : k === 'arrowright' ? step : 0
      const dy = k === 'arrowup' ? -step : k === 'arrowdown' ? step : 0
      editPicked((it) => ({ ...it, x: it.x + dx, y: it.y + dy }))
    } else return
    e.preventDefault()
    e.stopPropagation()
  }

  const scene: PromoScene = {
    width: size.width,
    height: size.height,
    surface: opt.surface,
    color: opt.color,
    shadow: opt.shadow,
    light: opt.light,
    lightFrom: opt.lightFrom,
    camera: { tilt: opt.tilt, turn: opt.turn, zoom: opt.zoom, panX: opt.panX, panY: opt.panY },
    // una disposizione salvata prima che i pezzi avessero un volume lo prende qui
    items: withDice(
      project,
      items.map((it) =>
        it.thick != null
          ? it
          : { ...it, ...volumeOf(it.card, kindOfSet(it.card.set), it.w, (it.under ?? 0) + 1) }
      )
    )
  }
  // la foto con la sua inquadratura si ridisegna quando cambia qualcosa, a una misura da schermo
  const sceneKey = JSON.stringify(scene) + opt.format + opt.seed + (waiting ? 'w' : '')
  useEffect(() => {
    if (view !== 'shot') return
    let off = false
    const show = (width: number, fast: boolean): Promise<void> =>
      drawScene(scene, faceOf, width, opt.seed, opt.format, fast, fast ? undefined : () => !off)
        .then((canvas) => {
          const el = shot.current
          if (off || !el) return
          el.width = canvas.width
          el.height = canvas.height
          el.getContext('2d')?.drawImage(canvas, 0, 0)
          if (!fast) setDrawn((n) => n + 1)
        })
        .catch((e) => setError(messageFromError(e)))
    // subito una bozza piccola, che segue il movimento; quando ci si ferma, l'immagine fine
    // poi, se la finestra è più grande di così (schermi grandi e Retina), quella a misura piena
    const full = (): number => {
      const el = shot.current
      const px = el ? Math.round(shownWidth(el) * (window.devicePixelRatio || 1)) : 0
      return Math.min(px, 3200)
    }
    const draft = requestAnimationFrame(() => void show(520, true))
    const timer = setTimeout(
      () =>
        void show(1200, false).then(() => {
          const width = full()
          if (!off && width > 1400) return show(width, false)
          return undefined
        }),
      220
    )
    return () => {
      off = true
      cancelAnimationFrame(draft)
      clearTimeout(timer)
    }
    // la scena è nella chiave: l'oggetto rinasce a ogni disegno
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view, sceneKey])
  const picture = async (): Promise<Blob> => {
    const canvas = await drawScene(scene, faceOf, opt.width, opt.seed, opt.format)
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

  const onClose = (): void => {
    if (!(materials && items.length > 0 && (kept || touched.current))) return shut()
    // la figura per la scheda in Materiali: piccola, e se non riesce la scheda resta senza
    void drawScene(scene, faceOf, 360, opt.seed, opt.format)
      .then((c) => c.toDataURL('image/jpeg', 0.72))
      .catch(() => undefined)
      .then((thumb) => {
        materials.keepPromo(kept?.name ?? null, name.trim() || t('promo.title'), {
          ...opt,
          size,
          items,
          ...(thumb ? { thumb } : {})
        })
        shut()
      })
  }

  return (
    <Dialog title={t('promo.title')} onClose={onClose} className="work-page">
      <div
        className="promo-dialog"
        onPointerDownCapture={touch}
        onKeyDownCapture={touch}
        onWheelCapture={touch}
        onChangeCapture={touch}
        onInputCapture={touch}
      >
        <div className="promo-side dialog-form">
          <p className="muted small">{t('promo.intro')}</p>
          <label title={t('materials.nameHint')}>
            {t('materials.name')}
            <input
              type="text"
              value={name}
              placeholder={t('promo.title')}
              data-promo="name"
              onChange={(e) => setName(e.target.value)}
            />
          </label>
          <Group name="pieces" title={t('promo.group.pieces')}>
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
                  <option value="spread">{t('promo.mode.spread')}</option>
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
                      {Array.from(
                        { length: seats.max - seats.min + 1 },
                        (_, i) => seats.min + i
                      ).map((n) => (
                        <option key={n} value={n}>
                          {n}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
              </>
            )}
            {(opt.mode === 'components' || opt.mode === 'spread') && shown.length > 1 && (
              <fieldset className="promo-sets" data-promo="sets">
                <legend>{t('promo.sets')}</legend>
                {shown.map((s) => {
                  const on = !opt.sets.length || opt.sets.includes(s.name)
                  return (
                    <label key={s.name} className="promo-check">
                      <input
                        type="checkbox"
                        checked={on}
                        onChange={() => {
                          const all = shown.map((x) => x.name)
                          const now = opt.sets.length ? opt.sets : all
                          const next = on ? now.filter((n) => n !== s.name) : [...now, s.name]
                          // nessuno o tutti: si torna a «tutti»
                          change(
                            { sets: next.length && next.length < all.length ? next : [] },
                            true
                          )
                        }}
                      />
                      {s.name}
                    </label>
                  )
                })}
              </fieldset>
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
          </Group>
          <Group name="picture" title={t('promo.group.picture')}>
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
            <button title={t('promo.reframeHint')} onClick={() => reframe()}>
              {t('promo.reframe')}
            </button>
          </Group>
          <Group name="ground" title={t('promo.group.ground')}>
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
            <label>
              {t('promo.light')}
              <select
                data-promo="light"
                value={opt.light}
                onChange={(e) => change({ light: e.target.value as PromoLight })}
              >
                {LIGHTS.map((l) => (
                  <option key={l} value={l}>
                    {t(`promo.light.${l}`)}
                  </option>
                ))}
              </select>
            </label>
            <label>
              {t('promo.lightFrom')}
              <select
                value={opt.lightFrom}
                onChange={(e) => change({ lightFrom: Number(e.target.value) })}
              >
                {LIGHT_FROM.map((a) => (
                  <option key={a} value={a}>
                    {t(
                      `promo.lightFrom.${a < 0 ? 'm' : 'p'}${Math.abs(a)}` as 'promo.lightFrom.p0'
                    )}
                  </option>
                ))}
              </select>
            </label>
          </Group>
        </div>
        <div className="promo-main">
          <div className="promo-tabs">
            <button
              className={view === 'arrange' ? 'active' : undefined}
              data-promo="arrange"
              onClick={() => setView('arrange')}
            >
              {t('promo.view.arrange')}
            </button>
            <button
              className={view === 'shot' ? 'active' : undefined}
              data-promo="shot"
              onClick={() => setView('shot')}
            >
              {t('promo.view.shot')}
            </button>
            {view === 'shot' && (
              <>
                <label className="promo-inline" title={t('promo.tiltHint')}>
                  {t('promo.tilt')}
                  <input
                    type="range"
                    data-promo="tilt"
                    min={0}
                    max={60}
                    step={1}
                    value={opt.tilt}
                    onChange={(e) => change({ tilt: Number(e.target.value) })}
                  />
                </label>
                <label className="promo-inline">
                  {t('promo.turn')}
                  <input
                    type="range"
                    data-promo="turn"
                    min={-180}
                    max={180}
                    step={1}
                    value={opt.turn}
                    onChange={(e) => change({ turn: Number(e.target.value) })}
                  />
                </label>
                <label className="promo-inline">
                  {t('promo.zoom')}
                  <input
                    type="range"
                    min={0.6}
                    max={2}
                    step={0.05}
                    value={opt.zoom}
                    onChange={(e) => change({ zoom: Number(e.target.value) })}
                  />
                </label>
                <button
                  disabled={!opt.tilt && !opt.turn && opt.zoom === 1 && !opt.panX && !opt.panY}
                  onClick={() => change({ tilt: 0, turn: 0, zoom: 1, panX: 0, panY: 0 })}
                >
                  {t('promo.fromAbove')}
                </button>
                <span className="promo-inline">
                  {t('promo.dragShot')}
                  <button
                    className={dragShot === 'turn' ? 'active' : undefined}
                    data-promo="drag-turn"
                    onClick={() => setDragShot('turn')}
                  >
                    {t('promo.dragShot.turn')}
                  </button>
                  <button
                    className={dragShot === 'move' ? 'active' : undefined}
                    data-promo="drag-move"
                    title={t('promo.dragShot.moveHint')}
                    onClick={() => setDragShot('move')}
                  >
                    {t('promo.dragShot.move')}
                  </button>
                </span>
              </>
            )}
          </div>
          {view === 'shot' && items.length > 0 ? (
            <canvas
              ref={shot}
              className="promo-shot"
              data-drawn={drawn}
              style={{ aspectRatio: String(PROMO_FORMATS[opt.format]) }}
              title={t('promo.shotHint')}
              onPointerDown={(e) => {
                orbit.current = {
                  x: e.clientX,
                  y: e.clientY,
                  tilt: opt.tilt,
                  turn: opt.turn,
                  panX: opt.panX,
                  panY: opt.panY,
                  pan: (dragShot === 'move') !== e.shiftKey
                }
                e.currentTarget.setPointerCapture(e.pointerId)
              }}
              onWheel={(e) =>
                change({
                  zoom: Math.max(
                    0.6,
                    Math.min(2, Math.round((opt.zoom - e.deltaY * 0.002) * 100) / 100)
                  )
                })
              }
              onPointerMove={(e) => {
                const o = orbit.current
                if (!o) return
                if (o.pan) {
                  // la scena segue il puntatore: il punto guardato va dalla parte opposta
                  const mm = size.width / shownWidth(e.currentTarget) / opt.zoom
                  const a = (opt.turn * Math.PI) / 180
                  const dx = (e.clientX - o.x) * mm
                  const dy =
                    ((e.clientY - o.y) * mm) / Math.max(0.5, Math.cos((opt.tilt * Math.PI) / 180))
                  change({
                    // a destra sullo schermo è (cos, -sin) sul piano, in basso è (sin, cos): verso chi guarda
                    panX: Math.round(o.panX - dx * Math.cos(a) - dy * Math.sin(a)),
                    panY: Math.round(o.panY + dx * Math.sin(a) - dy * Math.cos(a))
                  })
                  return
                }
                change({
                  turn: Math.max(-180, Math.min(180, Math.round(o.turn + (e.clientX - o.x) * 0.4))),
                  tilt: Math.max(0, Math.min(60, Math.round(o.tilt + (o.y - e.clientY) * 0.3)))
                })
              }}
              onPointerUp={() => (orbit.current = null)}
              onPointerCancel={() => (orbit.current = null)}
            />
          ) : items.length === 0 ? (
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
              onPointerDown={downEmpty}
              onPointerMove={move}
              onPointerUp={up}
              onPointerCancel={up}
              onKeyDown={key}
            >
              <defs>
                {[20, 60, 200].map((s) => {
                  const sh = shadowOf(opt.shadow, s, opt.lightFrom)
                  return (
                    <filter
                      key={s}
                      id={`promo-shadow-${s}`}
                      x="-40%"
                      y="-40%"
                      width="180%"
                      height="180%"
                    >
                      <feDropShadow
                        dx={sh.dx}
                        dy={sh.dy}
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
                  genericOf(it.card) ? (
                    <g
                      key={k}
                      transform={`translate(${-it.w / 2 + k * UNDER_STEP} ${-it.h / 2 + k * UNDER_STEP})`}
                    >
                      <GenericFace card={it.card} w={it.w} h={it.h} />
                    </g>
                  ) : f ? (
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
                    className={chosen(it) ? 'promo-item selected' : 'promo-item'}
                    transform={`translate(${it.x} ${it.y})`}
                    filter={opt.shadow && !(dragging && chosen(it)) ? filter : undefined}
                    onPointerDown={(e) => down(e, it)}
                    onDoubleClick={() =>
                      setPicked(items.filter((x) => x.card.set === it.card.set).map((x) => x.id))
                    }
                  >
                    <g transform={`rotate(${it.rotate})`}>
                      {Array.from({ length: (it.under ?? 0) + 1 }, (_, i) =>
                        face((it.under ?? 0) - i)
                      )}
                      {chosen(it) && (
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
              {marquee && (
                <rect
                  className="promo-marquee"
                  x={marquee.x}
                  y={marquee.y}
                  width={marquee.w}
                  height={marquee.h}
                />
              )}
              {lit && (
                <image
                  className="promo-lit"
                  href={lit}
                  x={0}
                  y={0}
                  width={size.width}
                  height={size.height}
                  preserveAspectRatio="none"
                />
              )}
            </svg>
          )}
          <div className="promo-piece">
            <button disabled={!current} title="Q" onClick={() => act.turn(-15)}>
              ⟲ {t('promo.piece.left')}
            </button>
            <button disabled={!current} title="E" onClick={() => act.turn(15)}>
              ⟳ {t('promo.piece.right')}
            </button>
            <button disabled={!current} title="F" data-promo="flip" onClick={act.flip}>
              {t('promo.piece.flip')}
            </button>
            <button disabled={!current} onClick={act.front}>
              {t('promo.piece.front')}
            </button>
            <button disabled={!current} onClick={act.back}>
              {t('promo.piece.back')}
            </button>
            <button disabled={!current} onClick={act.copy}>
              {t('promo.piece.copy')}
            </button>
            {current && (
              <>
                <label className="promo-inline" title={t('promo.piece.asHint')}>
                  {t('promo.piece.as')}
                  <select
                    data-promo="as"
                    value={current.as ?? ''}
                    onChange={(e) => {
                      const as = (e.target.value || undefined) as PromoAs | undefined
                      editPicked((it) => {
                        const next = { ...it }
                        delete next.as
                        return as ? { ...next, as } : next
                      })
                    }}
                  >
                    <option value="">{t('promo.piece.as.flat')}</option>
                    {PROMO_AS.map((a) => (
                      <option key={a} value={a}>
                        {t(`promo.piece.as.${a}`)}
                      </option>
                    ))}
                  </select>
                </label>
                {picked.length > 1 && (
                  <button data-promo="align" title={t('promo.piece.alignHint')} onClick={act.align}>
                    {t('promo.piece.align')}
                  </button>
                )}
              </>
            )}
            <button disabled={!current} data-promo="remove" onClick={act.remove}>
              {t('promo.piece.remove')}
            </button>
            {!current && (
              <span className="muted small">
                {t(view === 'shot' ? 'promo.shotHint' : 'promo.pieceHint')}
              </span>
            )}
          </div>
          <div className="promo-out">
            {/* i messaggi stanno nella riga dei pulsanti: sotto finirebbero fuori dalla finestra */}
            <span className="promo-said small">
              {error ? (
                <span className="playtest-bad">✗ {t(error)}</span>
              ) : saved ? (
                <span className="promo-saved" data-size={`${opt.width}x${height}`}>
                  {t('promo.saved', { file: saved })}{' '}
                  <button className="link-button" onClick={() => void window.api.showFolder(saved)}>
                    {t('promo.show')}
                  </button>
                </span>
              ) : waiting && items.length > 0 ? (
                <span className="muted">{t('promo.waiting')}</span>
              ) : null}
            </span>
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
