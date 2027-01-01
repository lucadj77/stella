import SyncButton from './sync/SyncButton'
import { EditVariableContext, SaveVariableContext } from './components/writing'
import {
  AssetsContext,
  LocalizationContext,
  NumberSettingsContext,
  ProjectCardsContext,
  AllCardsContext,
  ProjectLanguagesContext,
  ProjectColorsContext,
  SaveStyleContext,
  StylesContext,
  VariablesContext,
  SourcesContext
} from './render/assets'
import Tooltip from './components/Tooltip'
import SidebarPreview from './components/SidebarPreview'
import TopBar from './shell/TopBar'
import { NO_SOURCES, NO_ASSETS, NO_STYLES } from './app/shared'
import { ScreenVideoButton } from './app/parts'
import { ToolDialogs } from './app/ToolDialogs'
import { ProjectBanners } from './app/ProjectBanners'
import { Workspace } from './app/Workspace'
import { ItemDialogs } from './app/ItemDialogs'
import { ProjectDialogs } from './app/ProjectDialogs'
import { useApp } from './app/useApp'
import { MaterialsContext } from './app/materials'

function App(): React.JSX.Element {
  const c = useApp()
  const {
    allCards,
    allStyles,
    anyDirty,
    closeProject,
    contextMenu,
    drawer,
    exportMenu,
    history,
    keyLabel,
    languages,
    liveVariables,
    loading,
    localization,
    numberSettings,
    openExport,
    openVariable,
    project,
    projectCards,
    projectColors,
    projectMenu,
    saveAll,
    saveFromPicker,
    saveStyle,
    saving,
    setArea,
    setCardLanguage,
    setHelp,
    setSearching,
    setSyncOpen,
    settings,
    showClassic,
    shownArea,
    sidebarCompact,
    sidebarPreview,
    sidebarSide,
    stellaSync,
    stylesOpen,
    undoData,
    widthNow
  } = c

  const app = (
    <AssetsContext.Provider value={project?.assets ?? NO_ASSETS}>
      <SourcesContext.Provider value={project?.sources ?? NO_SOURCES}>
        <StylesContext.Provider value={project?.file.styles ?? NO_STYLES}>
          <VariablesContext.Provider value={liveVariables}>
            <ProjectColorsContext.Provider value={projectColors}>
              <LocalizationContext.Provider value={localization}>
                <NumberSettingsContext.Provider value={numberSettings}>
                  <ProjectLanguagesContext.Provider value={languages}>
                    <SaveStyleContext.Provider value={project ? saveStyle : null}>
                      <EditVariableContext.Provider value={project ? openVariable : null}>
                        <SaveVariableContext.Provider value={project ? saveFromPicker : null}>
                          <MaterialsContext.Provider value={c.materials}>
                            <div
                              className="app"
                              data-width={widthNow}
                              data-drawer={drawer && widthNow !== 'wide' ? 'open' : undefined}
                            >
                              <Tooltip />
                              {contextMenu.node}
                              <ToolDialogs c={c} />
                              {project && (stylesOpen || (showClassic && !sidebarCompact)) && (
                                <SidebarPreview
                                  hover={sidebarPreview.hover}
                                  project={project}
                                  styles={allStyles}
                                  side={sidebarSide}
                                />
                              )}
                              {project && (
                                <TopBar
                                  project={project}
                                  area={shownArea}
                                  onArea={setArea}
                                  width={widthNow}
                                  history={history}
                                  onUndo={undoData}
                                  onSearch={() => setSearching(true)}
                                  searchKey={keyLabel('⌘K')}
                                  languages={languages}
                                  cardLanguage={localization?.language}
                                  onCardLanguage={setCardLanguage}
                                  loading={loading}
                                  dirty={anyDirty}
                                  saving={saving}
                                  onSave={() => void saveAll()}
                                  onExport={() => openExport()}
                                  exportMenu={exportMenu}
                                  projectMenu={projectMenu}
                                  onClose={closeProject}
                                  syncButton={
                                    stellaSync && (
                                      <SyncButton
                                        sync={stellaSync}
                                        dirty={anyDirty}
                                        save={saveAll}
                                        onOpen={() => setSyncOpen(true)}
                                      />
                                    )
                                  }
                                  closeKey={window.api.isWeb ? '' : keyLabel('⌘W')}
                                  onHelp={() => setHelp(true)}
                                  video={<ScreenVideoButton />}
                                  settings={settings}
                                />
                              )}

                              <ProjectBanners c={c} />

                              <Workspace c={c} />
                              <ItemDialogs c={c} />
                            </div>
                            <ProjectDialogs c={c} />
                          </MaterialsContext.Provider>
                        </SaveVariableContext.Provider>
                      </EditVariableContext.Provider>
                    </SaveStyleContext.Provider>
                  </ProjectLanguagesContext.Provider>
                </NumberSettingsContext.Provider>
              </LocalizationContext.Provider>
            </ProjectColorsContext.Provider>
          </VariablesContext.Provider>
        </StylesContext.Provider>
      </SourcesContext.Provider>
    </AssetsContext.Provider>
  )
  // le carte del progetto, per i livelli immagine che mostrano un componente
  return (
    <ProjectCardsContext.Provider value={projectCards}>
      <AllCardsContext.Provider value={allCards}>{app}</AllCardsContext.Provider>
    </ProjectCardsContext.Provider>
  )
}

export default App
