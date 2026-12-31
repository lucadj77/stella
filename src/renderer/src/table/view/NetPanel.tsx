import { SetupColor } from '../TablePrefs'
import { guestLink } from '../net'
import { type Reserved } from '../../../../shared/tableNet'
import { VariantControls } from './parts'
import type { TableCtl } from './useTableView'

/** Il pannello «Gioca in rete»: aprire il tavolo agli altri, inviti, chi è collegato */
export function NetPanel({ c }: { c: TableCtl }): React.ReactNode {
  const {
    actions,
    addBot,
    botProfiles,
    botSelect,
    copiedLink,
    editSetup,
    game,
    guest,
    holdSeat,
    hosting,
    netError,
    netOpen,
    netPeople,
    netPin,
    netWhere,
    newGame,
    openPublic,
    palette,
    picks,
    players,
    range,
    seatColor,
    seatHolder,
    seatName,
    setCopiedLink,
    setNetOpen,
    setup,
    setupColors,
    startNetGame,
    state,
    stopHosting,
    t,
    tunnelAttempt,
    tunnelBusy,
    tunnelSlow,
    variants
  } = c
  return (
    <>
      {netOpen && !guest && (
        <section className="table-scores table-net" aria-label={t('table.net.title')}>
          <header>
            <strong>{t('table.net.title')}</strong>
            <button onClick={() => setNetOpen(false)} title={t('table.close')}>
              ✕
            </button>
          </header>
          {!hosting ? (
            <>
              <p className="muted">{t('table.net.intro')}</p>
              {actions.length > 0 && (
                <div className="table-net-cont">
                  <label className="table-net-check">
                    <input
                      type="radio"
                      checked={setup.cont}
                      onChange={() => editSetup({ cont: true })}
                    />
                    {t('table.net.setup.continue')}
                  </label>
                  <label className="table-net-check">
                    <input
                      type="radio"
                      checked={!setup.cont}
                      onChange={() => editSetup({ cont: false })}
                    />
                    {t('table.net.setup.fresh')}
                  </label>
                </div>
              )}
              {setup.cont ? (
                <>
                  <p className="muted">{t('table.net.setup.continueHint')}</p>
                  {Array.from({ length: players }, (_, k) => (
                    <div key={k} className="table-seats-row">
                      <span
                        className="table-net-seat"
                        style={{ '--seat': seatColor(k) } as React.CSSProperties}
                      >
                        {seatName(k)}
                      </span>
                      <select
                        value={setup.keep[k] ?? 'free'}
                        onChange={(e) => {
                          const v = e.target.value
                          const keep: Reserved = {}
                          for (const [i, w] of Object.entries(setup.keep))
                            if (Number(i) !== k && !(v === 'host' && w === 'host'))
                              keep[Number(i)] = w
                          if (v === 'host' || v === 'bot') keep[k] = v
                          editSetup({ keep })
                        }}
                      >
                        <option value="free">{t('table.net.setup.seatFree')}</option>
                        <option value="host">{t('table.net.setup.seatMe')}</option>
                        <option value="bot">{t('table.net.setup.seatBot')}</option>
                      </select>
                      {setup.keep[k] === 'bot' && botSelect(k, false)}
                    </div>
                  ))}
                </>
              ) : (
                <>
                  <h4>{t('table.net.setup.title')}</h4>
                  {range && range.max > range.min && (
                    <label className="table-net-count">
                      {t('table.players')}
                      <select
                        value={setup.players}
                        onChange={(e) => {
                          const n = Number(e.target.value)
                          editSetup({
                            players: n,
                            bots: setup.bots.slice(0, n - (setup.me ? 1 : 0))
                          })
                        }}
                      >
                        {Array.from(
                          { length: range.max - range.min + 1 },
                          (_, i) => range.min + i
                        ).map((n) => (
                          <option key={n} value={n}>
                            {n}
                          </option>
                        ))}
                      </select>
                    </label>
                  )}
                  <VariantControls
                    variants={variants}
                    value={setup.picks}
                    players={setup.players}
                    onChange={(next) => editSetup({ picks: next })}
                    className="table-net-count"
                  />
                  <label className="table-net-check">
                    <input
                      type="checkbox"
                      checked={setup.me}
                      disabled={!setup.me && setup.bots.length >= setup.players}
                      onChange={(e) => editSetup({ me: e.target.checked })}
                    />
                    {t('table.net.setup.me')}
                  </label>
                  {setup.me && (
                    <div className="table-seats-row">
                      <input
                        type="text"
                        value={setup.name}
                        placeholder={t('table.net.setup.myName')}
                        aria-label={t('table.net.setup.myName')}
                        onChange={(e) => editSetup({ name: e.target.value })}
                      />
                      <SetupColor
                        value={setup.color}
                        palette={palette}
                        used={setupColors(-1)}
                        onChange={(c) => editSetup({ color: c })}
                      />
                    </div>
                  )}
                  {setup.bots.map((b, i) => (
                    <div key={i} className="table-seats-row">
                      <input
                        type="text"
                        value={b.name}
                        aria-label={t('table.net.setup.botName')}
                        onChange={(e) =>
                          editSetup({
                            bots: setup.bots.map((x, j) =>
                              j === i ? { ...x, name: e.target.value } : x
                            )
                          })
                        }
                      />
                      <SetupColor
                        value={b.color}
                        palette={palette}
                        used={setupColors(i)}
                        onChange={(c) =>
                          editSetup({
                            bots: setup.bots.map((x, j) => (j === i ? { ...x, color: c } : x))
                          })
                        }
                      />
                      {botProfiles.length > 0 && (
                        <select
                          className="table-bot-select"
                          value={b.bot ?? botProfiles[0].name}
                          aria-label={t('table.bot.profile', { n: i + 1 })}
                          onChange={(e) =>
                            editSetup({
                              bots: setup.bots.map((x, j) =>
                                j === i ? { ...x, bot: e.target.value } : x
                              )
                            })
                          }
                        >
                          {botProfiles.map((p) => (
                            <option key={p.name} value={p.name}>
                              {t('table.bot.option', { name: p.name })}
                            </option>
                          ))}
                        </select>
                      )}
                      <button
                        title={t('table.net.setup.removeBot')}
                        onClick={() => editSetup({ bots: setup.bots.filter((_, j) => j !== i) })}
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                  <button
                    disabled={(setup.me ? 1 : 0) + setup.bots.length >= setup.players}
                    onClick={addBot}
                  >
                    {t('table.net.setup.addBot')}
                  </button>
                </>
              )}
              <label className="table-net-pin">
                {t('table.net.setup.pin')}
                <input
                  value={setup.pin}
                  maxLength={20}
                  placeholder={t('table.net.setup.pinNone')}
                  onChange={(e) => editSetup({ pin: e.target.value })}
                />
                <button
                  title={t('table.net.setup.pinMake')}
                  onClick={() =>
                    editSetup({
                      pin: String(Math.floor(100000 + Math.random() * 900000))
                    })
                  }
                >
                  {t('table.net.setup.pinMake')}
                </button>
              </label>
              <p className="muted">
                {t('table.net.setup.free', {
                  n: setup.cont
                    ? players - Object.keys(setup.keep).length
                    : Math.max(0, setup.players - (setup.me ? 1 : 0) - setup.bots.length)
                })}
                {actions.length > 0 && !setup.cont && ` ${t('table.net.setup.restart')}`}
              </p>
              <p>{t('table.net.where')}</p>
              <div className="table-net-where">
                <button className="primary" onClick={() => void startNetGame('lan')}>
                  {t('table.net.startLan')}
                </button>
                <button className="primary" onClick={() => void startNetGame('internet')}>
                  {t('table.net.startInternet')}
                </button>
              </div>
            </>
          ) : (
            <>
              <p className="muted">
                {t(netWhere === 'internet' ? 'table.net.linksInternet' : 'table.net.linksLan')}
              </p>
              {netPin && (
                <p>
                  {t('table.net.pinIs')} <code className="table-net-pincode">{netPin}</code>
                </p>
              )}
              <ul className="table-net-links">
                {(netWhere === 'internet'
                  ? hosting.tunnel
                    ? [hosting.tunnel]
                    : []
                  : hosting.lan.length
                    ? hosting.lan
                    : [hosting.local]
                ).map((addr) => {
                  const link = guestLink(
                    addr,
                    hosting.servesPage,
                    netWhere === 'internet' ? hosting.tunnelPage : null
                  )
                  return (
                    <li key={addr}>
                      <code>{link}</code>
                      <button
                        className={copiedLink === link ? 'active' : undefined}
                        onClick={() =>
                          void navigator.clipboard.writeText(link).then(() => {
                            setCopiedLink(link)
                            window.setTimeout(
                              () => setCopiedLink((c) => (c === link ? null : c)),
                              2000
                            )
                          })
                        }
                      >
                        {copiedLink === link ? `✓ ${t('table.net.copied')}` : t('table.net.copy')}
                      </button>
                    </li>
                  )
                })}
              </ul>
              {netWhere === 'internet' && !hosting.tunnel && (
                <button disabled={tunnelBusy} onClick={() => void openPublic()}>
                  {!tunnelBusy
                    ? t('table.net.public')
                    : tunnelAttempt
                      ? t(
                          tunnelAttempt > 1
                            ? 'table.net.waitCloudflareAgain'
                            : 'table.net.waitCloudflare',
                          { n: tunnelAttempt }
                        )
                      : t('table.net.opening')}
                </button>
              )}
              {netWhere === 'internet' && !hosting.tunnel && tunnelBusy && tunnelAttempt && (
                <p className="muted">
                  {tunnelSlow && <>{t('table.net.waitCloudflareSlow')} </>}
                  <button onClick={() => void window.api.tableNetTunnelCancel()}>
                    {t('table.net.stopWaiting')}
                  </button>
                </p>
              )}
              {netWhere === 'internet' && hosting.tunnel && hosting.tunnelOutdated && (
                <p className="field-warning">{t('table.net.oldVersion')}</p>
              )}
              {!hosting.servesPage && <p className="muted">{t('table.net.noPage')}</p>}
              <h4>{t('table.net.seats')}</h4>
              <label className="table-net-count">
                {t('table.players')}
                <select
                  value={players}
                  disabled={!!state?.turn || actions.length > 0}
                  title={actions.length ? t('table.net.countLocked') : undefined}
                  onChange={(e) => newGame(game.source, Number(e.target.value))}
                >
                  {range &&
                    Array.from({ length: range.max - range.min + 1 }, (_, i) => range.min + i).map(
                      (n) => (
                        <option key={n} value={n}>
                          {n}
                        </option>
                      )
                    )}
                </select>
              </label>
              <VariantControls
                variants={variants}
                value={picks}
                players={players}
                onChange={(next) => newGame(game.source, players, next)}
                className="table-net-count"
                disabled={!!state?.turn || actions.length > 0}
              />
              <ul className="table-net-people">
                {Array.from({ length: players }, (_, k) => {
                  const h = seatHolder(k)
                  const guestHere = netPeople.find((p) => p.id === h)
                  return (
                    <li key={k} style={{ '--seat': seatColor(k) } as React.CSSProperties}>
                      <span className="table-net-dot">●</span>
                      <span className="table-score-seat">{t('table.seat', { n: k + 1 })}</span>
                      <select value={h ?? ''} onChange={(e) => holdSeat(k, e.target.value || null)}>
                        <option value="">{t('table.net.seatFree')}</option>
                        <option value="host">{t('table.net.seatHost')}</option>
                        <option value="bot">{t('table.net.seatBot')}</option>
                        {netPeople
                          .filter((p) => p.role !== 'admin')
                          .map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.name}
                              {p.online ? '' : ` (${t('table.net.offline')})`}
                            </option>
                          ))}
                      </select>
                      {h === 'bot' && botSelect(k, false)}
                      {guestHere && !guestHere.online && (
                        <span className="muted">{t('table.net.offline')}</span>
                      )}
                    </li>
                  )
                })}
              </ul>
              <p className="muted">{t('table.net.seatsHint')}</p>
              <h4>{t('table.net.people')}</h4>
              {!netPeople.length && <p className="muted">{t('table.net.nobody')}</p>}
              <ul className="table-net-people">
                {netPeople.map((p) => (
                  <li key={p.id} style={{ '--seat': p.color } as React.CSSProperties}>
                    <span className={p.online ? 'table-net-on' : 'table-net-off'}>●</span>
                    <span className="table-score-seat">{p.name}</span>
                    <span className="muted">
                      {typeof p.role === 'number'
                        ? t('table.seat', { n: p.role + 1 })
                        : t(
                            p.role === 'admin'
                              ? 'table.admin'
                              : p.role === 'watcher'
                                ? 'table.watcher'
                                : 'table.observer'
                          )}
                    </span>
                    {typeof p.role !== 'number' && (
                      <select
                        value={p.role}
                        onChange={(e) =>
                          window.api.tableNetChange(p.id, {
                            role: e.target.value as 'admin' | 'observer' | 'watcher'
                          })
                        }
                      >
                        <option value="observer">{t('table.observer')}</option>
                        <option value="watcher">{t('table.watcher')}</option>
                        <option value="admin">{t('table.admin')}</option>
                      </select>
                    )}
                  </li>
                ))}
              </ul>
              <button className="danger" onClick={() => void stopHosting()}>
                {t('table.net.stop')}
              </button>
            </>
          )}
          {netError && <p className="table-score-error">{netError}</p>}
        </section>
      )}
    </>
  )
}
