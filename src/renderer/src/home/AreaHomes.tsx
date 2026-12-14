import { useState } from 'react'
import { countCards } from '../../../shared/model/overview'
import type { Template } from '../../../shared/model/template'
import { toUnit, type LengthUnit } from '../../../shared/model/units'
import type { LoadedProject, LoadedSet } from '../../../shared/project'
import { useI18n } from '../i18n/context'
import { kindWords } from '../i18n/kinds'
import { useCards } from '../manage/cards'
import { Thumb } from '../manage/Thumb'

// Le pagine d'ingresso delle aree: la Panoramica (la casa del progetto), e quello che Documenti
// e Playtest mostrano finché non si apre un documento o un tavolo. Sono riquadri grandi con un
// nome, una riga di descrizione e i pulsanti per aprire o creare.

const capital = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1)

function Tile({
  title,
  detail,
  children,
  actions
}: {
  title: string
  detail?: string
  children?: React.ReactNode
  actions: React.ReactNode
}): React.JSX.Element {
  return (
    <div className="home-tile">
      {children}
      <div className="home-tile-title">{title}</div>
      {detail && <div className="home-tile-detail">{detail}</div>}
      <div className="home-tile-actions">{actions}</div>
    </div>
  )
}

function NewTile({
  title,
  hint,
  onClick
}: {
  title: string
  hint?: string
  onClick(): void
}): React.JSX.Element {
  return (
    <button className="home-tile home-new" onClick={onClick}>
      <span className="home-new-plus" aria-hidden="true">
        +
      </span>
      <span className="home-tile-title">{title}</span>
      {hint && <span className="home-tile-detail">{hint}</span>}
    </button>
  )
}

/** Un riquadro largo quanto la pagina per una sezione ancora vuota */
function Empty({
  title,
  hint,
  action,
  onClick
}: {
  title: string
  hint: string
  action: string
  onClick(): void
}): React.JSX.Element {
  return (
    <div className="home-empty">
      <div>
        <div className="home-tile-title">{title}</div>
        <div className="home-tile-detail">{hint}</div>
      </div>
      <button onClick={onClick}>{action}</button>
    </div>
  )
}

function SetTile({
  project,
  set,
  unit,
  onOpen,
  onTemplate
}: {
  project: LoadedProject
  set: LoadedSet
  unit: LengthUnit
  onOpen(): void
  onTemplate(name: string): void
}): React.JSX.Element {
  const { t } = useI18n()
  const cards = useCards(project)
  const tpl: Template | undefined = project.templates.find((x) => x.name === set.template)
  const words = kindWords(t, tpl)
  const n = set.data ? countCards(set.data) : 0
  const size = tpl ? `${toUnit(tpl.width, unit)} × ${toUnit(tpl.height, unit)} ${unit} · ` : ''
  return (
    <Tile
      title={set.name}
      detail={`${size}${words.count(n)}`}
      actions={
        <>
          <button className="primary" onClick={onOpen}>
            {capital(words.many)}
          </button>
          {tpl && <button onClick={() => onTemplate(tpl.name)}>{t('home.template')}</button>}
        </>
      }
    >
      <div className="home-thumbs">
        {tpl &&
          cards(tpl, set, 3).map((card, i) => (
            <Thumb key={i} card={card} height={112} width={96} />
          ))}
      </div>
    </Tile>
  )
}

const NEXT_KEY = 'home.next.closed'

/** «Che cosa vuoi fare adesso?»: quattro strade, in un riquadro che si chiude e resta chiuso */
function Next({
  started,
  actions
}: {
  /** Il progetto ha già dei componenti: il riquadro parte chiuso */
  started: boolean
  actions: [title: string, hint: string, run: () => void][]
}): React.JSX.Element {
  const { t } = useI18n()
  const [open, setOpen] = useState(() => {
    try {
      const saved = localStorage.getItem(NEXT_KEY)
      return saved === null ? !started : saved !== '1'
    } catch {
      return !started
    }
  })
  const toggle = (): void => {
    setOpen(!open)
    try {
      localStorage.setItem(NEXT_KEY, open ? '1' : '0')
    } catch {
      // senza memoria locale il riquadro torna com'era alla prossima apertura
    }
  }
  return (
    <section className={open ? 'home-next' : 'home-next closed'}>
      <div className="home-next-head">
        <h2>{t('home.next')}</h2>
        <button aria-expanded={open} onClick={toggle}>
          {open ? t('home.hide') : t('home.show')}
        </button>
      </div>
      {open && (
        <div className="home-next-list">
          {actions.map(([title, hint, run]) => (
            <button key={title} className="home-next-item" onClick={run}>
              <span className="home-tile-title">{title}</span>
              <span className="home-tile-detail">{hint}</span>
            </button>
          ))}
        </div>
      )}
    </section>
  )
}

export interface HomeActions {
  openSet(index: number): void
  openTemplate(name: string): void
  openDocument(name: string): void
  openNote(name: string): void
  openTable(name: string | null): void
  openGame(name: string): void
  newSet(): void
  newDocument(): void
  newNote(): void
  newTable(): void
  compareGames(): void
  /** Registra una partita su Tabletop Simulator; null nella versione web */
  recordTts: (() => void) | null
  pasteReplies(): void
  manage(): void
  exportAll(): void
}

interface Props {
  project: LoadedProject
  unit: LengthUnit
  actions: HomeActions
}

function DocumentTiles({ project, actions }: Omit<Props, 'unit'>): React.JSX.Element {
  const { t } = useI18n()
  const docs = project.documents ?? []
  return docs.length ? (
    <div className="home-grid">
      {docs.map((d) => (
        <Tile
          key={d.name}
          title={d.name}
          actions={
            <button className="primary" onClick={() => actions.openDocument(d.name)}>
              {t('home.open')}
            </button>
          }
        />
      ))}
      <NewTile title={t('sidebar.newDocument')} onClick={actions.newDocument} />
    </div>
  ) : (
    <Empty
      title={t('home.noDocuments')}
      hint={t('home.noDocumentsHint')}
      action={`+ ${t('sidebar.newDocument')}`}
      onClick={actions.newDocument}
    />
  )
}

function TableTiles({ project, actions }: Omit<Props, 'unit'>): React.JSX.Element {
  const { t } = useI18n()
  const tables = project.tables ?? []
  return tables.length ? (
    <div className="home-grid">
      {tables.map((d) => (
        <Tile
          key={d.name}
          title={d.name}
          actions={
            <button className="primary" onClick={() => actions.openTable(d.name)}>
              {t('home.open')}
            </button>
          }
        />
      ))}
      <NewTile title={t('tables.new')} onClick={actions.newTable} />
    </div>
  ) : (
    <Empty
      title={t('home.noTables')}
      hint={t('home.noTablesHint')}
      action={`+ ${t('tables.new')}`}
      onClick={actions.newTable}
    />
  )
}

/** Panoramica: la casa del progetto, con tutto ciò che contiene e le strade per proseguire */
export function ProjectHome({ project, unit, actions }: Props): React.JSX.Element {
  const { t } = useI18n()
  const count = (label: string, n: number): string => `${label}: ${n}`
  const started = project.sets.some((s) => (s.data?.rows.length ?? 0) > 0)
  return (
    <div className="home">
      <div className="home-head">
        <div>
          <h1>{project.file.name}</h1>
          <div className="home-tile-detail">
            {[
              count(t('area.components'), project.sets.length),
              count(t('sidebar.documents'), project.documents?.length ?? 0),
              count(t('sidebar.notes'), project.notes?.length ?? 0),
              count(t('sidebar.tables'), project.tables?.length ?? 0)
            ].join(' · ')}
          </div>
        </div>
        <button title={t('manage.buttonHint')} onClick={actions.manage}>
          {t('manage.button')}
        </button>
      </div>
      <Next
        started={started}
        actions={[
          [t('home.next.component'), t('home.next.componentHint'), actions.newSet],
          [t('home.next.document'), t('home.next.documentHint'), actions.newDocument],
          [t('home.next.table'), t('home.next.tableHint'), () => actions.openTable(null)],
          [t('home.next.export'), t('home.next.exportHint'), actions.exportAll]
        ]}
      />
      <h2 className="home-section">{t('area.components')}</h2>
      <div className="home-grid">
        {project.sets.map((s, i) => (
          <SetTile
            key={s.name}
            project={project}
            set={s}
            unit={unit}
            onOpen={() => actions.openSet(i)}
            onTemplate={actions.openTemplate}
          />
        ))}
        <NewTile
          title={t('home.newComponent')}
          hint={t('home.newComponentHint')}
          onClick={actions.newSet}
        />
      </div>
      <h2 className="home-section">{t('area.documents')}</h2>
      <DocumentTiles project={project} actions={actions} />
      <h2 className="home-section">{t('area.playtest')}</h2>
      <TableTiles project={project} actions={actions} />
    </div>
  )
}

/** Documenti, finché non se ne apre uno: i documenti da stampare e le note per sé */
export function DocumentsHome({ project, actions }: Omit<Props, 'unit'>): React.JSX.Element {
  const { t } = useI18n()
  const notes = project.notes ?? []
  return (
    <div className="home">
      <div className="home-head">
        <h1>{t('home.documentsTitle')}</h1>
      </div>
      <h2 className="home-section">
        {t('sidebar.documents')} · {t('home.documentsHint')}
      </h2>
      <DocumentTiles project={project} actions={actions} />
      <h2 className="home-section">
        {t('sidebar.notes')} · {t('home.notesHint')}
      </h2>
      <div className="home-grid">
        {notes.map((n) => (
          <Tile
            key={n.name}
            title={n.name}
            detail={n.text
              .replace(/[#*_>`[\]]/g, '')
              .trim()
              .slice(0, 90)}
            actions={
              <button onClick={() => actions.openNote(n.name)}>{t('home.openBeside')}</button>
            }
          />
        ))}
        <NewTile title={t('sidebar.newNote')} onClick={actions.newNote} />
      </div>
    </div>
  )
}

/** Playtest, finché non si apre un tavolo: i tavoli di gioco e le partite registrate */
export function PlaytestHome({
  project,
  actions,
  recording
}: Omit<Props, 'unit'> & {
  /** Una registrazione su Tabletop Simulator è in corso */
  recording: boolean
}): React.JSX.Element {
  const { t } = useI18n()
  const games = project.playtests ?? []
  return (
    <div className="home">
      <div className="home-head">
        <h1>{t('area.playtest')}</h1>
      </div>
      {/* i modi di fare un playtest, che prima stavano nel menu Playtest della barra in alto */}
      <div className="home-actions">
        <button
          className="primary"
          title={t('table.buttonHint')}
          onClick={() => actions.openTable(null)}
        >
          {t('playtest.menu.table')}
        </button>
        {actions.recordTts && (
          <button title={t('playtest.buttonHint')} disabled={recording} onClick={actions.recordTts}>
            {t('playtest.menu.tts')}
          </button>
        )}
        <button title={t('questionnaire.pasteMenuHint')} onClick={actions.pasteReplies}>
          {t('questionnaire.pasteMenu')}
        </button>
        {games.length > 1 && (
          <button title={t('games.compare.menuHint')} onClick={actions.compareGames}>
            {t('games.compare.menu')}
          </button>
        )}
      </div>
      <h2 className="home-section">{t('sidebar.tables')}</h2>
      <TableTiles project={project} actions={actions} />
      {games.length > 0 && (
        <>
          <h2 className="home-section">{t('sidebar.playtest')}</h2>
          <div className="home-grid">
            {games.map((g) => (
              <Tile
                key={g.name}
                title={g.name}
                actions={<button onClick={() => actions.openGame(g.name)}>{t('home.open')}</button>}
              />
            ))}
          </div>
        </>
      )}
    </div>
  )
}
