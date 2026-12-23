import { useState } from 'react'
import type { SpaceHeight } from '../../../shared/model/document'
import { Dialog } from '../editor/dialogs'
import { NumberField } from '../editor/fields'
import { useI18n } from '../i18n/context'
import Segmented from './Segmented'

/** L'altezza di uno spazio del documento: in righe del testo o in millimetri */
export default function SpaceDialog({
  initial,
  onSave,
  onClose
}: {
  initial: SpaceHeight
  onSave(height: SpaceHeight): void
  onClose(): void
}): React.JSX.Element {
  const { t } = useI18n()
  const [h, setH] = useState<SpaceHeight>(initial)
  const unit = 'mm' in h ? 'mm' : 'lines'
  const value = 'mm' in h ? h.mm : h.lines
  return (
    <Dialog title={t('docSpace.title')} onClose={onClose}>
      <div className="dialog-form">
        <label title={t('docSpace.unitHint')}>
          {t('docSpace.unit')}
          <Segmented<'lines' | 'mm'>
            value={unit}
            options={[
              ['lines', t('docSpace.lines')],
              ['mm', t('docSpace.mm')]
            ]}
            // passando da righe a millimetri si parte da una misura simile (una riga ≈ 5 mm)
            onChange={(u) =>
              setH(u === 'mm' ? { mm: Math.round(value * 5) } : { lines: Math.max(0.5, value / 5) })
            }
          />
        </label>
        <NumberField
          label={t('docSpace.height')}
          value={value}
          min={0.5}
          step={unit === 'mm' ? 1 : 0.5}
          unit={unit === 'mm' ? 'mm' : undefined}
          onChange={(n) =>
            setH(unit === 'mm' ? { mm: Math.max(0.5, n) } : { lines: Math.max(0.5, n) })
          }
        />
        <p className="muted small">{t('docSpace.hint')}</p>
        <div className="dialog-buttons">
          <span className="spacer" />
          <button onClick={onClose}>{t('dialog.cancel')}</button>
          <button className="primary" onClick={() => onSave(h)}>
            {t('docImage.save')}
          </button>
        </div>
      </div>
    </Dialog>
  )
}
