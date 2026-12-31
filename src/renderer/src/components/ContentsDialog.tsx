// Le scelte del blocco «Contenuto della scatola»: quali set, in che ordine e con che parole,
// elenco o figure, quanto è largo e se il testo gli scorre accanto.
import { useMemo, useState } from 'react'
import type { LoadedSet } from '../../../shared/project'
import {
  PICTURES_AUTO,
  PICTURE_HEIGHT,
  PICTURE_SIZE,
  boxContents,
  parseContents,
  type ContentsOptions
} from '../../../shared/model/boxContents'
import type { Template } from '../../../shared/model/template'
import { Dialog } from '../editor/dialogs'
import { useI18n } from '../i18n/context'

interface Line {
  set: string
  count: number
  kind: string
  rows: number
  shown: boolean
  label: string
  picture: number
}

export default function ContentsDialog({
  initial,
  sets,
  templates,
  onSave,
  onClose
}: {
  initial: ContentsOptions
  sets: LoadedSet[]
  templates: Template[]
  onSave(options: ContentsOptions): void
  onClose(): void
}): React.JSX.Element {
  const { t } = useI18n()
  /** Le voci come sarebbero senza nascondere nulla, nell'ordine scelto */
  const all = useMemo(
    () => boxContents(sets, templates, { ...parseContents([]).options, order: initial.order }),
    [sets, templates, initial.order]
  )
  const [lines, setLines] = useState<Line[]>(() =>
    all.map((e) => ({
      set: e.set,
      count: e.count,
      kind: e.kind,
      rows: sets.find((s) => s.name === e.set)?.data?.rows.length ?? 1,
      shown: !initial.hide.includes(e.set),
      label: initial.labels[e.set] ?? '',
      picture: initial.picture[e.set] ?? 1
    }))
  )
  const [pictures, setPictures] = useState(initial.pictures !== 0)
  const [size, setSize] = useState(initial.pictures > 0 ? String(initial.pictures) : '')
  const [same, setSame] = useState(initial.same)
  const [sizes, setSizes] = useState(initial.sizes)
  const [width, setWidth] = useState(initial.width ? String(Math.round(initial.width * 100)) : '')
  const [wrap, setWrap] = useState(initial.wrap ?? '')

  const edit = (i: number, c: Partial<Line>): void =>
    setLines((l) => l.map((x, k) => (k === i ? { ...x, ...c } : x)))
  const move = (i: number, by: number): void =>
    setLines((l) => {
      const j = i + by
      if (j < 0 || j >= l.length) return l
      const next = [...l]
      ;[next[i], next[j]] = [next[j], next[i]]
      return next
    })
  /** «carte Personaggi»: il tipo davanti al nome, dove il testo non è ancora stato scritto */
  const addKinds = (): void =>
    setLines((l) =>
      l.map((x) =>
        x.label.trim()
          ? x
          : {
              ...x,
              // un set di facce è un dado: «1 dado», non «6 facce»
              label: `${t(
                x.kind === 'die'
                  ? x.count === 1
                    ? 'docContents.die.one'
                    : 'docContents.die.many'
                  : (`kind.${x.kind}.${x.count === 1 ? 'one' : 'many'}` as 'kind.card.one')
              )} ${x.set}`
            }
      )
    )

  const save = (): void => {
    const names = lines.map((l) => l.set)
    const natural =
      all.length === names.length && sets.filter((s) => names.includes(s.name)).map((s) => s.name)
    const n = Number(size.replace(',', '.'))
    const w = Number(width.replace(',', '.'))
    onSave({
      hide: lines.filter((l) => !l.shown).map((l) => l.set),
      labels: Object.fromEntries(
        lines.filter((l) => l.label.trim()).map((l) => [l.set, l.label.trim()])
      ),
      sizes,
      pictures: !pictures ? 0 : n >= 8 ? Math.min(180, n) : PICTURES_AUTO,
      same: pictures && same,
      picture: pictures
        ? Object.fromEntries(lines.filter((l) => l.picture > 1).map((l) => [l.set, l.picture]))
        : initial.picture,
      // l'ordine si scrive solo se non è quello del progetto
      order: natural && natural.every((s, i) => s === names[i]) ? [] : names,
      width: w >= 10 && w < 100 ? w / 100 : null,
      wrap: wrap === 'left' || wrap === 'right' ? wrap : null
    })
  }

  return (
    <Dialog title={t('docContents.title')} onClose={onClose}>
      <div className="dialog-form contents-dialog">
        {!lines.length && <p className="muted">{t('docContents.empty')}</p>}
        {lines.length > 0 && (
          <>
            <p className="muted small">{t('docContents.linesHint')}</p>
            <div className="contents-lines">
              {lines.map((l, i) => (
                <div
                  key={l.set}
                  className={l.shown ? 'contents-line' : 'contents-line off'}
                  data-set={l.set}
                >
                  <button
                    title={t('docContents.up')}
                    disabled={i === 0}
                    onClick={() => move(i, -1)}
                  >
                    ↑
                  </button>
                  <button
                    title={t('docContents.down')}
                    disabled={i === lines.length - 1}
                    onClick={() => move(i, 1)}
                  >
                    ↓
                  </button>
                  <input
                    type="checkbox"
                    title={t('docContents.show')}
                    checked={l.shown}
                    onChange={(e) => edit(i, { shown: e.target.checked })}
                  />
                  <span className="contents-count">{l.count}</span>
                  <input
                    className="contents-label"
                    value={l.label}
                    placeholder={l.set}
                    title={t('docContents.labelHint')}
                    onChange={(e) => edit(i, { label: e.target.value })}
                  />
                  {pictures && l.rows > 1 && (
                    <label className="contents-row" title={t('docContents.rowHint')}>
                      {t('docContents.row')}
                      <input
                        type="number"
                        min={1}
                        max={l.rows}
                        value={l.picture}
                        onChange={(e) =>
                          edit(i, {
                            picture: Math.max(
                              1,
                              Math.min(l.rows, Math.round(Number(e.target.value)) || 1)
                            )
                          })
                        }
                      />
                    </label>
                  )}
                </div>
              ))}
            </div>
            <button data-contents="kinds" title={t('docContents.kindsHint')} onClick={addKinds}>
              {t('docContents.kinds')}
            </button>
          </>
        )}
        <div className="contents-options">
          <label className="contents-check">
            <input
              type="checkbox"
              data-contents="pictures"
              checked={pictures}
              onChange={(e) => setPictures(e.target.checked)}
            />
            {t('docContents.pictures')}
          </label>
          {pictures && (
            <>
              <label title={t(same ? 'docContents.sizeSameHint' : 'docContents.sizeHint')}>
                {t(same ? 'docContents.sizeSame' : 'docContents.size')}
                <input
                  type="number"
                  min={8}
                  max={180}
                  value={size}
                  placeholder={String(same ? PICTURE_HEIGHT : PICTURE_SIZE)}
                  onChange={(e) => setSize(e.target.value)}
                />
              </label>
              <label className="contents-check" title={t('docContents.sameHint')}>
                <input type="checkbox" checked={same} onChange={(e) => setSame(e.target.checked)} />
                {t('docContents.same')}
              </label>
            </>
          )}
          <label className="contents-check">
            <input type="checkbox" checked={sizes} onChange={(e) => setSizes(e.target.checked)} />
            {t('docContents.sizes')}
          </label>
        </div>
        <div className="contents-options">
          <label title={t('docContents.widthHint')}>
            {t('docContents.width')}
            <input
              type="number"
              data-contents="width"
              min={10}
              max={100}
              value={width}
              placeholder={wrap ? '50' : '100'}
              onChange={(e) => setWidth(e.target.value)}
            />
          </label>
          <label title={t('docContents.wrapHint')}>
            {t('docContents.wrap')}
            <select data-contents="wrap" value={wrap} onChange={(e) => setWrap(e.target.value)}>
              <option value="">{t('docContents.wrap.none')}</option>
              <option value="left">{t('docContents.wrap.left')}</option>
              <option value="right">{t('docContents.wrap.right')}</option>
            </select>
          </label>
        </div>
        <div className="dialog-buttons">
          <span className="spacer" />
          <button onClick={onClose}>{t('dialog.cancel')}</button>
          <button className="primary" data-contents="save" onClick={save}>
            {t('docImage.save')}
          </button>
        </div>
      </div>
    </Dialog>
  )
}
