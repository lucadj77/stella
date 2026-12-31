import SharedMissingBanner from '../components/SharedMissingBanner'
import LibraryUpdatesBanner from '../components/LibraryUpdatesBanner'
import FirstSteps from '../components/FirstSteps'
import { warningSolved } from './shared'
import type { AppCtl } from './useApp'

/** Gli avvisi sotto la barra in alto: errori, file cambiati sul disco, progetto aperto altrove, libreria, primi passi */
export function ProjectBanners({ c }: { c: AppCtl }): React.ReactNode {
  const {
    anyDirty,
    canReloadData,
    closedWarnings,
    dataChanged,
    discardOk,
    elsewhere,
    elsewhereClosed,
    error,
    exportedIn,
    filesChanged,
    load,
    openExport,
    project,
    refsNotice,
    setClosedWarnings,
    setCreatingSet,
    setDataChanged,
    setElsewhereClosed,
    setFilesChanged,
    setLibraryOpen,
    setRefsNotice,
    setSelected,
    t
  } = c
  return (
    <>
      {project && error && <div className="banner error">{t(error)}</div>}
      {project && refsNotice && (
        <div className="banner info refs-notice">
          {refsNotice}
          <button onClick={() => setRefsNotice(null)}>{t('dialog.close')}</button>
        </div>
      )}
      {project && dataChanged && !canReloadData && (
        <div className="banner warning data-changed">
          {t('data.changedOutside')}
          <button onClick={async () => (await discardOk()) && load(project.folder)}>
            {t('app.reload')}
          </button>
          <button onClick={() => setDataChanged(false)}>{t('data.ignore')}</button>
        </div>
      )}
      {project && filesChanged.length > 0 && (
        <div className="banner warning data-changed">
          <span>
            {t('files.changedOutside', {
              n: filesChanged.length,
              files: filesChanged.slice(0, 4).join(', ') + (filesChanged.length > 4 ? '…' : '')
            })}{' '}
            {t(anyDirty ? 'files.changedDirty' : 'files.changedClean')}
          </span>
          <button
            onClick={async () => {
              if (!(await discardOk())) return
              setFilesChanged([])
              void load(project.folder)
            }}
          >
            {t('app.reload')}
          </button>
          <button onClick={() => setFilesChanged([])}>{t('data.ignore')}</button>
        </div>
      )}
      {project && elsewhere && !elsewhereClosed && (
        <div className="banner warning closable open-elsewhere">
          <span>
            {t(
              elsewhere.host
                ? elsewhere.dirty
                  ? 'elsewhere.hostDirty'
                  : 'elsewhere.host'
                : 'elsewhere.window',
              {
                host: elsewhere.host,
                user: elsewhere.user ? ` (${elsewhere.user})` : ''
              }
            )}
          </span>
          <button
            className="banner-close"
            title={t('dialog.close')}
            aria-label={t('dialog.close')}
            onClick={() => setElsewhereClosed(true)}
          >
            ✕
          </button>
        </div>
      )}
      {project && <SharedMissingBanner />}
      {project && (
        <LibraryUpdatesBanner
          file={project.file}
          templates={project.templates.map((x) => x.name)}
          onReview={(folder) => setLibraryOpen({ folder })}
        />
      )}
      {project?.warnings.map((w, i) =>
        (closedWarnings.of === project.warnings && closedWarnings.idx.includes(i)) ||
        warningSolved(w, project) ? null : (
          <div key={i} className="banner warning closable">
            <span>{t(w)}</span>
            <button
              className="banner-close"
              title={t('dialog.close')}
              aria-label={t('dialog.close')}
              onClick={() =>
                setClosedWarnings((c) => ({
                  of: project.warnings,
                  idx: c.of === project.warnings ? [...c.idx, i] : [i]
                }))
              }
            >
              ×
            </button>
          </div>
        )
      )}

      {project && (
        <FirstSteps
          key={project.folder}
          project={project}
          exported={exportedIn === project.folder}
          onNewSet={() => setCreatingSet(true)}
          onOpenSet={() => setSelected({ kind: 'set', index: 0 })}
          onExport={openExport}
        />
      )}
    </>
  )
}
