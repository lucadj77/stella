import { memo, useEffect, useMemo, useRef, useState } from 'react'
import type { LoadedProject, LoadedSet } from '../../../shared/project'
import type { Template } from '../../../shared/model/template'
import type { ProjectMeta } from '../../../shared/model/system'
import type { Setup } from '../../../shared/model/setup'
import { randomSeed } from '../../../shared/model/random'
import { playtestCatalog } from '../../../shared/playtestCatalog'
import {
  applyAction,
  newTable,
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
  cardSource,
  hasNotes,
  pieceSize,
  setCopies,
  tableLayer,
  tableInits,
  tableSources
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
  view: ReturnType<typeof setupView>
}

type Gesture =
  | {
      kind: 'drag'
      id: string
      /** Gli oggetti appoggiati sopra, che si spostano con lui */
      riders: string[]
      dx: number
      dy: number
      x: number
      y: number
      moved: boolean
    }
  | { kind: 'pan'; sx: number; sy: number; cx: number; cy: number }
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
  const layers = piece.kind === 'deck' ? Math.min(piece.cards.length - 1, 3) : 0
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
      {piece.kind === 'deck' && (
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
            {piece.label ? `${piece.label} · ${piece.cards.length}` : piece.cards.length}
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
  const [game, setGame] = useState(() => ({ source: 0, seed: randomSeed() }))
  const source = sources[game.source] ?? sources[0]
  const start = useMemo<TableState | null>(
    () =>
      source
        ? newTable(tableInits(source.setup, sets, templates), setCopies(sets), game.seed)
        : null,
    [source, sets, templates, game.seed]
  )
  const [actions, setActions] = useState<TableAction[]>([])
  const state = useMemo(() => (start ? replayTable(start, actions) : null), [start, actions])
  const you = t('table.you')
  const act = (body: TableActionBody): void =>
    setActions((prev) => [
      ...prev,
      { ...body, n: prev.length + 1, at: new Date().toISOString(), by: you } as TableAction
    ])
  const newGame = (index = game.source): void => {
    setActions([])
    setSelected(null)
    setGame({ source: index, seed: randomSeed() })
  }

  // ——— nomi per il log ———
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
        if (a.type === 'move') lines.push(t('table.move.move', { who, what: what(p) }))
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
  const area = useMemo(
    () => (source ? setupView(source.setup, sets, templates, 100000, TABLE_FONT).area : null),
    [source, sets, templates]
  )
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

  // ——— gesti ———
  const [selected, setSelected] = useState<string | null>(null)
  const [hovered, setHovered] = useState<string | null>(null)
  const [gesture, setGesture] = useState<Gesture>(null)
  const onPointerDown = (e: React.PointerEvent<SVGSVGElement>): void => {
    if (e.button !== 0 || !state) return
    const el = (e.target as Element).closest('[data-piece]')
    const at = toTable(e.clientX, e.clientY)
    e.currentTarget.setPointerCapture(e.pointerId)
    if (!el) {
      setSelected(null)
      setGesture({ kind: 'pan', sx: e.clientX, sy: e.clientY, cx: view.cx, cy: view.cy })
      return
    }
    let id = el.getAttribute('data-piece')!
    const p = pieceById(state, id)
    if (!p) return
    // Alt sul mazzo: si prende la prima carta e si trascina quella
    let carried: string[] = riders(state, p).map((q) => q.id)
    if (e.altKey && p.kind === 'deck') {
      const nid = takenId(state)
      act({ type: 'take', id, x: p.x, y: p.y })
      id = nid
      carried = []
    }
    setSelected(id)
    setGesture({
      kind: 'drag',
      id,
      riders: carried,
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
    const p = state && pieceById(state, gesture.id)
    const x = at.x - gesture.dx
    const y = at.y - gesture.dy
    const moved =
      gesture.moved || (!!p && Math.hypot(x - p.x, y - p.y) > DRAG_SLOP / Math.min(1, view.k))
    setGesture({ ...gesture, x, y, moved })
  }
  const onPointerUp = (): void => {
    if (gesture?.kind === 'drag' && gesture.moved)
      act({ type: 'move', id: gesture.id, x: gesture.x, y: gesture.y })
    setGesture(null)
  }

  // ——— comandi sull'oggetto sotto il puntatore, o su quello scelto ———
  const target = (): TablePiece | null =>
    (state && pieceById(state, hovered ?? selected ?? '')) ??
    (state && pieceById(state, selected ?? '')) ??
    null
  const flip = (p: TablePiece | null): void => {
    if (p) act({ type: 'flip', id: p.id })
  }
  const rotate = (p: TablePiece | null, deg: number): void => {
    if (p) act({ type: 'rotate', id: p.id, deg })
  }
  const take = (p: TablePiece | null): void => {
    if (!p || p.kind !== 'deck' || !state) return
    const { w } = pieceSize(topCard(p), sets, templates, p.scale)
    const nid = takenId(state)
    act({ type: 'take', id: p.id, x: p.x + w + 6, y: p.y })
    setSelected(nid)
  }
  const raise = (p: TablePiece | null): void => {
    if (p) act({ type: 'raise', id: p.id })
  }
  const lower = (p: TablePiece | null): void => {
    if (p) act({ type: 'lower', id: p.id })
  }
  const shuffle = (p: TablePiece | null): void => {
    if (!p || p.kind !== 'deck') return
    act({
      type: 'shuffle',
      id: p.id,
      order: shuffledOrder(p.cards.length, seededRandom(randomSeed()))
    })
  }
  const root = useRef<HTMLDivElement>(null)
  useEffect(() => root.current?.focus(), [])
  const onKeyDown = (e: React.KeyboardEvent): void => {
    if ((e.target as HTMLElement).closest('input, select, textarea')) return
    if (e.key === 'Escape') {
      if (selected) setSelected(null)
      else onClose()
      return
    }
    if (e.metaKey || e.ctrlKey || e.altKey) return
    const k = e.key.toLowerCase()
    if (k === 'f') flip(target())
    else if (k === 'q') rotate(target(), -90)
    else if (k === 'e') rotate(target(), 90)
    else if (k === 't') take(target())
    else if (k === 'r') shuffle(target())
    else if (k === 'u') raise(target())
    else if (k === 'b') lower(target())
    else return
    e.preventDefault()
  }

  const chosen = state && selected ? pieceById(state, selected) : null
  // durante il trascinamento l'oggetto e quello che porta stanno sopra a tutto
  const drawOrder = useMemo(() => {
    if (!state) return []
    if (gesture?.kind !== 'drag' || !gesture.moved) return state.pieces
    const moving = new Set([gesture.id, ...gesture.riders])
    return [
      ...state.pieces.filter((p) => !moving.has(p.id)),
      ...state.pieces.filter((p) => moving.has(p.id))
    ]
  }, [state, gesture])
  const peek = state ? (pieceById(state, hovered ?? '') ?? chosen) : null
  const [notes, setNotes] = useState(false)
  const layer = (which: 'background' | 'notes'): Layer | null => {
    if (!source) return null
    const setup = tableLayer(source.setup, which)
    return setup.items.length
      ? { setup, view: setupView(setup, sets, templates, 100000, TABLE_FONT) }
      : null
  }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const bg = useMemo(() => layer('background'), [source, sets, templates])
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const noteLayer = useMemo(() => layer('notes'), [source, sets, templates])
  const drawLayer = (l: Layer): React.JSX.Element => (
    <g transform={`translate(${l.view.area.x} ${l.view.area.y})`} style={{ pointerEvents: 'none' }}>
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
                {s.doc}
                {sources.filter((x) => x.doc === s.doc).length > 1 ? ` (${s.index + 1})` : ''}
              </option>
            ))}
          </select>
        )}
        {sources.length === 1 && <span className="muted">{sources[0].doc}</span>}
        {chosen && (
          <span className="table-tools">
            <button onClick={() => flip(chosen)}>{t('table.flip')}</button>
            <button onClick={() => rotate(chosen, -90)} title={t('table.rotateLeft')}>
              ⟲
            </button>
            <button onClick={() => rotate(chosen, 90)} title={t('table.rotateRight')}>
              ⟳
            </button>
            {chosen.kind === 'deck' && (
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
        {source && hasNotes(source.setup) && (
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
          <button onClick={() => zoomBy(1 / 1.25)} title={t('table.zoomOut')}>
            −
          </button>
          <button onClick={() => setVb(fitView())}>{t('table.fit')}</button>
          <button onClick={() => zoomBy(1.25)} title={t('table.zoomIn')}>
            +
          </button>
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
      <div className="table-body">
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
                  (e.target as Element).closest('[data-piece]')?.getAttribute('data-piece') ?? null
                )
              }
              onPointerLeave={() => setHovered(null)}
              className={gesture?.kind === 'pan' ? 'panning' : undefined}
            >
              {bg && drawLayer(bg)}
              {drawOrder.map((p) => {
                const drag = gesture?.kind === 'drag' && gesture.moved ? gesture : null
                const lead = drag && pieceById(state!, drag.id)
                const moving = !!lead && (drag.id === p.id || drag.riders.includes(p.id))
                return (
                  <Piece
                    key={p.id}
                    piece={p}
                    x={moving ? p.x + drag!.x - lead.x : p.x}
                    y={moving ? p.y + drag!.y - lead.y : p.y}
                    selected={p.id === selected}
                    sets={sets}
                    templates={templates}
                    project={meta}
                  />
                )
              })}
              {notes && noteLayer && drawLayer(noteLayer)}
            </svg>
          )}
        </div>
        <aside className="table-side">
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
