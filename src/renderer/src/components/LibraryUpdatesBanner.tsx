import { useEffect, useState } from 'react'
import { libraryUpdates, templateUpdates } from '../../../shared/model/sharedLibrary'
import type { ProjectFile } from '../../../shared/project'
import { useI18n } from '../i18n/context'

/**
 * Avviso in cima al progetto quando la libreria di una cartella condivisa ha cambiato stili o
 * variabili che il progetto aveva preso da lì (docs/specifica.md, 3.5). Si controlla all'apertura,
 * quando si torna alla finestra e quando cambiano i collegamenti.
 */
export default function LibraryUpdatesBanner({
  file,
  templates,
  onReview
}: {
  file: ProjectFile
  /** I nomi dei template del progetto: uno eliminato non avvisa più */
  templates: string[]
  onReview(folder: string): void
}): React.JSX.Element | null {
  const { t } = useI18n()
  const [found, setFound] = useState<{ folder: string; names: string[] }[]>([])
  const [closed, setClosed] = useState<string[]>([])
  const links = file.library
  useEffect(() => {
    const folders = Object.keys(links ?? {}).filter((f) => (file.sharedFolders ?? []).includes(f))
    if (!folders.length) return
    let alive = true
    const check = async (): Promise<void> => {
      const out: { folder: string; names: string[] }[] = []
      for (const folder of folders) {
        const r = await window.api.readSharedLibrary(folder).catch(() => null)
        const names = r
          ? [
              ...libraryUpdates(file, folder, r.library).map((e) => e.name),
              ...templateUpdates(file, folder, r.library, templates)
            ]
          : []
        if (names.length) out.push({ folder, names })
      }
      if (alive) setFound(out)
    }
    void check()
    const onFocus = (): void => void check()
    window.addEventListener('focus', onFocus)
    return () => {
      alive = false
      window.removeEventListener('focus', onFocus)
    }
    // il file intero cambia a ogni modifica: contano i collegamenti e le definizioni
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [links, file.styles, file.variables, file.sharedFolders, templates.join('\n')])
  // una cartella tolta dal progetto o non più collegata non avvisa più
  const shown = found.filter(
    (f) =>
      !!links?.[f.folder] &&
      (file.sharedFolders ?? []).includes(f.folder) &&
      !closed.includes(f.folder + ':' + f.names.join(','))
  )
  if (!shown.length) return null
  return (
    <>
      {shown.map((f) => (
        <div key={f.folder} className="banner closable library-updates">
          <span>
            {t('sharedLibrary.banner', {
              folder: f.folder,
              n: f.names.length,
              names: f.names.slice(0, 6).join(', ') + (f.names.length > 6 ? '…' : '')
            })}
          </span>
          <button onClick={() => onReview(f.folder)}>{t('sharedLibrary.review')}</button>
          <button
            className="banner-close"
            aria-label={t('dialog.close')}
            onClick={() => setClosed((c) => [...c, f.folder + ':' + f.names.join(',')])}
          >
            ×
          </button>
        </div>
      ))}
    </>
  )
}
