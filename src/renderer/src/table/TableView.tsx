import { memo, useEffect, useMemo, useRef, useState } from 'react'
import type { LoadedProject, LoadedSet } from '../../../shared/project'
import type { Template } from '../../../shared/model/template'
import type { ProjectMeta } from '../../../shared/model/system'
import type { Setup } from '../../../shared/model/setup'
import { randomSeed } from '../../../shared/model/random'
import { playtestCatalog } from '../../../shared/playtestCatalog'
import {
  applyAction,
  arrangePlaces,
  pieceById,
  replayTable,
  seededRandom,
  riders,
  shuffledOrder,
  takenId,
  topCard,
  type TableAction,
  type TableActionBody,
  type TableCard,
  type TablePiece,
  type TableState
} from '../../../shared/table'
import SetupDiagram, { CardFace } from '../render/SetupDiagram'
import { setupView } from '../render/setupGeometry'
import { useI18n } from '../i18n/context'
import {
  TABLE_FONT,
  accepts,
  cardSource,
  hasNotes,
  layoutSetup,
  layoutTable,
  pieceSize,
  startTable,
  tableLayer,
  tableSources,
  type GameLayout,
  type TableTarget
} from './start'

// Il tavolo di gioco (laboratorio): la preparazione di uno schema del tavolo diventa una partita.
// Gli oggetti si spostano, si girano e ruotano; ogni gesto è un'azione numerata (shared/table.ts)
// e il log è la lista stessa. Per ora un giocatore solo, senza salvataggio.

const MIN_K = 0.3
const MAX_K = 12
/** Margine attorno allo schema quando si adatta la vista, in mm */
const FIT_MARGIN = 20
/** Spostamento in mm sotto il quale un clic resta un clic */
const DRAG_SLOP = 1
/** Larghezza della barra a destra in pixel: di base, minima e massima */
const SIDE_DEFAULT = 300
const SIDE_MIN = 200
const SIDE_MAX = 720

interface ViewBox {
  /** Centro della vista in mm */
  cx: number
  cy: number
  /** Pixel per mm */
  k: number
}

/** Una parte dello schema disegnata come immagine fissa, con la sua geometria */
interface Layer {
  setup: Setup
  dx: number
  dy: number
  view: ReturnType<typeof setupView>
}

type Gesture =
  | {
      kind: 'drag'
      /** L'oggetto afferrato */
      id: string
      /** Gli oggetti che si spostano: quelli scelti e quelli appoggiati sopra */
      moving: string[]
      /** Scelti, per l'azione: senza quelli appoggiati */
      ids: string[]
      dx: number
      dy: number
      x: number
      y: number
      moved: boolean
    }
  | { kind: 'pan'; sx: number; sy: number; cx: number; cy: number }
  /** Riquadro di selezione, in mm del tavolo; `base` resta scelto (⌘/Ctrl) */
  | { kind: 'box'; sx: number; sy: number; x: number; y: number; base: string[] }
  | null

const Piece = memo(function Piece({
  piece,
  x,
  y,
  selected,
  sets,
  templates,
  project
}: {
  piece: TablePiece
  x: number
  y: number
  selected: boolean
  sets: LoadedSet[]
  templates: Template[]
  project: ProjectMeta
}): React.JSX.Element {
  const top = topCard(piece)
  const { w, h } = pieceSize(top, sets, templates, piece.scale)
  const layers =
    piece.kind === 'deck' ? Math.min(piece.cards.length - 1, 3) : piece.kind === 'supply' ? 2 : 0
  return (
    <g
      className="table-piece"
      data-piece={piece.id}
      transform={`translate(${x} ${y}) rotate(${piece.rotate})`}
    >
      <g transform={`translate(${-w / 2} ${-h / 2})`}>
        {Array.from({ length: layers }, (_, k) => (
          <rect
            key={k}
            x={(layers - k) * 0.8}
            y={(layers - k) * 0.8}
            width={w}
            height={h}
            rx={2}
            fill="#ffffff"
            stroke="#000000"
            strokeOpacity={0.5}
            strokeWidth={0.25}
          />
        ))}
        <CardFace
          card={cardSource(top, piece.faceUp)}
          w={w}
          h={h}
          sets={sets}
          templates={templates}
          project={project}
          scale={1}
        />
        {selected && (
          <rect
            x={-1.2}
            y={-1.2}
            width={w + 2.4 + layers * 0.8}
            height={h + 2.4 + layers * 0.8}
            rx={3}
            fill="none"
            stroke="#2f6fde"
            strokeWidth={0.8}
          />
        )}
      </g>
      {piece.kind !== 'card' && (
        <g transform={`rotate(${-piece.rotate})`}>
          <text
            x={0}
            y={h / 2 + 6}
            textAnchor="middle"
            fontSize={4}
            fontWeight={600}
            fill="#3a3a3c"
            style={{ pointerEvents: 'none' }}
          >
            {[piece.label, piece.kind === 'supply' ? (piece.count ?? '∞') : piece.cards.length]
              .filter((x) => x !== undefined && x !== '')
              .join(' · ')}
          </text>
        </g>
      )}
    </g>
  )
})

export default function TableView({
  project,
  onClose
}: {
  project: LoadedProject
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
  const sources = useMemo(() => tableSources(project.documents ?? []), [project.documents])
  const [game, setGame] = useState(() => ({ source: 0, seed: randomSeed(), players: 0 }))
  const source = sources[game.source] ?? sources[0]
  const range = source?.kind === 'table' ? source.schema.players : null
  const players = range ? Math.min(range.max, Math.max(range.min, game.players || 2)) : 1
  const layout = useMemo<GameLayout | null>(
    () =>
      !source
        ? null
        : source.kind === 'table'
          ? layoutTable(source.schema, players, sets, templates, (n) =>
              t('table.seat', { n: n + 1 })
            )
          : layoutSetup(source.setup, sets, templates, t('table.hand')),
    [source, players, sets, templates, t]
  )
  const start = useMemo<TableState | null>(
    () => (layout ? startTable(layout, sets, game.seed) : null),
    [layout, sets, game.seed]
  )
  const [actions, setActions] = useState<TableAction[]>([])
  const state = useMemo(() => (start ? replayTable(start, actions) : null), [start, actions])
  const you = t('table.you')
  const act = (body: TableActionBody): void =>
    setActions((prev) => [
      ...prev,
      { ...body, n: prev.length + 1, at: new Date().toISOString(), by: you } as TableAction
    ])
  const newGame = (index = game.source, n = game.players): void => {
    setActions([])
    setSelected([])
    setGame({ source: index, seed: randomSeed(), players: n })
  }

  /** Nome di uno schema nell'elenco: tavolo o preparazione, documento, e quale se ce n'è più d'uno */
  const sourceName = (s: (typeof sources)[number]): string => {
    const same = sources.filter((x) => x.doc === s.doc && x.kind === s.kind).length > 1
    const n = same ? ` (${s.index + 1})` : ''
    return t(s.kind === 'table' ? 'table.sourceTable' : 'table.sourceSetup', { doc: s.doc + n })
  }

  // ——— nomi per il log ———
  /** Nome di un'area nascosta, dalla sua zona */
  const zoneName = (zone: string): string => zone.split(':').slice(2).join(':')
  const catalog = useMemo(() => playtestCatalog(project), [project])
  const cardName = (c: TableCard): string => {
    const row = catalog.sets.find((s) => s.name === c.set)?.rows[c.row - 1]
    return row?.name || `${c.set} ${row?.id ?? c.row}`
  }
  const what = (p: TablePiece): string =>
    p.kind === 'deck'
      ? t('table.deck', { name: p.label || topCard(p).set, n: p.cards.length })
      : p.faceUp
        ? cardName(topCard(p))
        : t('table.faceDown')
  const log = useMemo(() => {
    if (!start) return []
    const lines: string[] = []
    let s = start
    for (const a of actions) {
      const p = pieceById(s, a.id)
      const after = applyAction(s, a)
      if (p) {
        const who = a.by
        if (a.type === 'move' && p.zone)
          lines.push(
            t('table.move.play', { who, what: cardName(topCard(p)), hand: zoneName(p.zone) })
          )
        else if (a.type === 'move') lines.push(t('table.move.move', { who, what: what(p) }))
        else if (a.type === 'stow')
          lines.push(t('table.move.stow', { who, what: what(p), hand: zoneName(a.zone) }))
        else if (a.type === 'arrange')
          lines.push(t('table.move.arrange', { who, n: a.places.length }))
        else if (a.type === 'moveGroup')
          lines.push(t('table.move.moveGroup', { who, what: what(p), n: a.ids.length - 1 }))
        else if (a.type === 'flip') {
          const q = pieceById(after, a.id)
          lines.push(t('table.move.flip', { who, what: q ? what(q) : what(p) }))
        } else if (a.type === 'rotate') lines.push(t('table.move.rotate', { who, what: what(p) }))
        else if (a.type === 'shuffle')
          lines.push(t('table.move.shuffle', { who, deck: p.label || topCard(p).set }))
        else if (a.type === 'raise') lines.push(t('table.move.raise', { who, what: what(p) }))
        else if (a.type === 'lower') lines.push(t('table.move.lower', { who, what: what(p) }))
        else if (a.type === 'take') {
          const q = after.pieces[after.pieces.length - 1]
          lines.push(
            t('table.move.take', {
              who,
              what: q.faceUp ? cardName(topCard(q)) : t('table.faceDown'),
              deck: p.label || topCard(p).set
            })
          )
        }
      }
      s = after
    }
    return lines
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [start, actions, catalog])

  // ——— vista: zoom e spostamento ———
  const stage = useRef<HTMLDivElement>(null)
  const svg = useRef<SVGSVGElement>(null)
  const [room, setRoom] = useState({ w: 800, h: 600 })
  useEffect(() => {
    const el = stage.current
    if (!el) return
    const ro = new ResizeObserver(() => setRoom({ w: el.clientWidth, h: el.clientHeight }))
    ro.observe(el)
    setRoom({ w: el.clientWidth, h: el.clientHeight })
    return () => ro.disconnect()
  }, [])
  const area = layout?.area ?? null
  const fitView = (): ViewBox | null =>
    area
      ? {
          cx: area.x + area.w / 2,
          cy: area.y + area.h / 2,
          k: Math.min(
            MAX_K,
            Math.max(
              MIN_K,
              Math.min(room.w / (area.w + FIT_MARGIN * 2), room.h / (area.h + FIT_MARGIN * 2))
            )
          )
        }
      : null
  const [vb, setVb] = useState<ViewBox | null>(null)
  // la prima vista, e una nuova a ogni schema, si adatta all'area
  const fitted = useRef<string>('')
  useEffect(() => {
    const key = `${game.source}:${room.w}x${room.h}`
    if (!area || fitted.current.startsWith(`${game.source}:`)) return
    fitted.current = key
    setVb(fitView())
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [area, room, game.source])
  const view = vb ?? fitView() ?? { cx: 0, cy: 0, k: 1 }
  const viewBox = `${view.cx - room.w / 2 / view.k} ${view.cy - room.h / 2 / view.k} ${room.w / view.k} ${room.h / view.k}`
  const zoomBy = (f: number, at?: { x: number; y: number }): void =>
    setVb((v) => {
      const cur = v ?? view
      const k = Math.min(MAX_K, Math.max(MIN_K, cur.k * f))
      if (!at) return { ...cur, k }
      // il punto sotto il puntatore resta fermo
      return {
        k,
        cx: at.x - ((at.x - cur.cx) * cur.k) / k,
        cy: at.y - ((at.y - cur.cy) * cur.k) / k
      }
    })
  /** Da un punto dello schermo ai mm del tavolo */
  const toTable = (clientX: number, clientY: number): { x: number; y: number } => {
    const m = svg.current?.getScreenCTM()
    if (!m) return { x: 0, y: 0 }
    const p = new DOMPoint(clientX, clientY).matrixTransform(m.inverse())
    return { x: p.x, y: p.y }
  }
  useEffect(() => {
    const el = svg.current
    if (!el) return
    const onWheel = (e: WheelEvent): void => {
      e.preventDefault()
      zoomBy(Math.exp(-e.deltaY * 0.0015), toTable(e.clientX, e.clientY))
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  })

  const [notes, setNotes] = useState(false)
  // ——— mani: si vede quella del posto scelto (per ora chi gioca guarda un posto alla volta) ———
  const [seat, setSeat] = useState(0)
  const viewSeat = Math.min(seat, players - 1)
  const seatHands = (layout?.hands ?? []).filter((h) => h.seat === viewSeat)
  const [handTab, setHandTab] = useState(0)
  const hand = seatHands[Math.min(handTab, seatHands.length - 1)] ?? null
  const handCards = state && hand ? state.pieces.filter((p) => p.zone === hand.zone) : []
  /** Una carta presa dalla mano e trascinata: segue il puntatore finché si lascia */
  const [fromHand, setFromHand] = useState<{ id: string; x: number; y: number } | null>(null)
  const startFromHand = (e: React.PointerEvent, id: string): void => {
    if (e.button !== 0) return
    e.preventDefault()
    const sx = e.clientX
    const sy = e.clientY
    let started = false
    const move = (ev: PointerEvent): void => {
      if (!started && Math.hypot(ev.clientX - sx, ev.clientY - sy) < 4) return
      started = true
      setFromHand({ id, x: ev.clientX, y: ev.clientY })
    }
    const up = (ev: PointerEvent): void => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      setFromHand(null)
      if (!started || overHand(ev.clientX, ev.clientY)) return
      const r = stage.current?.getBoundingClientRect()
      if (
        !r ||
        ev.clientX < r.left ||
        ev.clientX > r.right ||
        ev.clientY < r.top ||
        ev.clientY > r.bottom
      )
        return
      const at = toTable(ev.clientX, ev.clientY)
      const p = state && pieceById(state, id)
      const tg = p ? targetAt(at.x, at.y, topCard(p)) : null
      if (tg?.ok && tg.target.snap)
        act({
          type: 'move',
          id,
          x: tg.target.cx,
          y: tg.target.cy,
          ...(tg.target.rule.locked ? { rotate: tg.target.rotate } : {})
        })
      else act({ type: 'move', id, x: at.x, y: at.y })
      setSelected([id])
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
  }
  /** Quante carte ha in mano ogni posto, per le etichette delle aree */
  const handCount = (s: number): number =>
    state ? state.pieces.filter((p) => p.zone?.startsWith(`hand:${s}:`)).length : 0
  // ——— gesti ———
  const [selected, setSelected] = useState<string[]>([])
  const [hovered, setHovered] = useState<string | null>(null)
  const [gesture, setGesture] = useState<Gesture>(null)
  const onPointerDown = (e: React.PointerEvent<SVGSVGElement>): void => {
    if (!state || e.button > 2) return
    const el = (e.target as Element).closest('[data-piece]')
    const at = toTable(e.clientX, e.clientY)
    e.currentTarget.setPointerCapture(e.pointerId)
    const add = e.metaKey || e.ctrlKey
    // Maiusc, o il tasto centrale o destro: si sposta il tavolo
    if (e.shiftKey || e.button !== 0) {
      setGesture({ kind: 'pan', sx: e.clientX, sy: e.clientY, cx: view.cx, cy: view.cy })
      return
    }
    if (!el) {
      if (!add) setSelected([])
      setGesture({ kind: 'box', sx: at.x, sy: at.y, x: at.x, y: at.y, base: add ? selected : [] })
      return
    }
    let id = el.getAttribute('data-piece')!
    const p = pieceById(state, id)
    if (!p) return
    if (add) {
      setSelected((sel) => (sel.includes(id) ? sel.filter((x) => x !== id) : [...sel, id]))
      return
    }
    // si trascina tutta la selezione se l'oggetto ne fa parte, altrimenti lui solo
    let ids = selected.includes(id) ? selected : [id]
    // Alt sul mazzo, o una riserva: si prende la prima carta e si trascina quella (Alt sposta la riserva)
    if ((e.altKey && p.kind === 'deck') || (!e.altKey && p.kind === 'supply')) {
      const nid = takenId(state)
      act({ type: 'take', id, x: p.x, y: p.y })
      id = nid
      ids = [nid]
    }
    setSelected(ids)
    const moving = new Set(ids)
    for (const q of state.pieces)
      if (ids.includes(q.id)) for (const r of riders(state, q)) moving.add(r.id)
    setGesture({
      kind: 'drag',
      id,
      ids,
      moving: [...moving],
      dx: at.x - p.x,
      dy: at.y - p.y,
      x: p.x,
      y: p.y,
      moved: false
    })
  }
  const onPointerMove = (e: React.PointerEvent<SVGSVGElement>): void => {
    if (!gesture) return
    if (gesture.kind === 'pan') {
      setVb({
        k: view.k,
        cx: gesture.cx - (e.clientX - gesture.sx) / view.k,
        cy: gesture.cy - (e.clientY - gesture.sy) / view.k
      })
      return
    }
    const at = toTable(e.clientX, e.clientY)
    if (gesture.kind === 'box') {
      setGesture({ ...gesture, x: at.x, y: at.y })
      return
    }
    const p = state && pieceById(state, gesture.id)
    const x = at.x - gesture.dx
    const y = at.y - gesture.dy
    const moved =
      gesture.moved || (!!p && Math.hypot(x - p.x, y - p.y) > DRAG_SLOP / Math.min(1, view.k))
    setGesture({ ...gesture, x, y, moved })
  }
  /** Il puntatore sta sopra la mano in basso? */
  const overHand = (x: number, y: number): boolean =>
    document.elementsFromPoint(x, y).some((el) => el.classList.contains('table-hand'))
  const onPointerUp = (e: React.PointerEvent): void => {
    if (
      gesture?.kind === 'drag' &&
      gesture.moved &&
      state &&
      hand &&
      overHand(e.clientX, e.clientY)
    ) {
      // nella mano vanno le carte sole; mazzi e riserve restano dove sono
      for (const id of gesture.ids)
        if (pieceById(state, id)?.kind === 'card') act({ type: 'stow', id, zone: hand.zone })
      setSelected([])
    } else if (gesture?.kind === 'drag' && gesture.moved && state) {
      const p = pieceById(state, gesture.id)
      if (gesture.ids.length === 1 || !p) {
        const h = hot
        const tg = h && layout?.targets[h.index]
        if (tg && h.ok && tg.snap)
          act({
            type: 'move',
            id: gesture.id,
            x: tg.cx,
            y: tg.cy,
            ...(tg.rule.locked ? { rotate: tg.rotate } : {})
          })
        else act({ type: 'move', id: gesture.id, x: gesture.x, y: gesture.y })
      } else
        act({
          type: 'moveGroup',
          id: gesture.id,
          ids: gesture.ids,
          dx: gesture.x - p.x,
          dy: gesture.y - p.y
        })
    } else if (gesture?.kind === 'drag' && gesture.ids.length > 1) {
      // un clic senza trascinare su un oggetto della selezione sceglie lui solo
      setSelected([gesture.id])
    } else if (gesture?.kind === 'box' && state) {
      const x0 = Math.min(gesture.sx, gesture.x)
      const x1 = Math.max(gesture.sx, gesture.x)
      const y0 = Math.min(gesture.sy, gesture.y)
      const y1 = Math.max(gesture.sy, gesture.y)
      const inside = state.pieces
        .filter((p) => !p.zone && p.x >= x0 && p.x <= x1 && p.y >= y0 && p.y <= y1)
        .map((p) => p.id)
      setSelected([...new Set([...gesture.base, ...inside])])
    }
    setGesture(null)
  }

  // ——— comandi: sull'oggetto sotto il puntatore se non è nella selezione, se no sulla selezione ———
  const chosen = useMemo(
    () => (state ? state.pieces.filter((p) => selected.includes(p.id)) : []),
    [state, selected]
  )
  const targets = (): TablePiece[] => {
    const h = state && hovered ? pieceById(state, hovered) : undefined
    return h && !selected.includes(h.id) ? [h] : chosen
  }
  const flip = (ps: TablePiece[]): void => ps.forEach((p) => act({ type: 'flip', id: p.id }))
  const rotate = (ps: TablePiece[], deg: number): void =>
    ps.forEach((p) => act({ type: 'rotate', id: p.id, deg }))
  const take = (ps: TablePiece[]): void => {
    const decks = ps.filter((p) => p.kind !== 'card')
    if (!state || !decks.length) return
    let next = state.nextId
    const taken: string[] = []
    for (const p of decks) {
      act({ type: 'take', id: p.id, x: p.x + p.w + 6, y: p.y })
      taken.push(`p${next++}`)
    }
    setSelected(taken)
  }
  const arrange = (ps: TablePiece[], rows: number): void => {
    const places = arrangePlaces(ps, rows)
    if (places.length) act({ type: 'arrange', id: places[0].id, places })
  }
  const raise = (ps: TablePiece[]): void => ps.forEach((p) => act({ type: 'raise', id: p.id }))
  // si porta sotto partendo dall'ultimo, così la selezione resta nel suo ordine
  const lower = (ps: TablePiece[]): void =>
    [...ps].reverse().forEach((p) => act({ type: 'lower', id: p.id }))
  const shuffle = (ps: TablePiece[]): void =>
    ps
      .filter((p) => p.kind === 'deck')
      .forEach((p) =>
        act({
          type: 'shuffle',
          id: p.id,
          order: shuffledOrder(p.cards.length, seededRandom(randomSeed()))
        })
      )
  // larghezza della barra a destra, trascinando il bordo; resta per la volta dopo
  const [side, setSide] = useState(
    () => Number(localStorage.getItem('stella.tableSide')) || SIDE_DEFAULT
  )
  useEffect(() => localStorage.setItem('stella.tableSide', String(Math.round(side))), [side])
  const root = useRef<HTMLDivElement>(null)
  useEffect(() => root.current?.focus(), [])
  const onKeyDown = (e: React.KeyboardEvent): void => {
    if ((e.target as HTMLElement).closest('input, select, textarea')) return
    if (e.key === 'Escape') {
      if (selected.length) setSelected([])
      else onClose()
      return
    }
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'a' && state) {
      e.preventDefault()
      setSelected(state.pieces.filter((p) => !p.zone).map((p) => p.id))
      return
    }
    if (e.metaKey || e.ctrlKey || e.altKey) return
    const k = e.key.toLowerCase()
    if (k === 'f') flip(targets())
    else if (k === 'q') rotate(targets(), -90)
    else if (k === 'e') rotate(targets(), 90)
    else if (k === 't') take(targets())
    else if (k === 'r') shuffle(targets())
    else if (k === 'u') raise(targets())
    else if (k === 'b') lower(targets())
    else if (k === 'h' && anyNotes) setNotes((v) => !v)
    else if (/^[1-9]$/.test(k) && targets().length > 1) arrange(targets(), Number(k))
    else if (k === '+' || k === '=') zoomBy(1.25)
    else if (k === '-') zoomBy(1 / 1.25)
    else if (k === '0') setVb(fitView())
    else return
    e.preventDefault()
  }

  /** La casella sotto il pezzo trascinato (uno solo), e se lo accetta */
  /** La casella più piccola che contiene il punto (uno snap point dentro una zona vince), e se accetta la carta */
  function targetAt(
    x: number,
    y: number,
    card: TableCard
  ): { index: number; target: TableTarget; ok: boolean } | null {
    if (!layout) return null
    let best = -1
    layout.targets.forEach((c, i) => {
      if (x < c.x || x > c.x + c.w || y < c.y || y > c.y + c.h) return
      if (best < 0 || c.w * c.h < layout.targets[best].w * layout.targets[best].h) best = i
    })
    if (best < 0) return null
    const target = layout.targets[best]
    return { index: best, target, ok: accepts(target.rule, card) }
  }
  const hot = ((): { index: number; ok: boolean } | null => {
    const g = gesture
    if (g?.kind !== 'drag' || !g.moved || g.ids.length !== 1 || !state) return null
    const p = pieceById(state, g.id)
    return p ? targetAt(g.x, g.y, topCard(p)) : null
  })()
  const anyNotes = (layout?.layers ?? []).some((l) => hasNotes(l.setup))

  // durante il trascinamento gli oggetti che si spostano stanno sopra a tutto
  const drawOrder = useMemo(() => {
    if (!state) return []
    const onTable = state.pieces.filter((p) => !p.zone)
    if (gesture?.kind !== 'drag' || !gesture.moved) return onTable
    const moving = new Set(gesture.moving)
    return [...onTable.filter((p) => !moving.has(p.id)), ...onTable.filter((p) => moving.has(p.id))]
  }, [state, gesture])
  const peek = state ? (pieceById(state, hovered ?? '') ?? chosen[0] ?? null) : null
  const layers = useMemo(() => {
    const make = (which: 'background' | 'notes'): Layer[] =>
      (layout?.layers ?? []).flatMap((l) => {
        const setup = tableLayer(l.setup, which)
        return setup.items.length
          ? [
              {
                setup,
                dx: l.dx,
                dy: l.dy,
                view: setupView(setup, sets, templates, 100000, TABLE_FONT)
              }
            ]
          : []
      })
    return { bg: make('background'), notes: make('notes') }
  }, [layout, sets, templates])
  const drawLayer = (l: Layer, key: number): React.JSX.Element => (
    <g
      key={key}
      transform={`translate(${l.view.area.x + l.dx} ${l.view.area.y + l.dy})`}
      style={{ pointerEvents: 'none' }}
    >
      <SetupDiagram
        setup={l.setup}
        view={l.view}
        sets={sets}
        templates={templates}
        project={meta}
        unit={1}
        maxWidth={100000}
        width={l.view.area.w}
      />
    </g>
  )
  const peekCard = peek ? topCard(peek) : null
  const peekSize = peekCard ? pieceSize(peekCard, sets, templates) : null

  return (
    <div
      className="table-view"
      role="dialog"
      aria-modal="true"
      aria-label={t('table.title')}
      tabIndex={-1}
      ref={root}
      onKeyDown={onKeyDown}
    >
      <header className="table-bar">
        <strong>{t('table.title')}</strong>
        {sources.length > 1 && (
          <select
            aria-label={t('table.setupOf')}
            value={game.source}
            onChange={(e) => newGame(Number(e.target.value))}
          >
            {sources.map((s, i) => (
              <option key={i} value={i}>
                {sourceName(s)}
              </option>
            ))}
          </select>
        )}
        {sources.length === 1 && <span className="muted">{sourceName(sources[0])}</span>}
        {range && range.max > range.min && (
          <label className="table-players">
            {t('table.players')}
            <select value={players} onChange={(e) => newGame(game.source, Number(e.target.value))}>
              {Array.from({ length: range.max - range.min + 1 }, (_, k) => range.min + k).map(
                (n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                )
              )}
            </select>
          </label>
        )}
        {chosen.length > 0 && (
          <span className="table-tools">
            {chosen.length > 1 && (
              <span className="muted">{t('table.chosen', { n: chosen.length })}</span>
            )}
            <button onClick={() => flip(chosen)}>{t('table.flip')}</button>
            <button onClick={() => rotate(chosen, -90)}>{t('table.rotateLeft')}</button>
            <button onClick={() => rotate(chosen, 90)}>{t('table.rotateRight')}</button>
            {chosen.some((p) => p.kind !== 'card') && (
              <>
                <button onClick={() => take(chosen)}>{t('table.take')}</button>
                <button onClick={() => shuffle(chosen)}>{t('table.shuffle')}</button>
              </>
            )}
            <button onClick={() => raise(chosen)} title={t('table.raiseHint')}>
              {t('table.raise')}
            </button>
            <button onClick={() => lower(chosen)} title={t('table.lowerHint')}>
              {t('table.lower')}
            </button>
          </span>
        )}
        <span className="spacer" />
        {anyNotes && (
          <button
            aria-pressed={notes}
            className={notes ? 'active' : undefined}
            onClick={() => setNotes((v) => !v)}
            title={t('table.notesHint')}
          >
            {t(notes ? 'table.hideNotes' : 'table.showNotes')}
          </button>
        )}
        <span className="table-zoom">
          <button onClick={() => zoomBy(1 / 1.25)}>{t('table.zoomOut')}</button>
          <button onClick={() => setVb(fitView())}>{t('table.fit')}</button>
          <button onClick={() => zoomBy(1.25)}>{t('table.zoomIn')}</button>
        </span>
        {source && (
          <button onClick={() => newGame()} title={t('table.newGameHint')}>
            {t('table.newGame')}
          </button>
        )}
        <button className="primary" onClick={onClose}>
          {t('table.close')}
        </button>
      </header>
      {fromHand && state && pieceById(state, fromHand.id) && (
        <div className="table-ghost" style={{ left: fromHand.x, top: fromHand.y }}>
          {(() => {
            const c = topCard(pieceById(state, fromHand.id)!)
            const { w, h } = pieceSize(c, sets, templates)
            return (
              <svg viewBox={`0 0 ${w} ${h}`} style={{ aspectRatio: `${w} / ${h}` }}>
                <CardFace
                  card={cardSource(c, true)}
                  w={w}
                  h={h}
                  sets={sets}
                  templates={templates}
                  project={meta}
                  scale={1}
                />
              </svg>
            )
          })()}
        </div>
      )}
      <div className="table-body">
        <div className="table-main">
          <div className="table-stage" ref={stage}>
            {!source ? (
              <p className="table-empty">{t('table.noSetup')}</p>
            ) : (
              <svg
                ref={svg}
                width={room.w}
                height={room.h}
                viewBox={viewBox}
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={onPointerUp}
                onPointerCancel={onPointerUp}
                onPointerOver={(e) =>
                  setHovered(
                    (e.target as Element).closest('[data-piece]')?.getAttribute('data-piece') ??
                      null
                  )
                }
                onPointerLeave={() => setHovered(null)}
                onContextMenu={(e) => e.preventDefault()}
                className={gesture?.kind === 'pan' ? 'panning' : undefined}
              >
                {layers.bg.map(drawLayer)}
                {layout?.frames.map((f, i) => (
                  <g key={i} className="table-frame">
                    <rect x={f.x} y={f.y} width={f.w} height={f.h} rx={4} />
                    {(f.label || f.seat !== null) && (
                      <text x={f.x + 3} y={f.y - 2.5} fontSize={5}>
                        {[
                          f.label,
                          f.seat !== null && handCount(f.seat)
                            ? t('table.handCount', { n: handCount(f.seat) })
                            : ''
                        ]
                          .filter(Boolean)
                          .join(' · ')}
                      </text>
                    )}
                  </g>
                ))}
                {layout?.targets.map((c, i) =>
                  c.cell ? (
                    <rect
                      key={i}
                      className={`table-cell${hot?.index === i ? (hot.ok ? ' ok' : ' no') : ''}`}
                      x={c.x}
                      y={c.y}
                      width={c.w}
                      height={c.h}
                      rx={2}
                    />
                  ) : hot?.index === i ? (
                    <rect
                      key={i}
                      className={`table-cell ${hot.ok ? 'ok' : 'no'}`}
                      x={c.x}
                      y={c.y}
                      width={c.w}
                      height={c.h}
                      rx={2}
                    />
                  ) : null
                )}
                {drawOrder.map((p) => {
                  const drag = gesture?.kind === 'drag' && gesture.moved ? gesture : null
                  const lead = drag && pieceById(state!, drag.id)
                  const moving = !!lead && drag.moving.includes(p.id)
                  return (
                    <Piece
                      key={p.id}
                      piece={p}
                      x={moving ? p.x + drag!.x - lead.x : p.x}
                      y={moving ? p.y + drag!.y - lead.y : p.y}
                      selected={selected.includes(p.id)}
                      sets={sets}
                      templates={templates}
                      project={meta}
                    />
                  )
                })}
                {notes && layers.notes.map(drawLayer)}
                {gesture?.kind === 'box' && (
                  <rect
                    className="table-box"
                    x={Math.min(gesture.sx, gesture.x)}
                    y={Math.min(gesture.sy, gesture.y)}
                    width={Math.abs(gesture.x - gesture.sx)}
                    height={Math.abs(gesture.y - gesture.sy)}
                    strokeWidth={1 / view.k}
                  />
                )}
              </svg>
            )}
          </div>
          {hand && (
            <div className="table-hand" aria-label={hand.name}>
              <div className="table-hand-tabs">
                {seatHands.map((h, i) => (
                  <button
                    key={h.zone}
                    className={h === hand ? 'active' : undefined}
                    aria-pressed={h === hand}
                    onClick={() => setHandTab(i)}
                  >
                    {h.name} ({state?.pieces.filter((p) => p.zone === h.zone).length ?? 0})
                  </button>
                ))}
                {players > 1 && (
                  <label className="table-seat">
                    {t('table.viewSeat')}
                    <select value={viewSeat} onChange={(e) => setSeat(Number(e.target.value))}>
                      {Array.from({ length: players }, (_, k) => (
                        <option key={k} value={k}>
                          {t('table.seat', { n: k + 1 })}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
              </div>
              <div className="table-hand-cards">
                {handCards.length === 0 && <span className="muted">{t('table.handEmpty')}</span>}
                {handCards.map((p) => {
                  const c = topCard(p)
                  const { w, h } = pieceSize(c, sets, templates)
                  return (
                    <svg
                      key={p.id}
                      className={`table-hand-card${fromHand?.id === p.id ? ' lifted' : ''}`}
                      viewBox={`0 0 ${w} ${h}`}
                      style={{ aspectRatio: `${w} / ${h}` }}
                      onPointerDown={(e) => startFromHand(e, p.id)}
                      onPointerEnter={() => setHovered(p.id)}
                      onPointerLeave={() => setHovered(null)}
                    >
                      <CardFace
                        card={cardSource(c, true)}
                        w={w}
                        h={h}
                        sets={sets}
                        templates={templates}
                        project={meta}
                        scale={1}
                      />
                    </svg>
                  )
                })}
              </div>
            </div>
          )}
        </div>
        <div
          className="table-split"
          role="separator"
          aria-orientation="vertical"
          title={t('table.resizeSide')}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId)
            const sx = e.clientX
            const w0 = side
            const move = (ev: PointerEvent): void =>
              setSide(Math.min(SIDE_MAX, Math.max(SIDE_MIN, w0 + sx - ev.clientX)))
            const up = (): void => {
              window.removeEventListener('pointermove', move)
              window.removeEventListener('pointerup', up)
            }
            window.addEventListener('pointermove', move)
            window.addEventListener('pointerup', up)
          }}
          onDoubleClick={() => setSide(SIDE_DEFAULT)}
        />
        <aside className="table-side" style={{ width: side }}>
          <div className="table-peek">
            {peek && peekCard && peekSize ? (
              <svg
                viewBox={`0 0 ${peekSize.w} ${peekSize.h}`}
                width="100%"
                style={{ maxHeight: 320 }}
                aria-label={what(peek)}
              >
                <CardFace
                  card={cardSource(peekCard, peek.faceUp)}
                  w={peekSize.w}
                  h={peekSize.h}
                  sets={sets}
                  templates={templates}
                  project={meta}
                  scale={1}
                />
              </svg>
            ) : (
              <p className="muted">{t('table.preview')}</p>
            )}
            {peek && <div className="table-peek-name">{what(peek)}</div>}
          </div>
          <h3>{t('table.log')}</h3>
          {log.length === 0 && <p className="muted">{t('table.noMoves')}</p>}
          <ol className="table-log" reversed>
            {[...log].reverse().map((line, i) => (
              <li key={log.length - i} value={log.length - i}>
                {line}
              </li>
            ))}
          </ol>
          <p className="table-help muted">{t('table.help')}</p>
          <p className="table-help muted">{t('table.seed', { seed: game.seed })}</p>
        </aside>
      </div>
    </div>
  )
}
