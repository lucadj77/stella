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
  ExitIcon,
  HomeIcon,
  MaterialsIcon,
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
const ROOMY_FROM = 1300
const TABS_INLINE_FROM = 1180

const AREA_ICONS: Record<Area, () => React.JSX.Element> = {
  project: HomeIcon,
  components: SetsIcon,
  documents: DocumentsIcon,
  playtest: TablesIcon,
  materials: MaterialsIcon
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
  projectMenu: MenuEntry[]
  /** Chiude il progetto e torna alla schermata d'ingresso */
  onClose(): void
  /** tasto di StellaSync accanto al nome del progetto, se StellaSync c'è */
  syncButton?: React.ReactNode
  /** La scorciatoia per chiudere, come si scrive su questo sistema; vuota se non c'è */
  closeKey: string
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
  projectMenu,
  onClose,
  syncButton,
  closeKey,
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
  // la barra compatta sotto i 1300 punti (un iPad in orizzontale) non ha posto per tutto:
  // «Salvato» compare solo quando c'è da salvare (la cronologia resta, è un'icona sola)
  const roomy = useMinWidth(ROOMY_FROM)
  // sotto i 1180 punti (quanto un iPad Air in orizzontale) le aree vanno su una riga loro, come
  // nelle finestre medie: con «Salva» accanto a Esporta non ci starebbero
  const inlineRoom = useMinWidth(TABS_INLINE_FROM)
  const tabsInline = width === 'wide' && inlineRoom
  // sotto ⋯ (solo sul telefono): annulla, ripristina, esporta e aiuto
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
          { label: t('app.export'), title: t('tip.export'), onClick: onExport },
          // la lingua dei componenti: nella barra lascerebbe al nome del progetto una lettera
          ...(languages.length > 1
            ? languages.map((l) => ({
                label: `${(cardLanguage ?? languages[0]) === l ? '✓ ' : ''}${t('app.cardLanguage')}: ${languageName(l, lang)}`,
                onClick: () => onCardLanguage(l === languages[0] ? null : l)
              }))
            : [])
        ]
      : []
  // il nome del progetto apre il menu di tutto il progetto; accanto, il tasto per chiuderlo
  const nameMenu = (
    <>
      <button
        className="tool project-close"
        title={t('tip.closeProject') + (closeKey ? ` (${closeKey})` : '')}
        aria-label={t('app.closeProjectLong')}
        onClick={onClose}
      >
        <ExitIcon />
      </button>
      {syncButton}
      <MoreMenu
        className="project-name project-menu tour-project"
        label={`${project.file.name} ▾`}
        title={`${t('tip.projectMenu')} · ${project.folder}`}
        groups={projectMenu}
      />
    </>
  )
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
  const helpButton = (
    <button className="tour-help" onClick={onHelp} title={t('tip.help')}>
      {t('app.help')}
    </button>
  )
  // la lingua in cui si vedono i componenti; nella barra compatta solo il codice (IT, EN)
  const languageSelect = (short: boolean): ReactNode =>
    languages.length > 0 && (
      <select
        className="card-language"
        value={cardLanguage ?? languages[0]}
        title={t('tip.cardLanguage')}
        aria-label={t('app.cardLanguage')}
        onChange={(e) => onCardLanguage(e.target.value === languages[0] ? null : e.target.value)}
      >
        {languages.map((l) => (
          <option key={l} value={l}>
            {short ? l.toUpperCase() : languageName(l, lang)}
          </option>
        ))}
      </select>
    )
  if (!full)
    return (
      <header className="toolbar" data-width={width === 'wide' && !tabsInline ? 'medium' : width}>
        {onDrawer && (
          <button className="tool drawer-open" title={t('drawer.open')} onClick={onDrawer}>
            <PanelIcon />
          </button>
        )}
        {nameMenu}
        {tabsInline && tabs}
        {width !== 'narrow' && (
          <span className="tool-group">
            {undo}
            {history3}
          </span>
        )}
        {width !== 'narrow' && languageSelect(true)}
        <span className="spacer" />
        <button
          className="tool search-icon tour-search"
          title={t('search.button')}
          aria-label={t('search.button')}
          onClick={onSearch}
        >
          <SearchIcon />
        </button>
        {/* sul telefono «Salvato» non dice nulla di utile: compare solo quando c'è da salvare */}
        {((width !== 'narrow' && roomy) || dirty) && save}
        {width !== 'narrow' && exporter}
        {width === 'narrow' ? (
          // sul telefono non c'è posto: annulla, esporta e aiuto stanno sotto ⋯
          <MoreMenu
            className="tour-more"
            label="⋯"
            title={t('topbar.more')}
            top={moreTop}
            groups={[]}
            bottom={[{ label: t('app.help'), title: t('tip.help'), onClick: onHelp }]}
          />
        ) : (
          helpButton
        )}
        {settings}
        {!tabsInline && tabs}
      </header>
    )
  return (
    <header className="toolbar">
      {nameMenu}
      {tabs}
      {/* annulla e ripristina valgono per tutto il progetto, in ogni schermata */}
      <span className="tool-group">
        {undo}
        {history3}
      </span>
      {languageSelect(false)}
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
      {video}
      {helpButton}
      {settings}
    </header>
  )
}
