import { useState } from 'react'
import type { LoadedSet } from '../../../shared/project'
import type { Template } from '../../../shared/model/template'
import type { ProjectMeta } from '../../../shared/model/system'
import type { TableCard } from '../../../shared/table'
import { CardFace } from '../render/SetupDiagram'
import { useI18n } from '../i18n/context'
import { cardSource, pieceSize, setCopies } from './start'

// Il vassoio dei componenti del tavolo: ogni set del progetto, da cui si trascinano sul tavolo il
// mazzo intero (tutte le copie, mescolate e coperte) o una carta sola, scoperta.

export interface TrayPick {
  kind: 'deck' | 'card'
  card: TableCard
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
      <CardFace
        card={cardSource(card, faceUp)}
        w={w}
        h={h}
        sets={sets}
        templates={templates}
        project={project}
        scale={1}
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
  const copies = setCopies(sets)
  const withCards = sets.filter((s) => (s.data?.rows.length ?? 0) > 0)
  return (
    <div className="table-tray">
      <p className="muted table-help">{t('table.trayHelp')}</p>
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
