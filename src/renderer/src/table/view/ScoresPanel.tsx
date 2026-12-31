import type { TableCtl } from './useTableView'

/** Il pannello dei punteggi */
export function ScoresPanel({ c }: { c: TableCtl }): React.ReactNode {
  const {
    canScore,
    ended,
    replayAt,
    scoresOpen,
    seatColor,
    seatName,
    setScoresOpen,
    sheet,
    t,
    writeScore
  } = c
  return (
    <>
      {scoresOpen && sheet && (
        <section className="table-scores" aria-label={t('table.score.title')}>
          <header>
            <strong>{t(ended ? 'table.score.final' : 'table.score.title')}</strong>
            <button onClick={() => setScoresOpen(false)} title={t('table.close')}>
              ✕
            </button>
          </header>
          <table>
            <thead>
              <tr>
                <th />
                {sheet.totals.map((_, k) => (
                  <th key={k} style={{ '--seat': seatColor(k) } as React.CSSProperties}>
                    <span className="table-score-seat">{seatName(k)}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {sheet.rows.map((r) => (
                <tr key={r.label}>
                  <th scope="row">
                    {r.label}
                    {r.error && (
                      <span className="table-score-error" title={r.error}>
                        {' '}
                        ⚠
                      </span>
                    )}
                  </th>
                  {r.values.map((v, k) => (
                    <td key={k}>
                      {r.manual && canScore(k) && replayAt === null ? (
                        <input
                          key={`${r.label}:${k}:${v ?? ''}`}
                          type="number"
                          defaultValue={v ?? ''}
                          aria-label={`${r.label} · ${seatName(k)}`}
                          onKeyDown={(e) => {
                            e.stopPropagation()
                            if (e.key === 'Enter') e.currentTarget.blur()
                          }}
                          onBlur={(e) => writeScore(r.label, k, e.currentTarget.value)}
                        />
                      ) : (
                        (v ?? '–')
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <th scope="row">{t('table.score.total')}</th>
                {sheet.totals.map((v, k) => (
                  <td
                    key={k}
                    className={
                      ended && v === Math.max(...sheet.totals) ? 'table-score-best' : undefined
                    }
                  >
                    {v}
                  </td>
                ))}
              </tr>
            </tfoot>
          </table>
        </section>
      )}
    </>
  )
}
