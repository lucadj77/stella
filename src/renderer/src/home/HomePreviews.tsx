import { useMemo } from 'react'
import type { LoadedProject } from '../../../shared/project'
import { SEAT_COLORS } from '../../../shared/table'
import { tableFileSchema } from '../../../shared/tableCheck'
import DocumentPreview from '../render/DocumentPreview'
import SetupDiagram, { CardFace } from '../render/SetupDiagram'
import { setupView } from '../render/setupGeometry'
import { TABLE_FONT, cardSource, layoutTable, tableLayer } from '../table/start'

/**
 * Le miniature delle case per documenti, note e tavoli: la cima della prima pagina, o il tavolo
 * com'è all'inizio della partita. Disegnate solo quando servono, e senza clic: la schedina li ha.
 */

/** Righe del testo prese per la miniatura: basta la cima della prima pagina */
const LINES = 60

const meta = (project: LoadedProject): { name: string } => ({ name: project.file.name })

/** La cima della prima pagina di un documento o di una nota */
export function DocThumb({
  project,
  text,
  height
}: {
  project: LoadedProject
  text: string
  height: number
}): React.JSX.Element {
  const head = useMemo(() => text.split('\n').slice(0, LINES).join('\n'), [text])
  return (
    <div
      className="home-thumbs home-doc-thumb"
      style={{ height: height + 24, minHeight: height + 24 }}
      aria-hidden
    >
      <div className="home-doc-sheet">
        <DocumentPreview
          text={head}
          project={meta(project)}
          sets={project.sets}
          templates={project.templates}
          zoom={height / 560}
          scalable
        />
      </div>
    </div>
  )
}

/** Una nota: le sue prime righe, come testo semplice */
export function NoteThumb({ text, height }: { text: string; height: number }): React.JSX.Element {
  const lines = useMemo(
    () =>
      text
        .split('\n')
        .map((l) =>
          l
            .replace(/^\s*(#{1,6}|[-*+>]|\d+\.)\s+/, '')
            .replace(/[*_`]/g, '')
            .trim()
        )
        .filter(Boolean)
        .slice(0, 12),
    [text]
  )
  return (
    <div
      className="home-thumbs home-note-thumb"
      style={{ height: height + 24, minHeight: height + 24, fontSize: height > 120 ? 14 : 11 }}
      aria-hidden
    >
      {lines.map((l, i) => (
        <div key={i}>{l}</div>
      ))}
    </div>
  )
}

/** Il tavolo all'inizio, per due giocatori: piano, sfondi, aree e pezzi */
export function TableThumb({
  project,
  text,
  height
}: {
  project: LoadedProject
  text: string
  height: number
}): React.JSX.Element {
  const { sets, templates } = project
  const layout = useMemo(() => {
    try {
      return layoutTable(
        tableFileSchema(text),
        2,
        sets,
        templates,
        (n) => String(n + 1),
        (n) => SEAT_COLORS[n % SEAT_COLORS.length],
        project.file.variables
      )
    } catch {
      return null
    }
  }, [text, sets, templates, project.file.variables])
  const a = layout?.area
  if (!layout || !a || a.w <= 0 || a.h <= 0)
    return (
      <div
        className="home-thumbs"
        style={{ height: height + 24, minHeight: height + 24 }}
        aria-hidden
      />
    )
  // i pezzi possono uscire dalle aree (mazzi accanto, mani): il riquadro li comprende tutti
  // x e y dei pezzi sono il loro centro
  const shown = layout.inits.filter((p) => !p.hidden)
  const x0 = Math.min(a.x, ...shown.map((p) => p.x - p.w / 2))
  const y0 = Math.min(a.y, ...shown.map((p) => p.y - p.h / 2))
  const x1 = Math.max(a.x + a.w, ...shown.map((p) => p.x + p.w / 2))
  const y1 = Math.max(a.y + a.h, ...shown.map((p) => p.y + p.h / 2))
  const box = { x: x0, y: y0, w: x1 - x0, h: y1 - y0 }
  const pad = Math.max(box.w, box.h) * 0.02
  return (
    <div
      className="home-thumbs"
      style={{ height: height + 24, minHeight: height + 24 }}
      aria-hidden
    >
      <svg
        viewBox={`${box.x - pad} ${box.y - pad} ${box.w + 2 * pad} ${box.h + 2 * pad}`}
        style={{ width: '100%', height }}
        preserveAspectRatio="xMidYMid meet"
      >
        <rect
          x={box.x - pad}
          y={box.y - pad}
          width={box.w + 2 * pad}
          height={box.h + 2 * pad}
          rx={pad}
          fill={layout.color ?? '#3f6b4f'}
        />
        {layout.layers.map((l, i) => {
          const setup = tableLayer(l.setup, 'background')
          if (!setup.items.length) return null
          const view = setupView(setup, sets, templates, 100000, TABLE_FONT)
          return (
            <g key={i} transform={`translate(${view.area.x + l.dx} ${view.area.y + l.dy})`}>
              <SetupDiagram
                setup={setup}
                view={view}
                sets={sets}
                templates={templates}
                project={meta(project)}
                unit={1}
                maxWidth={100000}
                width={view.area.w}
              />
            </g>
          )
        })}
        {layout.frames.map((f, i) => (
          <rect
            key={i}
            x={f.x}
            y={f.y}
            width={f.w}
            height={f.h}
            rx={4}
            fill="rgba(255,255,255,0.08)"
            stroke={f.seat === null ? 'rgba(255,255,255,0.5)' : SEAT_COLORS[f.seat % 8]}
            strokeWidth={Math.max(a.w, a.h) * 0.003}
          />
        ))}
        {shown.map((p, i) => {
          const generic = p.card.set.startsWith('@')
          return (
            <g
              key={i}
              transform={`translate(${p.x - p.w / 2} ${p.y - p.h / 2}) rotate(${p.rotate} ${p.w / 2} ${p.h / 2})`}
            >
              {generic ? (
                <ellipse
                  cx={p.w / 2}
                  cy={p.h / 2}
                  rx={p.w / 2}
                  ry={p.h / 2}
                  fill={p.card.set.split(':')[1] ?? '#ddd'}
                />
              ) : (
                <CardFace
                  card={cardSource(p.card, p.faceUp)}
                  w={p.w}
                  h={p.h}
                  sets={sets}
                  templates={templates}
                  project={meta(project)}
                  scale={1}
                />
              )}
            </g>
          )
        })}
      </svg>
    </div>
  )
}
