import { Dialog } from '../editor/dialogs'
import { useI18n } from '../i18n/context'

// Nell'app per tablet e telefono le esportazioni non ci sono: PDF, immagini e file per la
// tipografia si fanno con Stella sul computer, dove il progetto arriva con StellaSync.
export default function DesktopOnlyDialog({ onClose }: { onClose(): void }): React.JSX.Element {
  const { t } = useI18n()
  return (
    <Dialog title={t('export.title')} onClose={onClose} guide="export">
      <p>{t('export.desktopOnly')}</p>
      <div className="dialog-buttons">
        <button className="primary" onClick={onClose}>
          {t('export.close')}
        </button>
      </div>
    </Dialog>
  )
}
