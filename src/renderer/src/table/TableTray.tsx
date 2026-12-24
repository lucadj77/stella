import { useState } from 'react'
import type { LoadedSet } from '../../../shared/project'
import { isPageSet, type Template } from '../../../shared/model/template'
import type { ProjectMeta } from '../../../shared/model/system'
import type { TableCard } from '../../../shared/table'
import { useI18n } from '../i18n/context'
import { pieceSize, projectDieFaces, setCopies } from './start'
import { TableFace } from './GenericFace'
import {
  GENERIC_DICE,
  GENERIC_SHAPES,
  PIECE_COLORS,
  bagCard,
  genericDieFaces
} from '../../../shared/table'

// Il vassoio dei componenti del tavolo: ogni set del progetto, da cui si trascinano sul tavolo il
// mazzo intero (tutte le copie, mescolate e coperte) o una carta sola, scoperta.

export interface TrayPick {
  kind: 'deck' | 'card' | 'die' | 'counter' | 'bag' | 'note'
  card: TableCard
  /** Le facce di un dado */
  faces?: TableCard[]
  /** Un dado del progetto: quale dado del set, da 1 */
  die?: number
}

function Thumb({
  card,
  faceUp,
  sets,
  templates,
  project,
  onPointerDown,
  title
}: {
  card: TableCard
  faceUp: boolean
  sets: LoadedSet[]
  templates: Template[]
  project: ProjectMeta
  onPointerDown(e: React.PointerEvent): void
  title: string
}): React.JSX.Element {
  const { w, h } = pieceSize(card, sets, templates)
  return (
    <svg
      className="table-tray-thumb"
      viewBox={`0 0 ${w} ${h}`}
      style={{ aspectRatio: `${w} / ${h}` }}
      onPointerDown={onPointerDown}
    >
      <title>{title}</title>
      <TableFace
        card={card}
        faceUp={faceUp}
        w={w}
        h={h}
        sets={sets}
        templates={templates}
        project={project}
      />
    </svg>
  )
}

export default function TableTray({
  sets,
  templates,
  project,
  cardName,
  onPick
}: {
  sets: LoadedSet[]
  templates: Template[]
  project: ProjectMeta
  cardName(c: TableCard): string
  onPick(e: React.PointerEvent, pick: TrayPick): void
}): React.JSX.Element {
  const { t } = useI18n()
  const [open, setOpen] = useState<string | null>(null)
  // il colore dei pezzi generici, dei dadi e dei segnalini che si trascinano
  const [color, setColor] = useState(PIECE_COLORS[0])
  const copies = setCopies(sets)
  // le pagine dei documenti avanzati non vanno sul tavolo
  const withCards = sets.filter((s) => (s.data?.rows.length ?? 0) > 0 && !isPageSet(s, templates))
  /** I dadi di un set di facce di dado, uno per gruppo di righe */
  const dice = (s: LoadedSet): ReturnType<typeof projectDieFaces>[] => {
    const out: ReturnType<typeof projectDieFaces>[] = []
    for (let k = 1; k <= 50; k++) {
      const faces = projectDieFaces(s.name, k, sets, templates)
      if (!faces.length) break
      out.push(faces)
    }
    return out
  }
  const thumb = (card: TableCard, title: string, pick: TrayPick): React.JSX.Element => (
    <Thumb
      key={card.set + card.row}
      card={card}
      faceUp
      sets={sets}
      templates={templates}
      project={project}
      title={title}
      onPointerDown={(e) => onPick(e, pick)}
    />
  )
  return (
    <div className="table-tray">
      <p className="muted table-help">{t('table.trayHelp')}</p>
      <section className="table-tray-set">
        <header>
          <span>{t('table.generic')}</span>
          <span className="muted">{t('table.trayGenericHint')}</span>
        </header>
        <div className="table-tray-colors" role="radiogroup" aria-label={t('table.pieceColor')}>
          {PIECE_COLORS.map((c) => (
            <button
              key={c}
              role="radio"
              aria-checked={color === c}
              className={`table-tray-swatch${color === c ? ' active' : ''}`}
              style={{ background: c }}
              title={c}
              onClick={() => setColor(c)}
            />
          ))}
          <input
            type="color"
            value={color}
            title={t('table.pieceColorOther')}
            onChange={(e) => setColor(e.target.value)}
          />
        </div>
        <div className="table-tray-cards table-tray-generic">
          {GENERIC_SHAPES.map((shape) => {
            const card = { set: `@${shape}:${color}`, row: 0 }
            return thumb(card, t(`table.shape.${shape}`), { kind: 'card', card })
          })}
          {thumb({ set: `@counter:${color}`, row: 0 }, t('table.shape.counter'), {
            kind: 'counter',
            card: { set: `@counter:${color}`, row: 0 }
          })}
          {thumb(bagCard(color), t('table.bagHint'), { kind: 'bag', card: bagCard(color) })}
          {thumb({ set: `@note:${color}`, row: 0 }, t('table.noteHint'), {
            kind: 'note',
            card: { set: `@note:${color}`, row: 0 }
          })}
        </div>
        <div className="table-tray-cards table-tray-generic">
          {GENERIC_DICE.map((d) => {
            const faces = genericDieFaces(Number(d.slice(1)), color)
            const card = faces[faces.length - 1]
            return thumb(card, d, { kind: 'die', card: faces[0], faces })
          })}
        </div>
      </section>
      {withCards.map((s) => {
        const all = copies(s.name)
        const first: TableCard = { set: s.name, row: 1 }
        const rows = s.data?.rows.length ?? 0
        return (
          <section key={s.name} className="table-tray-set">
            <header>
              <button
                className="table-tray-toggle"
                aria-expanded={open === s.name}
                onClick={() => setOpen((o) => (o === s.name ? null : s.name))}
              >
                {open === s.name ? '▾' : '▸'} {s.name}
              </button>
              <span className="muted">{t('table.trayCount', { n: all.length })}</span>
            </header>
            <div className="table-tray-cards">
              {dice(s).map((faces, k) => (
                <div className="table-tray-deck" key={`d${k}`}>
                  <Thumb
                    card={faces[0]}
                    faceUp
                    sets={sets}
                    templates={templates}
                    project={project}
                    title={t('table.trayDie', { n: k + 1 })}
                    onPointerDown={(e) =>
                      onPick(e, { kind: 'die', card: faces[0], faces, die: k + 1 })
                    }
                  />
                  <span>{t('table.trayDie', { n: k + 1 })}</span>
                </div>
              ))}
              <div className="table-tray-deck">
                <Thumb
                  card={first}
                  faceUp={false}
                  sets={sets}
                  templates={templates}
                  project={project}
                  title={t('table.trayDeck', { name: s.name, n: all.length })}
                  onPointerDown={(e) => onPick(e, { kind: 'deck', card: first })}
                />
                <span>{t('table.trayDeckLabel')}</span>
              </div>
              {open === s.name &&
                Array.from({ length: rows }, (_, i) => {
                  const card: TableCard = { set: s.name, row: i + 1 }
                  return (
                    <Thumb
                      key={i}
                      card={card}
                      faceUp
                      sets={sets}
                      templates={templates}
                      project={project}
                      title={cardName(card)}
                      onPointerDown={(e) => onPick(e, { kind: 'card', card })}
                    />
                  )
                })}
            </div>
          </section>
        )
      })}
    </div>
  )
}
