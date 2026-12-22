// Le preferenze di chi guarda il tavolo: il proprio nome e colore, come compaiono i messaggi e come
// sta la mano. Valgono solo per questo schermo (tranne nome e colore, che vedono tutti) e restano
// per la volta dopo. Tasti grandi e disegnati, comodi anche col dito.

import { useState } from 'react'
import { useI18n } from '../i18n/context'
import HexSwatch from './HexSwatch'
import {
  LABEL_MINS,
  MSG_CLEAR,
  MSG_LOOK,
  MSG_POS,
  MSG_SIZES,
  type HandPlace,
  type HandView,
  type MsgLook
} from './prefs'

const PER_ROW = [0, 3, 4, 5, 6, 8, 10]
const OVERLAPS = [0, 25, 50, 70, 85]

export default function TablePrefs(props: {
  /** Chi guarda, se ha un nome da cambiare; noColor = senza posto (osservatore in rete) */
  me: { name: string; color: string; noColor?: boolean } | null
  palette: string[]
  /** I colori degli altri giocatori */
  used: string[]
  onMe(change: { name?: string; color?: string }): void
  msg: MsgLook
  onMsg(m: MsgLook): void
  /** La mano, se chi guarda ne ha una */
  hand: { size: number; view: HandView; place: HandPlace; multi: boolean; aside: boolean } | null
  onHandSize(delta: number): void
  onHandView(v: Partial<HandView>): void
  onHandPlace(p: HandPlace): void
  onHandMulti(on: boolean): void
  /** Dimensione minima delle etichette sullo schermo, px (0 = nessuna) */
  labelMin: number
  onLabelMin(px: number): void
  /** La vista divisa (null se il tavolo non c'è ancora) */
  split: 'single' | 'rows' | 'cols' | null
  onSplit(v: 'single' | 'rows' | 'cols'): void
  onClose(): void
}): React.JSX.Element {
  const { t } = useI18n()
  const { me, msg, hand } = props
  const [name, setName] = useState(me?.name ?? '')
  // il nome cambiato da fuori (l'host, un'altra finestra) si riprende
  const [seenName, setSeenName] = useState(me?.name ?? '')
  if ((me?.name ?? '') !== seenName) {
    setSeenName(me?.name ?? '')
    setName(me?.name ?? '')
  }
  const saveName = (): void => {
    const v = name.trim()
    if (me && v && v !== me.name) props.onMe({ name: v })
  }
  const wrap = hand ? hand.view.layout === 'wrap' || hand.aside : false
  return (
    <section className="table-scores table-prefs" aria-label={t('table.prefs.title')}>
      <header>
        <strong>{t('table.prefs.title')}</strong>
        <button onClick={props.onClose} title={t('table.close')}>
          ✕
        </button>
      </header>
      {me && (
        <div className="table-prefs-group">
          <h4>{t('table.prefs.me')}</h4>
          <input
            className="table-prefs-name"
            value={name}
            maxLength={40}
            aria-label={t('table.prefs.name')}
            placeholder={t('table.prefs.name')}
            onChange={(e) => setName(e.target.value)}
            onBlur={saveName}
            onKeyDown={(e) => {
              if (e.key === 'Enter') saveName()
            }}
          />
          {!me.noColor && (
            <SetupColor
              value={me.color}
              palette={props.palette}
              used={props.used}
              onChange={(color) => props.onMe({ color })}
            />
          )}
        </div>
      )}
      <div className="table-prefs-group">
        <h4>{t('table.msg.title')}</h4>
        <div className="table-prefs-row">
          <span className="table-prefs-label">{t('table.msg.pos')}</span>
          <div className="table-msg-grid" role="group" aria-label={t('table.msg.pos')}>
            {MSG_POS.map((p) => (
              <button
                key={p}
                className={`table-prefs-tile${msg.pos === p ? ' on' : ''}`}
                aria-pressed={msg.pos === p}
                title={t(`table.msg.pos.${p}`)}
                aria-label={t(`table.msg.pos.${p}`)}
                onClick={() => props.onMsg({ ...msg, pos: p })}
              >
                <span className={`table-msg-dot pos-${p}`} />
              </button>
            ))}
          </div>
        </div>
        <div className="table-prefs-row">
          <span className="table-prefs-label">{t('table.msg.clear')}</span>
          <div className="table-prefs-choices" role="group" aria-label={t('table.msg.clear')}>
            {MSG_CLEAR.map((n) => (
              <button
                key={n}
                className={`table-prefs-tile${msg.clear === n ? ' on' : ''}`}
                aria-pressed={msg.clear === n}
                onClick={() => props.onMsg({ ...msg, clear: n })}
              >
                <span className="table-prefs-stripes">
                  <span className="table-prefs-swatch" style={{ opacity: (100 - n) / 100 }} />
                </span>
                {n}%
              </button>
            ))}
          </div>
        </div>
        <div className="table-prefs-row">
          <span className="table-prefs-label">{t('table.msg.size')}</span>
          <div className="table-prefs-choices" role="group" aria-label={t('table.msg.size')}>
            {MSG_SIZES.map((n, k) => (
              <button
                key={n}
                className={`table-prefs-tile${msg.size === n ? ' on' : ''}`}
                aria-pressed={msg.size === n}
                title={t(`table.msg.size${k as 0 | 1 | 2 | 3 | 4}`)}
                aria-label={t(`table.msg.size${k as 0 | 1 | 2 | 3 | 4}`)}
                onClick={() => props.onMsg({ ...msg, size: n })}
              >
                <span style={{ fontSize: 10 + k * 4 }}>Aa</span>
              </button>
            ))}
          </div>
        </div>
        <button className="table-prefs-reset" onClick={() => props.onMsg(MSG_LOOK)}>
          {t('table.msg.reset')}
        </button>
      </div>
      <div className="table-prefs-group">
        <h4>{t('table.prefs.labels')}</h4>
        <div className="table-prefs-choices" role="group" aria-label={t('table.prefs.labels')}>
          {LABEL_MINS.map((n, k) => (
            <button
              key={n}
              className={`table-prefs-tile table-prefs-wide${props.labelMin === n ? ' on' : ''}`}
              aria-pressed={props.labelMin === n}
              onClick={() => props.onLabelMin(n)}
            >
              <span style={{ fontSize: n ? n : 11, fontWeight: 600 }}>{n ? 'Aa' : '–'}</span>
              {t(`table.prefs.labels${k as 0 | 1 | 2 | 3}`)}
            </button>
          ))}
        </div>
        <span className="table-prefs-label">{t('table.prefs.labelsHint')}</span>
      </div>
      {props.split && (
        <div className="table-prefs-group">
          <h4>{t('table.split')}</h4>
          <div className="table-prefs-choices" role="group" aria-label={t('table.split')}>
            {(['single', 'rows', 'cols'] as const).map((v) => (
              <button
                key={v}
                className={`table-prefs-tile table-prefs-wide${props.split === v ? ' on' : ''}`}
                aria-pressed={props.split === v}
                title={t('table.splitHint')}
                onClick={() => props.onSplit(v)}
              >
                <span className={`table-split-mini is-${v}`} aria-hidden />
                {t(`table.split${v === 'single' ? 'Single' : v === 'rows' ? 'Rows' : 'Cols'}`)}
              </button>
            ))}
          </div>
        </div>
      )}
      {hand && (
        <div className="table-prefs-group">
          <h4>{t('table.prefs.hand')}</h4>
          <div className="table-prefs-row">
            <span className="table-prefs-label">{t('table.hand.place')}</span>
            <div className="table-prefs-choices" role="group" aria-label={t('table.hand.place')}>
              {(['bottom', 'left', 'right'] as HandPlace[]).map((p) => (
                <button
                  key={p}
                  className={`table-prefs-tile table-prefs-wide${hand.place === p ? ' on' : ''}`}
                  aria-pressed={hand.place === p}
                  onClick={() => props.onHandPlace(p)}
                >
                  <span className={`table-hand-mini at-${p}`} />
                  {t(
                    p === 'bottom'
                      ? 'table.hand.placeBottom'
                      : p === 'left'
                        ? 'table.hand.placeLeft'
                        : 'table.hand.placeRight'
                  )}
                </button>
              ))}
            </div>
          </div>
          <div className="table-prefs-row">
            <span className="table-prefs-label">{t('table.prefs.cardSize')}</span>
            <div className="table-prefs-choices">
              <button
                className="table-prefs-tile"
                onClick={() => props.onHandSize(-20)}
                aria-label={t('table.hand.smaller')}
                title={t('table.hand.smaller')}
              >
                −
              </button>
              <span className="table-prefs-value">{hand.size} px</span>
              <button
                className="table-prefs-tile"
                onClick={() => props.onHandSize(20)}
                aria-label={t('table.hand.bigger')}
                title={t('table.hand.bigger')}
              >
                +
              </button>
            </div>
          </div>
          <div className="table-prefs-row">
            <span className="table-prefs-label">{t('table.hand.layout')}</span>
            <div className="table-prefs-choices" role="group" aria-label={t('table.hand.layout')}>
              {!hand.aside && (
                <button
                  className={`table-prefs-tile table-prefs-wide${!wrap ? ' on' : ''}`}
                  aria-pressed={!wrap}
                  onClick={() => props.onHandView({ layout: 'row' })}
                >
                  <span className="table-cards-mini row" />
                  {t('table.hand.row')}
                </button>
              )}
              {PER_ROW.map((n) => {
                const on = wrap && hand.view.perRow === n
                return (
                  <button
                    key={n}
                    className={`table-prefs-tile${n ? '' : ' table-prefs-wide'}${on ? ' on' : ''}`}
                    aria-pressed={on}
                    title={n ? t('table.hand.perRow', { n }) : t('table.hand.wrap')}
                    onClick={() => props.onHandView({ layout: 'wrap', perRow: n })}
                  >
                    {n ? (
                      t('table.hand.perRow', { n })
                    ) : (
                      <>
                        <span className="table-cards-mini wrap" />
                        {t('table.hand.wrap')}
                      </>
                    )}
                  </button>
                )
              })}
            </div>
          </div>
          <div className="table-prefs-row">
            <span className="table-prefs-label">{t('table.hand.overlap')}</span>
            <div className="table-prefs-choices" role="group" aria-label={t('table.hand.overlap')}>
              {OVERLAPS.map((n) => (
                <button
                  key={n}
                  className={`table-prefs-tile${hand.view.overlap === n ? ' on' : ''}`}
                  aria-pressed={hand.view.overlap === n}
                  title={n ? t('table.hand.overlapN', { n }) : t('table.hand.noOverlap')}
                  onClick={() => props.onHandView({ overlap: n })}
                >
                  <span className="table-overlap-mini">
                    <i />
                    <i style={{ marginLeft: `${2 - (n / 100) * 12}px` }} />
                  </span>
                  {n}%
                </button>
              ))}
            </div>
          </div>
          <button
            className={`table-prefs-tile table-prefs-toggle${hand.multi ? ' on' : ''}`}
            aria-pressed={hand.multi}
            title={t('table.hand.multiHint')}
            onClick={() => props.onHandMulti(!hand.multi)}
          >
            {hand.multi ? '☑' : '☐'} {t('table.hand.multi')}
          </button>
        </div>
      )}
    </section>
  )
}

/** I colori per un posto della partita nuova: quelli della tavolozza, più uno a scelta */
export function SetupColor(props: {
  value: string
  palette: string[]
  used: string[]
  onChange: (c: string) => void
}): React.JSX.Element {
  const { t } = useI18n()
  return (
    <span className="table-swatches">
      {props.palette.map((c) => (
        <button
          key={c}
          className="table-swatch"
          style={{ background: c }}
          aria-pressed={props.value === c}
          title={props.used.includes(c) ? t('table.colorTaken') : c}
          disabled={props.used.includes(c)}
          onClick={() => props.onChange(c)}
        />
      ))}
      <span className={`table-custom${props.palette.includes(props.value) ? '' : ' on'}`}>
        <HexSwatch value={props.value} title={t('table.colorCustom')} onChange={props.onChange} />
      </span>
    </span>
  )
}
