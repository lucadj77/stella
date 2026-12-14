import { useContext, type Dispatch, type ReactNode, type SetStateAction } from 'react'
import { isImageAsset } from '../../../shared/model/assets'
import type { LoadedProject } from '../../../shared/project'
import { TEMPLATE_COLUMN, variantsOf } from '../../../shared/model/inherit'
import type { GroupKind, OrderKind } from '../../../shared/model/order'
import { countCards } from '../../../shared/model/overview'
import { kindOf, type Template } from '../../../shared/model/template'
import { toUnit, type LengthUnit } from '../../../shared/model/units'
import { VARIABLE_TYPES, type Variable, type Variables } from '../../../shared/model/variables'
import {
  AccordionIcon,
  CollapseAllIcon,
  DocumentsIcon,
  ExpandIcon,
  ImageIcon,
  NotesIcon,
  PanelIcon,
  PlaytestIcon,
  SetsIcon,
  StylesIcon,
  TablesIcon,
  TemplateIcon,
  VariablesIcon
} from '../components/icons'
import type { MenuItem } from '../components/Menu'
import PanelSideButton from '../components/PanelSideButton'
import SidebarSection from '../components/SidebarSection'
import type { useContextMenu } from '../components/useContextMenu'
import type { useDragReorder } from '../components/useDragReorder'
import type { usePanelSide } from '../components/usePanelWidth'
import type { useSidebarPreview } from '../components/useSidebarPreview'
import { VariableSwatch } from '../components/VariableDialog'
import { KindIcon } from '../export/exportIcons'
import type { Place } from '../history'
import { useI18n } from '../i18n/context'
import { useOpenArea } from './openAreas'
import { openManage } from '../manage/manageTypes'
import { VisibleSections } from './areas'

type DragReorder = ReturnType<typeof useDragReorder>
type VariableTab = 'image' | 'text' | 'color' | 'value' | 'all'

/** Ciò che la barra laterale legge e fa: lo stato e le azioni restano in App */
export interface SidebarProps {
  lengthUnit: LengthUnit
  project: LoadedProject
  selected: Place
  /** Il set del componente aperto, anche quando se ne mostra la scheda Template */
  activeComponent: number | null
  setSelected: (place: Place) => void
  viewingPlaytest: string | null
  setViewingPlaytest: (name: string | null) => void
  openNote: string | null
  setOpenNote: Dispatch<SetStateAction<string | null>>
  openTable: (name: string | null) => void
  dirty: Set<string>
  setCreating: Dispatch<SetStateAction<boolean>>
  setEditingStyle: Dispatch<SetStateAction<string | null>>
  setEditingVariable: Dispatch<SetStateAction<string | null>>
  variableTab: VariableTab
  setVariableTab: Dispatch<SetStateAction<VariableTab>>
  setCreatingSet: Dispatch<SetStateAction<boolean>>
  contextMenu: ReturnType<typeof useContextMenu>
  setVariantsFor: Dispatch<SetStateAction<string | null>>
  dirtySheets: Set<string>
  sidebarWidth: number
  sidebarSide: ReturnType<typeof usePanelSide>[0]
  toggleSidebarSide: () => void
  sidebarCompact: boolean
  setSidebarCompact: (compact: boolean) => void
  oneSection: boolean
  setOneSection: (compact: boolean) => void
  sidebarPreview: ReturnType<typeof useSidebarPreview>
  sortSetsAlpha: () => void
  setListOrder: (kind: OrderKind, names: string[] | null) => void
  flushNote: (name: string) => void
  newNote: () => Promise<void>
  newTable: () => Promise<void>
  tableMenu: (name: string) => MenuItem[]
  playtestMenu: (name: string) => MenuItem[]
  openDocument: string | null
  newDocument: () => Promise<void>
  documentMenu: (name: string) => MenuItem[]
  styleList: string[]
  builtinStyles: number
  builtinStylesOpen: boolean
  setBuiltinStylesOpen: Dispatch<SetStateAction<boolean>>
  variables: Variables
  allVariables: [string, Variable][]
  variableList: [string, Variable][]
  templateList: Template[]
  dragSets: DragReorder
  dragTemplates: DragReorder
  dragStyles: DragReorder
  dragVariables: DragReorder
  groupedItems: (
    kind: GroupKind,
    names: string[],
    dragging: number | null,
    item: (name: string, index: number) => ReactNode
  ) => ReactNode
  sortButton: (names: string[], onSort: () => void) => ReactNode
  sectionOpen: (id: string) => boolean
  setSection: (id: string, open: boolean) => void
  toggleSection: (id: string, open: boolean) => void
  sidebarSections: [string, ReactNode, string][]
  setMenu: (index: number) => MenuItem[]
  templateMenu: (name: string) => MenuItem[]
}

/** Barra laterale del progetto: aperta con le sue sezioni, oppure ridotta a una fila di icone */
export default function Sidebar({
  lengthUnit,
  project,
  selected,
  activeComponent,
  setSelected,
  viewingPlaytest,
  setViewingPlaytest,
  openNote,
  setOpenNote,
  openTable,
  dirty,
  setCreating,
  setEditingStyle,
  setEditingVariable,
  variableTab,
  setVariableTab,
  setCreatingSet,
  contextMenu,
  setVariantsFor,
  dirtySheets,
  sidebarWidth,
  sidebarSide,
  toggleSidebarSide,
  sidebarCompact,
  setSidebarCompact,
  oneSection,
  setOneSection,
  sidebarPreview,
  sortSetsAlpha,
  setListOrder,
  flushNote,
  newNote,
  newTable,
  tableMenu,
  playtestMenu,
  openDocument,
  newDocument,
  documentMenu,
  styleList,
  builtinStyles,
  builtinStylesOpen,
  setBuiltinStylesOpen,
  variables,
  allVariables,
  variableList,
  templateList,
  dragSets,
  dragTemplates,
  dragStyles,
  dragVariables,
  groupedItems,
  sortButton,
  sectionOpen,
  setSection,
  toggleSection,
  sidebarSections,
  setMenu,
  templateMenu
}: SidebarProps): React.JSX.Element {
  const { t } = useI18n()
  const visible = useContext(VisibleSections)
  /** I template che non usa nessuno: né un componente, né una singola carta, né un derivato */
  const usedTemplates = usedTemplateNames(project)
  // l'elenco di tutti i template, come prima dei componenti, si apre e si chiude a richiesta
  const [full, setAllTemplates] = useOpenArea('sidebarTemplates')
  const otherTemplates = full
    ? templateList
    : templateList.filter((tpl) => !usedTemplates.has(tpl.name))
  return sidebarCompact ? (
    <nav className="sidebar compact" data-side={sidebarSide}>
      <button
        className="icon-btn sidebar-compact-btn"
        title={t('sidebar.expand')}
        onClick={() => setSidebarCompact(false)}
      >
        <PanelIcon />
      </button>
      <button className="sidebar-icon" title={t('manage.buttonHint')} onClick={() => openManage()}>
        <ExpandIcon />
      </button>
      {sidebarSections.map(([id, icon, title]) => (
        <button
          key={id}
          className="sidebar-icon"
          title={title}
          onClick={() => {
            // apre il pannello sulla sezione scelta
            toggleSection(id, true)
            setSidebarCompact(false)
            requestAnimationFrame(() =>
              document.getElementById(`sidebar-${id}`)?.scrollIntoView({ block: 'start' })
            )
          }}
        >
          {icon}
        </button>
      ))}
    </nav>
  ) : (
    <nav className="sidebar" data-side={sidebarSide} style={{ width: sidebarWidth }}>
      <div className="sidebar-bar">
        <button
          className="icon-btn sidebar-compact-btn"
          title={t('sidebar.compact')}
          onClick={() => setSidebarCompact(true)}
        >
          <PanelIcon />
        </button>
        <button
          className="sidebar-manage"
          title={t('manage.buttonHint')}
          onClick={() => openManage()}
        >
          <ExpandIcon />
          {t('manage.button')}
        </button>
        {(() => {
          // tutte chiuse: lo stesso pulsante le riapre
          const allClosed = sidebarSections.every(([id]) => !sectionOpen(id))
          const label = allClosed ? t('sidebar.expandAll') : t('sidebar.collapseAll')
          return (
            <button
              className="icon-btn sidebar-bar-btn"
              title={label}
              aria-label={label}
              onClick={() => sidebarSections.forEach(([id]) => setSection(id, allClosed))}
            >
              <CollapseAllIcon expand={allClosed} />
            </button>
          )
        })()}
        <button
          className={`icon-btn sidebar-bar-btn${oneSection ? ' on' : ''}`}
          title={oneSection ? t('sidebar.oneSectionOn') : t('sidebar.oneSectionOff')}
          aria-label={t('sidebar.oneSection')}
          aria-pressed={oneSection}
          onClick={() => setOneSection(!oneSection)}
        >
          <AccordionIcon />
        </button>
        <PanelSideButton side={sidebarSide} onToggle={toggleSidebarSide} />
      </div>
      <SidebarSection
        id="sets"
        onManage={() => openManage('sets')}
        icon={<SetsIcon />}
        title={t('sidebar.components')}
        open={sectionOpen('sets')}
        onToggle={(open) => toggleSection('sets', open)}
        actions={
          <>
            {project &&
              sortButton(
                project.sets.map((x) => x.name),
                sortSetsAlpha
              )}
            <button
              className="icon-btn"
              title={t('home.newComponent')}
              onClick={() => setCreatingSet(true)}
            >
              +
            </button>
          </>
        }
      >
        <ul>
          {project.sets.map((s, i) => (
            <li key={s.name} {...dragSets.itemProps(i)}>
              <button
                className={i === activeComponent ? 'active' : ''}
                onClick={() => setSelected({ kind: 'set', index: i })}
                onContextMenu={(e) => contextMenu.open(e, setMenu(i))}
                {...sidebarPreview.bind({ kind: 'set', index: i })}
              >
                <span>
                  <KindIcon
                    kind={kindOf(project.templates.find((x) => x.name === s.template))}
                    size={16}
                  />
                  {s.name}
                  {s.data && dirtySheets.has(s.data.name) && (
                    <span className="dirty-dot" title={t('app.unsaved')} />
                  )}
                </span>
                <span className="muted">{s.data ? countCards(s.data) : '–'}</span>
              </button>
              <button
                className="icon-btn item-dup"
                title={t('app.more')}
                onClick={(e) => contextMenu.open(e, setMenu(i))}
              >
                ⋯
              </button>
            </li>
          ))}
        </ul>
        <button
          className="link-button sidebar-all"
          aria-expanded={full}
          title={t('sidebar.allTemplatesHint')}
          onClick={() => setAllTemplates(!full)}
        >
          {full ? t('sidebar.unusedOnly') : t('sidebar.allTemplates', { n: templateList.length })}
        </button>
      </SidebarSection>
      <SidebarSection
        id="templates"
        onManage={() => openManage('templates')}
        icon={<TemplateIcon />}
        title={t(full ? 'sidebar.templates' : 'sidebar.otherTemplates')}
        hint={full ? undefined : t('sidebar.otherTemplatesHint')}
        hidden={!otherTemplates.length}
        open={sectionOpen('templates')}
        onToggle={(open) => toggleSection('templates', open)}
        actions={
          <>
            {sortButton(
              templateList.map((x) => x.name),
              () => setListOrder('templates', null)
            )}
            <button
              className="icon-btn"
              title={t('sidebar.newTemplate')}
              onClick={() => setCreating(true)}
            >
              +
            </button>
          </>
        }
      >
        <ul>
          {templateList.map((tpl, i) => {
            // chiuso l'elenco completo, i template usati da un set si aprono dal loro componente
            if (!otherTemplates.includes(tpl)) return null
            const variants = variantsOf(project.templates, tpl.name)
            const onVariant =
              selected.kind === 'template' && variants.some((v) => v.name === selected.name)
            return (
              <li key={tpl.name} {...dragTemplates.itemProps(i)}>
                <button
                  className={
                    (selected.kind === 'template' && selected.name === tpl.name) || onVariant
                      ? 'active'
                      : ''
                  }
                  onClick={() => setSelected({ kind: 'template', name: tpl.name })}
                  onContextMenu={(e) => contextMenu.open(e, templateMenu(tpl.name))}
                  {...sidebarPreview.bind({ kind: 'template', name: tpl.name })}
                >
                  <span>
                    <KindIcon kind={kindOf(tpl)} size={16} />
                    {tpl.name}
                    {(dirty.has(tpl.name) || variants.some((v) => dirty.has(v.name))) && (
                      <span className="dirty-dot" title={t('app.unsaved')} />
                    )}
                  </span>
                  <span
                    className={tpl.extends ? 'muted derived-base' : 'muted'}
                    title={tpl.extends ? `${t('inherit.derivedFrom')} ${tpl.extends}` : undefined}
                  >
                    {tpl.extends
                      ? `↳ ${tpl.extends}`
                      : // con le varianti il conteggio prende il posto delle misure
                        !variants.length &&
                        `${toUnit(tpl.width, lengthUnit)}×${toUnit(tpl.height, lengthUnit)}`}
                  </span>
                </button>
                {variants.length > 0 && (
                  <button
                    className="variants-count"
                    title={t('variants.openDialog')}
                    onClick={() => setVariantsFor(tpl.name)}
                  >
                    {variants.length === 1
                      ? t('variants.count.one')
                      : t('variants.count', { n: variants.length })}
                  </button>
                )}
                <button
                  className="icon-btn item-dup"
                  title={t('app.more')}
                  onClick={(e) => contextMenu.open(e, templateMenu(tpl.name))}
                >
                  ⋯
                </button>
              </li>
            )
          })}
        </ul>
      </SidebarSection>
      {visible?.includes('styles') && (
        <>
          <h3 className="sidebar-shared" title={t('sidebar.sharedHint')}>
            {t('sidebar.shared')}
          </h3>
          <button
            className="sidebar-images"
            title={t('sidebar.imagesHint')}
            onClick={() => openManage('images')}
          >
            <span className="section-icon">
              <ImageIcon />
            </span>
            <span>{t('sidebar.images')}</span>
            <span className="muted">{project.assets.filter(isImageAsset).length}</span>
          </button>
        </>
      )}
      <SidebarSection
        id="styles"
        onManage={() => openManage('styles')}
        icon={<StylesIcon />}
        title={t('sidebar.styles')}
        count={styleList.length}
        open={sectionOpen('styles')}
        onToggle={(open) => toggleSection('styles', open)}
        actions={
          <>
            {sortButton(styleList, () => setListOrder('styles', null))}
            <button
              className="icon-btn"
              title={t('sidebar.newStyle')}
              onClick={() => setEditingStyle('')}
            >
              +
            </button>
          </>
        }
      >
        {groupedItems('styles', styleList, dragStyles.dragging, (name, i) =>
          // gli stili predefiniti non creati dall'utente stanno in una riga che si apre
          !(name in (project.file.styles ?? {})) && !builtinStylesOpen ? null : (
            <li key={name} {...dragStyles.itemProps(i)}>
              <button
                onClick={() => setEditingStyle(name)}
                {...sidebarPreview.bind({ kind: 'style', name })}
              >
                <span>.{name}</span>
                {!(name in (project.file.styles ?? {})) && (
                  <span className="muted small">{t('sidebar.builtinStyle')}</span>
                )}
              </button>
            </li>
          )
        )}
        {builtinStyles > 0 && (
          <li>
            <button
              className="muted small builtin-styles-toggle"
              aria-expanded={builtinStylesOpen}
              title={t('sidebar.builtinStylesHint')}
              onClick={() => setBuiltinStylesOpen((v) => !v)}
            >
              {builtinStylesOpen ? '▾' : '▸'} {t('sidebar.builtinStyles', { n: builtinStyles })}
            </button>
          </li>
        )}
      </SidebarSection>
      <SidebarSection
        id="variables"
        onManage={() => openManage('variables')}
        icon={<VariablesIcon />}
        title={t('sidebar.variables')}
        count={allVariables.length}
        open={sectionOpen('variables')}
        onToggle={(open) => toggleSection('variables', open)}
        actions={
          <>
            {sortButton(
              variableList.map(([n]) => n),
              () => setListOrder('variables', null)
            )}
            <button
              className="icon-btn"
              title={t('sidebar.newVariable')}
              onClick={() => setEditingVariable('')}
            >
              +
            </button>
          </>
        }
      >
        <div className="sidebar-kinds" role="tablist">
          {(['all', ...VARIABLE_TYPES] as const).map((k) => (
            <button
              key={k}
              role="tab"
              aria-selected={variableTab === k}
              className={variableTab === k ? 'on' : undefined}
              onClick={() => setVariableTab(k)}
            >
              {t(k === 'all' ? 'sidebar.kindAll' : `sidebar.kind.${k}`)}
            </button>
          ))}
        </div>
        {groupedItems(
          'variables',
          variableList.map(([n]) => n),
          dragVariables.dragging,
          (name, i) => (
            <li key={name} {...dragVariables.itemProps(i)}>
              <button
                onClick={() => setEditingVariable(name)}
                {...sidebarPreview.bind({ kind: 'variable', name })}
              >
                <span>{name}</span>
                <VariableSwatch v={variables[name]} variables={variables} />
              </button>
            </li>
          )
        )}
      </SidebarSection>
      <SidebarSection
        id="documents"
        onManage={() => openManage('documents')}
        icon={<DocumentsIcon />}
        title={t('sidebar.documents')}
        open={sectionOpen('documents')}
        onToggle={(open) => toggleSection('documents', open)}
        actions={
          <button
            className="icon-btn"
            title={t('sidebar.newDocument')}
            onClick={() => void newDocument()}
          >
            +
          </button>
        }
      >
        <ul>
          {(project.documents ?? []).map((d) => (
            <li key={d.name}>
              <button
                className={openDocument === d.name ? 'active' : ''}
                onClick={() => setSelected({ kind: 'document', name: d.name })}
                onContextMenu={(e) => contextMenu.open(e, documentMenu(d.name))}
              >
                <span>{d.name}</span>
              </button>
              <button
                className="icon-btn item-dup"
                title={t('app.more')}
                onClick={(e) => contextMenu.open(e, documentMenu(d.name))}
              >
                ⋯
              </button>
            </li>
          ))}
        </ul>
        {!project.documents?.length && (
          <button
            className="sidebar-add"
            title={t('sidebar.noDocuments')}
            onClick={() => void newDocument()}
          >
            {t('sidebar.addDocument')}
          </button>
        )}
      </SidebarSection>
      <SidebarSection
        id="notes"
        onManage={() => openManage('notes')}
        icon={<NotesIcon />}
        title={t('sidebar.notes')}
        open={sectionOpen('notes')}
        onToggle={(open) => toggleSection('notes', open)}
        actions={
          <button className="icon-btn" title={t('sidebar.newNote')} onClick={() => void newNote()}>
            +
          </button>
        }
      >
        <ul>
          {(project.notes ?? []).map((n) => (
            <li key={n.name}>
              <button
                className={openNote === n.name ? 'active' : ''}
                onClick={() => {
                  if (openNote && openNote !== n.name) flushNote(openNote)
                  setOpenNote(openNote === n.name ? null : n.name)
                }}
              >
                <span>{n.name}</span>
              </button>
            </li>
          ))}
        </ul>
        {!project.notes?.length && (
          <button
            className="sidebar-add"
            title={t('sidebar.noNotes')}
            onClick={() => void newNote()}
          >
            {t('sidebar.addNote')}
          </button>
        )}
      </SidebarSection>
      <SidebarSection
        id="tables"
        icon={<TablesIcon />}
        title={t('sidebar.tables')}
        open={sectionOpen('tables')}
        onToggle={(open) => toggleSection('tables', open)}
        actions={
          <button className="icon-btn" title={t('tables.new')} onClick={() => void newTable()}>
            +
          </button>
        }
      >
        <ul>
          {(project.tables ?? []).map((d) => (
            <li key={d.name}>
              <button
                title={t('tables.openHint')}
                onClick={() => openTable(d.name)}
                onContextMenu={(e) => contextMenu.open(e, tableMenu(d.name))}
              >
                <span>{d.name}</span>
              </button>
              <button
                className="icon-btn item-dup"
                title={t('app.more')}
                onClick={(e) => contextMenu.open(e, tableMenu(d.name))}
              >
                ⋯
              </button>
            </li>
          ))}
        </ul>
        {!project.tables?.length && (
          <button className="sidebar-add" onClick={() => void newTable()}>
            {t('tables.add')}
          </button>
        )}
      </SidebarSection>
      {!!project.playtests?.length && (
        <SidebarSection
          id="playtest"
          icon={<PlaytestIcon />}
          title={t('sidebar.playtest')}
          open={sectionOpen('playtest')}
          onToggle={(open) => toggleSection('playtest', open)}
        >
          <ul>
            {project.playtests.map((p) => (
              <li key={p.name}>
                <button
                  className={viewingPlaytest === p.name ? 'active' : ''}
                  onClick={() => setViewingPlaytest(p.name)}
                  onContextMenu={(e) => contextMenu.open(e, playtestMenu(p.name))}
                >
                  <span>{p.name}</span>
                </button>
                <button
                  className="icon-btn item-dup"
                  title={t('app.more')}
                  onClick={(e) => contextMenu.open(e, playtestMenu(p.name))}
                >
                  ⋯
                </button>
              </li>
            ))}
          </ul>
        </SidebarSection>
      )}
      {project.unusedSheets.length > 0 && (
        <p className="muted small">
          {t('sidebar.unusedSheets', { names: project.unusedSheets.join(', ') })}
        </p>
      )}
    </nav>
  )
}

/**
 * I template usati: quelli dei set, quelli scelti per singole carte (colonna template) e, per
 * ognuno, i template da cui deriva, che servono a disegnarlo
 */
function usedTemplateNames(project: LoadedProject): Set<string> {
  const used = new Set<string>()
  for (const s of project.sets) {
    used.add(s.template)
    const col = s.data?.headers.indexOf(TEMPLATE_COLUMN) ?? -1
    if (col >= 0) for (const row of s.data!.rows) if (row[col]) used.add(String(row[col]).trim())
  }
  const byName = new Map(project.templates.map((t) => [t.name, t]))
  for (const name of [...used]) {
    let base = byName.get(name)?.extends
    while (base && !used.has(base)) {
      used.add(base)
      base = byName.get(base)?.extends
    }
  }
  return used
}
