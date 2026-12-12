// «Confronta le partite»: tutte le partite di un tavolo (e i gruppi di partite fra bot) in fila,
// con i conti che servono a decidere che cosa cambiare.
import { useEffect, useMemo, useState } from 'react'
import { Dialog } from '../editor/dialogs'
import { useI18n } from '../i18n/context'
import {
  compareEntries,
  compareStats,
  compareTables,
  type CompareEntry
} from '../../../shared/playtestCompare'
import { changeCount, changeLines } from '../../../shared/playtestData'

const fmt = (n: number | null): string => (n === null ? '–' : (Math.round(n * 10) / 10).toString())
const pct = (n: number, of: number): string => (of ? `${Math.round((n / of) * 100)}%` : '–')

export default function GamesCompareDialog({
  onOpen,
  onClose
}: {
  /** Apre il riassunto di un playtest */
  onOpen(name: string): void
  onClose(): void
}): React.JSX.Element {
  const { t, lang } = useI18n()
  const [logs, setLogs] = useState<{ name: string; text: string }[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  useEffect(() => {
    let live = true
    window.api.readPlaytestLogs().then(
      (l) => live && setLogs(l),
      (e) => live && setError(String(e))
    )
    return () => {
      live = false
    }
  }, [])
  const tables = useMemo(() => (logs ? compareTables(logs) : {}), [logs])
  const names = Object.keys(tables).sort((a, b) => tables[b] - tables[a] || a.localeCompare(b))
  const [table, setTable] = useState<string | null>(null)
  const current = table ?? names[0] ?? null
  const entries = logs && current ? compareEntries(logs, current) : []
  /** Le voci tolte dal conto (per nome) */
  const [off, setOff] = useState<Set<string>>(new Set())
  const chosen = entries.filter((e) => !off.has(e.name))
  const stats = compareStats(chosen)
  const toggle = (name: string): void =>
    setOff((prev) => {
      const next = new Set(prev)
      if (next.has(name)) next.delete(name)
      else next.add(name)
      return next
    })
  const L = lang === 'it' ? 'it' : 'en'
  const date = (iso: string): string =>
    iso
      ? new Date(iso).toLocaleString(lang, {
          day: 'numeric',
          month: 'short',
          hour: '2-digit',
          minute: '2-digit'
        })
      : '–'
  const seat = (k: number): string => t('games.compare.seat', { n: k + 1 })

  const row = (e: CompareEntry): React.JSX.Element => {
    const n = e.changes ? changeCount(e.changes) : 0
    const s = e.bots?.summary
    return (
      <tr key={e.name} className={off.has(e.name) ? 'off' : undefined}>
        <td>
          <input
            type="checkbox"
            checked={!off.has(e.name)}
            onChange={() => toggle(e.name)}
            aria-label={t('games.compare.include')}
          />
        </td>
        <td>
          <button className="link-button" onClick={() => onOpen(e.name)} title={e.name}>
            {date(e.started)}
          </button>
        </td>
        {e.kind === 'game' ? (
          <>
            <td>{e.players?.join(', ') || '–'}</td>
            <td className="num">{e.minutes ?? '–'}</td>
            <td className="num">{e.rounds ?? '–'}</td>
            <td>
              {e.totals
                ? e.totals.map((v, k) => (
                    <span
                      key={k}
                      className={e.winners?.includes(k) ? 'games-compare-win' : undefined}
                    >
                      {k ? ' · ' : ''}
                      {v}
                    </span>
                  ))
                : '–'}
            </td>
          </>
        ) : (
          <>
            <td>
              {t('games.compare.botGames', { n: s?.games ?? 0 })}
              <span className="muted"> ({e.bots?.profiles.join(', ')})</span>
            </td>
            <td className="num">–</td>
            <td className="num">{s ? fmt(s.rounds.mean) : '–'}</td>
            <td>
              {s?.seats
                .map((x, k) => `${seat(k)} ${pct(x.wins, s.ended)} (${fmt(x.mean)})`)
                .join(' · ')}
            </td>
          </>
        )}
        <td>
          {e.changes ? (
            n ? (
              <details>
                <summary>{t('games.compare.changes', { n })}</summary>
                <ul className="games-compare-changes">
                  {changeLines(e.changes, L).map((l, k) => (
                    <li key={k}>{l}</li>
                  ))}
                </ul>
              </details>
            ) : (
              <span className="muted">{t('games.compare.noChanges')}</span>
            )
          ) : (
            <span className="muted">–</span>
          )}
        </td>
      </tr>
    )
  }

  return (
    <Dialog title={t('games.compare.title')} onClose={onClose} className="games-compare-backdrop">
      <div className="games-compare">
        {error && <p className="error">{error}</p>}
        {!logs && !error && <p className="muted">{t('app.loading')}</p>}
        {logs && !names.length && <p className="muted">{t('games.compare.empty')}</p>}
        {names.length > 1 && (
          <label className="games-compare-table">
            {t('games.compare.table')}
            <select
              value={current ?? ''}
              onChange={(e) => {
                setTable(e.target.value)
                setOff(new Set())
              }}
            >
              {names.map((n) => (
                <option key={n} value={n}>
                  {n} ({tables[n]})
                </option>
              ))}
            </select>
          </label>
        )}
        {entries.length > 0 && (
          <>
            <p className="muted">{t('games.compare.hint')}</p>
            <div className="games-compare-scroll">
              <table className="games-compare-games">
                <thead>
                  <tr>
                    <th />
                    <th>{t('games.compare.date')}</th>
                    <th>{t('games.compare.players')}</th>
                    <th className="num">{t('games.compare.minutes')}</th>
                    <th className="num">{t('games.compare.rounds')}</th>
                    <th>{t('games.compare.scores')}</th>
                    <th>{t('games.compare.dataChanges')}</th>
                  </tr>
                </thead>
                <tbody>{entries.map(row)}</tbody>
              </table>
            </div>
            <h3>{t('games.compare.summary', { n: stats.games })}</h3>
            {stats.games === 0 ? (
              <p className="muted">{t('games.compare.noGames')}</p>
            ) : (
              <>
                <p>
                  {t('games.compare.duration', { minutes: fmt(stats.minutes) })}
                  {stats.rounds !== null &&
                    ` · ${t('games.compare.meanRounds', { n: fmt(stats.rounds) })}`}
                  {stats.firstWins.games > 0 &&
                    ` · ${t('games.compare.firstWins', {
                      pct: pct(stats.firstWins.wins, stats.firstWins.games),
                      n: stats.firstWins.games
                    })}`}
                </p>
                {stats.scored > 0 && (
                  <table className="games-compare-seats">
                    <thead>
                      <tr>
                        <th>{t('games.compare.seatCol')}</th>
                        <th className="num">{t('games.compare.wins')}</th>
                        <th className="num">{t('games.compare.mean')}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {stats.seats.map((x, k) => (
                        <tr key={k}>
                          <td>{seat(k)}</td>
                          <td className="num">
                            {fmt(x.wins)} ({pct(x.wins, stats.scored)})
                          </td>
                          <td className="num">{fmt(x.mean)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </>
            )}
            {stats.questions.length > 0 && (
              <>
                <h3>{t('games.compare.questions')}</h3>
                <ul className="games-compare-questions">
                  {stats.questions.map((q) => (
                    <li key={q.text}>
                      <strong>{q.text}</strong>{' '}
                      <span className="muted">
                        ({t('games.compare.answers', { n: q.answers })})
                      </span>
                      {q.kind === 'scale' && (
                        <span> · {t('games.compare.meanValue', { n: fmt(q.mean) })}</span>
                      )}
                      {q.kind === 'choice' && (
                        <span>
                          {' · '}
                          {Object.entries(q.counts)
                            .sort((a, b) => b[1] - a[1])
                            .map(([k, v]) => `${k} ${v}`)
                            .join(' · ')}
                        </span>
                      )}
                      {q.kind === 'text' && q.texts.length > 0 && (
                        <ul>
                          {q.texts.map((x, k) => (
                            <li key={k}>{x}</li>
                          ))}
                        </ul>
                      )}
                    </li>
                  ))}
                </ul>
              </>
            )}
            {stats.cards.length > 0 && (
              <>
                <h3>{t('games.compare.cards')}</h3>
                <p className="muted">{t('games.compare.cardsHint')}</p>
                <ul className="games-compare-cards">
                  {stats.cards.map((c) => (
                    <li key={c.set}>
                      <strong>{c.set}</strong>{' '}
                      <span className="muted">({t('games.compare.inGames', { n: c.games })})</span>
                      <div>
                        {t('games.compare.never')}: {c.never.length ? c.never.join(', ') : '–'}
                      </div>
                      {c.games > 1 && (
                        <div>
                          {t('games.compare.always')}: {c.always.length ? c.always.join(', ') : '–'}
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
              </>
            )}
          </>
        )}
      </div>
    </Dialog>
  )
}
