import { useState } from 'react'
import { DEFAULT_INDEX_LEVELS, type IndexOptions } from '../../../shared/model/pageIndex'
import { Dialog } from '../editor/dialogs'
import { CheckField, NumberField } from '../editor/fields'
import { useI18n } from '../i18n/context'
import Segmented from './Segmented'

/** Le opzioni dell'indice delle pagine: quanti livelli e quali pagine */
export default function IndexDialog({
  initial,
  onSave,
  onClose
}: {
  initial?: IndexOptions
  onSave(options: IndexOptions): void
  onClose(): void
}): React.JSX.Element {
  const { t } = useI18n()
  const [o, setO] = useState<IndexOptions>(initial ?? { levels: DEFAULT_INDEX_LEVELS })
  const change = (c: Partial<IndexOptions>): void => setO((s) => ({ ...s, ...c }))
  return (
    <Dialog title={t('docIndex.title')} onClose={onClose}>
      <div className="dialog-form">
        <label title={t('docIndex.levelsHint')}>
          {t('docIndex.levels')}
          <Segmented<'1' | '2' | '3'>
            value={String(o.levels) as '1' | '2' | '3'}
            options={[
              ['1', t('docIndex.levels1')],
              ['2', t('docIndex.levels2')],
              ['3', t('docIndex.levels3')]
            ]}
            onChange={(levels) => change({ levels: Number(levels) })}
          />
        </label>
        <CheckField
          label={t('docIndex.fromNext')}
          value={!o.from}
          onChange={(v) => change({ from: v ? undefined : 1 })}
        />
        {!!o.from && (
          <NumberField
            label={t('docIndex.from')}
            value={o.from}
            min={1}
            step={1}
            onChange={(n) => change({ from: Math.max(1, Math.round(n)) })}
          />
        )}
        <CheckField
          label={t('docIndex.toEnd')}
          value={!o.to}
          onChange={(v) => change({ to: v ? undefined : Math.max(o.from ?? 1, 1) })}
        />
        {!!o.to && (
          <NumberField
            label={t('docIndex.to')}
            value={o.to}
            min={1}
            step={1}
            onChange={(n) => change({ to: Math.max(1, Math.round(n)) })}
          />
        )}
        <p className="muted small">{t('docIndex.dialogHint')}</p>
        <div className="dialog-buttons">
          <span className="spacer" />
          <button onClick={onClose}>{t('dialog.cancel')}</button>
          <button className="primary" onClick={() => onSave(o)}>
            {t('docImage.save')}
          </button>
        </div>
      </div>
    </Dialog>
  )
}
