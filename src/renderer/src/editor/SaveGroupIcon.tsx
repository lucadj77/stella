import { useContext, useState } from 'react'
import { groupTexts, groupToIcon, iconCall, iconImageLayer } from '../../../shared/model/iconLayers'
import { findLayer } from '../../../shared/model/edit'
import { walkLayers } from '../../../shared/model/normalize'
import type { GroupLayer, Layer, Side, Template } from '../../../shared/model/template'
import type { ImageVariable } from '../../../shared/model/variables'
import { SaveVariableContext, useVariableName } from '../components/writing'
import { useI18n } from '../i18n/context'
import { Dialog } from './dialogs'
import { IconEditorContext } from './iconEditor'

/**
 * «Salva come icona…» su un gruppo: il gruppo diventa un'icona composta del progetto e, al suo
 * posto, resta un livello immagine che la richiama. I testi scelti diventano parametri, con il
 * valore di adesso nel richiamo
 */
export default function SaveGroupIcon({
  group,
  template,
  side,
  onDone
}: {
  group: GroupLayer
  template: Template
  side: Side
  onDone(next: Template, selection: string[]): void
}): React.JSX.Element | null {
  const { t } = useI18n()
  const save = useContext(SaveVariableContext)
  const inIcon = useContext(IconEditorContext)
  const [open, setOpen] = useState(false)
  const texts = groupTexts(group)
  const [params, setParams] = useState<string[]>(() => texts.map((x) => x.name))
  const [name, setName, error] = useVariableName()
  if (!save || inIcon) return null
  // {nome} nei testi del template vorrebbe dire il livello, non l'icona
  const layerName = walkLayers([...template.front, ...template.back]).some((l) => l.name === name)
  const problem = error ?? (layerName ? t('iconLayers.layerName', { name }) : null)
  const ready = !!name && !problem
  const create = (): void => {
    if (!ready) return
    const chosen = texts.filter((x) => params.includes(x.name))
    const v: ImageVariable = {
      type: 'image',
      src: '',
      layers: groupToIcon(
        group,
        chosen.map((x) => x.name)
      ),
      ...(chosen.length ? { params: chosen.map((x) => x.name) } : {})
    }
    save(name, v)
    const image = iconImageLayer(
      group,
      iconCall(
        name,
        chosen.map((x) => ({ name: x.name, value: x.text }))
      )
    )
    const swap = (layers: Layer[]): Layer[] =>
      layers.map((l) =>
        l.id === group.id ? image : l.type === 'group' ? { ...l, children: swap(l.children) } : l
      )
    if (!findLayer(template[side], group.id)) return
    onDone({ ...template, [side]: swap(template[side]) }, [image.id])
    setOpen(false)
  }
  return (
    <>
      <div className="field">
        <span className="field-label" />
        <span className="field-control">
          <button type="button" title={t('iconLayers.fromGroupHint')} onClick={() => setOpen(true)}>
            {t('iconLayers.fromGroup')}
          </button>
        </span>
      </div>
      {open && (
        <Dialog title={t('iconLayers.fromGroup')} onClose={() => setOpen(false)}>
          <p className="muted small">{t('iconLayers.fromGroupText')}</p>
          <label className="field">
            <span className="field-label">{t('variable.name')}</span>
            <span className="field-control">
              <input
                type="text"
                value={name}
                autoFocus
                onChange={(e) => setName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && create()}
              />
            </span>
          </label>
          {problem && <p className="field-error">{problem}</p>}
          {texts.length > 0 && (
            <div className="field">
              <span className="field-label">{t('variable.params')}</span>
              <span className="field-control icon-params">
                {texts.map((x) => (
                  <label key={x.name} className="check">
                    <input
                      type="checkbox"
                      checked={params.includes(x.name)}
                      onChange={(e) =>
                        setParams((p) =>
                          e.target.checked ? [...p, x.name] : p.filter((y) => y !== x.name)
                        )
                      }
                    />
                    {x.name} <span className="muted">({x.text})</span>
                  </label>
                ))}
              </span>
            </div>
          )}
          <div className="dialog-buttons">
            <button onClick={() => setOpen(false)}>{t('format.cancel')}</button>
            <button className="primary" disabled={!ready} onClick={create}>
              {t('iconLayers.fromGroupOk')}
            </button>
          </div>
        </Dialog>
      )}
    </>
  )
}
