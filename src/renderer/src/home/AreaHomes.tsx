import { copiesColumn } from '../../../shared/model/copies'
import { MEDIUM_FROM } from '../shell/useWidthClass'
import { useState } from 'react'
import { isImageAsset } from '../../../shared/model/assets'
import { isVariant } from '../../../shared/model/inherit'
import { countCards } from '../../../shared/model/overview'
import { isPage, isPageSet, type Template } from '../../../shared/model/template'
import { orderNames, type OrderKind } from '../../../shared/model/order'
import { toUnit, type LengthUnit } from '../../../shared/model/units'
import type { LoadedProject, LoadedSet } from '../../../shared/project'
import type { MenuItem } from '../components/Menu'
import { GUIDED_PATHS, type PathId } from '../components/guidedPaths'
import type { MessageKey } from '../i18n/en'
import { useI18n } from '../i18n/context'
import { kindWords } from '../i18n/kinds'
import { useCards } from '../manage/cards'
import { Thumb } from '../manage/Thumb'
import { DocThumb, NoteThumb, TableThumb } from './HomePreviews'
import type { Area } from '../navigation/navigation'
import { useOpenArea } from '../shell/openAreas'
import { usedTemplateNames } from '../shell/usedTemplates'
import { HomeList, type HomeItem, type HomeKind } from './HomeList'
import { homeKind } from './kindBadge'

// Le case delle aree. La Panoramica è il riassunto del progetto: i prossimi passi e una riga di
// piccole schede per area, con «Altro» che porta alla casa dell'area. Componenti, Documenti e
// Playtest hanno la loro casa a schedine, con ordine, filtro e ⋯: è l'unico posto in cui si
// gestiscono, al posto della vecchia barra laterale.

function NewTile({
  title,
  hint,
  path,
  onClick
}: {
  title: string
  hint?: string
  /** Il nome per i percorsi guidati */
  path?: string
  onClick(): void
}): React.JSX.Element {
  return (
    <button className="home-tile home-new" data-path={path} onClick={onClick}>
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
  path,
  onClick,
  more
}: {
  title: string
  hint: string
  action: string
  path?: string
  onClick(): void
  /** Altre scelte accanto alla prima: etichetta, percorso guidato, azione */
  more?: [label: string, path: string, run: () => void][]
}): React.JSX.Element {
  return (
    <div className="home-empty">
      <div>
        <div className="home-tile-title">{title}</div>
        <div className="home-tile-detail">{hint}</div>
      </div>
      <span className="home-empty-actions">
        <button data-path={path} onClick={onClick}>
          {action}
        </button>
        {more?.map(([label, p, run]) => (
          <button key={p} data-path={p} onClick={run}>
            {label}
          </button>
        ))}
      </span>
    </div>
  )
}

const PATHS_KEY = 'home.paths.open'

/** I percorsi guidati, in un riquadro chiuso finché non lo si apre; la scelta resta */
function GuidedPaths({ onPath }: { onPath(id: PathId): void }): React.JSX.Element {
  const { t } = useI18n()
  const [open, setOpen] = useState(() => {
    try {
      return localStorage.getItem(PATHS_KEY) === '1'
    } catch {
      return false
    }
  })
  const toggle = (): void => {
    setOpen(!open)
    try {
      localStorage.setItem(PATHS_KEY, open ? '0' : '1')
    } catch {
      // senza memoria locale il riquadro torna chiuso alla prossima apertura
    }
  }
  return (
    <section className={open ? 'home-next' : 'home-next closed'}>
      <div className="home-next-head">
        <div>
          <h2>{t('path.list')}</h2>
          {!open && <div className="home-tile-detail">{t('home.pathsHint')}</div>}
        </div>
        <button aria-expanded={open} onClick={toggle}>
          {open ? t('home.hide') : t('home.show')}
        </button>
      </div>
      {open && (
        <div className="home-next-list home-paths">
          {GUIDED_PATHS.map((p) => (
            <button key={p.id} className="home-next-item home-path" onClick={() => onPath(p.id)}>
              <span className="home-tile-title">
                <span className="home-path-icon" aria-hidden>
                  ▶
                </span>{' '}
                {t(`path.${p.id}.title` as MessageKey)}
              </span>
              <span className="home-tile-detail">{t(`path.${p.id}.hint` as MessageKey)}</span>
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
  newTemplate(): void
  newDocument(): void
  /** Nuovo documento avanzato: un set di pagine con il suo template */
  newAdvancedDocument(): void
  /** Importa un documento di Word (.docx) */
  importWord(): void
  newNote(): void
  newTable(): void
  compareGames(): void
  /** Registra una partita su Tabletop Simulator; null nella versione web */
  recordTts: (() => void) | null
  pasteReplies(): void
  /** Apre una scatola tenuta nel progetto; null ne fa una nuova */
  openBox(name: string | null): void
  boxMenu(name: string): MenuItem[]
  /** Apre un'immagine promozionale tenuta nel progetto; null ne fa una nuova */
  openPromo(name: string | null): void
  promoMenu(name: string): MenuItem[]
  /** Annota una partita giocata a un tavolo vero */
  notePhysical(): void
  /** Apre i punti aperti del progetto */
  points(): void
  /** Quanti punti sono ancora aperti */
  openPoints: number
  manage(): void
  images(): void
  /** Fa partire un percorso guidato */
  startPath(id: PathId): void
  goArea(area: Area): void
  /** Apre il pannello «Stili e variabili» */
  styles(): void
  /** Apre un menu (⋯ o clic destro) nel punto dell'evento */
  menu(e: React.MouseEvent, items: MenuItem[]): void
  setMenu(index: number): MenuItem[]
  templateMenu(name: string): MenuItem[]
  documentMenu(name: string): MenuItem[]
  tableMenu(name: string): MenuItem[]
  gameMenu(name: string): MenuItem[]
  moveSet(from: number, to: number): void
  /** Salva l'ordine scelto a mano di un elenco */
  setOrder(kind: OrderKind, names: string[]): void
}

interface Props {
  project: LoadedProject
  unit: LengthUnit
  actions: HomeActions
  /** riga di StellaSync sotto il titolo, nell'app per computer */
  sync?: React.ReactNode
}

/** Le voci di un elenco nell'ordine scelto a mano, e la funzione che le sposta */
function ordered<T extends { name: string }>(
  list: T[],
  saved: string[] | undefined,
  kind: OrderKind,
  actions: HomeActions
): [T[], (from: number, to: number) => void] {
  const byName = new Map(list.map((x) => [x.name, x]))
  const names = orderNames(
    list.map((x) => x.name),
    // senza un ordine salvato vale quello in cui arrivano dal progetto
    saved ?? list.map((x) => x.name)
  )
  const move = (from: number, to: number): void => {
    const next = [...names]
    const [x] = next.splice(from, 1)
    next.splice(to, 0, x)
    actions.setOrder(kind, next)
  }
  return [names.map((n) => byName.get(n)!), move]
}

function SetThumbs({
  project,
  set,
  n,
  height
}: {
  project: LoadedProject
  set: LoadedSet
  n: number
  height: number
}): React.JSX.Element {
  const cards = useCards(project)
  const tpl = project.templates.find((x) => x.name === set.template)
  return (
    <div className="home-thumbs" style={{ minHeight: height + 24 }}>
      {tpl &&
        cards(tpl, set, n).map((card, i) => (
          <Thumb key={i} card={card} height={height} width={Math.round(height * 0.86)} />
        ))}
    </div>
  )
}

function setItems(
  project: LoadedProject,
  unit: LengthUnit,
  actions: HomeActions,
  t: T
): HomeItem[] {
  return project.sets.flatMap((set, i) => {
    const tpl: Template | undefined = project.templates.find((x) => x.name === set.template)
    // i documenti avanzati stanno in Documenti
    if (isPage(tpl)) return []
    const words = kindWords(t, tpl)
    const n = set.data ? countCards(set.data, copiesColumn(set)) : 0
    const size = tpl ? `${toUnit(tpl.width, unit)} × ${toUnit(tpl.height, unit)} ${unit} · ` : ''
    return {
      key: set.name,
      title: set.name,
      detail: `${size}${words.count(n)}`,
      thumbs: <SetThumbs project={project} set={set} n={3} height={168} />,
      primary: [t('home.open'), () => actions.openSet(i)],
      // sul telefono l'editor dei template non c'è
      secondary:
        tpl && window.innerWidth >= MEDIUM_FROM
          ? [t('home.template'), () => actions.openTemplate(tpl.name)]
          : undefined,
      menu: () => actions.setMenu(i),
      kind: homeKind(t, tpl)
    }
  })
}

/** I documenti avanzati: i set di pagine, nell'ordine dei set */
function pageDocItems(project: LoadedProject, actions: HomeActions, t: T): HomeItem[] {
  return project.sets.flatMap((set, i) => {
    const tpl = project.templates.find((x) => x.name === set.template)
    if (!isPage(tpl)) return []
    const n = set.data?.rows.length ?? 0
    return [
      {
        key: `p:${set.name}`,
        title: set.name,
        detail: `${t('documents.advanced')} · ${kindWords(t, tpl).count(n)}`,
        thumbs: <SetThumbs project={project} set={set} n={2} height={168} />,
        primary: [t('home.open'), () => actions.openSet(i)] as [string, () => void],
        secondary:
          tpl && window.innerWidth >= MEDIUM_FROM
            ? ([t('home.template'), () => actions.openTemplate(tpl.name)] as [string, () => void])
            : undefined,
        menu: () => actions.setMenu(i)
      }
    ]
  })
}

type T = ReturnType<typeof useI18n>['t']

/** Componenti: tutti i componenti a schedine, poi i template e le immagini, a richiesta */
export function ComponentsHome({ project, unit, actions }: Props): React.JSX.Element {
  const { t } = useI18n()
  const [templatesOpen, setTemplatesOpen] = useOpenArea('homeTemplates')
  const [allTemplates, setAllTemplates] = useOpenArea('sidebarTemplates')
  const used = usedTemplateNames(project)
  const [templates, moveTemplate] = ordered(
    project.templates.filter((x) => !isVariant(project.templates, x)),
    project.file.order?.templates,
    'templates',
    actions
  )
  const shown = allTemplates ? templates : templates.filter((x) => !used.has(x.name))
  const images = project.assets.filter(isImageAsset).length
  return (
    <div className="home">
      <HomeList
        id="sets"
        scope={project.file.name}
        title={t('area.components')}
        items={setItems(project, unit, actions, t)}
        onMove={(from, to) => {
          // le posizioni sono quelle dei soli componenti: i documenti avanzati non si vedono qui
          const shown = project.sets.flatMap((s, i) => (isPageSet(s, project.templates) ? [] : [i]))
          if (shown[from] !== undefined && shown[to] !== undefined)
            actions.moveSet(shown[from], shown[to])
        }}
        onMenu={actions.menu}
        extra={
          <button className="home-mini" title={t('styles.drawerHint')} onClick={actions.styles}>
            {t('styles.drawer')}
          </button>
        }
        newTile={
          <NewTile
            title={t('home.newComponent')}
            hint={t('home.newComponentHint')}
            path="new-component"
            onClick={actions.newSet}
          />
        }
      />
      <div className="home-more">
        <button
          className="home-more-toggle"
          aria-expanded={templatesOpen}
          onClick={() => setTemplatesOpen(!templatesOpen)}
        >
          {templatesOpen ? '▾' : '▸'}{' '}
          {allTemplates
            ? t('home.templatesAll', { n: templates.length })
            : t('home.templatesUnused', { n: shown.length })}
        </button>
        <button
          className="home-more-toggle"
          data-path="images"
          title={t('sidebar.imagesHint')}
          onClick={actions.images}
        >
          ▸ {t('home.images', { n: images })}
        </button>
      </div>
      {templatesOpen && (
        <HomeList
          id="templates"
          title={allTemplates ? t('sidebar.templates') : t('sidebar.otherTemplates')}
          hint={allTemplates ? undefined : t('sidebar.otherTemplatesHint')}
          items={shown.map((tpl) => ({
            key: tpl.name,
            title: tpl.name,
            detail: tpl.extends
              ? `↳ ${tpl.extends}`
              : `${toUnit(tpl.width, unit)} × ${toUnit(tpl.height, unit)} ${unit}`,
            primary: [t('home.open'), () => actions.openTemplate(tpl.name)],
            menu: () => actions.templateMenu(tpl.name),
            kind: homeKind(t, tpl)
          }))}
          onMove={
            allTemplates
              ? moveTemplate
              : (from, to) => {
                  // spostando fra i soli non usati, l'ordine completo segue
                  const names = templates.map((x) => x.name)
                  const a = names.indexOf(shown[from].name)
                  const b = names.indexOf(shown[Math.min(to, shown.length - 1)].name)
                  moveTemplate(a, b)
                }
          }
          onMenu={actions.menu}
          newTile={<NewTile title={t('sidebar.newTemplate')} onClick={actions.newTemplate} />}
        />
      )}
      {templatesOpen && (
        <button className="link-button home-all" onClick={() => setAllTemplates(!allTemplates)}>
          {allTemplates
            ? t('sidebar.unusedOnly')
            : t('sidebar.allTemplates', { n: templates.length })}
        </button>
      )}
    </div>
  )
}

function DocumentList({ project, actions }: Omit<Props, 'unit'>): React.JSX.Element {
  const { t } = useI18n()
  const [docs, move] = ordered(
    project.documents ?? [],
    project.file.order?.documents,
    'documents',
    actions
  )
  return (
    <HomeList
      id="documents"
      title={t('sidebar.documents')}
      hint={t('home.documentsHint')}
      items={[
        ...docs.map((d) => ({
          key: d.name,
          title: d.name,
          thumbs: <DocThumb project={project} text={d.text} height={168} />,
          primary: [t('home.open'), () => actions.openDocument(d.name)] as [string, () => void],
          menu: () => actions.documentMenu(d.name)
        })),
        ...pageDocItems(project, actions, t)
      ]}
      // i documenti avanzati seguono l'ordine dei set: si spostano solo i documenti semplici
      onMove={(from, to) => from < docs.length && to < docs.length && move(from, to)}
      onMenu={actions.menu}
      newTile={
        <>
          <NewTile
            title={t('documents.newSimple')}
            hint={t('documents.newSimpleHint')}
            path="new-document"
            onClick={actions.newDocument}
          />
          <NewTile
            title={t('documents.newAdvanced')}
            hint={t('documents.newAdvancedHint')}
            path="new-advanced-document"
            onClick={actions.newAdvancedDocument}
          />
          <NewTile
            title={t('documents.word.import')}
            hint={t('documents.word.hint')}
            path="import-word"
            onClick={actions.importWord}
          />
        </>
      }
      empty={
        <Empty
          title={t('home.noDocuments')}
          hint={t('home.noDocumentsHint')}
          action={`+ ${t('documents.newSimple')}`}
          path="new-document"
          onClick={actions.newDocument}
          more={[
            [
              `+ ${t('documents.newAdvanced')}`,
              'new-advanced-document',
              actions.newAdvancedDocument
            ]
          ]}
        />
      }
    />
  )
}

function TableList({ project, actions }: Omit<Props, 'unit'>): React.JSX.Element {
  const { t } = useI18n()
  const [tables, move] = ordered(
    project.tables ?? [],
    project.file.order?.tables,
    'tables',
    actions
  )
  return (
    <HomeList
      id="tables"
      title={t('sidebar.tables')}
      items={tables.map((d) => ({
        key: d.name,
        title: d.name,
        thumbs: <TableThumb project={project} text={d.text} height={168} />,
        primary: [t('home.open'), () => actions.openTable(d.name)],
        menu: () => actions.tableMenu(d.name)
      }))}
      onMove={move}
      onMenu={actions.menu}
      newTile={<NewTile title={t('tables.new')} path="new-table" onClick={actions.newTable} />}
      empty={
        <Empty
          title={t('home.noTables')}
          hint={t('home.noTablesHint')}
          action={`+ ${t('tables.new')}`}
          path="new-table"
          onClick={actions.newTable}
        />
      }
    />
  )
}

/** Una riga della Panoramica: poche schede piccole e «Altro» verso la casa dell'area */
function SummaryRow({
  title,
  items,
  more,
  onNew,
  newLabel
}: {
  title: string
  items: {
    key: string
    title: string
    detail?: string
    thumb?: React.ReactNode
    kind?: HomeKind
    open(): void
  }[]
  more(): void
  onNew(): void
  newLabel: string
}): React.JSX.Element {
  const { t } = useI18n()
  const MAX = 6
  return (
    <section className="home-row">
      <h2 className="home-section">
        <button className="link-button" onClick={more}>
          {title}
        </button>
      </h2>
      <div className="home-row-items">
        {items.slice(0, MAX).map((x) => (
          <button
            key={x.key}
            className="home-chip"
            onClick={x.open}
            title={x.title}
            // la miniatura ha dentro i testi della carta: il nome per chi legge con la sintesi vocale
            aria-label={x.detail ? `${x.title}, ${x.detail}` : x.title}
          >
            {x.kind && (
              <span className="home-kind-badge" title={x.kind.label}>
                {x.kind.badge}
              </span>
            )}
            {x.thumb}
            <span className="home-chip-title">{x.title}</span>
            {x.detail && <span className="home-tile-detail">{x.detail}</span>}
          </button>
        ))}
        {items.length > MAX ? (
          <button className="home-chip home-chip-more" onClick={more}>
            {t('home.more', { n: items.length - MAX })}
          </button>
        ) : (
          <button className="home-chip home-chip-more" onClick={onNew}>
            + {newLabel}
          </button>
        )}
      </div>
    </section>
  )
}

/** Panoramica: il riassunto del progetto, da cui si arriva a tutto in fretta */
export function ProjectHome({ project, actions, sync }: Props): React.JSX.Element {
  const { t } = useI18n()
  const count = (label: string, n: number): string => `${label}: ${n}`
  const order = project.file.order
  const [docs] = ordered(project.documents ?? [], order?.documents, 'documents', actions)
  const [notes] = ordered(project.notes ?? [], order?.notes, 'notes', actions)
  const [tables] = ordered(project.tables ?? [], order?.tables, 'tables', actions)
  // i documenti avanzati sono set, ma si contano tra i documenti
  const pageSets = project.sets.filter((s) => isPageSet(s, project.templates)).length
  return (
    <div className="home">
      <div className="home-head">
        <div>
          <h1>{project.file.name}</h1>
          <div className="home-tile-detail">
            {[
              count(t('area.components'), project.sets.length - pageSets),
              count(t('sidebar.documents'), (project.documents?.length ?? 0) + pageSets),
              count(t('sidebar.notes'), project.notes?.length ?? 0),
              count(t('sidebar.tables'), project.tables?.length ?? 0)
            ].join(' · ')}
          </div>
        </div>
        <button className="home-points" title={t('points.menuHint')} onClick={actions.points}>
          {t('points.button', { n: actions.openPoints })}
        </button>
        <button
          className="primary home-manage"
          title={t('manage.buttonHint')}
          onClick={actions.manage}
        >
          {t('manage.button')}
        </button>
      </div>
      {sync}
      <GuidedPaths onPath={actions.startPath} />
      <SummaryRow
        title={t('area.components')}
        items={project.sets.flatMap((s, i) => {
          const tpl = project.templates.find((x) => x.name === s.template)
          if (isPage(tpl)) return []
          return {
            key: s.name,
            title: s.name,
            thumb: <SetThumbs project={project} set={s} n={1} height={96} />,
            detail: kindWords(t, tpl).count(s.data ? countCards(s.data, copiesColumn(s)) : 0),
            kind: homeKind(t, tpl),
            open: () => actions.openSet(i)
          }
        })}
        more={() => actions.goArea('components')}
        onNew={actions.newSet}
        newLabel={t('home.newComponent')}
      />
      <SummaryRow
        title={t('area.documents')}
        items={[
          ...docs.map((d) => ({
            key: `d:${d.name}`,
            title: d.name,
            thumb: <DocThumb project={project} text={d.text} height={96} />,
            open: () => actions.openDocument(d.name)
          })),
          ...project.sets.flatMap((s, i) =>
            isPageSet(s, project.templates)
              ? [
                  {
                    key: `p:${s.name}`,
                    title: s.name,
                    detail: t('documents.advanced'),
                    thumb: <SetThumbs project={project} set={s} n={1} height={96} />,
                    open: () => actions.openSet(i)
                  }
                ]
              : []
          ),
          ...notes.map((n) => ({
            key: `n:${n.name}`,
            title: n.name,
            detail: t('sidebar.notes'),
            thumb: <NoteThumb text={n.text} height={96} />,
            open: () => actions.openNote(n.name)
          }))
        ]}
        more={() => actions.goArea('documents')}
        onNew={actions.newDocument}
        newLabel={t('sidebar.newDocument')}
      />
      <SummaryRow
        title={t('area.playtest')}
        items={tables.map((d) => ({
          key: d.name,
          title: d.name,
          thumb: <TableThumb project={project} text={d.text} height={96} />,
          open: () => actions.openTable(d.name)
        }))}
        more={() => actions.goArea('playtest')}
        onNew={actions.newTable}
        newLabel={t('tables.new')}
      />
    </div>
  )
}

/** Documenti: i documenti da stampare e le note per sé */
export function DocumentsHome({ project, actions }: Omit<Props, 'unit'>): React.JSX.Element {
  const { t } = useI18n()
  const [notes, moveNote] = ordered(
    project.notes ?? [],
    project.file.order?.notes,
    'notes',
    actions
  )
  return (
    <div className="home">
      <DocumentList project={project} actions={actions} />
      <HomeList
        id="notes"
        title={t('sidebar.notes')}
        hint={t('home.notesHint')}
        items={notes.map((n) => ({
          key: n.name,
          title: n.name,
          thumbs: <NoteThumb text={n.text} height={168} />,
          primary: [t('home.openBeside'), () => actions.openNote(n.name)]
        }))}
        onMove={moveNote}
        onMenu={actions.menu}
        newTile={<NewTile title={t('sidebar.newNote')} onClick={actions.newNote} />}
      />
    </div>
  )
}

/** Playtest: i modi di provare il gioco, i tavoli di gioco e le partite registrate */
export function PlaytestHome({
  project,
  actions,
  recording
}: Omit<Props, 'unit'> & {
  /** Una registrazione su Tabletop Simulator è in corso */
  recording: boolean
}): React.JSX.Element {
  const { t } = useI18n()
  const [games, moveGame] = ordered(
    project.playtests ?? [],
    project.file.order?.playtests,
    'playtests',
    actions
  )
  return (
    <div className="home">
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
        <button title={t('physical.menuHint')} onClick={actions.notePhysical}>
          {t('physical.menu')}
        </button>
        <button title={t('questionnaire.pasteMenuHint')} onClick={actions.pasteReplies}>
          {t('questionnaire.pasteMenu')}
        </button>
        {games.length > 1 && (
          <button title={t('games.compare.menuHint')} onClick={actions.compareGames}>
            {t('games.compare.menu')}
          </button>
        )}
      </div>
      <TableList project={project} actions={actions} />
      {games.length > 0 && (
        <HomeList
          id="playtests"
          title={t('sidebar.playtest')}
          items={games.map((g) => ({
            key: g.name,
            title: g.name,
            primary: [t('home.open'), () => actions.openGame(g.name)],
            menu: () => actions.gameMenu(g.name)
          }))}
          onMove={moveGame}
          onMenu={actions.menu}
        />
      )}
    </div>
  )
}

/** La grafica di una scatola, o niente finché non è stata disegnata */
function BoxThumb({
  project,
  art,
  height
}: {
  project: LoadedProject
  art: string | undefined
  height: number
}): React.JSX.Element {
  const cards = useCards(project)
  const tpl = project.templates.find((x) => x.name === art && x.net)
  return (
    <div className="home-thumbs" style={{ minHeight: height + 24 }}>
      {tpl && (
        <Thumb
          card={cards(tpl, undefined, 1)[0]}
          height={height}
          width={Math.round(height * 1.9)}
        />
      )}
    </div>
  )
}

/** Materiali: le scatole e le immagini promozionali tenute nel progetto */
export function MaterialsHome({ project, actions }: Omit<Props, 'unit'>): React.JSX.Element {
  const { t } = useI18n()
  const boxes = project.file.boxes ?? []
  const promos = project.file.promos ?? []
  return (
    <div className="home" data-materials="home">
      <HomeList
        id="boxes"
        title={t('materials.boxes')}
        hint={t('materials.boxesHint')}
        items={boxes.map((b) => ({
          key: b.name,
          title: b.name,
          detail: [t(`tuck.kind.${b.spec.kind}`), b.spec.sets.join(', ')]
            .filter(Boolean)
            .join(' · '),
          thumbs: <BoxThumb project={project} art={b.spec.art} height={168} />,
          primary: [t('home.open'), () => actions.openBox(b.name)],
          menu: () => actions.boxMenu(b.name)
        }))}
        onMenu={actions.menu}
        newTile={<NewTile title={t('materials.newBox')} onClick={() => actions.openBox(null)} />}
      />
      <HomeList
        id="promos"
        title={t('materials.promos')}
        hint={t('materials.promosHint')}
        items={promos.map((p) => ({
          key: p.name,
          title: p.name,
          detail: `${t(`promo.mode.${p.scene.mode}`)} · ${p.scene.width} px`,
          thumbs: (
            <div className="home-thumbs" style={{ minHeight: 192 }}>
              {p.scene.thumb && <img className="home-promo-thumb" src={p.scene.thumb} alt="" />}
            </div>
          ),
          primary: [t('home.open'), () => actions.openPromo(p.name)],
          menu: () => actions.promoMenu(p.name)
        }))}
        onMenu={actions.menu}
        newTile={
          <NewTile title={t('materials.newPromo')} onClick={() => actions.openPromo(null)} />
        }
      />
    </div>
  )
}
