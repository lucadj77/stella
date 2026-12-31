import { useCurrentVideos } from '../../videoScreen'
import VideoButton from '../../components/VideoButton'
import { type BotArrow } from '../../../../shared/tableBot'
import { labelFont } from '../prefs'
import { WrapText } from '../WrapText'
import { memo, useEffect, useEffectEvent, useMemo, useLayoutEffect, useRef } from 'react'
import type { LoadedSet, ProjectFont } from '../../../../shared/project'
import { type Template } from '../../../../shared/model/template'
import type { ProjectMeta } from '../../../../shared/model/system'
import {
  resizable,
  topCard,
  genericOf,
  type TableCard,
  type TablePiece
} from '../../../../shared/table'
import { useBoundCard } from '../../render/useBoundCard'
import { anatomyCardSource } from '../../../../shared/model/document'
import { writeCells } from '../../../../shared/model/writeCells'
import { TableFace } from '../GenericFace'
import { type ShownPointer } from '../pointers'
import { sharpNeed, type FaceSharp } from '../faceBitmaps'
import { svgOfCard } from '../../export/toSvg'
import { CardFace } from '../../render/SetupDiagram'
import { useI18n } from '../../i18n/context'
import { cardSource, pieceSize } from '../start'
import { variantAvailable, type TableVariant } from '../../../../shared/tableVariants'
import { Peeker, lightColor } from './shared'

// I pezzi disegnati sul tavolo di gioco (pedine, frecce dei bot, segni) e i componenti di servizio
// di TableView che non leggono il suo stato.

/** La freccia con cui qualcuno indica un punto del tavolo: la punta sul punto, grande uguale a ogni zoom */
export function TablePointer({ p, k }: { p: ShownPointer; k: number }): React.JSX.Element {
  return (
    <g className="table-pointer" transform={`translate(${p.x} ${p.y}) scale(${1 / k})`}>
      <path
        d="M0 0 L-13 -17 L-5 -17 L-5 -38 L5 -38 L5 -17 L13 -17 Z"
        fill={p.color}
        stroke="#fff"
        strokeWidth={2}
        strokeLinejoin="round"
      />
      <text x={0} y={-46} textAnchor="middle" fill={p.color}>
        {p.name}
      </text>
    </g>
  )
}

/** Le frecce della mossa che il bot propone: da dove a dove va ogni pezzo */
export function BotArrows({
  arrows,
  k,
  color
}: {
  arrows: BotArrow[]
  k: number
  color: string
}): React.JSX.Element {
  const w = 3 / k
  return (
    <g className="table-bot-arrows" style={{ pointerEvents: 'none' }}>
      {arrows.map((a, i) => {
        if (a.flip || !a.from)
          return (
            <circle
              key={i}
              cx={a.to.x}
              cy={a.to.y}
              r={16 / k}
              fill="none"
              stroke={color}
              strokeWidth={w}
              strokeDasharray={a.flip ? `${4 / k} ${3 / k}` : undefined}
            />
          )
        const dx = a.to.x - a.from.x
        const dy = a.to.y - a.from.y
        const len = Math.hypot(dx, dy) || 1
        const ux = dx / len
        const uy = dy / len
        const head = 12 / k
        const bx = a.to.x - ux * head
        const by = a.to.y - uy * head
        return (
          <g key={i}>
            <line
              x1={a.from.x}
              y1={a.from.y}
              x2={bx}
              y2={by}
              stroke="#fff"
              strokeWidth={w + 3 / k}
              strokeLinecap="round"
            />
            <line
              x1={a.from.x}
              y1={a.from.y}
              x2={bx}
              y2={by}
              stroke={color}
              strokeWidth={w}
              strokeLinecap="round"
            />
            <path
              d={`M${a.to.x} ${a.to.y} L${bx - uy * head * 0.6} ${by + ux * head * 0.6} L${bx + uy * head * 0.6} ${by - ux * head * 0.6} Z`}
              fill={color}
              stroke="#fff"
              strokeWidth={1.5 / k}
            />
          </g>
        )
      })}
    </g>
  )
}

export function EyeMark({
  x,
  y,
  w,
  h,
  who,
  rotate = 0
}: {
  /** Centro del pezzo */
  x: number
  y: number
  w: number
  h: number
  who: Peeker
  rotate?: number
}): React.JSX.Element {
  const r = Math.max(5, Math.min(w, h) * 0.32)
  const ink = lightColor(who.color) ? '#1d1d1f' : '#fff'
  return (
    <g
      transform={`rotate(${rotate}) translate(${x} ${y})`}
      className="table-eye"
      style={{ pointerEvents: 'none' }}
    >
      <circle cx={0} cy={0} r={r} fill={who.color} stroke="#1d1d1f" strokeWidth={r * 0.06} />
      <path
        d={`M${-r * 0.7} 0 Q0 ${-r * 0.62} ${r * 0.7} 0 Q0 ${r * 0.62} ${-r * 0.7} 0Z`}
        fill={ink}
      />
      <circle cx={0} cy={0} r={r * 0.24} fill={who.color} />
      {who.name && (
        <text
          x={0}
          y={r + Math.max(2.5, r * 0.32)}
          textAnchor="middle"
          dominantBaseline="hanging"
          fontSize={Math.max(3.5, r * 0.4)}
          fontWeight={700}
          fill={who.color}
          stroke={ink}
          strokeWidth={Math.max(0.3, r * 0.04)}
          paintOrder="stroke"
        >
          {who.name}
        </text>
      )}
    </g>
  )
}

/**
 * Le caselle scrivibili della faccia visibile di una carta, fronte o retro (griglie del template con
 * "Scrivibile sul tavolo"): il testo scritto e, sotto, il posto dove il doppio clic apre la
 * scrittura. La chiave usa il nome del livello, uguale su ogni computer del tavolo in rete; le
 * partite salvate prima usavano l'id del livello e si leggono ancora
 */
export function CardWrites({
  card,
  faceUp,
  id,
  w,
  writes,
  sets,
  templates,
  project
}: {
  card: TableCard
  faceUp: boolean
  id: string
  w: number
  writes: Record<string, string> | undefined
  sets: LoadedSet[]
  templates: Template[]
  project: ProjectMeta
}): React.JSX.Element | null {
  const { t: tr } = useI18n()
  const bound = useBoundCard(anatomyCardSource(cardSource(card, true)), sets, templates, project)
  const t = bound?.template
  const cells = useMemo(() => (t ? writeCells(faceUp ? t.front : t.back) : []), [t, faceUp])
  if (!t || !cells.length) return null
  const k = w / t.width
  return (
    <g transform={`scale(${k})`}>
      {cells.map((c) => {
        const key = `card:${id}:${c.key}`
        const legacy = `card:${id}:${c.legacy}`
        const text = writes?.[key] ?? writes?.[legacy]
        return (
          <g key={c.key} transform={`translate(${c.x} ${c.y}) rotate(${c.angle})`}>
            <rect
              className="table-write-cell"
              data-write={key}
              data-was={writes?.[legacy] !== undefined ? legacy : undefined}
              data-base={c.replace ? (c.base ?? '') : undefined}
              x={-c.w / 2}
              y={-c.h / 2}
              width={c.w}
              height={c.h}
              fill="transparent"
            >
              <title>{tr('table.writeHint')}</title>
            </rect>
            {/* in un testo della carta lo scritto si disegna nella carta stessa (TableFace) */}
            {text && !c.replace && (
              <WrapText
                className="table-write"
                text={text}
                cx={0}
                cy={0}
                w={c.w - 1}
                h={c.h - 0.6}
              />
            )}
          </g>
        )
      })}
    </g>
  )
}

/**
 * Tasti − e + negli angoli in alto di un contatore, dentro il suo bordo: un clic toglie o aggiunge
 * 1 (come i tasti − e + con il contatore scelto). Sono tenui per non coprire il numero e si
 * scuriscono col puntatore sopra
 */
export function CounterSteps({
  id,
  w,
  h
}: {
  id: string
  w: number
  h: number
}): React.JSX.Element {
  const r = Math.min(Math.max(Math.min(w, h) * 0.12, 1.6), 2.6)
  // dentro l'angolo arrotondato del contatore
  const inset = Math.max(r * 0.45, 1)
  const arm = r * 0.5
  return (
    <>
      {[-1, 1].map((by) => {
        const cx = by < 0 ? inset + r : w - inset - r
        const cy = inset + r
        return (
          <g key={by} className="table-step" data-step={`${by}:${id}`}>
            <title>{by < 0 ? '−1' : '+1'}</title>
            <circle cx={cx} cy={cy} r={r} />
            <path
              d={
                `M${cx - arm} ${cy}H${cx + arm}` + (by > 0 ? `M${cx} ${cy - arm}V${cy + arm}` : '')
              }
            />
          </g>
        )
      })}
    </>
  )
}

export const Piece = memo(function Piece({
  piece,
  x,
  y,
  selected,
  rolled,
  eye,
  sets,
  templates,
  project,
  writes,
  glide,
  sharp,
  steps
}: {
  piece: TablePiece
  x: number
  y: number
  /** Tasti − e + ai lati di un segnalino contatore (non per chi guarda né mentre si prepara) */
  steps?: boolean
  /** Scivola alla posizione nuova (le mosse che arrivano dagli altri, le automazioni, l'annulla) */
  glide?: boolean
  selected: boolean
  rolled?: boolean
  eye?: Peeker | null
  /** I testi scritti nelle caselle di questa carta */
  writes?: Record<string, string>
  sets: LoadedSet[]
  templates: Template[]
  project: ProjectMeta
  /** Quanto si guarda da vicino il riquadro del tavolo in cui sta il pezzo */
  sharp?: FaceSharp | null
}): React.JSX.Element {
  const { t } = useI18n()
  const top = topCard(piece)
  // un segnalino di testo ha la sua misura, che si cambia
  const { w, h } =
    piece.kind === 'note'
      ? { w: piece.w, h: piece.h }
      : pieceSize(top, sets, templates, piece.scale)
  const layers =
    piece.kind === 'deck'
      ? Math.min(piece.cards.length - 1, 3)
      : piece.kind === 'supply' && piece.count !== 1
        ? 2
        : 0
  const transform = `translate(${x}px, ${y}px) rotate(${piece.rotate}deg)`
  // Scivolata fatta a mano: un pezzo mosso passa in cima, React sposta il suo nodo e il browser
  // annulla la transizione CSS (il pezzo saltava). Si anima dalla posizione di prima
  const node = useRef<SVGGElement>(null)
  const last = useRef({ x, y, rotate: piece.rotate })
  useLayoutEffect(() => {
    const prev = last.current
    last.current = { x, y, rotate: piece.rotate }
    const el = node.current
    if (!glide || !el?.animate) return
    if (prev.x === x && prev.y === y && prev.rotate === piece.rotate) return
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
    // la rotazione gira dalla parte più corta: da 0° a 270° sono 90° in senso antiorario
    const turn = ((((piece.rotate - prev.rotate) % 360) + 540) % 360) - 180
    const from = `translate(${prev.x}px, ${prev.y}px) rotate(${piece.rotate - turn}deg)`
    el.animate([{ transform: from }, { transform }], { duration: 350, easing: 'ease-out' })
  }, [transform, glide, x, y, piece.rotate])
  return (
    <g
      ref={node}
      className={piece.kind === 'note' ? 'table-piece table-piece-note' : 'table-piece'}
      data-piece={piece.id}
      // il pezzo trascinato sta su un livello grafico suo: spostandolo il browser non ridisegna i
      // pezzi che ha sotto (con 40 carte impilate un fotogramma passava da 17 a 250-400 ms)
      style={glide === false ? { transform, willChange: 'transform' } : { transform }}
    >
      {piece.kind === 'note' && <title>{t('table.writeHint')}</title>}
      {/* un dado appena tirato si scuote e si illumina */}
      <g className={rolled ? 'table-rolled' : undefined}>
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
          <TableFace
            card={top}
            faceUp={piece.faceUp}
            w={w}
            h={h}
            sets={sets}
            templates={templates}
            project={project}
            // guardata da vicino, la carta torna al disegno dal vivo
            sharp={sharpNeed(sharp, x, y, Math.max(w, h))}
            value={piece.value}
            writes={piece.kind === 'card' || piece.kind === 'supply' ? writes : undefined}
            id={piece.id}
            label={
              piece.kind === 'counter'
                ? piece.label
                : piece.kind === 'note'
                  ? piece.text
                  : undefined
            }
          />
          {steps && piece.kind === 'counter' && !piece.score && (
            <CounterSteps id={piece.id} w={w} h={h} />
          )}
          {selected && resizable(piece) && (
            <rect
              className="table-resize"
              data-resize={piece.id}
              x={w - 2.2}
              y={h - 2.2}
              width={4.4}
              height={4.4}
              rx={0.8}
            />
          )}
          {piece.kind === 'note' && piece.label && (
            <text className="table-note-label" x={w / 2} y={-1.2} textAnchor="middle">
              {piece.label}
            </text>
          )}
          {(piece.kind === 'card' || (piece.kind === 'supply' && piece.count !== 0)) &&
            !genericOf(top) && (
              <CardWrites
                card={top}
                faceUp={piece.faceUp}
                id={piece.id}
                w={w}
                writes={writes}
                sets={sets}
                templates={templates}
                project={project}
              />
            )}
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
      </g>
      {eye && <EyeMark x={0} y={0} w={w} h={h} who={eye} rotate={-piece.rotate} />}
      {piece.locked && (
        <g transform={`rotate(${-piece.rotate})`}>
          <text
            x={w / 2 - 1}
            y={-h / 2 + 4}
            textAnchor="end"
            fontSize={4.5}
            style={{ pointerEvents: 'none' }}
          >
            🔒
          </text>
        </g>
      )}
      {(piece.kind === 'deck' ||
        (piece.kind === 'supply' && (piece.count !== 1 || piece.label)) ||
        piece.kind === 'bag' ||
        (piece.kind === 'die' && piece.label)) && (
        <g transform={`rotate(${-piece.rotate})`}>
          <text
            x={0}
            y={h / 2 + 3}
            textAnchor="middle"
            dominantBaseline="hanging"
            fontSize={4}
            fontWeight={600}
            className="table-piece-name"
            style={{ pointerEvents: 'none', fontSize: labelFont(4) }}
          >
            {[
              piece.label,
              piece.kind === 'supply'
                ? (piece.count ?? '∞')
                : piece.kind === 'bag'
                  ? piece.cards.length
                  : piece.kind === 'deck'
                    ? piece.cards.length
                    : ''
            ]
              .filter((x) => x !== undefined && x !== '')
              .join(' · ')}
          </text>
        </g>
      )}
    </g>
  )
})

/** Le scelte delle varianti: un menu per una variante a più voci, una casella per un interruttore */
export function VariantControls({
  variants,
  value,
  players,
  onChange,
  className = 'table-players',
  disabled = false
}: {
  variants: TableVariant[]
  value: Record<string, string | boolean>
  /** I giocatori della partita: le varianti legate ad altri numeri non si mostrano */
  players: number
  onChange(next: Record<string, string | boolean>): void
  className?: string
  disabled?: boolean
}): React.ReactNode {
  return variants
    .filter((v) => variantAvailable(v, players))
    .map((v) =>
      v.options.length ? (
        <label key={v.name} className={className}>
          {v.name}
          <select
            value={String(value[v.name] ?? v.options[0])}
            disabled={disabled}
            onChange={(e) => onChange({ ...value, [v.name]: e.target.value })}
          >
            {v.options.map((o) => (
              <option key={o} value={o}>
                {o}
              </option>
            ))}
          </select>
        </label>
      ) : (
        <label key={v.name} className={className}>
          <input
            type="checkbox"
            checked={value[v.name] === true}
            disabled={disabled}
            onChange={(e) => onChange({ ...value, [v.name]: e.target.checked })}
          />
          {v.name}
        </label>
      )
    )
}

/**
 * Disegna fuori vista una faccia chiesta da un ospite e la converte in SVG senza HTML (come
 * l'esportazione in SVG): i testi diventano <text>, immagini e font entrano nel file
 */
export function FaceBaker({
  job,
  sets,
  templates,
  project,
  fonts,
  onDone
}: {
  job: { id: number; key: string }
  sets: LoadedSet[]
  templates: Template[]
  project: ProjectMeta
  fonts: ProjectFont[]
  onDone: (id: number, svg: string | null) => void
}): React.JSX.Element {
  const box = useRef<HTMLDivElement>(null)
  const done = useEffectEvent(onDone)
  useEffect(() => {
    let stop = false
    const frame = (): Promise<void> => new Promise((r) => requestAnimationFrame(() => r()))
    void (async () => {
      try {
        await document.fonts.ready
        // le immagini nel testo danno la larghezza alle icone: si aspetta che arrivino
        for (let i = 0; i < 100 && !stop; i++) {
          const imgs = [...(box.current?.querySelectorAll('img') ?? [])]
          if (imgs.every((im) => im.complete)) break
          await new Promise((r) => setTimeout(r, 50))
        }
        await frame()
        await frame()
        if (stop) return
        const el = box.current?.querySelector<SVGSVGElement>('svg[xmlns]')
        done(job.id, el ? await svgOfCard(el, fonts, null) : null)
      } catch {
        if (!stop) done(job.id, null)
      }
    })()
    return () => {
      stop = true
    }
  }, [job.id, fonts])
  return (
    <div ref={box} className="table-face-baker" aria-hidden>
      <svg width={600} height={600}>
        <CardFace
          card={job.key}
          w={300}
          h={300}
          sets={sets}
          templates={templates}
          project={project}
          scale={1}
        />
      </svg>
    </div>
  )
}

/** L'icona play nella barra del tavolo: i video di quello che si sta facendo */
export function ScreenVideos(): React.JSX.Element | null {
  const spots = useCurrentVideos()
  return spots.length ? <VideoButton spots={spots} className="table-video" /> : null
}
