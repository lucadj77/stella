import { useState } from 'react'
import { isValidSheetName } from '../../../shared/model/sheet'
import { isValidTemplateName } from '../../../shared/model/normalize'
import { Dialog } from '../editor/dialogs'
import { useTemplateFields } from '../editor/templateFields'
import { useI18n } from '../i18n/context'

const PAGE: readonly ['page'] = ['page']

/**
 * «Nuovo documento avanzato»: il nome e il formato della pagina (A4, A5, Letter, A4 orizzontale
 * o una misura scelta). Il documento nasce con un template di pagina, la variante copertina e
 * due pagine di esempio
 */
export default function AdvancedDocumentDialog({
  taken,
  onCreate,
  onClose
}: {
  /** Nomi già usati da set e fogli */
  taken: string[]
  onCreate(name: string, width: number, height: number): void
  onClose(): void
}): React.JSX.Element {
  const { t } = useI18n()
  const [name, setName] = useState(t('documents.newName'))
  const fields = useTemplateFields(false, true, PAGE)
  const error = !name
    ? null
    : !isValidSheetName(name) || !isValidTemplateName(name)
      ? t('newSet.invalidName')
      : taken.includes(name)
        ? t('newSet.exists')
        : null
  const valid = !!name && !error && fields.valid
  return (
    <Dialog title={t('documents.newAdvanced')} onClose={onClose}>
      <form
        className="dialog-form"
        onSubmit={(e) => {
          e.preventDefault()
          if (!valid) return
          const v = fields.value(name)
          onCreate(name, v.width, v.height)
        }}
      >
        <p className="muted">{t('documents.advancedIntro')}</p>
        <label>
          {t('documents.advancedName')}
          <input autoFocus value={name} onChange={(e) => setName(e.target.value)} />
        </label>
        {error && <p className="field-error">{error}</p>}
        {fields.node}
        <div className="dialog-buttons">
          <button type="button" onClick={onClose}>
            {t('dialog.cancel')}
          </button>
          <button type="submit" className="primary" disabled={!valid}>
            {t('newSet.create')}
          </button>
        </div>
      </form>
    </Dialog>
  )
}
