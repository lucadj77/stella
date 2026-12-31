import { copiesColumn } from '../../../shared/model/copies'
import AdvancedDocumentDialog from '../components/AdvancedDocumentDialog'
import Tour, { TourOffer } from '../components/Tour'
import GuidedPathView from '../components/GuidedPath'
import { GUIDED_PATHS } from '../components/guidedPaths'
import { PROJECT_TOUR, SECTION_TOURS, WELCOME_TOUR } from '../components/tourSteps'
import ManageDialog from '../manage/ManageDialog'
import SharedLibraryDialog from '../components/SharedLibraryDialog'
import { Suspense } from 'react'
import { isValidNoteName } from '../../../shared/project'
import { variantsOf } from '../../../shared/model/inherit'
import VariantsDialog from '../components/VariantsDialog'
import { setFor } from '../manage/cards'
import { systemOfSet } from '../../../shared/model/system'
import { isValidSheetName } from '../../../shared/model/sheet'
import { isValidTemplateName } from '../../../shared/model/normalize'
import { NewTemplateDialog } from '../editor/dialogs'
import {
  ChangeSheetDialog,
  CopiesDialog,
  DuplicateDialog,
  NewComponentDialog
} from '../components/setDialogs'
import { sheetChoices } from '../../../shared/model/changeSheet'
import DataCheckDialog from '../components/DataCheckDialog'
import ImportSheetDialog from '../components/ImportSheetDialog'
import { PageDocumentExport } from './parts'
import type { AppCtl } from './useApp'

/** Giri guidati e finestre su un singolo elemento: rinomina, duplica, varianti, foglio dati, nuovo componente */
export function ItemDialogs({ c }: { c: AppCtl }): React.ReactNode {
  const {
    addReadyTemplate,
    addVariant,
    allStyles,
    allVariables,
    applyLibrary,
    buildTemplate,
    changeSheetAt,
    changeTourState,
    changeVariant,
    changingSheet,
    checkingData,
    choosingCopies,
    copyName,
    createPageDocument,
    createSet,
    createTemplate,
    creating,
    creatingPages,
    creatingSet,
    deleteTemplate,
    deriveTemplate,
    deriving,
    detachTemplate,
    duplicateSet,
    duplicateTemplate,
    duplicating,
    endTour,
    exportingPages,
    guiding,
    importSheetFromFile,
    importingSheet,
    libraryOpen,
    localization,
    manageActions,
    managing,
    orderVariants,
    pathGo,
    project,
    renamePlaytest,
    renameSetAt,
    renameTemplateTo,
    renamingItem,
    renamingSet,
    renamingTemplate,
    selected,
    setChangingSheet,
    setCheckingData,
    setChoosingCopies,
    setColumnsView,
    setCreating,
    setCreatingPages,
    setCreatingSet,
    setDeriving,
    setDuplicating,
    setEditorRev,
    setExportingPages,
    setGuiding,
    setImportingSheet,
    setLibraryOpen,
    setManaging,
    setNames,
    setRenamingItem,
    setRenamingSet,
    setRenamingTemplate,
    setSelected,
    setTableStart,
    setTouring,
    setVariantsFor,
    styleList,
    t,
    tableStart,
    tables,
    takeLibraryTemplate,
    templateList,
    templateNames,
    tourState,
    touring,
    variantsFor
  } = c
  return (
    <>
      {!project && tourState === 'ask' && !touring && (
        <TourOffer onStart={() => setTouring('welcome')} onDecline={() => changeTourState('off')} />
      )}
      {guiding && project && (
        <GuidedPathView
          key={guiding}
          path={GUIDED_PATHS.find((p) => p.id === guiding)!}
          onGo={pathGo}
          onEnd={() => setGuiding(null)}
        />
      )}
      {touring && (
        <Tour
          key={touring}
          steps={
            touring === 'welcome'
              ? WELCOME_TOUR
              : touring === 'project'
                ? PROJECT_TOUR
                : (SECTION_TOURS.find((x) => x.id === touring)?.steps ?? [])
          }
          onEnd={endTour}
        />
      )}
      {managing && project && (
        <ManageDialog
          project={project}
          tab={managing.tab}
          focus={managing.focus}
          styles={allStyles}
          styleNames={styleList}
          variableNames={allVariables.map(([n]) => n)}
          templateNames={templateList.map((x) => x.name)}
          actions={manageActions}
          onClose={() => setManaging(null)}
        />
      )}
      {libraryOpen && project && (
        <SharedLibraryDialog
          project={project}
          folder={libraryOpen.folder}
          onApply={applyLibrary}
          onTakeTemplate={(folder, name, print) => void takeLibraryTemplate(folder, name, print)}
          onClose={() => setLibraryOpen(null)}
        />
      )}
      {renamingItem && project && (
        <DuplicateDialog
          title={t(renamingItem.kind === 'table' ? 'rename.tableTitle' : 'rename.playtestTitle')}
          okLabel={t('rename.ok')}
          initial={renamingItem.name}
          validate={(name) => {
            const list = renamingItem.kind === 'table' ? project.tables : project.playtests
            return !isValidNoteName(name)
              ? t('rename.invalidName')
              : name !== renamingItem.name && (list ?? []).some((x) => x.name === name)
                ? t('rename.exists')
                : null
          }}
          onDuplicate={(name) => {
            const { kind, name: from } = renamingItem
            setRenamingItem(null)
            if (name === from) return
            if (kind === 'playtest') void renamePlaytest(from, name)
            else
              void tables.rename(from, name).then((ok) => {
                if (ok && tableStart === from) setTableStart(name)
              })
          }}
          onClose={() => setRenamingItem(null)}
        />
      )}
      {renamingTemplate !== null && project && (
        <DuplicateDialog
          title={t('rename.templateTitle')}
          okLabel={t('rename.ok')}
          initial={renamingTemplate}
          validate={(name) => {
            const tpl = project.templates.find((x) => x.name === renamingTemplate)
            const own = [renamingTemplate, tpl?.file, tpl?.origin]
            return !isValidTemplateName(name)
              ? t('newTemplate.invalidName')
              : !own.includes(name) && templateNames().includes(name)
                ? t('newTemplate.exists')
                : null
          }}
          onDuplicate={(name) => {
            if (name !== renamingTemplate) renameTemplateTo(renamingTemplate, name)
            setRenamingTemplate(null)
          }}
          onClose={() => setRenamingTemplate(null)}
        />
      )}
      {renamingSet !== null && project?.sets[renamingSet] && (
        <DuplicateDialog
          title={t('rename.setTitle')}
          okLabel={t('rename.ok')}
          initial={project.sets[renamingSet].name}
          validate={(name) => {
            const set = project.sets[renamingSet]
            const own = [set.name, set.data?.name, set.data?.origin]
            return !isValidSheetName(name)
              ? t('newSet.invalidName')
              : !own.includes(name) && setNames().includes(name)
                ? t('newSet.exists')
                : null
          }}
          onDuplicate={(name) => {
            if (name !== project.sets[renamingSet].name) renameSetAt(renamingSet, name)
            setRenamingSet(null)
          }}
          onClose={() => setRenamingSet(null)}
        />
      )}
      {changingSheet !== null && project?.sets[changingSheet] && (
        <ChangeSheetDialog
          set={project.sets[changingSheet].name}
          current={project.sets[changingSheet].data?.name ?? null}
          template={
            project.templates.find((x) => x.name === project.sets[changingSheet].template) ?? null
          }
          {...sheetChoices(project, changingSheet)}
          sheets={[
            ...project.sets.flatMap((x) => (x.data ? [x.data] : [])),
            ...(project.unusedData ?? [])
          ]}
          onChange={(sheet) => {
            changeSheetAt(changingSheet, sheet)
            setChangingSheet(null)
          }}
          onClose={() => setChangingSheet(null)}
        />
      )}
      {choosingCopies !== null && project?.sets[choosingCopies] && (
        <CopiesDialog
          set={project.sets[choosingCopies].name}
          headers={project.sets[choosingCopies].data?.headers ?? []}
          current={copiesColumn(project.sets[choosingCopies])}
          onChange={(copies) => {
            setColumnsView(choosingCopies, { copies })
            setChoosingCopies(null)
          }}
          onClose={() => setChoosingCopies(null)}
        />
      )}
      {duplicating && project && (
        <DuplicateDialog
          title={
            duplicating.kind === 'set' ? t('duplicate.setTitle') : t('duplicate.templateTitle')
          }
          initial={copyName(
            duplicating.kind === 'set' ? project.sets[duplicating.index].name : duplicating.name,
            duplicating.kind === 'set' ? setNames() : templateNames()
          )}
          validate={(name) =>
            duplicating.kind === 'set'
              ? !isValidSheetName(name)
                ? t('newSet.invalidName')
                : setNames().includes(name)
                  ? t('newSet.exists')
                  : null
              : !isValidTemplateName(name)
                ? t('newTemplate.invalidName')
                : templateNames().includes(name)
                  ? t('newTemplate.exists')
                  : null
          }
          onDuplicate={(name) => {
            if (duplicating.kind === 'set') duplicateSet(duplicating.index, name)
            else duplicateTemplate(duplicating.name, name)
            setDuplicating(null)
          }}
          onClose={() => setDuplicating(null)}
        />
      )}
      {deriving && project && (
        <DuplicateDialog
          title={t('inherit.deriveTitle')}
          okLabel={t('inherit.deriveOk')}
          initial={copyName(deriving, templateNames())}
          validate={(name) =>
            !isValidTemplateName(name)
              ? t('newTemplate.invalidName')
              : templateNames().includes(name)
                ? t('newTemplate.exists')
                : null
          }
          onDuplicate={(name) => {
            deriveTemplate(deriving, name)
            setDeriving(null)
          }}
          onClose={() => setDeriving(null)}
        />
      )}
      {variantsFor &&
        project &&
        (() => {
          const base = project.templates.find((x) => x.name === variantsFor)
          if (!base) return null
          const sampleSet = setFor(project, base.name)
          return (
            <VariantsDialog
              base={base}
              sample={
                sampleSet?.data
                  ? {
                      headers: sampleSet.data.headers,
                      row: sampleSet.data.rows[0],
                      system: {
                        ...systemOfSet(project.file, sampleSet),
                        number: 1
                      }
                    }
                  : undefined
              }
              variants={variantsOf(project.templates, base.name)}
              names={templateNames()}
              onAdd={(name) => addVariant(base.name, name)}
              onChange={changeVariant}
              onOpen={(name) => {
                setVariantsFor(null)
                setEditorRev((r) => r + 1)
                setSelected({ kind: 'template', name })
              }}
              onDelete={(name) => void deleteTemplate(name)}
              onDetach={(name) => void detachTemplate(name)}
              onReorder={(names) => orderVariants(base.name, names)}
              onRename={renameTemplateTo}
              onClose={() => {
                setVariantsFor(null)
                setEditorRev((r) => r + 1)
              }}
            />
          )
        })()}
      {checkingData && project && (
        <DataCheckDialog
          project={project}
          onImport={() => {
            setCheckingData(false)
            setImportingSheet(true)
          }}
          onClose={() => setCheckingData(false)}
        />
      )}
      {importingSheet && project && (
        <ImportSheetDialog
          project={project}
          initialSet={selected.kind === 'set' ? project.sets[selected.index]?.name : undefined}
          onImport={(set, sheet) => void importSheetFromFile(set, sheet)}
          onClose={() => setImportingSheet(false)}
        />
      )}
      {exportingPages && project && (
        <Suspense fallback={null}>
          <PageDocumentExport
            project={project}
            set={exportingPages}
            language={localization?.language}
            onClose={() => setExportingPages(null)}
          />
        </Suspense>
      )}
      {creatingPages && project && (
        <AdvancedDocumentDialog
          taken={setNames()}
          onCreate={createPageDocument}
          onClose={() => setCreatingPages(false)}
        />
      )}
      {creatingSet && project && (
        <NewComponentDialog
          templates={project.templates}
          existing={[
            ...project.sets.map((x) => x.name),
            ...project.sets.flatMap((x) => (x.data ? [x.data.name] : [])),
            ...project.unusedSheets
          ]}
          unusedSheets={project.unusedSheets}
          sheets={[
            ...project.sets.flatMap((x) => (x.data ? [x.data] : [])),
            ...(project.unusedData ?? [])
          ]}
          assets={project.assets}
          usedSheets={[
            ...new Map(
              project.sets.flatMap((x) =>
                x.data ? [[x.data.name, { sheet: x.data.name, set: x.name }] as const] : []
              )
            ).values()
          ]}
          onReady={(id) => {
            setCreatingSet(false)
            void addReadyTemplate(id)
          }}
          onCreate={(name, choice, sheet, copies) =>
            'fresh' in choice
              ? createSet(name, choice.fresh.name, sheet, buildTemplate(choice.fresh), copies)
              : createSet(name, choice.existing, sheet, undefined, copies)
          }
          onClose={() => setCreatingSet(false)}
        />
      )}
      {creating && project && (
        <NewTemplateDialog
          existing={templateNames()}
          onCreate={createTemplate}
          onReady={(id) => void addReadyTemplate(id)}
          onClose={() => setCreating(false)}
        />
      )}
    </>
  )
}
