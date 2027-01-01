import BoxArtBar from './BoxArtBar'
import { SyncLine } from '../sync/SyncDialog'
import { baseOf, variantFamily } from '../../../shared/model/inherit'
import { isPageSet } from '../../../shared/model/template'
import TemplateEditor from '../editor/TemplateEditor'
import ErrorBoundary from '../components/ErrorBoundary'
import StartScreen from '../components/StartScreen'
import NotePanel from '../components/NotePanel'
import { openByRow } from '../../../shared/model/openPoints'
import DocumentView from '../components/DocumentView'
import { ComponentHeader } from '../shell/ComponentHeader'
import {
  ComponentsHome,
  DocumentsHome,
  MaterialsHome,
  PlaytestHome,
  ProjectHome
} from '../home/AreaHomes'
import SetView from '../set/SetView'
import { rememberEditorData, Selected, screenKey } from './shared'
import type { AppCtl } from './useApp'

/** Lo spazio di lavoro: le case delle aree, il componente aperto, il documento, la nota; senza progetto la schermata di ingresso */
export function Workspace({ c }: { c: AppCtl }): React.ReactNode {
  const {
    anyDirty,
    area,
    areaHome,
    changeNote,
    changeRandom,
    changed,
    chooseZip,
    classicPanel,
    classicResizer,
    clearEditorRestore,
    closeNote,
    compareBase,
    componentSet,
    componentTemplate,
    current,
    deleteDocument,
    deleteNote,
    detachTemplate,
    docExportRequest,
    documentSwitch,
    documents,
    duplicateDocument,
    editing,
    editorPreview,
    editorRestore,
    editorRev,
    editorSets,
    error,
    homeActions,
    importWordDocument,
    lengthUnit,
    load,
    loading,
    newDocument,
    open,
    openComponentTemplate,
    openDocument,
    openNote,
    openRow,
    pagesOpen,
    playtest,
    project,
    readOnlyData,
    renameNote,
    rescueFolder,
    saveAll,
    selected,
    setArea,
    setColumnsView,
    setCompareBase,
    setComparing,
    setCreating,
    setCreatingPages,
    setCreatingSet,
    setDriveOpen,
    setEditPreview,
    setExportingPages,
    setHelp,
    setImporting,
    setMenu,
    setOpenRow,
    setPointsOpen,
    setSelected,
    setStylesOpen,
    setSyncOpen,
    setTemplate,
    setVariantsFor,
    settings,
    sidebar,
    sidebarSide,
    stellaSync,
    t,
    templateMenu,
    updateSheet,
    updateTemplate,
    widthNow
  } = c
  return (
    <>
      {project ? (
        <main className="workspace">
          {sidebarSide === 'left' && classicPanel}
          {sidebarSide === 'left' && classicResizer}
          {sidebar}
          <ErrorBoundary key={`${area}:${screenKey(selected, openDocument)}`}>
            {area === 'project' ? (
              <ProjectHome
                project={project}
                unit={lengthUnit}
                actions={homeActions}
                sync={
                  stellaSync && (
                    <SyncLine
                      sync={stellaSync}
                      dirty={anyDirty}
                      save={saveAll}
                      onOpen={() => setSyncOpen(true)}
                    />
                  )
                }
              />
            ) : area === 'playtest' ? (
              <PlaytestHome
                project={project}
                actions={homeActions}
                recording={playtest.recording}
              />
            ) : area === 'materials' ? (
              <MaterialsHome project={project} actions={homeActions} />
            ) : area === 'documents' &&
              (areaHome || !project.documents?.some((d) => d.name === openDocument)) ? (
              <DocumentsHome project={project} actions={homeActions} />
            ) : area === 'components' && areaHome ? (
              <ComponentsHome project={project} unit={lengthUnit} actions={homeActions} />
            ) : openDocument && project.documents?.some((d) => d.name === openDocument) ? (
              <DocumentView
                key={openDocument}
                name={openDocument}
                exportRequest={docExportRequest}
                text={project.documents.find((d) => d.name === openDocument)?.text ?? ''}
                others={project.documents.map((d) => d.name).filter((n) => n !== openDocument)}
                onStyles={() => setStylesOpen(true)}
                switcher={[
                  ...documentSwitch(openDocument),
                  ...(project.notes?.length
                    ? [
                        { heading: t('sidebar.notes') },
                        ...project.notes.map((n) => ({
                          label: n.name,
                          onClick: () => homeActions.openNote(n.name)
                        }))
                      ]
                    : []),
                  'sep' as const,
                  {
                    label: t('documents.all'),
                    onClick: () => setArea('documents')
                  },
                  {
                    label: `+ ${t('sidebar.newDocument')}`,
                    onClick: () => void newDocument()
                  },
                  {
                    label: t('documents.word.import'),
                    title: t('documents.word.hint'),
                    onClick: () => void importWordDocument()
                  }
                ]}
                project={project.file.name}
                file={project.file}
                sets={project.sets}
                templates={project.templates}
                fonts={project.fonts}
                onChange={(text) => documents.change(openDocument, text)}
                onRename={(to) =>
                  void documents
                    .rename(openDocument, to)
                    .then((ok) => ok && setSelected({ kind: 'document', name: to }))
                }
                onDelete={() => void deleteDocument(openDocument)}
                onDuplicate={() => void duplicateDocument(openDocument)}
              />
            ) : editing || current ? (
              <div className="component-view">
                <ComponentHeader
                  onStyles={() => setStylesOpen(true)}
                  onExportDocument={() => componentSet && setExportingPages(componentSet.name)}
                  switcher={
                    pagesOpen
                      ? [
                          ...documentSwitch(componentSet?.name),
                          'sep' as const,
                          {
                            label: t('documents.all'),
                            onClick: () => setArea('documents')
                          },
                          {
                            label: `+ ${t('documents.newAdvanced')}`,
                            onClick: () => setCreatingPages(true)
                          }
                        ]
                      : [
                          ...project.sets.flatMap((s, i) =>
                            isPageSet(s, project.templates)
                              ? []
                              : [
                                  {
                                    label: s.name,
                                    checked: s === componentSet,
                                    onClick: () => setSelected({ kind: 'set', index: i })
                                  }
                                ]
                          ),
                          'sep' as const,
                          {
                            label: t('component.all'),
                            onClick: () => setArea('components')
                          },
                          {
                            label: `+ ${t('home.newComponent')}`,
                            onClick: () => setCreatingSet(true)
                          }
                        ]
                  }
                  set={componentSet}
                  template={componentTemplate}
                  sets={project.sets}
                  tab={editing ? 'template' : 'items'}
                  unit={lengthUnit}
                  onTab={(tab) => {
                    if (!componentSet) return
                    if (tab === 'items')
                      setSelected({
                        kind: 'set',
                        index: project.sets.indexOf(componentSet)
                      })
                    else if (componentTemplate)
                      openComponentTemplate(componentSet, componentTemplate.name)
                  }}
                  onOpenSet={(index) => setSelected({ kind: 'set', index })}
                  // nella scheda Template il ⋯ agisce sul template aperto
                  menu={
                    editing
                      ? templateMenu(editing.name)
                      : componentSet
                        ? setMenu(project.sets.indexOf(componentSet))
                        : undefined
                  }
                />
                <div className="component-body">
                  {editing && widthNow === 'narrow' ? (
                    <div className="phone-only-notice">
                      <p>{t('phone.templateEditor')}</p>
                      <button
                        onClick={() =>
                          componentSet
                            ? setSelected({
                                kind: 'set',
                                index: project.sets.indexOf(componentSet)
                              })
                            : setArea('components')
                        }
                      >
                        {t('phone.back')}
                      </button>
                    </div>
                  ) : editing ? (
                    <div className={editing.net ? 'box-art-wrap' : 'box-art-none'}>
                      {editing.net && (
                        <BoxArtBar
                          template={editing}
                          onChange={updateTemplate}
                          onBack={() => homeActions.openBox(editing.net!.box)}
                        />
                      )}
                      <TemplateEditor
                        key={`${editing.name}:${editorRev}`}
                        template={editing}
                        sets={editorSets}
                        initialPreview={editorPreview}
                        onPreviewChange={(p) =>
                          rememberEditorData(
                            project.folder,
                            editing.name,
                            p && editorSets[p.set]
                              ? { set: editorSets[p.set].name, row: p.row }
                              : null
                          )
                        }
                        projectName={project.file}
                        sharedFolders={project.file.sharedFolders ?? []}
                        onChange={updateTemplate}
                        base={baseOf(project.templates, editing)}
                        onOpen={(name) => setSelected({ kind: 'template', name })}
                        onDetach={() => detachTemplate(editing.name)}
                        variants={variantFamily(project.templates, editing).map((x) => x.name)}
                        onVariants={() => {
                          const fam = variantFamily(project.templates, editing)
                          if (fam.length) setVariantsFor(fam[0].name)
                        }}
                        // con un set l'intestazione ha già il ⋯ del template
                        menu={componentSet ? undefined : templateMenu(editing.name)}
                        restore={editorRestore}
                        onRestored={clearEditorRestore}
                        onOpenSet={(i, row) => {
                          const index = project.sets.indexOf(editorSets[i])
                          if (index < 0) return
                          const sel: Selected = { kind: 'set', index }
                          setOpenRow(row === undefined ? null : { for: sel, row })
                          setSelected(sel)
                        }}
                      />
                    </div>
                  ) : current ? (
                    <SetView
                      key={project.sets.indexOf(current)}
                      set={current}
                      points={openByRow(
                        project.points ?? [],
                        current,
                        project.sets,
                        project.templates
                      )}
                      onPoints={(row) => setPointsOpen({ target: { set: current.name, row } })}
                      sets={project.sets}
                      initialRow={openRow?.for === selected ? openRow.row : undefined}
                      projectName={project.file}
                      readOnly={readOnlyData}
                      templates={project.templates}
                      onChange={(sheet, key) =>
                        updateSheet(selected.kind === 'set' ? selected.index : 0, sheet, key)
                      }
                      onEditTemplate={(name, row) => {
                        const sel: Selected = { kind: 'template', name }
                        setEditPreview(
                          row === undefined || row < 0 ? null : { for: sel, set: current.name, row }
                        )
                        setSelected(sel)
                      }}
                      onChangeTemplate={(name) =>
                        setTemplate(selected.kind === 'set' ? selected.index : 0, name)
                      }
                      onChangeRandom={(seed, generated) =>
                        changeRandom(selected.kind === 'set' ? selected.index : 0, seed, generated)
                      }
                      onChangeColumns={(view) =>
                        setColumnsView(selected.kind === 'set' ? selected.index : 0, view)
                      }
                      compare={
                        compareBase && changed
                          ? {
                              label: compareBase.label,
                              rows: changed[current.name] ?? []
                            }
                          : null
                      }
                      onCompare={() => setComparing(true)}
                      onEndCompare={() => setCompareBase(null)}
                    />
                  ) : null}
                </div>
              </div>
            ) : (
              <section className="content">
                {!project.sets.length && (
                  <div className="empty">
                    <div>
                      {project.templates.length ? (
                        <>
                          <p>{t('app.noSets')}</p>
                          <button className="primary" onClick={() => setCreatingSet(true)}>
                            {t('sidebar.newSet')}
                          </button>
                        </>
                      ) : (
                        <>
                          <p>{t('app.emptyProject')}</p>
                          <button className="primary" onClick={() => setCreating(true)}>
                            {t('sidebar.newTemplate')}
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                )}
              </section>
            )}
          </ErrorBoundary>
          {openNote && project.notes?.some((n) => n.name === openNote) && (
            <NotePanel
              key={openNote}
              name={openNote}
              text={project.notes.find((n) => n.name === openNote)?.text ?? ''}
              others={project.notes.map((n) => n.name).filter((n) => n !== openNote)}
              onChange={(text) => changeNote(openNote, text)}
              onRename={(to) => void renameNote(openNote, to)}
              onDelete={() => void deleteNote(openNote)}
              onClose={closeNote}
            />
          )}
          {sidebarSide === 'right' && classicResizer}
          {sidebarSide === 'right' && classicPanel}
        </main>
      ) : (
        <StartScreen
          onHelp={() => setHelp(true)}
          error={error}
          rescueFolder={rescueFolder}
          loading={loading}
          settings={settings}
          onOpen={load}
          onChoose={open}
          onImport={(source) => setImporting(source ? { ttc: source } : 'ttc')}
          onImportNandeck={() => setImporting('nandeck')}
          onImportDextrous={() => setImporting('dextrous')}
          onImportZip={() => void chooseZip()}
          onDriveProjects={stellaSync ? () => setDriveOpen(true) : undefined}
        />
      )}
    </>
  )
}
