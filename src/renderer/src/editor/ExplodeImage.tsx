import { useContext, useState } from 'react'
import { resolveAsset } from '../../../shared/model/assets'
import { parseHex, parseRgbFunction, type Rgba } from '../../../shared/model/colorMath'
import { findLayer } from '../../../shared/model/edit'
import { walkLayers } from '../../../shared/model/normalize'
import {
  explodeImage,
  MAX_SHAPES,
  type SvgRefusal,
  type SvgWarning
} from '../../../shared/model/svgShapes'
import type { ImageLayer, Layer, Side, Template } from '../../../shared/model/template'
import { imageVariable } from '../../../shared/model/variables'
import { useI18n } from '../i18n/context'
import type { MessageKey } from '../i18n/en'
import { AssetsContext, assetUrl, VariablesContext } from '../render/assets'
import { Dialog } from './dialogs'

/** Un colore CSS qualsiasi (nomi, hsl…) letto dal browser */
function cssColor(text: string): Rgba | null {
  const ctx = document.createElement('canvas').getContext('2d')
  if (!ctx) return null
  // due colori diversi di partenza: se il valore non vale, resta quello di prima
  ctx.fillStyle = '#010203'
  ctx.fillStyle = text
  const a = String(ctx.fillStyle)
  ctx.fillStyle = '#040506'
  ctx.fillStyle = text
  if (String(ctx.fillStyle) !== a) return null
  return parseHex(a) ?? parseRgbFunction(a)
}

/** Il file SVG dietro il livello: il nome scritto o quello di una variabile immagine semplice */
function svgFile(l: ImageLayer, assets: string[], vars: ReturnType<typeof useVars>): string | null {
  const v = imageVariable(l.src, vars)
  if (v?.layers) return null
  const res = resolveAsset(v?.src || l.src, assets)
  if (!res.ok) return null
  return res.path
    .toLowerCase()
    .replace(/[?#].*$/, '')
    .endsWith('.svg')
    ? res.path
    : null
}

/** Le carte cambiano l'immagine: una formula, o una colonna del foglio con qualcosa scritto */
function varies(l: ImageLayer, sheets: { headers: string[]; rows: string[][] }[]): boolean {
  if (l.source.kind === 'formula') return true
  if (l.source.kind !== 'column') return false
  const column = l.source.column ?? l.name
  return sheets.some((s) => {
    const i = s.headers.indexOf(column)
    return i >= 0 && s.rows.some((r) => !!r[i]?.trim())
  })
}

const useVars = (): React.ContextType<typeof VariablesContext> => useContext(VariablesContext)

type Outcome =
  | { kind: 'refused'; reason: SvgRefusal | 'unreadable'; count?: number }
  | { kind: 'warned'; count: number; warnings: SvgWarning[]; next: Template; id: string }

/**
 * «Scomponi in forme…» su un livello immagine SVG: il disegno diventa un gruppo di livelli forma
 * al posto del livello, nello stesso punto della carta (model/svgShapes.ts)
 */
export default function ExplodeImage({
  layer,
  template,
  side,
  sheets,
  onDone
}: {
  layer: ImageLayer
  template: Template
  side: Side
  /** I fogli dei set che usano il template: dicono se le carte scelgono un'altra immagine */
  sheets: { headers: string[]; rows: string[][] }[]
  onDone(next: Template, selection: string[]): void
}): React.JSX.Element | null {
  const { t } = useI18n()
  const assets = useContext(AssetsContext)
  const vars = useVars()
  const [busy, setBusy] = useState(false)
  const [outcome, setOutcome] = useState<Outcome | null>(null)
  const file = svgFile(layer, assets, vars)
  if (!file && !outcome) return null

  const run = async (): Promise<void> => {
    if (!file) return
    setBusy(true)
    let text: string
    try {
      const res = await fetch(assetUrl(file))
      if (!res.ok) throw new Error(String(res.status))
      text = await res.text()
    } catch {
      setBusy(false)
      setOutcome({ kind: 'refused', reason: 'unreadable' })
      return
    }
    setBusy(false)
    const taken = new Set(walkLayers([...template.front, ...template.back]).map((l) => l.name))
    const r = explodeImage(layer, text, {
      taken,
      shapeName: t('explode.shape'),
      clipName: t('explode.clip'),
      varies: varies(layer, sheets),
      parseColor: cssColor
    })
    if (!r.ok) {
      setOutcome({ kind: 'refused', reason: r.reason, count: r.count })
      return
    }
    const swap = (layers: Layer[]): Layer[] =>
      layers.map((l) =>
        l.id === layer.id ? r.group : l.type === 'group' ? { ...l, children: swap(l.children) } : l
      )
    if (!findLayer(template[side], layer.id)) return
    const next = { ...template, [side]: swap(template[side]) }
    // con delle approssimazioni si chiede prima: il livello sparisce e con lui questa finestra
    if (r.warnings.length)
      setOutcome({ kind: 'warned', count: r.shapes, warnings: r.warnings, next, id: r.group.id })
    else onDone(next, [r.group.id])
  }

  return (
    <>
      {file && (
        <div className="field">
          <span className="field-label" />
          <span className="field-control">
            <button type="button" title={t('explode.hint')} disabled={busy} onClick={run}>
              {busy ? t('explode.reading') : t('explode.button')}
            </button>
          </span>
        </div>
      )}
      {outcome && (
        <Dialog title={t('explode.title')} onClose={() => setOutcome(null)}>
          {outcome.kind === 'refused' ? (
            <>
              <p>{t('explode.refused')}</p>
              <p className="field-error">
                {t(`explode.reason.${outcome.reason}` as MessageKey, {
                  count: String(outcome.count ?? 0),
                  max: String(MAX_SHAPES)
                })}
              </p>
            </>
          ) : (
            <>
              <p>{t('explode.done', { count: String(outcome.count) })}</p>
              <ul>
                {outcome.warnings.map((w) => (
                  <li key={w}>{t(`explode.warn.${w}` as MessageKey)}</li>
                ))}
              </ul>
              <p className="muted small">{t('explode.undo')}</p>
            </>
          )}
          <div className="dialog-buttons">
            {outcome.kind === 'warned' ? (
              <>
                <button onClick={() => setOutcome(null)}>{t('format.cancel')}</button>
                <button
                  className="primary"
                  autoFocus
                  onClick={() => {
                    setOutcome(null)
                    onDone(outcome.next, [outcome.id])
                  }}
                >
                  {t('explode.title')}
                </button>
              </>
            ) : (
              <button className="primary" autoFocus onClick={() => setOutcome(null)}>
                {t('dialog.ok')}
              </button>
            )}
          </div>
        </Dialog>
      )}
    </>
  )
}
