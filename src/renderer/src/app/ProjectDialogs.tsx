import AiToolsDialog from '../components/AiToolsDialog'
import AgentLockOverlay from '../components/AgentLockOverlay'
import BackupDialog from '../components/BackupDialog'
import SyncDialog, { DriveProjectsDialog } from '../sync/SyncDialog'
import GoogleSheetsDialog from '../components/GoogleSheetsDialog'
import TrashDialog from '../components/TrashDialog'
import ImportPackageDialog from '../package/ImportPackageDialog'
import ImportProjectZipDialog from '../package/ImportProjectZipDialog'
import CompareDialog from '../components/CompareDialog'
import { Suspense } from 'react'
import { messageFromError } from '../../../shared/messages'
import { walkLayers } from '../../../shared/model/normalize'
import { groupNames, groupOf } from '../../../shared/model/order'
import { showNotice } from '../components/confirm'
import { isColorHit } from '../../../shared/model/projectFind'
import ProjectFindDialog from '../components/ProjectFindDialog'
import VariableDialog from '../components/VariableDialog'
import FormatDialog from '../components/FormatDialog'
import ExportToast from '../export/ExportToast'
import LanguagesDialog from '../components/LanguagesDialog'
import ProjectInfoDialog from '../components/ProjectInfoDialog'
import ImportTtcDialog from '../components/ImportTtcDialog'
import ImportNandeckDialog from '../components/ImportNandeckDialog'
import ImportDextrousDialog from '../components/ImportDextrousDialog'
import { parseAttrs, serializeAttrs } from '../../../shared/model/markup'
import { findScope } from './shared'
import { ExportDialog } from './parts'
import type { AppCtl } from './useApp'

/** Le finestre sul progetto intero: importazioni, confronto, lingue, backup, StellaSync, esportazione, stili e variabili */
export function ProjectDialogs({ c }: { c: AppCtl }): React.ReactNode {
  const {
    agentLock,
    aiTools,
    allStyles,
    allVariables,
    anyDirty,
    backingUp,
    changed,
    colorOffer,
    colorUses,
    comparing,
    discardOk,
    driveOpen,
    editingStyle,
    editingVariable,
    exportRun,
    exporting,
    findingAll,
    folder,
    importGoogleSheet,
    importPackage,
    importing,
    importingPackage,
    importingZip,
    infoOpen,
    languagesOpen,
    load,
    localization,
    openFound,
    order,
    project,
    renameFolder,
    replaceAcrossProject,
    restoreDeleted,
    saveAll,
    saveLanguages,
    saveProjectInfo,
    saveStyle,
    saveVariable,
    setAiTools,
    setBackingUp,
    setColorOffer,
    setCompareBase,
    setComparing,
    setDriveOpen,
    setEditingStyle,
    setEditingVariable,
    setError,
    setExportRun,
    setExporting,
    setFindingAll,
    setImporting,
    setImportingPackage,
    setImportingZip,
    setInfoOpen,
    setLanguagesOpen,
    setOpenNote,
    setProject,
    setSheetsOpen,
    setSyncOpen,
    setTrashOpen,
    setVariableDraft,
    sheetsOpen,
    stellaSync,
    styleList,
    syncOpen,
    t,
    trashOpen,
    usagesNav,
    variableTab
  } = c
  return (
    <>
      {importing === 'dextrous' && (
        <ImportDextrousDialog
          onOpen={async (folder) => {
            if (!(await discardOk())) return
            setImporting(false)
            load(folder)
          }}
          onClose={() => setImporting(false)}
        />
      )}
      {importing === 'nandeck' && (
        <ImportNandeckDialog
          onOpen={async (folder, note) => {
            if (!(await discardOk())) return
            setImporting(false)
            await load(folder)
            // la nota con ciò che non è stato convertito
            setOpenNote(note)
          }}
          onClose={() => setImporting(false)}
        />
      )}
      {(importing === 'ttc' || (typeof importing === 'object' && importing)) && (
        <ImportTtcDialog
          source={typeof importing === 'object' && importing ? importing.ttc : undefined}
          onOpen={async (folder) => {
            if (!(await discardOk())) return
            setImporting(false)
            load(folder)
          }}
          onClose={() => setImporting(false)}
        />
      )}
      {aiTools && <AiToolsDialog onClose={() => setAiTools(false)} />}
      {colorOffer && project && colorUses.length > 0 && !findingAll && (
        <ProjectFindDialog
          scope={findScope(project)}
          start={{
            query: colorOffer.color,
            replacement: colorOffer.name,
            options: { wholeWord: true },
            only: isColorHit,
            intro: t('findAll.colorOffer', {
              color: colorOffer.color,
              name: colorOffer.name,
              n: colorUses.length
            })
          }}
          onReplace={replaceAcrossProject}
          onOpen={openFound}
          onClose={() => setColorOffer(null)}
        />
      )}
      {findingAll && project && (
        <ProjectFindDialog
          scope={findScope(project)}
          onReplace={replaceAcrossProject}
          onOpen={openFound}
          onClose={() => setFindingAll(false)}
        />
      )}
      {agentLock && agentLock.folder === folder && (
        <AgentLockOverlay
          lock={agentLock.lock}
          onUnlock={() => window.api.unlockAgent().catch((e) => setError(messageFromError(e)))}
        />
      )}
      {comparing && project && (
        <CompareDialog
          project={project}
          onCompare={(base) => {
            setCompareBase(base)
            setComparing(false)
          }}
          onClose={() => setComparing(false)}
        />
      )}
      {infoOpen && project && (
        <ProjectInfoDialog
          project={project}
          onSave={saveProjectInfo}
          onRenameFolder={(name) => void renameFolder(name)}
          onLanguages={() => {
            setInfoOpen(false)
            setLanguagesOpen(true)
          }}
          onClose={() => setInfoOpen(false)}
        />
      )}
      {languagesOpen && project && (
        <LanguagesDialog
          project={project}
          onSave={saveLanguages}
          onClose={() => setLanguagesOpen(false)}
        />
      )}
      {sheetsOpen && project && (
        <GoogleSheetsDialog
          project={project}
          onImport={importGoogleSheet}
          onClose={() => setSheetsOpen(false)}
        />
      )}
      {importingZip && (
        <ImportProjectZipDialog
          zip={importingZip}
          onOpen={async (folder) => {
            setImportingZip(null)
            if (await discardOk()) await load(folder)
            else await showNotice(t, t('projectZip.extracted'), folder)
          }}
          onClose={() => setImportingZip(null)}
        />
      )}
      {importingPackage && project && (
        <ImportPackageDialog
          opened={importingPackage}
          onImport={(choices) => void importPackage(importingPackage, choices)}
          onClose={() => setImportingPackage(null)}
        />
      )}
      {trashOpen && project && (
        <TrashDialog
          templates={project.templates}
          onRestore={restoreDeleted}
          onClose={() => setTrashOpen(false)}
        />
      )}
      {backingUp && project && (
        <BackupDialog
          dirty={anyDirty}
          onSave={async () => void (await saveAll())}
          onRestored={async (folder) => {
            setBackingUp(false)
            if (await discardOk()) load(folder)
          }}
          onClose={() => setBackingUp(false)}
        />
      )}
      {syncOpen && stellaSync && (
        <SyncDialog
          sync={stellaSync}
          projectName={project?.file.name}
          dirty={anyDirty}
          save={saveAll}
          onOpenProject={async (folder) => {
            if (await discardOk()) load(folder)
          }}
          onDriveProjects={() => {
            setSyncOpen(false)
            setDriveOpen(true)
          }}
          onClose={() => setSyncOpen(false)}
        />
      )}
      {driveOpen && stellaSync && (
        <DriveProjectsDialog
          sync={stellaSync}
          onOpenProject={async (folder) => {
            if (await discardOk()) load(folder)
          }}
          onClose={() => setDriveOpen(false)}
        />
      )}
      {exportRun && <ExportToast run={exportRun} onClose={() => setExportRun(null)} />}
      {exporting !== null && project && (
        <Suspense fallback={null}>
          <ExportDialog
            project={project}
            profile={exporting}
            changed={changed}
            language={localization?.language ?? null}
            // le opzioni sono già scritte su disco: il progetto non risulta modificato
            onProfiles={(profiles) =>
              setProject((p) => p && { ...p, file: { ...p.file, export: profiles } })
            }
            onClose={() => setExporting(false)}
          />
        </Suspense>
      )}
      {editingStyle !== null && project && (
        <FormatDialog
          mode="style"
          styleName={editingStyle || undefined}
          group={groupOf(order, 'styles', editingStyle)}
          usages={editingStyle ? usagesNav('style', editingStyle) : undefined}
          groups={groupNames(order, 'styles', styleList)}
          initial={parseAttrs(allStyles[editingStyle] ?? '').attrs}
          sample={editingStyle || 'Aa'}
          onApply={(attrs, name, group) => {
            if (name) saveStyle(name, serializeAttrs(attrs), editingStyle || undefined, group)
            setEditingStyle(null)
          }}
          onDelete={() => {
            saveStyle(editingStyle, null)
            setEditingStyle(null)
          }}
          onClose={() => setEditingStyle(null)}
        />
      )}
      {editingVariable !== null && project && (
        <VariableDialog
          name={editingVariable}
          group={groupOf(order, 'variables', editingVariable)}
          usages={editingVariable ? usagesNav('variable', editingVariable) : undefined}
          fieldNames={
            new Set([
              ...project.templates.flatMap((x) =>
                walkLayers([...x.front, ...x.back]).map((l) => l.name)
              ),
              ...project.sets.flatMap((x) => x.data?.headers ?? [])
            ])
          }
          groups={groupNames(
            order,
            'variables',
            allVariables.map(([n]) => n)
          )}
          type={variableTab === 'all' ? undefined : variableTab}
          onSave={(name, v, group) => {
            saveVariable(name, v, editingVariable || undefined, group)
            setEditingVariable(null)
          }}
          onDelete={() => {
            saveVariable(editingVariable, null)
            setEditingVariable(null)
          }}
          onClose={() => setEditingVariable(null)}
          onDraft={setVariableDraft}
        />
      )}
    </>
  )
}
