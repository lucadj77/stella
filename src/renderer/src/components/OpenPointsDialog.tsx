// I punti aperti del progetto: quello che resta da decidere o da sistemare, componente per
// componente. Si aggiungono qui o dal menu di un componente, si chiudono con una spunta.
import { useMemo, useRef, useState } from 'react'
import type { LoadedProject } from '../../../shared/project'
import { messageFromError, type Message } from '../../../shared/messages'
import {
  newPointId,
  openCount,
  placeOf,
  pointsText,
  rowNames,
  type OpenPoint,
  type PointPlace
} from '../../../shared/model/openPoints'
import { isPageSet } from '../../../shared/model/template'
import { Dialog } from '../editor/dialogs'
import { useI18n } from '../i18n/context'

export interface PointsTarget {
  set: string
  /** La riga del componente, da 1; manca = il set intero */
  row?: number
}

export default function OpenPointsDialog({
  project,
  target,
  onSave,
  onGo,
  onClose
}: {
  project: LoadedProject
  /** Aperta da un set o da un componente: il punto nuovo parte da lì */
  target?: PointsTarget
  onSave(points: OpenPoint[]): Promise<void>
  /** Apre il set, sul componente indicato */
  onGo(set: string, row?: number): void
  onClose(): void
}): React.JSX.Element {
  const { t, lang } = useI18n()
  const { sets, templates } = project
  const points = useMemo(() => project.points ?? [], [project.points])
  const shown = useMemo(
    () => sets.filter((s) => s.data && !isPageSet(s, templates)),
    [sets, templates]
  )
  const [about, setAbout] = useState(target?.set ?? '')
  const [row, setRow] = useState(target?.row ?? 0)
  const [text, setText] = useState('')
  const [closed, setClosed] = useState(false)
  const [only, setOnly] = useState(target?.set ?? '')
  const [copied, setCopied] = useState(false)
  const [error, setError] = useState<Message | null>(null)

  const aboutSet = shown.find((s) => s.name === about)
  const names = useMemo(
    () => (aboutSet ? rowNames(aboutSet, templates) : []),
    [aboutSet, templates]
  )
  const save = async (next: OpenPoint[]): Promise<void> => {
    setError(null)
    setCopied(false)
    try {
      await onSave(next)
    } catch (e) {
      setError(messageFromError(e))
    }
  }
  const field = useRef<HTMLTextAreaElement>(null)
  const add = async (): Promise<void> => {
    const body = text.trim()
    if (!body) return
    const at = new Date().toISOString()
    // il nome si ricorda solo se il template ne ha scelto uno: le lettere della riga cambiano
    // quando le righe si spostano, e porterebbero il punto su un altro componente
    const named = !!templates.find((x) => x.name === aboutSet?.template)?.labelField
    const point: OpenPoint = {
      id: newPointId(points, at),
      ...(aboutSet ? { set: aboutSet.name } : {}),
      ...(aboutSet && row > 0
        ? { row, ...(named && names[row - 1] ? { card: names[row - 1] } : {}) }
        : {}),
      text: body,
      at
    }
    setText('')
    // il pulsante si spegne e perderebbe il fuoco: si torna a scrivere, ed Esc chiude ancora
    field.current?.focus()
    await save([...points, point])
  }

  const places = useMemo(
    () => new Map<string, PointPlace>(points.map((p) => [p.id, placeOf(p, sets, templates)])),
    [points, sets, templates]
  )
  const groupOf = (p: OpenPoint): string => {
    const place = places.get(p.id)!
    return place.kind === 'project' ? '' : place.set
  }
  const listed = points.filter((p) => (closed || !p.done) && (!only || groupOf(p) === only))
  const groups = ['', ...sets.map((s) => s.name), ...new Set(points.map(groupOf))].filter(
    (g, i, all) => all.indexOf(g) === i && listed.some((p) => groupOf(p) === g)
  )
  const when = (iso: string): string => {
    const d = new Date(iso)
    return Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString(lang)
  }
  const copy = async (): Promise<void> => {
    await navigator.clipboard.writeText(
      pointsText(listed, sets, templates, { project: t('points.project'), done: t('points.done') })
    )
    setCopied(true)
  }
  const open = openCount(points)

  return (
    <Dialog title={t('points.title')} onClose={onClose}>
      <div className="points-dialog dialog-form">
        <p className="muted small">{t('points.intro')}</p>
        <div className="points-new">
          <textarea
            ref={field}
            autoFocus
            data-points="text"
            rows={2}
            placeholder={t('points.placeholder')}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) void add()
            }}
          />
          <div className="points-about">
            <label>
              {t('points.about')}
              <select
                data-points="about"
                value={aboutSet ? about : ''}
                onChange={(e) => {
                  setAbout(e.target.value)
                  setRow(0)
                }}
              >
                <option value="">{t('points.project')}</option>
                {shown.map((s) => (
                  <option key={s.name} value={s.name}>
                    {s.name}
                  </option>
                ))}
              </select>
            </label>
            {aboutSet && (
              <label>
                {t('points.component')}
                <select
                  data-points="row"
                  value={row}
                  onChange={(e) => setRow(Number(e.target.value))}
                >
                  <option value={0}>{t('points.wholeSet')}</option>
                  {names.map((n, i) => (
                    <option key={i} value={i + 1}>
                      {n}
                    </option>
                  ))}
                </select>
              </label>
            )}
            <button
              className="primary"
              data-points="add"
              disabled={!text.trim()}
              onClick={() => void add()}
            >
              {t('points.add')}
            </button>
          </div>
        </div>
        <div className="points-filter">
          <strong>{t('points.count', { n: open })}</strong>
          <label className="points-check">
            <input type="checkbox" checked={closed} onChange={(e) => setClosed(e.target.checked)} />
            {t('points.showClosed')}
          </label>
          {only && (
            <button className="link-button" onClick={() => setOnly('')}>
              {t('points.showAll')}
            </button>
          )}
          <button disabled={!listed.length} onClick={() => void copy()}>
            {copied ? t('points.copied') : t('points.copy')}
          </button>
        </div>
        <div className="points-list">
          {!listed.length && (
            <p className="muted">{t(points.length ? 'points.noneShown' : 'points.none')}</p>
          )}
          {groups.map((g) => (
            <section key={g || '·'}>
              <h3>{g || t('points.project')}</h3>
              {listed
                .filter((p) => groupOf(p) === g)
                .map((p) => {
                  const place = places.get(p.id)!
                  return (
                    <div
                      key={p.id}
                      className={p.done ? 'points-row done' : 'points-row'}
                      data-point={p.id}
                    >
                      <input
                        type="checkbox"
                        title={t(p.done ? 'points.reopen' : 'points.close')}
                        checked={!!p.done}
                        onChange={(e) =>
                          void save(
                            points.map((x) => {
                              if (x.id !== p.id) return x
                              const rest = { ...x }
                              delete rest.done
                              return e.target.checked
                                ? { ...rest, done: new Date().toISOString() }
                                : rest
                            })
                          )
                        }
                      />
                      <div className="points-body">
                        {place.kind === 'card' && (
                          <button
                            className="link-button points-card"
                            title={t('points.go')}
                            onClick={() => onGo(place.set, place.row)}
                          >
                            {place.name}
                          </button>
                        )}
                        {place.kind === 'lost' && (
                          <span className="points-lost" title={t('points.lostHint')}>
                            {place.name ?? t('points.lost')}
                          </span>
                        )}
                        <span className="points-text">{p.text}</span>
                        <span className="muted small">
                          {[p.by, when(p.at), p.done ? `${t('points.done')} ${when(p.done)}` : '']
                            .filter(Boolean)
                            .join(' · ')}
                        </span>
                      </div>
                      <button
                        className="points-delete"
                        title={t('points.delete')}
                        aria-label={t('points.delete')}
                        onClick={() => void save(points.filter((x) => x.id !== p.id))}
                      >
                        ✕
                      </button>
                    </div>
                  )
                })}
            </section>
          ))}
        </div>
        {error && <p className="playtest-bad">✗ {t(error)}</p>}
      </div>
    </Dialog>
  )
}
