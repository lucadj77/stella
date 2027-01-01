import { netLines } from '../../../shared/model/boxArt'
import { useCallback, useContext, useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { useCoarsePointer } from '../shell/useWidthClass'
import {
  findLayer,
  transformInto,
  translateLayer,
  updateLayers,
  type Bounds
} from '../../../shared/model/edit'
import {
  HANDLES,
  ancestorsOf,
  anchorPoint,
  angleFrom,
  constrainAxis,
  flipTransform,
  handlePosition,
  hitTest,
  lineEnds,
  lineFromEnds,
  normalizeAngle,
  lineCurve,
  resizeWithHandle,
  rotateAround,
  snap,
  toContent,
  toFrame,
  toLocal,
  worldBounds,
  type Handle,
  type Point
} from '../../../shared/model/geometry'
import { cardArea, unionBounds } from '../../../shared/model/align'
import { linesOf, nearest, snapBox, type SnapLines } from '../../../shared/model/snap'
import { snapPoints } from '../../../shared/model/ttsSnap'
import { walkLayers } from '../../../shared/model/normalize'
import {
  insertPathPoint,
  layerSegments,
  movePathPoint,
  pathHandles,
  removePathPoint,
  shapeAsPath,
  shiftCorners,
  withSegments
} from '../../../shared/model/pathEdit'
import {
  innerLayers,
  isDrawn,
  type GridLayer,
  type Layer,
  type ShapeLayer,
  type Template
} from '../../../shared/model/template'
import { gridGeometry } from '../../../shared/model/grid'
import { ruleAnchor } from '../../../shared/model/cells'
import CardSvg, { CardOutline } from '../render/CardSvg'
import { FittedBoxContext } from '../render/assets'
import { AssetsContext, ShowEmptyContext, StylesContext, VariablesContext } from '../render/assets'
import { GridIcon } from '../components/icons'
import { useOpenArea } from '../shell/openAreas'
import { useI18n } from '../i18n/context'
import { useLengthUnit } from '../units'
import { UNIT_LABEL, fromUnit, toUnit, type LengthUnit } from '../../../shared/model/units'
import type { EditorAction, EditorState } from './useEditor'
import { isRatioLocked } from './ratioLock'

/** Passo minimo in mm quando la griglia non è magnetica; Alt disattiva ogni aggancio */
const SNAP = 0.5
/** Distanza in pixel entro cui un lato si aggancia a un altro oggetto */
const SNAP_PX = 6
/** Distanza minima in pixel tra le linee della griglia disegnata */
const GRID_MIN_PX = 6
const HANDLE_PX = 8
/** Distanza in pixel entro cui si prende un livello sottile, come una linea */
const HIT_PX = 5
const ROTATE_PX = 22
const ZOOMS = [2, 3, 4, 6, 8, 12, 16]
const MIN_SCALE = 1
const MAX_SCALE = 60
/** Margine in mm intorno alla carta; si allarga per contenere i livelli usciti */
const PASTEBOARD = 10

type Gesture =
  | {
      kind: 'move'
      start: Template
      ids: string[]
      frame: Layer[]
      p0: Point
      ref: Layer
      /**
       * Livello in cima nel punto del clic, se non è quello trascinato: un clic senza trascinare
       * lo seleziona
       */
      top: string | null
      /**
       * Livello già selezionato premuto con Maiuscolo: un clic senza trascinare lo toglie dalla
       * selezione, un trascinamento sposta tutta la selezione
       */
      deselect: string | null
      /** Punto del clic sulla carta, in mm */
      down: Point
      /** Ingombro dei livelli spostati all'inizio del gesto */
      box: Bounds
      lines: SnapLines
    }
  | {
      kind: 'resize'
      start: Template
      layer: Layer
      frame: Layer[]
      handle: Handle
      lines: SnapLines
    }
  | { kind: 'rotate'; start: Template; layer: Layer; frame: Layer[]; a0: number }
  /** La curva di una linea, dalla maniglia al suo centro */
  | { kind: 'bend'; start: Template; layer: ShapeLayer; frame: Layer[] }
  /** Un punto di una forma, in modifica dei punti; `layer` è già un tracciato */
  | { kind: 'point'; start: Template; layer: ShapeLayer; frame: Layer[]; seg: number; pt: number }
  | { kind: 'guide'; start: Template; axis: 'x' | 'y'; index: number; frame: Layer[] }
  | {
      kind: 'end'
      start: Template
      layer: Layer
      end: 0 | 1
      frame: Layer[]
      lines: SnapLines
    }

interface Props {
  state: EditorState
  /** Template da disegnare: quello in modifica, o con i dati di una riga applicati */
  display: Template
  dispatch: React.Dispatch<EditorAction>
}

export default function Canvas({ state, display, dispatch }: Props): React.JSX.Element {
  const { t } = useI18n()
  const lengthUnit = useLengthUnit()
  const { template: tpl, side, selection, scope } = state
  const viewportRef = useRef<HTMLDivElement>(null)
  // per gli snap point dentro le icone composte usate dai livelli immagine
  const variables = useContext(VariablesContext)
  const styles = useContext(StylesContext)
  const assets = useContext(AssetsContext)
  // con il dito le maniglie sono il doppio, così si prendono senza mirare
  const coarse = useCoarsePointer()
  const handlePx = coarse ? HANDLE_PX * 2 : HANDLE_PX
  const overlayRef = useRef<SVGSVGElement>(null)
  const gesture = useRef<Gesture | null>(null)
  const marqueeStart = useRef<{ p0: Point; base: string[] } | null>(null)
  const [marquee, setMarquee] = useState<Bounds | null>(null)
  // i riquadri disegnati delle cornici che seguono un testo, diversi da quelli salvati
  const [fitted, setFitted] = useState<Record<string, Bounds>>({})
  const onFittedBox = useCallback((id: string, box: Bounds | null): void => {
    setFitted((f) => {
      const o = f[id]
      if (!box) {
        if (!o) return f
        const next = { ...f }
        delete next[id]
        return next
      }
      if (o && o.x === box.x && o.y === box.y && o.w === box.w && o.h === box.h) return f
      return { ...f, [id]: box }
    })
  }, [])
  const [fitScale, setFitScale] = useState(4)
  const [zoom, setZoom] = useState<number | null>(null)
  // guide, griglia e aggancio stanno chiusi in un tasto in basso: si aprono per lavorarci
  const [toolsOpen, setToolsOpen] = useOpenArea('editorGuides')
  const toggleTools = (): void => setToolsOpen(!toolsOpen)
  const [guides, setGuides] = useState(loadGuides)
  // durante un gesto l'area intorno alla carta resta ferma, altrimenti la carta scivolerebbe
  const [frozen, setFrozen] = useState<Bounds | null>(null)
  // linee a cui si è agganciato il gesto in corso
  const [snapped, setSnapped] = useState<{ x: number | null; y: number | null }>({
    x: null,
    y: null
  })
  const setGuide = <K extends keyof Guides>(key: K, value: Guides[K]): void => {
    const next = { ...guides, [key]: value }
    setGuides(next)
    try {
      localStorage.setItem(GUIDES_KEY, JSON.stringify(next))
    } catch {
      // preferenza non essenziale
    }
  }

  // senza abbondanza la tela mostra la carta rifilata, con gli angoli arrotondati
  const b = guides.bleed ? tpl.bleed : 0
  const vw = tpl.width + 2 * b
  const vh = tpl.height + 2 * b
  const scale = zoom ?? fitScale
  const layers = tpl[side]
  const card = { x: -b, y: -b, w: vw, h: vh }
  // l'abbondanza fa parte della carta anche quando la guida è nascosta
  const bleedBox = {
    x: -tpl.bleed - 0.01,
    y: -tpl.bleed - 0.01,
    w: tpl.width + 2 * tpl.bleed + 0.02,
    h: tpl.height + 2 * tpl.bleed + 0.02
  }
  const stage = frozen ?? stageBounds(card, layers)

  useLayoutEffect(() => {
    const el = viewportRef.current
    if (!el) return
    const update = (): void =>
      setFitScale(
        Math.max(1, Math.min((el.clientWidth - 32) / stage.w, (el.clientHeight - 32) / stage.h))
      )
    update()
    const ro = new ResizeObserver(update)
    ro.observe(el)
    return () => ro.disconnect()
  }, [stage.w, stage.h])

  // zoom con Cmd/Ctrl + rotella o con il pizzico sul trackpad, tenendo fermo il punto sotto il puntatore
  const scaleRef = useRef(scale)
  const anchor = useRef<{ mm: Point; cx: number; cy: number } | null>(null)
  useLayoutEffect(() => {
    scaleRef.current = scale
    const a = anchor.current
    const vp = viewportRef.current
    const ov = overlayRef.current
    if (!a || !vp || !ov) return
    anchor.current = null
    const r = ov.getBoundingClientRect()
    vp.scrollLeft += r.left + (a.mm.x - stage.x) * scale - a.cx
    vp.scrollTop += r.top + (a.mm.y - stage.y) * scale - a.cy
  }, [scale, stage.x, stage.y])
  useEffect(() => {
    const vp = viewportRef.current
    if (!vp) return
    const onWheel = (e: WheelEvent): void => {
      if (!e.ctrlKey && !e.metaKey) return
      e.preventDefault()
      const ov = overlayRef.current
      if (!ov) return
      const s = scaleRef.current
      const r = ov.getBoundingClientRect()
      anchor.current = {
        mm: { x: (e.clientX - r.left) / s + stage.x, y: (e.clientY - r.top) / s + stage.y },
        cx: e.clientX,
        cy: e.clientY
      }
      // uno scatto della rotella vale circa il 20%; i delta piccoli del trackpad danno uno zoom fluido
      const d = Math.sign(e.deltaY) * Math.min(Math.abs(e.deltaY), 50)
      setZoom(Math.min(MAX_SCALE, Math.max(MIN_SCALE, s * Math.exp(-d * 0.004))))
    }
    vp.addEventListener('wheel', onWheel, { passive: false })
    return () => vp.removeEventListener('wheel', onWheel)
  }, [stage.x, stage.y])

  /** Punto della carta in mm sotto il puntatore */
  const cardPoint = (e: React.PointerEvent | React.MouseEvent): Point => {
    const r = overlayRef.current!.getBoundingClientRect()
    return { x: (e.clientX - r.left) / scale + stage.x, y: (e.clientY - r.top) / scale + stage.y }
  }

  /** Tolleranza per le linee sottili: qualche pixel, a ogni ingrandimento */
  const hitPad = Math.max(0.6, HIT_PX / scale)

  /**
   * Livello colpito, prima nel gruppo in cui si è entrati e poi al primo livello. Con `below`
   * (Alt+clic) si prende il livello sotto quello selezionato nello stesso punto, e si ricomincia
   * dall'alto dopo l'ultimo. Con `keep` vale il livello già selezionato anche se è coperto da un
   * altro: così si trascina quello scelto con Alt+clic o nel pannello livelli.
   */
  const pick = (
    p: Point,
    below = false,
    keep = false
  ): { hit: Layer | null; scope: string | null } => {
    const choose = (list: Layer[], q: Point): Layer | null => {
      const hits = list.filter((l) => !l.locked && hitTest(l, q, hitPad))
      if (keep && !below) {
        const kept = hits.find((l) => selection.includes(l.id))
        if (kept) return kept
      }
      if (!below || hits.length < 2) return hits[0] ?? null
      const at = hits.findIndex((l) => selection.includes(l.id))
      return hits[(at + 1) % hits.length]
    }
    const group = scope ? findLayer(layers, scope) : null
    if (group && group.type === 'group') {
      const q = toFrame(p, [...ancestorsOf(layers, group.id), group])
      const hit = choose(group.children, q)
      if (hit) return { hit, scope }
    }
    return { hit: choose(layers, p), scope: null }
  }

  const frameOf = (id: string): Layer[] => ancestorsOf(layers, id)

  /** Lati e centri degli altri livelli dello stesso contenitore, della carta e dell'area sicura */
  const snapLines = (exclude: string[], frame: Layer[]): SnapLines => {
    const container = frame.length ? (innerLayers(frame[frame.length - 1]) ?? layers) : layers
    const boxes = container
      .filter((l) => isDrawn(l) && l.visible && !exclude.includes(l.id))
      .map((l) => worldBounds(l))
    const areas = [cardArea(tpl, 'card')]
    if (guides.safe) areas.push(cardArea(tpl, 'safe'))
    if (guides.bleed && tpl.bleed > 0) areas.push({ x: -tpl.bleed, y: -tpl.bleed, w: vw, h: vh })
    // la grafica di una scatola si aggancia ai lati della fustella
    for (const q of tpl.net?.pieces ?? []) areas.push(...q.panels)
    const lines = linesOf([...boxes, ...areas])
    // e alle sue pieghe e ai tagli dritti, linguette comprese
    const net = tpl.net ? netLines(tpl.net) : { x: [], y: [] }
    return {
      x: [...lines.x, ...net.x, ...(tpl.guides?.x ?? [])],
      y: [...lines.y, ...net.y, ...(tpl.guides?.y ?? [])]
    }
  }

  // forma di cui si modificano i punti, già come tracciato: diventa un tracciato davvero solo
  // quando si sposta un punto
  const pointsLayer = state.points ? findLayer(layers, state.points) : null
  const editing: ShapeLayer | null =
    pointsLayer?.type === 'shape' && pointsLayer.shape !== 'line' && !pointsLayer.locked
      ? pointsLayer.shape === 'path'
        ? pointsLayer
        : { ...pointsLayer, shape: 'path', path: shapeAsPath(pointsLayer), radius: 0 }
      : null
  const editingId = editing?.id ?? null
  const activeSeg = editing ? state.point : null
  const setActiveSeg = (seg: number | null): void => {
    if (editingId) dispatch({ type: 'points', id: editingId, point: seg })
  }
  const editingRef = useRef({ editing, activeSeg, tpl, side })
  useEffect(() => {
    editingRef.current = { editing, activeSeg, tpl, side }
  })
  useEffect(() => {
    if (!editingId) return
    // prima delle scorciatoie dell'editor: Esc esce dalla modifica, Canc toglie il punto scelto
    const onKey = (e: KeyboardEvent): void => {
      const el = e.target as HTMLElement | null
      if (el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))) return
      const cur = editingRef.current
      if (e.key === 'Escape') {
        e.preventDefault()
        e.stopPropagation()
        dispatch({ type: 'points', id: null })
      } else if ((e.key === 'Delete' || e.key === 'Backspace') && cur.editing) {
        e.preventDefault()
        e.stopPropagation()
        if (cur.activeSeg === null) return
        const segs = removePathPoint(layerSegments(cur.editing), cur.activeSeg)
        const corners = shiftCorners(cur.editing.corners, cur.activeSeg, -1)
        const next = { ...withSegments(cur.editing, segs), corners }
        if (!corners) delete next.corners
        dispatch({ type: 'change', template: replace(cur.tpl, cur.side, cur.editing.id, next) })
        dispatch({ type: 'points', id: cur.editing.id, point: null })
      }
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [editingId, dispatch])

  const begin = (e: React.PointerEvent, g: Gesture): void => {
    gesture.current = g
    setFrozen(stage)
    overlayRef.current!.setPointerCapture(e.pointerId)
    dispatch({ type: 'gestureStart' })
  }

  /*
   * Tocco: un dito sul vuoto sposta la vista (con il mouse lì si disegna il rettangolo di
   * selezione); due dita ingrandiscono e spostano. Il secondo dito annulla il gesto del primo
   */
  const touches = useRef(new Map<number, { x: number; y: number }>())
  // durante il pizzico la carta si ingrandisce con una trasformazione CSS (niente ridisegno a ogni
  // fotogramma); lo zoom vero si applica una volta sola, quando le dita si staccano
  const pinch = useRef<{
    d: number
    s: number
    ox: number
    oy: number
    left: number
    top: number
    next: number
    mx: number
    my: number
  } | null>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const pan = useRef<{ id: number; x: number; y: number } | null>(null)
  const cancelGesture = (): void => {
    const g = gesture.current
    if (g) {
      gesture.current = null
      dispatch({ type: 'gestureUpdate', template: g.start })
      dispatch({ type: 'gestureEnd' })
      setSnapped({ x: null, y: null })
    }
    if (marqueeStart.current) {
      marqueeStart.current = null
      setMarquee(null)
    }
    setFrozen(null)
  }
  const startPan = (e: React.PointerEvent): void => {
    pan.current = { id: e.pointerId, x: e.clientX, y: e.clientY }
    viewportRef.current?.setPointerCapture(e.pointerId)
  }
  const touchDown = (e: React.PointerEvent): void => {
    if (e.pointerType !== 'touch') return
    touches.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (touches.current.size !== 2) return
    cancelGesture()
    pan.current = null
    const [a, b] = [...touches.current.values()]
    const r = stageRef.current?.getBoundingClientRect()
    const mx = (a.x + b.x) / 2
    const my = (a.y + b.y) / 2
    pinch.current = {
      d: Math.hypot(a.x - b.x, a.y - b.y) || 1,
      s: scaleRef.current,
      ox: mx,
      oy: my,
      left: r?.left ?? 0,
      top: r?.top ?? 0,
      next: scaleRef.current,
      mx,
      my
    }
    e.stopPropagation()
  }
  const touchMove = (e: React.PointerEvent): void => {
    if (e.pointerType !== 'touch') return
    const vp = viewportRef.current
    if (pan.current?.id === e.pointerId && vp) {
      vp.scrollLeft -= e.clientX - pan.current.x
      vp.scrollTop -= e.clientY - pan.current.y
      pan.current = { id: e.pointerId, x: e.clientX, y: e.clientY }
      e.stopPropagation()
      return
    }
    if (!touches.current.has(e.pointerId)) return
    touches.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    const p = pinch.current
    const ov = overlayRef.current
    if (!p || !vp || !ov || touches.current.size < 2) return
    e.stopPropagation()
    const [a, b] = [...touches.current.values()]
    const mx = (a.x + b.x) / 2
    const my = (a.y + b.y) / 2
    const d = Math.hypot(a.x - b.x, a.y - b.y) || 1
    const next = Math.min(MAX_SCALE, Math.max(MIN_SCALE, (p.s * d) / p.d))
    // il punto della carta che era sotto le dita all'inizio resta sotto le dita
    const k = next / p.s
    const tx = mx - p.left - (p.ox - p.left) * k
    const ty = my - p.top - (p.oy - p.top) * k
    const st = stageRef.current
    if (st) {
      st.style.transformOrigin = '0 0'
      st.style.transform = `translate(${tx}px, ${ty}px) scale(${k})`
    }
    pinch.current = { ...p, next, mx, my }
  }
  /** Fine del pizzico: toglie la trasformazione e applica lo zoom vero allo stesso punto */
  const endPinch = (): void => {
    const p = pinch.current
    pinch.current = null
    const st = stageRef.current
    if (st) st.style.transform = ''
    if (!p) return
    const vp = viewportRef.current
    if (Math.abs(p.next - p.s) < 0.001) {
      if (vp) {
        vp.scrollLeft -= p.mx - p.ox
        vp.scrollTop -= p.my - p.oy
      }
      return
    }
    anchor.current = {
      mm: { x: (p.ox - p.left) / p.s + stage.x, y: (p.oy - p.top) / p.s + stage.y },
      cx: p.mx,
      cy: p.my
    }
    setZoom(p.next)
  }
  const touchUp = (e: React.PointerEvent): void => {
    if (e.pointerType !== 'touch') return
    touches.current.delete(e.pointerId)
    if (pan.current?.id === e.pointerId) {
      pan.current = null
      e.stopPropagation()
    }
    if (pinch.current) {
      e.stopPropagation()
      if (touches.current.size < 2) endPinch()
    }
  }

  const onPointerDown = (e: React.PointerEvent): void => {
    if (e.button !== 0) return
    const p = cardPoint(e)
    const { hit, scope: hitScope } = pick(p, e.altKey, !e.shiftKey)
    const top = e.altKey || e.shiftKey ? null : pick(p).hit
    if (!hit) {
      if (e.pointerType === 'touch') {
        // con il dito il vuoto sposta la vista; un tocco senza trascinare deseleziona
        dispatch({ type: 'select', ids: [], scope })
        startPan(e)
        return
      }
      // sul vuoto si trascina un rettangolo di selezione
      if (!e.shiftKey) dispatch({ type: 'select', ids: [], scope })
      marqueeStart.current = { p0: p, base: e.shiftKey ? selection : [] }
      setFrozen(stage)
      overlayRef.current!.setPointerCapture(e.pointerId)
      return
    }
    const sameContainer = hitScope === scope
    const selected = selection.includes(hit.id) && sameContainer
    // Maiuscolo su un livello già selezionato: si decide al rilascio se toglierlo o trascinare
    const deselect = e.shiftKey && selected ? hit.id : null
    let ids: string[]
    if (e.shiftKey && sameContainer) ids = selected ? selection : [...selection, hit.id]
    else ids = selected ? selection : [hit.id]
    dispatch({ type: 'select', ids, scope: hitScope })
    const movable = ids.filter((id) => !findLayer(layers, id)?.locked)
    const frame = frameOf(hit.id)
    const boxes = movable
      .map((id) => findLayer(layers, id))
      .filter((l): l is Layer => !!l && isDrawn(l))
      .map((l) => worldBounds(l))
    begin(e, {
      kind: 'move',
      start: tpl,
      ids: movable,
      frame,
      p0: toFrame(p, frame),
      ref: hit,
      top: top && top.id !== hit.id ? top.id : null,
      deselect,
      down: p,
      box: boxes.length ? unionBounds(boxes) : worldBounds(hit),
      lines: snapLines(movable, frame)
    })
  }

  const onHandleDown = (e: React.PointerEvent, layer: Layer, handle: Handle | 'rotate'): void => {
    if (e.button !== 0) return
    e.stopPropagation()
    const frame = frameOf(layer.id)
    if (handle === 'rotate') {
      const q = toFrame(cardPoint(e), frame)
      begin(e, { kind: 'rotate', start: tpl, layer, frame, a0: angleFrom(anchorPoint(layer), q) })
    } else
      begin(e, {
        kind: 'resize',
        start: tpl,
        layer,
        frame,
        handle,
        lines: snapLines([layer.id], frame)
      })
  }

  const onPointerMove = (e: React.PointerEvent): void => {
    const m = marqueeStart.current
    if (m) {
      const p = cardPoint(e)
      const box = {
        x: Math.min(m.p0.x, p.x),
        y: Math.min(m.p0.y, p.y),
        w: Math.abs(p.x - m.p0.x),
        h: Math.abs(p.y - m.p0.y)
      }
      setMarquee(box)
      const group = scope ? findLayer(layers, scope) : null
      const list = group?.type === 'group' ? group.children : layers
      const chain = group?.type === 'group' ? [...frameOf(group.id), group] : []
      const inside = list
        .filter(
          (l) => isDrawn(l) && l.visible && !l.locked && intersects(worldBounds(l, chain), box)
        )
        .map((l) => l.id)
      dispatch({ type: 'select', ids: [...new Set([...m.base, ...inside])] })
      return
    }
    const g = gesture.current
    if (!g) return
    const q = toFrame(cardPoint(e), g.frame)
    // la griglia è una calamita come gli oggetti: le sue linee e il centro dei suoi riquadri
    // attirano lati e centro di ciò che si sposta quando sono vicini; altrove si va a mezzo mm
    const stepX = e.altKey ? 0 : SNAP
    const stepY = e.altKey ? 0 : SNAP
    const magnet = !e.altKey && guides.snapObjects
    const onGrid = !e.altKey && guides.snapGrid
    const threshold = SNAP_PX / scale
    const none = { x: [], y: [] }
    const { lines: gl, mids } = onGrid
      ? gridSnapLines(shownSteps(gridSteps(guides, tpl), scale), stage)
      : { lines: none, mids: none }
    /** Le linee che attirano: quelle degli oggetti (se l'aggancio è acceso) e quelle della griglia */
    const attract = (base: { x: number[]; y: number[] }): { x: number[]; y: number[] } => ({
      x: [...(magnet ? base.x : []), ...gl.x],
      y: [...(magnet ? base.y : []), ...gl.y]
    })
    let next: Template
    if (g.kind === 'bend') {
      // a passi di mezzo mm; vicino alla retta torna dritta
      const local = toContent(g.layer, q)
      // la maniglia va in ogni direzione: di lato curva, lungo la linea sposta il centro
      const raw = local.y - (g.layer.y + g.layer.h / 2)
      const along = local.x - (g.layer.x + g.layer.w / 2)
      const step = (n: number): number =>
        Math.abs(n) < 0.5 ? 0 : e.altKey ? Math.round(n * 100) / 100 : snap(n, SNAP)
      const bend = step(raw)
      const bendShift = bend ? step(along) : 0
      next = replace(g.start, side, g.layer.id, { ...g.layer, bend, bendShift })
    } else if (g.kind === 'point') {
      const local = toContent(g.layer, q)
      const to = { x: snap(local.x, stepX), y: snap(local.y, stepY) }
      const segs = movePathPoint(layerSegments(g.layer), g.seg, g.pt, to)
      next = replace(g.start, side, g.layer.id, withSegments(g.layer, segs))
    } else if (g.kind === 'end') {
      // l'estremo di una linea: si aggancia a oggetti e griglia, Maiuscolo tiene l'angolo a 15°
      const ends = lineEnds(g.layer)
      const fixed = ends[1 - g.end]
      let p: Point
      if (e.shiftKey) {
        const len = Math.hypot(q.x - fixed.x, q.y - fixed.y)
        const a =
          (snap((Math.atan2(q.y - fixed.y, q.x - fixed.x) * 180) / Math.PI, 15) * Math.PI) / 180
        p = { x: fixed.x + len * Math.cos(a), y: fixed.y + len * Math.sin(a) }
        setSnapped({ x: null, y: null })
      } else {
        const lines = attract(g.lines)
        const hx = nearest([q.x], lines.x, threshold)
        const hy = nearest([q.y], lines.y, threshold)
        p = { x: hx ? hx.line : snap(q.x, stepX), y: hy ? hy.line : snap(q.y, stepY) }
        setSnapped({ x: hx?.line ?? null, y: hy?.line ?? null })
      }
      const [a, b] = g.end === 0 ? [p, fixed] : [fixed, p]
      next = replace(g.start, side, g.layer.id, {
        ...g.layer,
        ...lineFromEnds(g.layer, a, b)
      } as Layer)
    } else if (g.kind === 'guide') {
      // una guida si aggancia ai lati e al centro della carta e dell'area sicura
      const v = g.axis === 'x' ? q.x : q.y
      const card = linesOf([cardArea(tpl, 'card'), cardArea(tpl, 'safe')])[g.axis]
      const hit = nearest(
        [v],
        [...(magnet ? card : []), ...(g.axis === 'x' ? gl.x : gl.y)],
        threshold
      )
      const value = hit ? hit.line : snap(v, g.axis === 'x' ? stepX : stepY)
      setSnapped(g.axis === 'x' ? { x: value, y: null } : { x: null, y: value })
      const list = [...(g.start.guides?.[g.axis] ?? [])]
      list[g.index] = value
      const all = g.start.guides ?? { x: [], y: [] }
      next = { ...g.start, guides: { ...all, [g.axis]: list } }
    } else if (g.kind === 'move') {
      let rx = q.x - g.p0.x
      let ry = q.y - g.p0.y
      // Maiuscolo: solo in orizzontale, in verticale o a 45°, nella direzione più vicina
      const axis = e.shiftKey ? constrainAxis(rx, ry) : null
      if (axis === 'x') ry = 0
      else if (axis === 'y') rx = 0
      else if (axis === 'diagonal') {
        // la distanza sulla diagonale va a passi della griglia
        const d = snap((Math.abs(rx) + Math.abs(ry)) / 2, Math.min(stepX, stepY))
        rx = Math.sign(rx) * d
        ry = Math.sign(ry) * d
      }
      // un lato o il centro vicino a un oggetto o alla griglia si aggancia, il più vicino vince
      // lati e centro vanno sulle linee; il centro anche al centro dei riquadri della griglia
      const moved = { ...g.box, x: g.box.x + rx, y: g.box.y + ry }
      const hit =
        magnet || onGrid ? snapBox(moved, attract(g.lines), threshold) : { x: null, y: null }
      const closer = (
        a: { delta: number; line: number } | null,
        b: { delta: number; line: number } | null
      ): { delta: number; line: number } | null =>
        !a ? b : !b ? a : Math.abs(b.delta) < Math.abs(a.delta) ? b : a
      hit.x = closer(hit.x, nearest([moved.x + moved.w / 2], mids.x, threshold))
      hit.y = closer(hit.y, nearest([moved.y + moved.h / 2], mids.y, threshold))
      // l'asse bloccato non si aggancia; in diagonale nessun aggancio, per restare a 45°
      if (axis === 'y' || axis === 'diagonal') hit.x = null
      if (axis === 'x' || axis === 'diagonal') hit.y = null
      const free = axis === 'diagonal'
      // senza aggancio l'angolo del livello preso va a mezzo mm, gli altri lo seguono
      const dx = hit.x
        ? rx + hit.x.delta
        : axis === 'y' || free
          ? rx
          : snap(g.ref.x + rx, stepX) - g.ref.x
      const dy = hit.y
        ? ry + hit.y.delta
        : axis === 'x' || free
          ? ry
          : snap(g.ref.y + ry, stepY) - g.ref.y
      setSnapped({ x: hit.x?.line ?? null, y: hit.y?.line ?? null })
      next = updateLayers(g.start, side, (l) =>
        g.ids.includes(l.id) ? translateLayer(l, dx, dy) : l
      )
    } else if (g.kind === 'resize') {
      let local = toLocal(g.layer, q)
      let resizeStep: number | { x: number; y: number } = { x: stepX, y: stepY }
      // il lato trascinato si aggancia a oggetti e griglia se il livello è dritto o girato di
      // quarti di giro (le scritte sui fianchi di una scatola): altrimenti i lati sono obliqui
      const turn = ((Math.round(g.layer.rotation) % 360) + 360) % 360
      if (
        (magnet || onGrid) &&
        turn % 90 === 0 &&
        Math.abs(g.layer.rotation - Math.round(g.layer.rotation)) < 0.01
      ) {
        const h = g.handle
        const world = attract(g.lines)
        const a = anchorPoint(g.layer)
        // le linee viste dal livello: girato di un quarto, una verticale della tela è per lui
        // un'orizzontale; `back` riporta la linea presa alla tela, per mostrarla
        const lines =
          turn === 0
            ? world
            : turn === 180
              ? { x: world.x.map((c) => 2 * a.x - c), y: world.y.map((c) => 2 * a.y - c) }
              : turn === 90
                ? { x: world.y.map((c) => a.x + (c - a.y)), y: world.x.map((c) => a.y - (c - a.x)) }
                : { x: world.y.map((c) => a.x - (c - a.y)), y: world.x.map((c) => a.y + (c - a.x)) }
        const hx =
          h.includes('e') || h.includes('w') ? nearest([local.x], lines.x, threshold) : null
        const hy =
          h.includes('n') || h.includes('s') ? nearest([local.y], lines.y, threshold) : null
        local = {
          x: hx ? hx.line : snap(local.x, stepX),
          y: hy ? hy.line : snap(local.y, stepY)
        }
        resizeStep = 0
        const lx = hx?.line ?? null
        const ly = hy?.line ?? null
        setSnapped(
          turn === 0
            ? { x: lx, y: ly }
            : turn === 180
              ? { x: lx === null ? null : 2 * a.x - lx, y: ly === null ? null : 2 * a.y - ly }
              : turn === 90
                ? {
                    x: ly === null ? null : a.x - (ly - a.y),
                    y: lx === null ? null : a.y + (lx - a.x)
                  }
                : {
                    x: ly === null ? null : a.x + (ly - a.y),
                    y: lx === null ? null : a.y - (lx - a.x)
                  }
        )
      }
      const box = resizeWithHandle(g.layer, g.handle, local, {
        // Maiuscolo inverte il blocco delle proporzioni; Cmd (Ctrl su Windows) dal centro
        keepRatio: e.shiftKey !== isRatioLocked(g.layer.type),
        step: resizeStep,
        fromCenter: e.metaKey || e.ctrlKey
      })
      // un livello girato ruota intorno al suo punto di ancoraggio, che con la misura si sposta:
      // il lato opposto a quello trascinato resta dov'era, così quello trascinato segue il puntatore
      let placed = box
      if (g.layer.rotation) {
        const h = g.handle
        const center = e.metaKey || e.ctrlKey
        const still = (b: { x: number; y: number; w: number; h: number }): Point => ({
          x:
            center || !(h.includes('e') || h.includes('w'))
              ? b.x + b.w / 2
              : h.includes('e')
                ? b.x
                : b.x + b.w,
          y:
            center || !(h.includes('n') || h.includes('s'))
              ? b.y + b.h / 2
              : h.includes('s')
                ? b.y
                : b.y + b.h
        })
        const was = rotateAround(still(g.layer), anchorPoint(g.layer), g.layer.rotation)
        const resized = { ...g.layer, ...box }
        const now = rotateAround(still(resized), anchorPoint(resized), g.layer.rotation)
        placed = { ...box, x: box.x + was.x - now.x, y: box.y + was.y - now.y }
      }
      next = replace(g.start, side, g.layer.id, applyBounds(g.layer, placed))
    } else {
      const raw = g.layer.rotation + angleFrom(anchorPoint(g.layer), q) - g.a0
      const rotation = normalizeAngle(e.shiftKey ? snap(raw, 15) : Math.round(raw * 10) / 10)
      next = replace(g.start, side, g.layer.id, { ...g.layer, rotation } as Layer)
    }
    dispatch({ type: 'gestureUpdate', template: next })
  }

  const onPointerUp = (e: React.PointerEvent): void => {
    if (marqueeStart.current) {
      marqueeStart.current = null
      setMarquee(null)
      setFrozen(null)
      overlayRef.current?.releasePointerCapture(e.pointerId)
      return
    }
    if (!gesture.current) return
    const ended = gesture.current
    gesture.current = null
    // una guida trascinata fuori dalla carta si toglie
    if (ended.kind === 'guide') {
      const list = tpl.guides?.[ended.axis] ?? []
      const v = list[ended.index]
      const size = ended.axis === 'x' ? tpl.width : tpl.height
      if (v !== undefined && (v < -tpl.bleed || v > size + tpl.bleed)) {
        const guides = tpl.guides ?? { x: [], y: [] }
        dispatch({
          type: 'gestureUpdate',
          template: {
            ...tpl,
            guides: { ...guides, [ended.axis]: list.filter((_, i) => i !== ended.index) }
          }
        })
      }
    }
    setFrozen(null)
    setSnapped({ x: null, y: null })
    overlayRef.current?.releasePointerCapture(e.pointerId)
    dispatch({ type: 'gestureEnd' })
    if (ended.kind === 'move') {
      const p = cardPoint(e)
      const click = Math.hypot(p.x - ended.down.x, p.y - ended.down.y) * scale < 3
      if (click && ended.deselect)
        // Maiuscolo + clic senza trascinare su un livello selezionato lo toglie dalla selezione
        dispatch({ type: 'select', ids: selection.filter((id) => id !== ended.deselect) })
      else if (click && ended.top) {
        // un clic senza trascinare sopra il livello selezionato ma coperto sceglie quello in cima
        const { hit, scope: hitScope } = pick(p)
        if (hit) dispatch({ type: 'select', ids: [hit.id], scope: hitScope })
      }
    }
  }

  /**
   * Doppio clic su una griglia: si entra nel gruppo della casella cliccata (quello del contenuto
   * o di una regola) e si seleziona il livello sotto il puntatore, che sta nella prima casella
   */
  const enterGrid = (grid: GridLayer, p: Point): void => {
    const q = toContent(grid, toFrame(p, frameOf(grid.id)))
    const { centers } = gridGeometry(grid)
    if (!centers.length) return
    const local = { x: q.x - grid.x, y: q.y - grid.y }
    let k = 0
    centers.forEach((c, i) => {
      if (
        Math.hypot(c.x - local.x, c.y - local.y) <
        Math.hypot(centers[k].x - local.x, centers[k].y - local.y)
      )
        k = i
    })
    // il gruppo che la casella disegna: quello della regola, se una regola lo cambia
    const drawn = walkLayers(display[side]).find((l) => l.id === grid.id)
    const name = (drawn?.type === 'grid' && drawn.cells?.[k]?.name) || grid.content.trim()
    const group = grid.groups.find((g) => g.name === name)
    if (!group) return
    // il gruppo sta nella prima casella, o in quella di riferimento della sua regola
    const rule =
      grid.content.trim() === name
        ? -1
        : grid.cellRules.findIndex((r) => r.content?.trim() === name)
    const home = centers[rule >= 0 ? ruleAnchor(grid, rule) : 0] ?? centers[0]
    const at = { x: q.x + home.x - centers[k].x, y: q.y + home.y - centers[k].y }
    const child = group.children.find((l) => !l.locked && hitTest(l, at, hitPad))
    dispatch({ type: 'select', ids: [child?.id ?? group.id], scope: child ? group.id : grid.id })
  }

  /**
   * Doppio clic su un gruppo: si entra nel gruppo e si seleziona il figlio sotto il puntatore.
   * Su una forma si modificano i suoi punti; già in modifica, aggiunge un punto sul contorno
   */
  const onDoubleClick = (e: React.MouseEvent): void => {
    const p = cardPoint(e)
    if (editing) {
      const local = toContent(editing, toFrame(p, frameOf(editing.id)))
      const added = insertPathPoint(layerSegments(editing), local, (HIT_PX * 2) / scale)
      if (added) {
        const corners = shiftCorners(editing.corners, added.at, 1)
        const next = { ...withSegments(editing, added.segs), corners }
        if (!corners) delete next.corners
        dispatch({ type: 'change', template: replace(tpl, side, editing.id, next) })
        setActiveSeg(added.at)
        return
      }
    }
    const { hit } = pick(p)
    if (hit?.type === 'shape' && hit.shape !== 'line' && !hit.locked) {
      dispatch({ type: 'points', id: hit.id })
      return
    }
    if (hit?.type === 'grid') return enterGrid(hit, p)
    if (!hit || hit.type !== 'group') return
    const q = toFrame(p, [...frameOf(hit.id), hit])
    const child = hit.children.find((l) => !l.locked && hitTest(l, q, hitPad))
    dispatch({ type: 'select', ids: child ? [child.id] : [], scope: hit.id })
  }

  const px = 1 / scale
  const selected = selection
    .map((id) => findLayer(layers, id))
    .filter((l): l is Layer => l !== null && isDrawn(l))
  const scopeGroup = scope ? findLayer(layers, scope) : null

  return (
    <>
      <div
        className="canvas-viewport"
        ref={viewportRef}
        onPointerDownCapture={touchDown}
        onPointerMoveCapture={touchMove}
        onPointerUpCapture={touchUp}
        onPointerCancelCapture={touchUp}
        onPointerDown={(e) => {
          // anche fuori dalla carta si può iniziare un rettangolo di selezione
          if (e.target !== e.currentTarget || e.button !== 0) return
          // un clic sulle barre di scorrimento (su Windows occupano spazio) non deseleziona
          const el = e.currentTarget
          const r = el.getBoundingClientRect()
          if (e.clientX - r.left >= el.clientWidth || e.clientY - r.top >= el.clientHeight) return
          if (!e.shiftKey) dispatch({ type: 'select', ids: [], scope: null })
          if (e.pointerType === 'touch') return startPan(e)
          marqueeStart.current = { p0: cardPoint(e), base: e.shiftKey ? selection : [] }
          setFrozen(stage)
          overlayRef.current?.setPointerCapture(e.pointerId)
        }}
      >
        <div
          className="canvas-stage"
          ref={stageRef}
          style={{ width: stage.w * scale, height: stage.h * scale }}
        >
          <ShowEmptyContext.Provider value={true}>
            <FittedBoxContext.Provider value={onFittedBox}>
              <CardSvg
                template={display}
                side={side}
                scale={scale}
                mode={guides.bleed ? 'bleed' : 'trim'}
                pasteboard={stage}
              />
            </FittedBoxContext.Provider>
          </ShowEmptyContext.Provider>
          <svg
            ref={overlayRef}
            className="canvas-overlay"
            width={stage.w * scale}
            height={stage.h * scale}
            viewBox={`${stage.x} ${stage.y} ${stage.w} ${stage.h}`}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            onDoubleClick={onDoubleClick}
          >
            {guides.grid && (
              <GridLines stage={stage} step={shownSteps(gridSteps(guides, tpl), scale)} />
            )}
            {guides.safe && (
              <CardOutline
                template={tpl}
                inset={tpl.safeMargin}
                className="safe-area"
                vectorEffect="non-scaling-stroke"
              />
            )}
            {tpl.net && <NetGuide net={tpl.net} width={tpl.width} height={tpl.height} />}
            {(['x', 'y'] as const).map((axis) =>
              (tpl.guides?.[axis] ?? []).map((v, index) => {
                const line =
                  axis === 'x'
                    ? { x1: v, x2: v, y1: stage.y, y2: stage.y + stage.h }
                    : { x1: stage.x, x2: stage.x + stage.w, y1: v, y2: v }
                return (
                  <g key={`${axis}${index}`} className={`manual-guide ${axis}`}>
                    <line {...line} vectorEffect="non-scaling-stroke" />
                    {/* linea larga e invisibile: si prende facilmente col mouse; le guide
                        bloccate non si prendono, così non si spostano per sbaglio */}
                    {!tpl.guides?.locked && (
                      <line
                        {...line}
                        className="manual-guide-hit"
                        style={{ strokeWidth: 8 * px }}
                        onPointerDown={(e) => {
                          if (e.button !== 0) return
                          e.stopPropagation()
                          begin(e, { kind: 'guide', start: tpl, axis, index, frame: [] })
                        }}
                      >
                        <title>{t('editor.guideDragHint')}</title>
                      </line>
                    )}
                  </g>
                )
              })
            )}
            {/* Contorni: il riquadro di ogni livello visibile, anche dentro i gruppi; solo qui */}
            {guides.outlines &&
              layerFrames(layers).map(({ chain, layer: l }) => (
                <Framed key={`box${l.id}`} chain={chain} layer={l}>
                  <Outline b={l} className="layer-box-outline" />
                </Framed>
              ))}
            {/* i livelli che escono dalla carta hanno un contorno: si ritrovano anche se chiari */}
            {layers
              .filter((l) => isDrawn(l) && l.visible && !inside(worldBounds(l, []), bleedBox))
              .map((l) => (
                <Framed key={l.id} chain={[]} layer={l}>
                  <Outline b={l} className="outside-outline" />
                </Framed>
              ))}
            {/* snap point di Tabletop Simulator: non si stampano, si vedono solo qui */}
            {(guides.ttsSnaps ? snapPoints(display[side], { variables, styles, assets }) : []).map(
              (p, i) => (
                <g key={`snap${i}`} className="tts-snap" transform={`translate(${p.x} ${p.y})`}>
                  <circle r={6 * px} vectorEffect="non-scaling-stroke" />
                  <path
                    d={`M${-9 * px} 0H${9 * px}M0 ${-9 * px}V${9 * px}`}
                    vectorEffect="non-scaling-stroke"
                  />
                  {/* come in TTS: la freccia punta dove andrà il lato alto dell'oggetto */}
                  {p.angle !== null && (
                    <path
                      className="tts-snap-dir"
                      d={`M0 0V${-16 * px}M${-4 * px} ${-12 * px}L0 ${-16 * px}L${4 * px} ${-12 * px}`}
                      transform={`rotate(${p.angle})`}
                      vectorEffect="non-scaling-stroke"
                    />
                  )}
                  {p.tags.length > 0 && <title>{p.tags.join(', ')}</title>}
                </g>
              )
            )}
            {snapped.x !== null && (
              <line
                x1={snapped.x}
                x2={snapped.x}
                y1={stage.y}
                y2={stage.y + stage.h}
                className="snap-guide"
                vectorEffect="non-scaling-stroke"
              />
            )}
            {snapped.y !== null && (
              <line
                x1={stage.x}
                x2={stage.x + stage.w}
                y1={snapped.y}
                y2={snapped.y}
                className="snap-guide"
                vectorEffect="non-scaling-stroke"
              />
            )}
            {marquee && (
              <rect
                x={marquee.x}
                y={marquee.y}
                width={marquee.w}
                height={marquee.h}
                className="marquee"
                vectorEffect="non-scaling-stroke"
              />
            )}
            {scopeGroup && (
              <Framed chain={frameOf(scopeGroup.id)} layer={scopeGroup}>
                <Outline b={scopeGroup} className="scope-outline" />
              </Framed>
            )}
            {selected.map((l) => (
              <Framed key={l.id} chain={frameOf(l.id)} layer={l}>
                <Outline b={l} className={l.locked ? 'sel-outline locked' : 'sel-outline'} />
                {/* una cornice che segue il testo è disegnata altrove: il tratteggio dice dove */}
                {fitted[l.id] && <Outline b={fitted[l.id]} className="fit-outline" />}
                {selected.length === 1 && !l.locked && l.type === 'shape' && l.shape === 'line' && (
                  <>
                    <circle
                      // la maniglia della curva si specchia con la linea
                      transform={flipTransform(l)}
                      cx={lineCurve(l).mid.x}
                      cy={lineCurve(l).mid.y}
                      r={(handlePx / 2) * px}
                      className="handle line-bend"
                      vectorEffect="non-scaling-stroke"
                      onPointerDown={(e) => {
                        if (e.button !== 0) return
                        e.stopPropagation()
                        begin(e, { kind: 'bend', start: tpl, layer: l, frame: frameOf(l.id) })
                      }}
                    >
                      <title>{t('editor.bendHint')}</title>
                    </circle>
                    {[l.x, l.x + l.w].map((x, i) => (
                      <circle
                        key={i}
                        cx={x}
                        cy={l.y + l.h / 2}
                        r={(handlePx / 2) * px}
                        className="handle line-end"
                        vectorEffect="non-scaling-stroke"
                        onPointerDown={(e) => {
                          if (e.button !== 0) return
                          e.stopPropagation()
                          begin(e, {
                            kind: 'end',
                            start: tpl,
                            layer: l,
                            end: i as 0 | 1,
                            frame: frameOf(l.id),
                            lines: snapLines([l.id], frameOf(l.id))
                          })
                        }}
                      />
                    ))}
                  </>
                )}
                {editing && editing.id === l.id && (
                  // i punti si vedono dove li disegna la forma specchiata
                  <g transform={flipTransform(editing)}>
                    <PointHandles
                      layer={editing}
                      px={px}
                      active={activeSeg}
                      onDown={(e, seg, pt, anchor) => {
                        if (e.button !== 0) return
                        e.stopPropagation()
                        if (anchor) setActiveSeg(seg)
                        begin(e, {
                          kind: 'point',
                          start: tpl,
                          layer: editing,
                          frame: frameOf(l.id),
                          seg,
                          pt
                        })
                      }}
                    />
                  </g>
                )}
                {selected.length === 1 &&
                  !l.locked &&
                  !(editing && editing.id === l.id) &&
                  !(l.type === 'shape' && l.shape === 'line') && (
                    <>
                      <line
                        x1={l.x + l.w / 2}
                        y1={l.y}
                        x2={l.x + l.w / 2}
                        y2={l.y - ROTATE_PX * px}
                        className="sel-outline"
                        vectorEffect="non-scaling-stroke"
                      />
                      <circle
                        cx={l.x + l.w / 2}
                        cy={l.y - ROTATE_PX * px}
                        r={(handlePx / 2) * px}
                        className="handle rotate"
                        vectorEffect="non-scaling-stroke"
                        onPointerDown={(e) => onHandleDown(e, l, 'rotate')}
                      >
                        <title>{t('editor.rotateHint')}</title>
                      </circle>
                      {/* una griglia con la casella fissa prende la misura dalle caselle */}
                      {!(l.type === 'grid' && l.cellSize) &&
                        HANDLES.map((h) => {
                          const pos = handlePosition(l, h)
                          return (
                            <rect
                              key={h}
                              x={pos.x - (handlePx / 2) * px}
                              y={pos.y - (handlePx / 2) * px}
                              width={handlePx * px}
                              height={handlePx * px}
                              className={`handle h-${h}`}
                              vectorEffect="non-scaling-stroke"
                              onPointerDown={(e) => onHandleDown(e, l, h)}
                            />
                          )
                        })}
                    </>
                  )}
              </Framed>
            ))}
          </svg>
        </div>
      </div>
      <div className="zoom-controls">
        {/* le guide restano disegnate come sono: chiuso il tasto, si nascondono solo i comandi */}
        {toolsOpen && (
          <>
            <button
              className={guides.bleed ? 'active' : ''}
              aria-pressed={guides.bleed}
              onClick={() => setGuide('bleed', !guides.bleed)}
              title={t('tip.showBleed')}
            >
              {t('editor.showBleed')}
            </button>
            <button
              className={guides.safe ? 'active' : ''}
              aria-pressed={guides.safe}
              onClick={() => setGuide('safe', !guides.safe)}
              title={t('tip.showSafe')}
            >
              {t('editor.showSafe')}
            </button>
            <button
              className={guides.outlines ? 'active' : ''}
              aria-pressed={guides.outlines}
              onClick={() => setGuide('outlines', !guides.outlines)}
              title={t('tip.showOutlines')}
            >
              {t('editor.showOutlines')}
            </button>
            {walkLayers(layers).some((l) => l.snap) && (
              <button
                className={guides.ttsSnaps ? 'active' : ''}
                aria-pressed={guides.ttsSnaps}
                onClick={() => setGuide('ttsSnaps', !guides.ttsSnaps)}
                title={t('tip.showSnaps')}
              >
                {t('editor.showSnaps')}
              </button>
            )}
          </>
        )}
        {toolsOpen && (
          <>
            <span className="zoom-sep" />
            <button
              className={guides.grid ? 'active' : ''}
              aria-pressed={guides.grid}
              onClick={() => setGuide('grid', !guides.grid)}
              title={t('tip.showGrid')}
            >
              {t('editor.showGrid')}
            </button>
            <GridStepField
              title={t('editor.gridStepX')}
              mm={guides.gridStep}
              parts={guides.gridColumns}
              divide={guides.gridDivideX}
              unit={lengthUnit}
              onMm={(n) => setGuide('gridStep', n)}
              onParts={(n) => setGuide('gridColumns', n)}
              onDivide={(on) => setGuide('gridDivideX', on)}
            />
            <span className="muted small">×</span>
            <GridStepField
              title={t('editor.gridStepY')}
              mm={guides.gridStepY ?? guides.gridStep}
              parts={guides.gridRows}
              divide={guides.gridDivideY}
              unit={lengthUnit}
              onMm={(n) => setGuide('gridStepY', n)}
              onParts={(n) => setGuide('gridRows', n)}
              onDivide={(on) => setGuide('gridDivideY', on)}
            />
          </>
        )}
        {toolsOpen && (
          <>
            <span className="zoom-sep" />
            <span className="muted small" title={t('editor.snapHint')}>
              {t('editor.snap')}
            </span>
            <button
              className={guides.snapGrid ? 'active' : ''}
              aria-pressed={guides.snapGrid}
              title={t('editor.snapHint')}
              onClick={() => setGuide('snapGrid', !guides.snapGrid)}
            >
              {t('editor.snapGrid')}
            </button>
            <button
              className={guides.snapObjects ? 'active' : ''}
              aria-pressed={guides.snapObjects}
              title={t('editor.snapHint')}
              onClick={() => setGuide('snapObjects', !guides.snapObjects)}
            >
              {t('editor.snapObjects')}
            </button>
            <span className="zoom-sep" />
          </>
        )}
        <button
          className={'guides-toggle' + (toolsOpen ? ' active' : '')}
          aria-expanded={toolsOpen}
          title={t(toolsOpen ? 'editor.guidesClose' : 'editor.guidesOpen')}
          onClick={toggleTools}
        >
          <GridIcon /> {t('editor.guides')} {toolsOpen ? '›' : '‹'}
        </button>
        <span className="zoom-sep" />
        <button onClick={() => setZoom(stepZoom(scale, -1))} title={t('editor.zoomOut')}>
          −
        </button>
        <button
          className={zoom === null ? 'active' : ''}
          onClick={() => setZoom(null)}
          title={t('tip.zoomFit')}
        >
          {t('editor.zoomFit')}
        </button>
        <button onClick={() => setZoom(stepZoom(scale, 1))} title={t('editor.zoomIn')}>
          +
        </button>
        <span className="muted small" title={t('editor.zoomHint')}>
          {Math.round((scale / 3.78) * 100)}%
        </span>
      </div>
    </>
  )
}

interface Guides {
  bleed: boolean
  safe: boolean
  /** Griglia disegnata sulla tela e suo passo in mm */
  grid: boolean
  /** Passo in orizzontale in mm (anche in verticale nelle impostazioni salvate prima) */
  gridStep: number
  /** Passo in verticale in mm; null = come in orizzontale (impostazioni salvate prima) */
  gridStepY: number | null
  /** Il passo è una parte della larghezza (altezza) del componente, invece di una misura */
  gridDivideX: boolean
  gridDivideY: boolean
  /** In quante colonne e righe si divide il componente */
  gridColumns: number
  gridRows: number
  /** Spostamenti e ridimensionamenti si agganciano alla griglia */
  snapGrid: boolean
  /** Lati e centri si agganciano a quelli degli altri oggetti e della carta */
  snapObjects: boolean
  /** Mirini degli snap point di Tabletop Simulator: nasconderli non li toglie dall'esportazione */
  ttsSnaps: boolean
  /** Il riquadro di ogni livello, tratteggiato: si vede lo spazio anche di un testo vuoto */
  outlines: boolean
}

const GUIDES_KEY = 'editorGuides'

const DEFAULT_GUIDES: Guides = {
  bleed: true,
  safe: true,
  grid: false,
  gridStep: 5,
  gridStepY: null,
  gridDivideX: false,
  gridDivideY: false,
  gridColumns: 4,
  gridRows: 4,
  snapGrid: false,
  snapObjects: true,
  ttsSnaps: true,
  outlines: false
}

/** I livelli disegnati e visibili, anche dentro i gruppi, con i gruppi che li contengono */
function layerFrames(layers: Layer[], chain: Layer[] = []): { chain: Layer[]; layer: Layer }[] {
  return layers.flatMap((l) =>
    !l.visible || !isDrawn(l)
      ? []
      : l.type === 'group'
        ? layerFrames(l.children, [...chain, l])
        : [{ chain, layer: l }]
  )
}

function loadGuides(): Guides {
  try {
    const g: Guides = { ...DEFAULT_GUIDES, ...JSON.parse(localStorage.getItem(GUIDES_KEY) ?? '{}') }
    // prima il passo era uno solo: vale anche in verticale
    return { ...g, gridStepY: g.gridStepY ?? g.gridStep }
  } catch {
    return DEFAULT_GUIDES
  }
}

/** Passo della griglia in mm, in orizzontale e in verticale: una misura o una parte del componente */
function gridSteps(g: Guides, tpl: { width: number; height: number }): { x: number; y: number } {
  const x = g.gridDivideX ? tpl.width / Math.max(1, g.gridColumns) : g.gridStep
  const y = g.gridDivideY ? tpl.height / Math.max(1, g.gridRows) : (g.gridStepY ?? g.gridStep)
  return { x, y }
}

/**
 * Le linee della griglia che attirano gli oggetti, nell'area della tela, e il centro dei riquadri
 * tra due linee, che attira solo il centro degli oggetti
 */
function gridSnapLines(
  step: { x: number; y: number },
  stage: Bounds
): { lines: { x: number[]; y: number[] }; mids: { x: number[]; y: number[] } } {
  const along = (s: number, from: number, size: number, shift: number): number[] => {
    if (!(s > 0)) return []
    const out: number[] = []
    for (let k = Math.floor(from / s) - 1; (k + shift) * s <= from + size && out.length < 2000; k++)
      out.push((k + shift) * s)
    return out
  }
  return {
    lines: { x: along(step.x, stage.x, stage.w, 0), y: along(step.y, stage.y, stage.h, 0) },
    mids: { x: along(step.x, stage.x, stage.w, 0.5), y: along(step.y, stage.y, stage.h, 0.5) }
  }
}

/** Un passo della griglia: una misura nell'unità scelta, o in quante parti dividere il componente */
function GridStepField({
  title,
  mm,
  parts,
  divide,
  unit,
  onMm,
  onParts,
  onDivide
}: {
  title: string
  mm: number
  parts: number
  divide: boolean
  unit: LengthUnit
  onMm(n: number): void
  onParts(n: number): void
  onDivide(on: boolean): void
}): React.JSX.Element {
  const { t } = useI18n()
  const shown = divide ? String(parts) : String(toUnit(mm, unit))
  const [text, setText] = useState(shown)
  // cambiate l'unità o la modalità, il campo si riscrive
  const mode = `${unit}|${divide}`
  const [was, setWas] = useState(mode)
  if (was !== mode) {
    setWas(mode)
    setText(shown)
  }
  return (
    <>
      <input
        className="num grid-step"
        title={title}
        value={text}
        onChange={(e) => {
          setText(e.target.value)
          const v = Number(e.target.value.replace(',', '.'))
          if (divide) {
            if (Number.isInteger(v) && v >= 1 && v <= 200) onParts(v)
          } else {
            const n = fromUnit(v, unit)
            if (Number.isFinite(n) && n >= 0.1 && n <= 50) onMm(n)
          }
        }}
        onBlur={() => setText(shown)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') (e.target as HTMLInputElement).blur()
        }}
      />
      <select
        className="grid-mode"
        title={t('editor.gridModeHint')}
        value={divide ? 'parts' : 'size'}
        onChange={(e) => onDivide(e.target.value === 'parts')}
      >
        <option value="size">{UNIT_LABEL[unit]}</option>
        <option value="parts">{t('editor.gridParts')}</option>
      </select>
    </>
  )
}

/**
 * Il passo delle linee che si vedono: se la griglia è troppo fitta si disegna una linea ogni
 * tanto, e l'aggancio usa le stesse linee, così non si aggancia a linee che non si vedono
 */
function shownSteps(step: { x: number; y: number }, scale: number): { x: number; y: number } {
  const shown = (s: number): number =>
    s > 0 ? s * Math.max(1, Math.ceil(GRID_MIN_PX / (s * scale))) : s
  return { x: shown(step.x), y: shown(step.y) }
}

/** Griglia con origine nell'angolo della carta, al passo delle linee che si vedono */
function GridLines({
  stage,
  step
}: {
  stage: Bounds
  step: { x: number; y: number }
}): React.JSX.Element {
  const sx = step.x
  const sy = step.y
  const xs: number[] = []
  const ys: number[] = []
  // si conta in passi interi: sommando un passo come 63/7 gli errori di arrotondamento crescono
  for (let k = Math.ceil(stage.x / sx); k * sx <= stage.x + stage.w + 1e-6; k++) xs.push(k * sx)
  for (let k = Math.ceil(stage.y / sy); k * sy <= stage.y + stage.h + 1e-6; k++) ys.push(k * sy)
  return (
    <g className="grid-lines">
      {xs.map((x) => (
        <line
          key={`x${x}`}
          x1={x}
          x2={x}
          y1={stage.y}
          y2={stage.y + stage.h}
          vectorEffect="non-scaling-stroke"
        />
      ))}
      {ys.map((y) => (
        <line
          key={`y${y}`}
          x1={stage.x}
          x2={stage.x + stage.w}
          y1={y}
          y2={y}
          vectorEffect="non-scaling-stroke"
        />
      ))}
    </g>
  )
}

/**
 * Disegna i figli nel sistema del livello: rotazioni e riflessioni dei gruppi che lo contengono e
 * la sua rotazione. La riflessione del livello non cambia il riquadro né le maniglie: quella si
 * mette con Flipped sui punti e sulla curva
 */
function Framed({
  chain,
  layer,
  children
}: {
  chain: Layer[]
  layer: Layer
  children: React.ReactNode
}): React.JSX.Element {
  return [...chain, layer].reduceRight<React.JSX.Element>(
    (inner, l) => {
      const a = anchorPoint(l)
      const turn = l.rotation ? `rotate(${l.rotation} ${a.x} ${a.y})` : ''
      const flip = l === layer ? '' : (flipTransform(l) ?? '')
      return <g transform={`${turn} ${flip}`.trim() || undefined}>{inner}</g>
    },
    <>{children}</>
  )
}

function Outline({ b, className }: { b: Bounds; className: string }): React.JSX.Element {
  return (
    <rect
      x={b.x}
      y={b.y}
      width={b.w}
      height={b.h}
      className={className}
      vectorEffect="non-scaling-stroke"
    />
  )
}

/** Carta con un margine, allargata ai livelli che ne escono */
function stageBounds(card: Bounds, layers: Layer[]): Bounds {
  let x1 = card.x - PASTEBOARD
  let y1 = card.y - PASTEBOARD
  let x2 = card.x + card.w + PASTEBOARD
  let y2 = card.y + card.h + PASTEBOARD
  for (const l of layers) {
    if (!isDrawn(l) || !l.visible) continue
    const w = worldBounds(l, [])
    x1 = Math.min(x1, w.x - 2)
    y1 = Math.min(y1, w.y - 2)
    x2 = Math.max(x2, w.x + w.w + 2)
    y2 = Math.max(y2, w.y + w.h + 2)
  }
  return { x: x1, y: y1, w: x2 - x1, h: y2 - y1 }
}

function inside(a: Bounds, b: Bounds): boolean {
  return a.x >= b.x && a.y >= b.y && a.x + a.w <= b.x + b.w && a.y + a.h <= b.y + b.h
}

function intersects(a: Bounds, b: Bounds): boolean {
  return a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h
}

function applyBounds(l: Layer, b: Bounds): Layer {
  return l.type === 'group' || l.type === 'grid' ? transformInto(l, b) : ({ ...l, ...b } as Layer)
}

/**
 * I punti di una forma in modifica: quadrati per i punti del contorno, cerchi per i controlli
 * delle curve, legati con una linea al loro punto
 */
function PointHandles({
  layer,
  px,
  active,
  onDown
}: {
  layer: ShapeLayer
  px: number
  active: number | null
  onDown: (e: React.PointerEvent, seg: number, pt: number, anchor: boolean) => void
}): React.JSX.Element {
  const { t } = useI18n()
  const handles = pathHandles(layerSegments(layer))
  const s = (useCoarsePointer() ? HANDLE_PX * 2 : HANDLE_PX) * px
  return (
    <g className="point-handles">
      <rect
        x={layer.x}
        y={layer.y}
        width={layer.w}
        height={layer.h}
        className="points-outline"
        vectorEffect="non-scaling-stroke"
      />
      {handles
        .filter((h) => h.kind === 'control' && h.to)
        .map((h) => (
          <line
            key={`l${h.seg}-${h.pt}`}
            x1={h.to!.x}
            y1={h.to!.y}
            x2={h.at.x}
            y2={h.at.y}
            className="control-line"
            vectorEffect="non-scaling-stroke"
          />
        ))}
      {handles.map((h) =>
        h.kind === 'control' ? (
          <circle
            key={`c${h.seg}-${h.pt}`}
            cx={h.at.x}
            cy={h.at.y}
            r={s / 2.6}
            className="handle point-control"
            vectorEffect="non-scaling-stroke"
            onPointerDown={(e) => onDown(e, h.seg, h.pt, false)}
          />
        ) : (
          <rect
            key={`a${h.seg}`}
            x={h.at.x - s / 2}
            y={h.at.y - s / 2}
            width={s}
            height={s}
            className={h.seg === active ? 'handle point-anchor active' : 'handle point-anchor'}
            vectorEffect="non-scaling-stroke"
            onPointerDown={(e) => onDown(e, h.seg, h.pt, true)}
          >
            <title>{t('editor.pointHint')}</title>
          </rect>
        )
      )}
    </g>
  )
}

function replace(t: Template, side: 'front' | 'back', id: string, layer: Layer): Template {
  return updateLayers(t, side, (l) => (l.id === id ? layer : l))
}

/** 3.78 px/mm è il 100% a 96 dpi */
function stepZoom(current: number, dir: 1 | -1): number {
  const levels = ZOOMS.map((z) => z * 3.78 * 0.25)
  if (dir > 0) return levels.find((z) => z > current + 0.01) ?? levels[levels.length - 1]
  return [...levels].reverse().find((z) => z < current - 0.01) ?? levels[0]
}

/**
 * La fustella di una scatola sopra i livelli: ciò che sta fuori dal contorno è velato (in stampa
 * viene tagliato), il taglio è una linea continua e le pieghe sono tratteggiate. Non si tocca.
 */
function NetGuide({
  net,
  width,
  height
}: {
  net: NonNullable<Template['net']>
  width: number
  height: number
}): React.JSX.Element {
  const id = useId()
  return (
    <g className="net-guide" data-net={net.box}>
      <mask id={id}>
        <rect x={-500} y={-500} width={width + 1000} height={height + 1000} fill="#fff" />
        {net.pieces.map((q) => (
          <path key={q.piece} d={q.cut} transform={`translate(${q.x} ${q.y})`} fill="#000" />
        ))}
      </mask>
      <rect
        className="net-outside"
        x={0}
        y={0}
        width={width}
        height={height}
        mask={`url(#${id})`}
      />
      {net.pieces.map((q) => (
        <g key={q.piece} transform={`translate(${q.x} ${q.y})`}>
          <path className="net-fold" d={q.folds} vectorEffect="non-scaling-stroke" />
          <path className="net-cut" d={q.cut} vectorEffect="non-scaling-stroke" />
        </g>
      ))}
    </g>
  )
}
