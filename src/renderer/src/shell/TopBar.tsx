import type { ReactNode } from 'react'
import type { LoadedProject } from '../../../shared/project'
import HistoryMenu from '../components/HistoryMenu'
import Menu, { type MenuEntry, type MenuItem } from '../components/Menu'
import type { HistoryEntry } from '../history'
import { useI18n } from '../i18n/context'
import { languageName } from '../i18n/languageName'
import type { Area } from '../navigation/navigation'
import { AREAS } from './areas'

interface Props {
  project: LoadedProject
  /** Area in cui ci si trova, e come passare a un'altra */
  area: Area
  onArea(area: Area): void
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
  return (
    <header className="toolbar">
      <span className="project-name" title={project.folder}>
        {project.file.name}
      </span>
      <nav className="area-tabs tour-areas" aria-label={t('area.tabs')}>
        {AREAS.map((a) => (
          <button
            key={a}
            className={a === area ? 'area-tab on' : 'area-tab'}
            aria-current={a === area ? 'page' : undefined}
            onClick={() => onArea(a)}
          >
            {t(`area.${a}`)}
          </button>
        ))}
      </nav>
      {/* annulla e ripristina valgono per tutto il progetto, in ogni schermata */}
      <span className="tool-group">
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
        <HistoryMenu
          past={history.past}
          future={history.future}
          current={project}
          placeName={(w) => (w.kind === 'set' ? (project.sets[w.index]?.name ?? '') : w.name)}
          onTravel={onUndo}
        />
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
      <button
        className="primary tour-save"
        disabled={!dirty || saving}
        title={t('app.saveHint')}
        onClick={onSave}
      >
        {dirty ? t('app.save') : t('app.saved')}
      </button>
      <span className="split-button tour-export">
        <button onClick={onExport} title={t('tip.export')}>
          {t('app.export')}
        </button>
        <Menu label="▾" title={t('app.exportMenu')} alignRight items={exportMenu} />
      </span>
      {/* un solo pulsante Playtest: registrare su TTS o giocare sul tavolo di Stella */}
      <Menu
        className="tour-playtest"
        label={`${t('playtest.button')} ▾`}
        title={t('playtest.menuHint')}
        items={[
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
          {
            label: t('playtest.menu.table'),
            title: t('table.buttonHint'),
            onClick: onOpenTable
          },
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
        ]}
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
