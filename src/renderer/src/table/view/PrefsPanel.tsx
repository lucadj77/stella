import TablePrefs from '../TablePrefs'
import { HAND_MIN, HAND_MAX } from './shared'
import type { TableCtl } from './useTableView'

/** Il pannello delle preferenze del tavolo */
export function PrefsPanel({ c }: { c: TableCtl }): React.ReactNode {
  const {
    guest,
    handAside,
    handH,
    handMulti,
    handPlace,
    handView,
    labelMin,
    msgLook,
    observer,
    palette,
    players,
    prefsOpen,
    role,
    seatColor,
    seatHands,
    seatName,
    setHandH,
    setHandMulti,
    setHandPlace,
    setHandView,
    setLabelMin,
    setMsgLook,
    setPrefsOpen,
    setSeatField,
    setSplit,
    source,
    split
  } = c
  return (
    <>
      {prefsOpen && (
        <TablePrefs
          me={
            typeof role === 'number'
              ? { name: seatName(role), color: seatColor(role) }
              : guest
                ? { name: guest.you.name, color: guest.you.color, noColor: true }
                : null
          }
          palette={guest?.game?.palette ?? palette}
          used={
            guest
              ? guest.people.filter((p) => p.id !== guest.you.id).map((p) => p.color)
              : Array.from({ length: players }, (_, k) => k)
                  .filter((k) => k !== role)
                  .map(seatColor)
          }
          onMe={(change) => {
            if (guest) guest.request({ kind: 'person', ...change })
            else if (typeof role === 'number') {
              if (change.name !== undefined) setSeatField(role, 'name', change.name)
              if (change.color) setSeatField(role, 'color', change.color)
            }
          }}
          msg={msgLook}
          onMsg={setMsgLook}
          hand={
            seatHands.length > 0 && !observer
              ? {
                  size: handH,
                  view: handView,
                  place: handPlace,
                  multi: handMulti,
                  aside: handAside
                }
              : null
          }
          onHandSize={(d) => setHandH((h) => Math.min(HAND_MAX, Math.max(HAND_MIN, h + d)))}
          onHandView={(v) => setHandView((x) => ({ ...x, ...v }))}
          onHandPlace={setHandPlace}
          onHandMulti={setHandMulti}
          labelMin={labelMin}
          onLabelMin={setLabelMin}
          split={source ? split : null}
          onSplit={setSplit}
          onClose={() => setPrefsOpen(false)}
        />
      )}
    </>
  )
}
