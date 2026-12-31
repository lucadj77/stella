import { type TurnOp } from '../../../../shared/tableTurns'
import { TableFace } from '../GenericFace'
import { pieceSize } from '../start'
import type { TableCtl } from './useTableView'

/** Gli avvisi sopra il tavolo: scelta da fare, nota di un altro, rivedere la partita, pezzo portato fuori */
export function TableNotices({ c }: { c: TableCtl }): React.ReactNode {
  const {
    actions,
    meta,
    nextPick,
    noteFlash,
    outDrag,
    replayAt,
    resumeHere,
    seatColor,
    seatName,
    setNextPick,
    setNoteFlash,
    setReplayAt,
    sets,
    startTurns,
    state,
    t,
    templates
  } = c
  return (
    <>
      {nextPick && (
        <div className="table-next-pick" role="dialog" aria-label={t('table.turn.chooseNext')}>
          <strong>{t('table.turn.chooseNext')}</strong>
          <span className="muted small">
            {t(
              state?.flow?.order === 'free'
                ? 'table.turn.chooseNextFreeHint'
                : 'table.turn.chooseNextHint'
            )}
          </span>
          <div className="table-next-seats">
            {nextPick.choices.map((k) => (
              <button
                key={k}
                style={{ borderColor: seatColor(k) }}
                onClick={() => {
                  const op = { ...nextPick.op, next: k } as TurnOp
                  setNextPick(null)
                  void startTurns(op)
                }}
              >
                <span className="table-next-dot" style={{ background: seatColor(k) }} />
                {seatName(k)}
              </button>
            ))}
          </div>
          {state?.flow?.order === 'free' && (
            <button
              onClick={() => {
                const op = { ...nextPick.op, next: -1 } as TurnOp
                setNextPick(null)
                void startTurns(op)
              }}
            >
              {t('table.turn.endRound')}
            </button>
          )}
          <button onClick={() => setNextPick(null)}>{t('dialog.cancel')}</button>
        </div>
      )}
      {noteFlash && (
        <div
          className="table-note-flash"
          role="status"
          title={t('dialog.close')}
          onClick={() => setNoteFlash(null)}
        >
          <strong>{t('table.noteFlash', { name: noteFlash.by })}</strong>
          <span>{noteFlash.text}</span>
        </div>
      )}
      {replayAt !== null && (
        <nav className="table-areas table-replay" aria-label={t('table.replay.title')}>
          <strong>{t('table.replay.title')}</strong>
          <button onClick={() => setReplayAt(Math.max(0, replayAt - 1))} disabled={replayAt === 0}>
            ◀
          </button>
          <input
            type="range"
            min={0}
            max={actions.length}
            value={replayAt}
            onChange={(e) => setReplayAt(Number(e.target.value))}
          />
          <button
            onClick={() => setReplayAt(Math.min(actions.length, replayAt + 1))}
            disabled={replayAt >= actions.length}
          >
            ▶
          </button>
          <span>{t('table.replay.at', { n: replayAt, of: actions.length })}</span>
          <button className="primary" onClick={() => void resumeHere()}>
            {t('table.replay.resume')}
          </button>
          <button onClick={() => setReplayAt(null)}>{t('table.replay.back')}</button>
        </nav>
      )}
      {outDrag && (
        <div className="table-ghost" style={{ left: outDrag.x, top: outDrag.y }}>
          {(() => {
            const { w, h } = pieceSize(outDrag.card, sets, templates)
            return (
              <svg viewBox={`0 0 ${w} ${h}`} style={{ aspectRatio: `${w} / ${h}` }}>
                <TableFace
                  card={outDrag.card}
                  faceUp={outDrag.faceUp}
                  w={w}
                  h={h}
                  sets={sets}
                  templates={templates}
                  project={meta}
                />
              </svg>
            )
          })()}
          {!!outDrag.more && <span className="table-ghost-more">+{outDrag.more}</span>}
        </div>
      )}
    </>
  )
}
