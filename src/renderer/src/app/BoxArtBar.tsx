// La barra sopra l'editor quando il template è la grafica di una scatola: riporta alla scatola e
// aggiunge una scritta o un'immagine già al posto e nel verso in cui un lato si legge.
import { useState } from 'react'
import { panelImage, panelText } from '../../../shared/model/boxArt'
import { uniqueName } from '../../../shared/model/edit'
import { normalizeTemplate, type RawLayer } from '../../../shared/model/normalize'
import type { Template } from '../../../shared/model/template'
import AssetPicker from '../components/AssetPicker'
import { useI18n } from '../i18n/context'

// la scatola automontante: i suoi lati si chiamano come li vede chi la tiene chiusa
const HINGED: Record<string, string> = {
  center: 'top',
  wallBottom: 'front',
  wallTop: 'back',
  wallLeft: 'left',
  wallRight: 'right'
}

export default function BoxArtBar({
  template,
  onChange,
  onBack
}: {
  template: Template
  onChange(tpl: Template): void
  onBack(): void
}): React.JSX.Element | null {
  const { t } = useI18n()
  const net = template.net
  const panels = net?.pieces.flatMap((p) => p.panels) ?? []
  const [chosen, setChosen] = useState('')
  const [picking, setPicking] = useState(false)
  if (!net) return null
  const side = panels.find((p) => p.id === chosen) ?? panels[0]
  const sideName = (id: string): string => {
    const [piece, part] = id.includes('.') ? id.split('.') : ['', id]
    const word = piece === 'hinged' ? (HINGED[part] ?? part) : part
    const name = t(`tuck.side.${word}` as 'tuck.side.front')
    return piece === 'lid' || piece === 'base'
      ? `${t(`tuck.piece.${piece}` as 'tuck.piece.lid')} · ${name}`
      : name
  }
  /** Il livello nuovo va in cima, con un nome che dice il lato */
  const add = (make: (name: string) => RawLayer): void => {
    if (!side) return
    const raw = make(uniqueName(template, sideName(side.id).toLowerCase()))
    const layer = normalizeTemplate({ name: 'x', width: 10, height: 10, front: [raw] }).front[0]
    onChange({ ...template, front: [layer, ...template.front] })
  }
  return (
    <div className="box-art-bar" data-box-art={net.box}>
      <button type="button" data-box-art-back onClick={onBack}>
        {t('tuck.art.back')}
      </button>
      {side && (
        <span className="box-art-add" title={t('tuck.art.sideHint')}>
          {t('tuck.art.side')}
          <select value={side.id} data-box-art-side onChange={(e) => setChosen(e.target.value)}>
            {panels.map((p) => (
              <option key={p.id} value={p.id}>
                {sideName(p.id)}
              </option>
            ))}
          </select>
          <button
            type="button"
            data-box-art-text
            onClick={() =>
              add((name) => panelText(name, t('tuck.art.newText'), side, side.turn, '#1c1c1c'))
            }
          >
            {t('tuck.art.addText')}
          </button>
          <button type="button" data-box-art-image onClick={() => setPicking(true)}>
            {t('tuck.art.addImage')}
          </button>
        </span>
      )}
      <span className="muted">{t('tuck.art.hint')}</span>
      {picking && side && (
        <AssetPicker
          value=""
          onPick={(src) => {
            add((name) => panelImage(name, src, side, side.turn, true))
            setPicking(false)
          }}
          onClose={() => setPicking(false)}
        />
      )}
    </div>
  )
}
