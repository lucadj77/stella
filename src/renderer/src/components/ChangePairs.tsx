import { useMemo } from 'react'
import { bindRow } from '../../../shared/model/bind'
import { systemOfSet } from '../../../shared/model/system'
import type { Layer } from '../../../shared/model/template'
import type { CardPair } from '../../../shared/model/versionChanges'
import type { ProjectVersion } from '../../../shared/project'
import { useI18n } from '../i18n/context'
import { StylesContext, useBindContext, VariablesContext } from '../render/assets'
import CardSvg from '../render/CardSvg'

/** Quante coppie si disegnano: oltre, si dice quante ne restano */
const MOST = 40
/** Il lato lungo di una carta nel confronto, in pixel */
const SIDE = 250

/** I livelli con questi nomi, anche dentro i gruppi */
function named(layers: Layer[], names: Set<string>, out: Layer[] = []): Layer[] {
  for (const l of layers) {
    if (names.has(l.name)) out.push(l)
    else if (l.type === 'group') named(l.children, names, out)
  }
  return out
}

/** Una carta di una versione del progetto, con i livelli da notare contornati */
function VersionCard({
  version,
  set: setName,
  row,
  marks
}: {
  version: ProjectVersion
  set: string
  row: number
  marks: string[]
}): React.JSX.Element | null {
  const ctx = useBindContext()
  const styles = version.file.styles
  const variables = version.file.variables
  const bound = useMemo(() => {
    const set = version.sets.find((s) => s.name === setName)
    const tpl = set && version.templates.find((t) => t.name === set.template)
    const data = set?.data
    if (!set || !tpl || !data?.rows[row - 1]) return null
    return bindRow(data.headers, data.rows[row - 1], tpl, version.templates, {
      ...ctx,
      styles: styles ?? {},
      variables: variables ?? {},
      system: { ...systemOfSet(version.file, set), number: row }
    }).template
  }, [version, setName, row, ctx, styles, variables])
  if (!bound) return null
  const scale = SIDE / Math.max(bound.width, bound.height, 1)
  const boxes = marks.length ? named(bound.front, new Set(marks)) : []
  return (
    <StylesContext.Provider value={styles ?? {}}>
      <VariablesContext.Provider value={variables ?? {}}>
        <span
          className="pair-card"
          style={{ width: bound.width * scale, height: bound.height * scale }}
        >
          <CardSvg template={bound} scale={scale} guides={false} />
          {boxes.map((l) => (
            <span
              key={l.id}
              className="pair-mark"
              style={{
                left: l.x * scale,
                top: l.y * scale,
                width: l.w * scale,
                height: l.h * scale,
                transform: l.rotation ? `rotate(${l.rotation}deg)` : undefined
              }}
            />
          ))}
        </span>
      </VariablesContext.Provider>
    </StylesContext.Provider>
  )
}

/**
 * Le carte cambiate, com'erano e come sono, una accanto all'altra: i livelli dei campi cambiati
 * sono contornati, e sotto c'è scritto che cosa è cambiato
 */
export default function ChangePairs({
  pairs,
  before,
  now
}: {
  pairs: CardPair[]
  before: ProjectVersion
  now: ProjectVersion
}): React.JSX.Element {
  const { t } = useI18n()
  const shown = pairs.slice(0, MOST)
  const empty = (x: string): string => (x === '' ? t('changes.empty') : x)
  return (
    <div className="pairs-list" data-changes="pairs">
      {shown.map((p, i) => (
        <section key={i} className="pair" data-pair={p.kind}>
          <h4>
            {p.kind === 'template'
              ? t('changes.pair.template', { template: p.template ?? '', set: p.set })
              : `${p.set} · ${p.name}`}{' '}
            <span className={`pair-tag pair-tag-${p.kind}`}>{t(`changes.pair.${p.kind}`)}</span>
          </h4>
          <div className="pair-cards">
            <figure>
              <figcaption>{t('changes.before')}</figcaption>
              {p.before ? (
                <VersionCard version={before} set={p.set} row={p.before} marks={p.layers} />
              ) : (
                <span className="pair-none">{t('changes.notThere')}</span>
              )}
            </figure>
            <span className="pair-arrow">→</span>
            <figure>
              <figcaption>{t('changes.now')}</figcaption>
              {p.after ? (
                <VersionCard version={now} set={p.set} row={p.after} marks={p.layers} />
              ) : (
                <span className="pair-none">{t('changes.notThere')}</span>
              )}
            </figure>
            {!!p.fields?.length && (
              <ul className="pair-fields">
                {p.fields.map((f) => (
                  <li key={f.column}>
                    <strong>{f.column}</strong>: <del>{empty(f.from)}</del> →{' '}
                    <ins>{empty(f.to)}</ins>
                  </li>
                ))}
              </ul>
            )}
            {p.kind === 'template' && !!p.layers.length && (
              <ul className="pair-fields">
                <li>{t('changes.pair.layers', { layers: p.layers.join(', ') })}</li>
              </ul>
            )}
          </div>
        </section>
      ))}
      {pairs.length > shown.length && (
        <p className="muted small">{t('changes.more', { n: pairs.length - shown.length })}</p>
      )}
    </div>
  )
}
