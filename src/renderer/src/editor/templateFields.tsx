import { useState } from 'react'
import {
  DIE_TYPES,
  dieHeight,
  diePresets,
  dieRatio,
  type DieType
} from '../../../shared/model/dice'
import { KIND_PRESETS, type KindPreset } from '../../../shared/model/kinds'
import { STARTERS, type StarterKey } from '../../../shared/model/starters'
import { COMPONENT_KINDS, type CardShape, type ComponentKind } from '../../../shared/model/template'
import { UNIT_LABEL, formatLength, fromUnit, toUnit } from '../../../shared/model/units'
import { DieIcon, KindIcon } from '../export/exportIcons'
import { useI18n } from '../i18n/context'
import type { MessageKey } from '../i18n/en'
import { useLengthUnit } from '../units'
import type { NewTemplate } from './dialogs'
import { RatioLock } from './fields'
import { useRatioLock } from './ratioLock'
import StarterThumb from './StarterThumb'

/** Le scelte di un template nuovo: tipo, dado, formato, misure, disposizione di partenza */
export interface TemplateFields {
  /** I campi, da mettere in una finestra */
  node: React.JSX.Element
  /** Le misure sono valide */
  valid: boolean
  /** Il template da creare con quel nome */
  value(name: string): NewTemplate
  /** Tipo di componente scelto */
  kind: ComponentKind
}

/**
 * Stato e campi di un template nuovo, usati dalla finestra «Nuovo template» e da «Nuovo
 * componente». `classic`: si parte dalla prima disposizione del tipo invece che da vuoto
 */
export function useTemplateFields(
  classic = false,
  /** Niente scelta della disposizione: i livelli vengono da altro (le colonne di un foglio) */
  noStarter = false,
  /** I tipi tra cui scegliere; con uno solo la scelta del tipo non si mostra */
  kinds: readonly ComponentKind[] = COMPONENT_KINDS
): TemplateFields {
  const { t, lang } = useI18n()
  const unit = useLengthUnit()
  const [kind, setKind] = useState<ComponentKind>(kinds[0])
  // i campi sono nell'unità scelta, le misure del template in mm
  const [width, setWidth] = useState(() => String(toUnit(KIND_PRESETS[kinds[0]][0].width, unit)))
  const [height, setHeight] = useState(() => String(toUnit(KIND_PRESETS[kinds[0]][0].height, unit)))
  const [shape, setShape] = useState<CardShape | undefined>(undefined)
  const [die, setDie] = useState<DieType>('d6')
  // «Nuovo template» parte da vuoto; «Nuovo componente» dalla disposizione classica del tipo
  const firstStarter = (k: ComponentKind): StarterKey | null =>
    classic ? (STARTERS[k][0] ?? null) : null
  const [starter, setStarter] = useState<StarterKey | null>(() => firstStarter(kinds[0]))
  const starters = STARTERS[kind]
  const wu = Number(width.replace(',', '.'))
  const hu = Number(height.replace(',', '.'))
  const w = Math.round(fromUnit(wu, unit) * 100) / 100
  const h = Math.round(fromUnit(hu, unit) * 100) / 100
  const [locked, setLocked] = useRatioLock('template')
  /** Con il lucchetto chiuso l'altra misura segue in proporzione */
  const follow = (
    text: string,
    from: number,
    other: number,
    setOther: (s: string) => void
  ): void => {
    const v = Number(text.replace(',', '.'))
    if (locked && v > 0 && from > 0 && other > 0)
      setOther(String(Math.round(((v * other) / from) * 1000) / 1000))
  }
  const presets = kind === 'die' ? diePresets(die) : KIND_PRESETS[kind]
  // triangoli, pentagoni e quadrati hanno la proporzione fissa: l'altezza segue la larghezza
  const fixed = kind === 'die' ? dieRatio(die) : null
  const near = (a: number, b: number): boolean => Math.abs(a - b) < 0.05
  const preset =
    presets.find((p) => near(p.width, w) && near(p.height, h) && p.shape === shape)?.key ?? 'custom'
  const applyPreset = (p: KindPreset): void => {
    setWidth(String(toUnit(p.width, unit)))
    setHeight(String(toUnit(p.height, unit)))
    setShape(p.shape)
  }
  const value = (name: string): NewTemplate =>
    kind === 'die'
      ? { name, width: w, height: dieHeight(die, w, h), kind, die }
      : {
          name,
          width: w,
          height: h,
          kind,
          ...(shape ? { shape } : {}),
          ...(starter && !noStarter ? { starter } : {})
        }
  const node = (
    <>
      {kinds.length > 1 && (
        <div className="kind-choice" role="radiogroup" aria-label={t('newTemplate.kind')}>
          <span className="kind-choice-label">{t('newTemplate.kind')}</span>
          <div className="kind-choice-buttons">
            {kinds.map((k) => (
              <button
                key={k}
                type="button"
                role="radio"
                aria-checked={kind === k}
                className={kind === k ? 'active' : ''}
                title={t(`kind.${k}.hint`)}
                onClick={() => {
                  setKind(k)
                  setStarter(firstStarter(k))
                  applyPreset(k === 'die' ? diePresets(die)[0] : KIND_PRESETS[k][0])
                }}
              >
                <KindIcon kind={k} size={22} />
                {t(`kind.${k}`)}
              </button>
            ))}
          </div>
          <p className="muted kind-choice-hint">{t(`kind.${kind}.hint`)}</p>
        </div>
      )}
      {kind === 'die' && (
        <div className="kind-choice die-choice" role="radiogroup" aria-label={t('prop.die')}>
          <span className="kind-choice-label">{t('prop.die')}</span>
          <div className="kind-choice-buttons">
            {DIE_TYPES.map((d) => (
              <button
                key={d}
                type="button"
                role="radio"
                aria-checked={die === d}
                className={die === d ? 'active' : ''}
                title={t(`die.${d}.hint`)}
                onClick={() => {
                  setDie(d)
                  applyPreset(diePresets(d)[0])
                }}
              >
                <DieIcon die={d} size={22} />
                <span className="die-choice-name">{d}</span>
                <span className="die-choice-faces">{t(`die.${d}.faces`)}</span>
              </button>
            ))}
          </div>
          <p className="muted kind-choice-hint">{t(`die.${die}.hint`)}</p>
        </div>
      )}
      <label>
        {t('newTemplate.format')}
        <select
          value={preset}
          onChange={(e) => {
            const p = presets.find((x) => x.key === e.target.value)
            if (p) applyPreset(p)
          }}
        >
          {presets.map((p) => (
            <option key={p.key} value={p.key}>
              {t(`format.${p.key}` as MessageKey)} · {toUnit(p.width, unit).toLocaleString(lang)}×
              {formatLength(p.height, unit, lang)}
            </option>
          ))}
          <option value="custom">{t('format.custom')}</option>
        </select>
      </label>
      <div className="dialog-row">
        <label>
          {t('prop.width')}
          <input
            className="num"
            value={width}
            onChange={(e) => {
              setWidth(e.target.value)
              const v = Number(e.target.value.replace(',', '.'))
              if (fixed !== null) {
                if (v > 0) setHeight(String(toUnit(dieHeight(die, fromUnit(v, unit), 0), unit)))
              } else follow(e.target.value, wu, hu, setHeight)
            }}
          />{' '}
          {UNIT_LABEL[unit]}
        </label>
        <RatioLock
          locked={fixed !== null || locked}
          onChange={(v) => fixed === null && setLocked(v)}
        />
        <label>
          {t('prop.height')}
          <input
            className="num"
            readOnly={fixed !== null}
            title={fixed !== null ? t('die.fixedRatio') : undefined}
            value={height}
            onChange={(e) => {
              setHeight(e.target.value)
              follow(e.target.value, hu, wu, setWidth)
            }}
          />{' '}
          {UNIT_LABEL[unit]}
        </label>
      </div>
      {starters.length > 0 && !noStarter && (
        <div
          className="kind-choice starter-choice"
          role="radiogroup"
          aria-label={t('starter.label')}
        >
          <span className="kind-choice-label">{t('starter.label')}</span>
          <div className="kind-choice-buttons">
            {[null, ...starters].map((k) => (
              <button
                key={k ?? 'empty'}
                type="button"
                role="radio"
                aria-checked={starter === k}
                className={starter === k ? 'active' : ''}
                onClick={() => setStarter(k)}
              >
                <StarterThumb starter={k} w={w} h={h} shape={shape} />
                {t(k ? (`starter.${k}` as MessageKey) : 'starter.empty')}
              </button>
            ))}
          </div>
        </div>
      )}
    </>
  )
  return { node, valid: w >= 5 && h >= 5, value, kind }
}
