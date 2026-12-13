import { useEffect, useRef, useState } from 'react'
import { BUILTIN_SHAPES, serializeAttrs, type Attrs } from '../../../shared/model/markup'
import { useI18n } from '../i18n/context'
import MarkupText from '../render/MarkupText'
import AssetPicker from './AssetPicker'
import { Dots, Row, SaveAsVariable, ShapeGlyph } from './WritingCreate'

// Formattare il testo scelto dal pannello di scrittura, con le scelte più usate a vista: colore,
// peso, contorno, misura e sfondo. Come la nuova icona, il riquadro sta dentro il pannello e
// l'anteprima della carta resta visibile; «Altro…» apre la finestra Formatta completa.

const WEIGHTS = [400, 600, 700, 800, 900]
/** Spessori del contorno, in % della dimensione del testo */
const STROKES = [
  ['4%', 'write.format.thin'],
  ['8%', 'write.format.medium'],
  ['12%', 'write.format.thick']
] as const
const SIZES = ['80%', '100%', '125%', '150%']

interface Props {
  initial: Attrs
  sample: string
  /** Il testo scelto con il suo markup, senza la formattazione che si sta cambiando */
  markup: string
  /** Campi della carta, che nella variabile diventano parametri */
  fields: string[]
  /** Si apre già con «Salva come variabile» */
  saveFirst?: boolean
  /** Variabile creata: il richiamo prende il posto del testo scelto */
  onSaved(call: string): void
  onApply(attrs: Attrs): void
  /** Apre la finestra completa, partendo da quello che si è scelto qui */
  onMore(attrs: Attrs): void
  onCancel(): void
}

export default function WritingFormat({
  initial,
  sample,
  markup,
  fields,
  saveFirst,
  onSaved,
  onApply,
  onMore,
  onCancel
}: Props): React.JSX.Element {
  const { t } = useI18n()
  const [a, setA] = useState<Attrs>(initial)
  const [pickingBg, setPickingBg] = useState(false)
  const [saving, setSaving] = useState(!!saveFirst)
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    box.current?.querySelector<HTMLElement>('button.primary')?.focus()
  }, [])
  const set = (patch: Partial<Attrs>): void =>
    setA((x) => {
      const next = { ...x, ...patch }
      for (const k of Object.keys(patch) as (keyof Attrs)[])
        if (next[k] === undefined || next[k] === null) delete next[k]
      return next
    })
  const bgIsShape = !a.bg || (BUILTIN_SHAPES as readonly string[]).includes(a.bg)
  const strokeWidth = a.stroke ? String(a.stroke.width) : '8%'
  const shown = sample.replace(/[[\]{}\\]/g, '').trim() || 'Aa'
  const attrs = serializeAttrs(a)

  return (
    <div
      className="write-create"
      ref={box}
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          e.stopPropagation()
          onCancel()
        }
      }}
    >
      <h4>{saving ? t('write.create.textTitle') : t('write.format.title')}</h4>
      <div className="write-create-body">
        <div
          className="write-create-preview text format"
          style={{ fontSize: shown.length > 6 ? 20 : 40 }}
        >
          <MarkupText
            text={attrs ? `[${shown}]{${attrs}}` : shown}
            unit={12}
            ratio={1}
            paragraphSpacing={0}
          />
        </div>
        <div className="write-create-fields">
          <Row label={t('write.create.color')}>
            <Dots
              value={a.color}
              none={t('write.format.textDefault')}
              onChange={(color) => set({ color })}
            />
          </Row>
          <Row label={t('write.format.weight')}>
            <span className="write-shapes">
              {WEIGHTS.map((w) => (
                <button
                  key={w}
                  type="button"
                  className={'write-size' + ((a.weight ?? 400) === w ? ' on' : '')}
                  style={{ fontWeight: w }}
                  title={String(w)}
                  aria-pressed={(a.weight ?? 400) === w}
                  onClick={() => set({ weight: w === 400 ? undefined : w })}
                >
                  Aa
                </button>
              ))}
            </span>
          </Row>
          <Row label={t('write.format.stroke')}>
            <Dots
              value={a.stroke?.color}
              none={t('write.format.noStroke')}
              onChange={(color) =>
                set({ stroke: color ? { color, width: strokeWidth } : undefined })
              }
            />
          </Row>
          {a.stroke && (
            <Row label={t('write.format.strokeWidth')}>
              <span className="write-shapes">
                {STROKES.map(([w, label]) => (
                  <button
                    key={w}
                    type="button"
                    className={'write-size' + (strokeWidth === w ? ' on' : '')}
                    aria-pressed={strokeWidth === w}
                    onClick={() => set({ stroke: { color: a.stroke!.color, width: w } })}
                  >
                    {t(label)}
                  </button>
                ))}
              </span>
            </Row>
          )}
          <Row label={t('write.create.size')}>
            <span className="write-shapes">
              {SIZES.map((s) => (
                <button
                  key={s}
                  type="button"
                  className={'write-size' + ((a.size ?? '100%') === s ? ' on' : '')}
                  aria-pressed={(a.size ?? '100%') === s}
                  onClick={() => set({ size: s === '100%' ? undefined : s })}
                >
                  {s}
                </button>
              ))}
            </span>
          </Row>
          <Row label={t('write.create.background')}>
            <span className="write-shapes">
              {(['', ...BUILTIN_SHAPES] as const).map((s) => (
                <button
                  key={s || 'none'}
                  type="button"
                  className={'write-shape' + ((a.bg ?? '') === s ? ' on' : '')}
                  title={s ? t(`write.shape.${s}`) : t('write.create.noBackground')}
                  aria-label={s ? t(`write.shape.${s}`) : t('write.create.noBackground')}
                  aria-pressed={(a.bg ?? '') === s}
                  onClick={() => set({ bg: s || undefined })}
                >
                  <ShapeGlyph shape={s} />
                </button>
              ))}
              <button
                type="button"
                className={'write-shape' + (bgIsShape ? '' : ' on')}
                title={t('write.create.backgroundImageHint')}
                aria-pressed={!bgIsShape}
                onClick={() => setPickingBg(true)}
              >
                {bgIsShape ? t('write.create.backgroundImage') : a.bg}
              </button>
            </span>
          </Row>
          {a.bg && (
            <Row label={t('write.create.backgroundColor')}>
              <Dots
                value={a.bgColor}
                none={t('write.format.bgDefault')}
                onChange={(bgColor) => set({ bgColor })}
              />
            </Row>
          )}
        </div>
      </div>
      {saving ? (
        <SaveAsVariable
          key={attrs}
          text={attrs ? `[${markup}]{${attrs}}` : markup}
          fields={fields}
          onCancel={() => (saveFirst ? onCancel() : setSaving(false))}
          onDone={onSaved}
        />
      ) : (
        <div className="write-create-actions">
          <button type="button" className="write-create-more-btn" onClick={() => onMore(a)}>
            {t('write.format.more')}
          </button>
          <span className="spacer" />
          <button type="button" onClick={onCancel}>
            {t('write.create.cancel')}
          </button>
          <button
            type="button"
            disabled={!markup}
            title={markup ? undefined : t('write.saveTextHint')}
            onClick={() => setSaving(true)}
          >
            {t('write.format.saveVariable')}
          </button>
          <button type="button" className="primary" onClick={() => onApply(a)}>
            {t('format.apply')}
          </button>
        </div>
      )}
      {pickingBg && (
        <AssetPicker
          extras
          value={a.bg ?? ''}
          onPick={(bg) => set({ bg })}
          onClose={() => setPickingBg(false)}
        />
      )}
    </div>
  )
}
