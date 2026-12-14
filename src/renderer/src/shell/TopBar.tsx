import type { ReactNode } from 'react'
import type { LoadedProject } from '../../../shared/project'
import HistoryMenu from '../components/HistoryMenu'
import Menu, { type MenuEntry, type MenuItem } from '../components/Menu'
import type { HistoryEntry } from '../history'
import { useI18n } from '../i18n/context'
import { languageName } from '../i18n/languageName'
import type { Area } from '../navigation/navigation'
import {
  DocumentsIcon,
  HomeIcon,
  PanelIcon,
  SearchIcon,
  SetsIcon,
  TablesIcon
} from '../components/icons'
import { AREAS } from './areas'
import MoreMenu from './MoreMenu'
import { useMinWidth, type WidthClass } from './useWidthClass'

/** Sotto questa larghezza la barra completa non ci sta più su una riga: i menu vanno sotto ⋯ */
const FULL_BAR_FROM = 1400

const AREA_ICONS: Record<Area, () => React.JSX.Element> = {
  project: HomeIcon,
  components: SetsIcon,
  documents: DocumentsIcon,
  playtest: TablesIcon
}

interface Props {
  project: LoadedProject
  /** Area in cui ci si trova, e come passare a un'altra */
  area: Area
  onArea(area: Area): void
  /** Larghezza della finestra: in media e stretta la barra si riduce e raccoglie i menu in ⋯ */
  width: WidthClass
  /** Apre l'elenco dell'area (la barra laterale a cassetto); manca dove non c'è un elenco */
  onDrawer?(): void
  /** Passi da annullare e da ripristinare, validi per tutto il progetto */
  history: { past: HistoryEntry[]; future: HistoryEntry[] }
  /** Annulla (redo false) o ripristina uno o più passi */
  onUndo(redo: boolean, steps?: number): void
  /** Lingue del progetto: la prima è la principale. Vuoto se il progetto ne ha una sola */
  languages: string[]
  /** Lingua in cui si vedono i componenti; senza, la principale */
  cardLanguage: string | undefined
  /** Cambia la lingua dei componenti; null torna alla principale */
  onCardLanguage(language: string | null): void
  loading: boolean
  /** C'è qualcosa da salvare */
  dirty: boolean
  saving: boolean
  onSave(): void
  onExport(): void
  exportMenu: MenuItem[]
  /** Una registrazione su Tabletop Simulator è in corso */
  recording: boolean
  onPlaytestTts(): void
  onOpenTable(): void
  onCompareGames(): void
  onPasteReplies(): void
  projectMenu: MenuEntry[]
  onHelp(): void
  /** Apre la ricerca delle funzioni */
  onSearch(): void
  /** La scorciatoia della ricerca, come si scrive su questo sistema */
  searchKey: string
  /** Pulsante del video di questa schermata */
  video: ReactNode
  /** Pulsante e pannello delle impostazioni */
  settings: ReactNode
}

/** Barra in alto con il progetto aperto: nome, annulla, lingua, salva, esporta e i menu */
export default function TopBar({
  project,
  area,
  onArea,
  width,
  onDrawer,
  history,
  onUndo,
  languages,
  cardLanguage,
  onCardLanguage,
  loading,
  dirty,
  saving,
  onSave,
  onExport,
  exportMenu,
  recording,
  onPlaytestTts,
  onOpenTable,
  onCompareGames,
  onPasteReplies,
  projectMenu,
  onHelp,
  onSearch,
  searchKey,
  video,
  settings
}: Props): React.JSX.Element {
  const { t, lang } = useI18n()
  // la barra completa ha bisogno di spazio: su finestre ampie ma non larghissime (un tablet in
  // orizzontale, un portatile piccolo) resta su una riga con i menu raccolti sotto ⋯
  const full = useMinWidth(FULL_BAR_FROM) && width === 'wide'
  const playtestItems: MenuItem[] = [
    ...(window.api.isWeb
      ? []
      : [
          {
            label: t('playtest.menu.tts'),
            title: t('playtest.buttonHint'),
            disabled: recording,
            onClick: onPlaytestTts
          }
        ]),
    { label: t('playtest.menu.table'), title: t('table.buttonHint'), onClick: onOpenTable },
    {
      label: t('games.compare.menu'),
      title: t('games.compare.menuHint'),
      onClick: onCompareGames
    },
    {
      label: t('questionnaire.pasteMenu'),
      title: t('questionnaire.pasteMenuHint'),
      onClick: onPasteReplies
    }
  ]
  // sotto ⋯: poche voci dirette, poi i gruppi di Playtest e Progetto che si aprono uno alla volta
  const moreTop: Exclude<MenuItem, 'sep'>[] =
    width === 'narrow'
      ? [
          {
            label: t('editor.undo'),
            disabled: !history.past.length,
            onClick: () => onUndo(false)
          },
          {
            label: t('editor.redo'),
            disabled: !history.future.length,
            onClick: () => onUndo(true)
          },
          { label: t('app.export'), title: t('tip.export'), onClick: onExport }
        ]
      : []
  const moreGroups: MenuEntry[] = [
    { heading: t('playtest.button') },
    ...playtestItems,
    ...projectMenu
  ]
  const tabs = (
    <nav className="area-tabs tour-areas" aria-label={t('area.tabs')}>
      {AREAS.map((a) => {
        const Icon = AREA_ICONS[a]
        return (
          <button
            key={a}
            className={a === area ? 'area-tab on' : 'area-tab'}
            aria-current={a === area ? 'page' : undefined}
            onClick={() => onArea(a)}
          >
            <span className="area-tab-icon">
              <Icon />
            </span>
            {t(`area.${a}`)}
          </button>
        )
      })}
    </nav>
  )
  const save = (
    <button
      className="primary tour-save"
      disabled={!dirty || saving}
      title={t('app.saveHint')}
      onClick={onSave}
    >
      {dirty ? t('app.save') : t('app.saved')}
    </button>
  )
  const exporter = (
    <span className="split-button tour-export">
      <button onClick={onExport} title={t('tip.export')}>
        {t('app.export')}
      </button>
      <Menu label="▾" title={t('app.exportMenu')} alignRight items={exportMenu} />
    </span>
  )
  const undo = (
    <>
      <button
        className="tool"
        title={t('editor.undo')}
        disabled={!history.past.length}
        onClick={() => onUndo(false)}
      >
        ↶
      </button>
      <button
        className="tool"
        title={t('editor.redo')}
        disabled={!history.future.length}
        onClick={() => onUndo(true)}
      >
        ↷
      </button>
    </>
  )
  const history3 = (
    <HistoryMenu
      past={history.past}
      future={history.future}
      current={project}
      placeName={(w) => (w.kind === 'set' ? (project.sets[w.index]?.name ?? '') : w.name)}
      onTravel={onUndo}
    />
  )
  if (!full)
    return (
      <header className="toolbar" data-width={width}>
        {onDrawer && (
          <button className="tool drawer-open" title={t('drawer.open')} onClick={onDrawer}>
            <PanelIcon />
          </button>
        )}
        <span className="project-name" title={project.folder}>
          {project.file.name}
        </span>
        {width === 'wide' && tabs}
        {width !== 'narrow' && (
          <span className="tool-group">
            {undo}
            {width === 'wide' && history3}
          </span>
        )}
        <span className="spacer" />
        <button
          className="tool search-icon tour-search"
          title={t('search.button')}
          aria-label={t('search.button')}
          onClick={onSearch}
        >
          <SearchIcon />
        </button>
        {save}
        {width !== 'narrow' && exporter}
        <MoreMenu
          title={t('topbar.more')}
          top={moreTop}
          groups={moreGroups}
          bottom={[{ label: t('app.help'), title: t('tip.help'), onClick: onHelp }]}
        />
        {settings}
        {width !== 'wide' && tabs}
      </header>
    )
  return (
    <header className="toolbar">
      <span className="project-name" title={project.folder}>
        {project.file.name}
      </span>
      {tabs}
      {/* annulla e ripristina valgono per tutto il progetto, in ogni schermata */}
      <span className="tool-group">
        {undo}
        {history3}
      </span>
      {languages.length > 0 && (
        <select
          className="card-language"
          value={cardLanguage ?? languages[0]}
          title={t('tip.cardLanguage')}
          aria-label={t('app.cardLanguage')}
          onChange={(e) => onCardLanguage(e.target.value === languages[0] ? null : e.target.value)}
        >
          {languages.map((l) => (
            <option key={l} value={l}>
              {languageName(l, lang)}
            </option>
          ))}
        </select>
      )}
      {loading && <span className="muted">{t('app.loading')}</span>}
      <span className="spacer" />
      <button
        className="search-open tour-search"
        title={t('search.buttonHint', { key: searchKey })}
        onClick={onSearch}
      >
        <span>{t('search.button')}</span>
        <kbd>{searchKey}</kbd>
      </button>
      {/* dal più usato al meno usato; ciò che serve di rado sta nel menu Progetto */}
      {save}
      {exporter}
      {/* un solo pulsante Playtest: registrare su TTS o giocare sul tavolo di Stella */}
      <Menu
        className="tour-playtest"
        label={`${t('playtest.button')} ▾`}
        title={t('playtest.menuHint')}
        items={playtestItems}
      />
      <Menu
        className="tour-project"
        label={`${t('app.projectMenu')} ▾`}
        title={t('tip.projectMenu')}
        alignRight
        items={projectMenu}
      />
      {video}
      <button className="tour-help" onClick={onHelp} title={t('tip.help')}>
        {t('app.help')}
      </button>
      {settings}
    </header>
  )
}
