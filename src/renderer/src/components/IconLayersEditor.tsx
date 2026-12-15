import { useEffect, useMemo, useRef, useState } from 'react'
import { iconLayersOf, iconTemplate } from '../../../shared/model/iconLayers'
import type { Template } from '../../../shared/model/template'
import type { IconLayers } from '../../../shared/model/variables'
import type { LoadedSet } from '../../../shared/project'
import TemplateEditor from '../editor/TemplateEditor'
import { IconEditorContext } from '../editor/iconEditor'
import { useI18n } from '../i18n/context'

/**
 * I livelli di un'icona composta, nell'editor dei template, a tutto schermo. I parametri sono le
 * colonne di un set finto con una riga: i valori di prova. Annulla torna ai livelli di prima
 */
export default function IconLayersEditor({
  name,
  icon,
  params,
  tries,
  onSave,
  onClose
}: {
  name: string
  icon: IconLayers
  params: string[]
  tries: Record<string, string>
  onSave(icon: IconLayers): void
  onClose(): void
}): React.JSX.Element {
  const { t } = useI18n()
  // i livelli si leggono una volta: l'editor li riconosce dagli id, che restano gli stessi
  const [tpl, setTpl] = useState<Template>(() => iconTemplate(name || 'icon', icon, params))
  const past = useRef<Template[]>([])
  const future = useRef<Template[]>([])
  // il set cambia solo con i parametri e i valori di prova: la tela non si ridisegna a ogni livello
  const paramKey = params.join('\n')
  const triesKey = JSON.stringify(params.map((p) => tries[p] ?? ''))
  const sample = t('iconLayers.sample')
  const sets = useMemo<LoadedSet[]>(() => {
    const headers = paramKey ? paramKey.split('\n') : []
    return [
      {
        name: sample,
        template: name || 'icon',
        data: { name: sample, headers, rows: [JSON.parse(triesKey) as string[]] }
      }
    ]
  }, [paramKey, triesKey, sample, name])
  const change = (next: Template): void => {
    past.current.push(tpl)
    future.current = []
    setTpl(next)
  }
  // ⌘Z qui annulla i passi dell'editor dell'icona, non quelli del progetto
  useEffect(() => {
    const onKey = (e: KeyboardEvent): void => {
      if (!(e.metaKey || e.ctrlKey) || e.altKey) return
      const k = e.key.toLowerCase()
      if (k !== 'z' && k !== 'y') return
      const target = e.target as HTMLElement
      if (target.closest('input, textarea, select, [contenteditable="true"]')) return
      e.preventDefault()
      e.stopPropagation()
      const redo = k === 'y' || e.shiftKey
      const from = redo ? future.current : past.current
      const to = redo ? past.current : future.current
      const prev = from.pop()
      if (!prev) return
      setTpl((cur) => {
        to.push(cur)
        return prev
      })
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [])
  return (
    <div className="icon-layers" role="dialog" aria-modal="true">
      <div className="icon-layers-bar">
        <strong>{t('iconLayers.title', { name: name || '…' })}</strong>
        <span className="icon-layers-hint">
          {params.length
            ? t('iconLayers.paramsHint', { params: params.join(', ') })
            : t('iconLayers.noParams')}
        </span>
        <span className="icon-layers-end">
          <button type="button" onClick={onClose}>
            {t('format.cancel')}
          </button>
          <button type="button" className="primary" onClick={() => onSave(iconLayersOf(tpl))}>
            {t('iconLayers.save')}
          </button>
        </span>
      </div>
      <div className="icon-layers-body">
        <IconEditorContext.Provider value={true}>
          <TemplateEditor
            template={tpl}
            sets={sets}
            initialPreview={params.length ? { set: 0, row: 0 } : null}
            onChange={change}
          />
        </IconEditorContext.Provider>
      </div>
    </div>
  )
}
