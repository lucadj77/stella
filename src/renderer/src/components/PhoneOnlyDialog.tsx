import { Dialog } from '../editor/dialogs'
import { useI18n } from '../i18n/context'

/** Sul telefono: questa parte si prepara su tablet o computer (decisione «guardare, dati e gioco») */
export default function PhoneOnlyDialog({
  title,
  onClose
}: {
  title: string
  onClose(): void
}): React.JSX.Element {
  const { t } = useI18n()
  return (
    <Dialog title={title} onClose={onClose}>
      <p>{t('phone.notHere')}</p>
      <div className="dialog-buttons">
        <button className="primary" onClick={onClose}>
          {t('about.close')}
        </button>
      </div>
    </Dialog>
  )
}
