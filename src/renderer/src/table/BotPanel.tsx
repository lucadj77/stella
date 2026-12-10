// La scheda Bot di «Prepara il tavolo»: i profili dei bot (tables/bot/<nome>.bot) fatti dai menu.
// Ogni cambiamento riscrive solo la riga toccata del file, così i commenti restano.

import { useEffect, useMemo, useRef, useState } from 'react'
import { useI18n } from '../i18n/context'
import { Pick, Text } from './FlowPanel'
import CodeText from './CodeText'
import { parseBot, botFits } from '../../../shared/tableBot'
import {
  botIndent,
  botOutline,
  headerForm,
  headerLine,
  insertBotLines,
  moveForm,
  moveLine,
  MOVE_VERBS,
  newBotText,
  recipeLine,
  recipeNeeds,
  BOT_RECIPES,
  removeBotLines,
  ruleForm,
  ruleLine,
  setBotLine,
  type BotCritKind,
  type BotRecipe,
  type BotMoveForm,
  type BotSideForm
} from '../../../shared/botEdit'
import { COND_REF, formLine, lineForm, type LineForm } from '../../../shared/tableAutoForm'
import type { TableSchema } from '../../../shared/tableSchema'
import { moveSentence, ruleSentence } from './botSentence'

const CMPS = ['>', '>=', '=', '!=', '<=', '<']
const SUBJECTS = [
  'round',
  'hand',
  'players',
  'count',
  'placed',
  'empty',
  'counter',
  'score'
] as const
const CRITS: BotCritKind[] = ['best', 'least', 'median', 'first', 'random', 'where']

export default function BotPanel({
  schema,
  table,
  bots,
  onSave,
  onDelete,
  initial,
  fields = [],
  buttons = []
}: {
  schema: TableSchema
  /** Il nome del tavolo aperto */
  table: string
  bots: { name: string; text: string }[]
  onSave(name: string, text: string, oldName?: string): Promise<void>
  onDelete(name: string): Promise<void>
  /** Il profilo da mostrare all'apertura */
  initial?: string
  /** I campi delle carte (livelli Valore e colonne), per le mosse pronte */
  fields?: string[]
  /** I pulsanti del tavolo */
  buttons?: string[]
}): React.JSX.Element {
  const { t } = useI18n()
  const fitting = bots.filter((b) => botFits(parseBot(b.text, b.name), table))
  const [chosen, setChosen] = useState<string>(() => initial ?? fitting[0]?.name ?? '')
  const [code, setCode] = useState(false)
  const bot = bots.find((b) => b.name === chosen) ?? fitting[0] ?? null
  const text = bot?.text ?? ''
  const outline = useMemo(() => botOutline(text), [text])
  const parsed = useMemo(() => (bot ? parseBot(text, bot.name) : null), [text, bot])
  const save = (next: string): void => {
    if (bot && next !== bot.text) void onSave(bot.name, next)
  }
  // il codice si scrive a mano: si salva dopo una pausa, non a ogni tasto
  const [draft, setDraft] = useState<string | null>(null)
  const timer = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])
  const typeCode = (v: string): void => {
    setDraft(v)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => {
      save(v)
      setDraft(null)
    }, 600)
  }

  const places = [
    ...new Set(
      schema.areas.flatMap((a) => [
        ...a.grids.map((g) => g.name),
        ...a.setup.items.map((it) => it.name ?? ''),
        ...a.tokens.map((x) => x.name ?? ''),
        ...a.supplies.map((x) => x.name ?? '')
      ])
    )
  ]
    .filter(Boolean)
    .map((n) => ({ value: `@${n}`, label: n }))
  const steps = [...new Set((schema.flow?.phases ?? []).flatMap((p) => p.steps))]
  /** La mossa pronta che si sta componendo, con la riga dopo cui va */
  const [recipe, setRecipe] = useState<{ after: number; indent: string; form: BotRecipe } | null>(
    null
  )

  const create = async (): Promise<void> => {
    const taken = new Set(bots.map((b) => b.name.toLowerCase()))
    let n = 1
    while (taken.has(t('table.botEdit.newName', { n }).toLowerCase())) n++
    const name = t('table.botEdit.newName', { n })
    await onSave(
      name,
      newBotText(
        name,
        table,
        [t('table.botEdit.newComment')],
        steps.map((s) => ({ name: s, comment: t('table.botEdit.stepComment', { step: s }) }))
      )
    )
    setChosen(name)
  }

  // ——— una parte di una mossa: il posto, i filtri, i criteri ———
  // ——— una mossa pronta: si sceglie cosa fare, poi solo le parti che servono ———
  const recipeForm = (form: BotRecipe): React.ReactNode => {
    const need = recipeNeeds(form.kind)
    const set = (patch: Partial<BotRecipe>): void =>
      setRecipe((r) => r && { ...r, form: { ...r.form, ...patch } })
    const line = recipeLine(form)
    return (
      <div className="table-bot-recipe">
        <Pick
          value={form.kind}
          options={BOT_RECIPES.map((k) => ({ value: k, label: t(`table.botEdit.recipe.${k}`) }))}
          onChange={(v) => set({ kind: v as BotRecipe['kind'] })}
        />
        {need.from && (
          <label>
            {t('table.botEdit.from')}
            <Pick
              value={form.from}
              options={places}
              empty={t('table.flow.choosePlace')}
              onChange={(v) => set({ from: v })}
            />
          </label>
        )}
        {need.field && (
          <label title={t('table.botEdit.recipeFieldHint')}>
            {t('table.botEdit.recipeField')}
            {fields.length ? (
              <Pick
                value={form.field}
                options={fields.map((x) => ({ value: x, label: x }))}
                onChange={(v) => set({ field: v })}
              />
            ) : (
              <Text value={form.field} placeholder="value" onCommit={(v) => set({ field: v })} />
            )}
          </label>
        )}
        {need.keep && (
          <label>
            {t('table.botEdit.keep')}
            <Text type="number" width={56} value={form.keep} onCommit={(v) => set({ keep: v })} />
          </label>
        )}
        {need.to && (
          <label>
            {t('table.botEdit.to')}
            <Pick
              value={form.to}
              options={places}
              empty={
                form.kind.startsWith('take') ? t('table.botEdit.hand') : t('table.flow.choosePlace')
              }
              onChange={(v) => set({ to: v })}
            />
          </label>
        )}
        {need.button && (
          <label>
            {t('table.botEdit.recipeButton')}
            <Pick
              value={form.button}
              options={buttons.map((b) => ({ value: b, label: b }))}
              empty="…"
              onChange={(v) => set({ button: v })}
            />
          </label>
        )}
        <span className="table-bot-say">{moveSentence(t, line)}</span>
        <code className="table-bot-line">{line}</code>
        <div className="table-edit-row">
          <button
            className="primary"
            disabled={
              (need.from && !form.from) ||
              (need.button && !form.button) ||
              ((form.kind === 'playBest' ||
                form.kind === 'playLeast' ||
                form.kind === 'discardTo') &&
                !form.to)
            }
            onClick={() => {
              if (!recipe) return
              save(insertBotLines(text, recipe.after, [recipe.indent + line]))
              setRecipe(null)
            }}
          >
            {t('table.botEdit.recipeAdd')}
          </button>
          <button onClick={() => setRecipe(null)}>{t('table.botEdit.recipeCancel')}</button>
        </div>
      </div>
    )
  }

  const sideEditor = (
    side: BotSideForm,
    change: (s: BotSideForm) => void,
    kind: 'from' | 'to' | 'flip',
    showCell: boolean,
    /** L'etichetta del posto vuoto: per prendere senza destinazione è la mano */
    emptyLabel?: string
  ): React.ReactNode => (
    <div className="table-bot-side">
      <Pick
        value={side.place}
        options={[
          ...(kind === 'flip' ? [] : [{ value: 'hand', label: t('table.botEdit.hand') }]),
          ...(kind === 'from' ? [{ value: '@this', label: t('table.botEdit.this') }] : []),
          ...places
        ]}
        empty={emptyLabel ?? t('table.flow.choosePlace')}
        onChange={(v) => change({ ...side, place: v })}
      />
      <Text
        value={side.filters}
        placeholder="set=… face=up"
        title={t('table.botEdit.filtersHint')}
        onCommit={(v) => change({ ...side, filters: v.trim() })}
      />
      {side.crits.map((c, k) => (
        <span key={k} className="table-bot-crit">
          <Pick
            value={c.kind}
            options={CRITS.map((x) => ({ value: x, label: t(`table.botEdit.crit.${x}`) }))}
            onChange={(v) => {
              const crits = [...side.crits]
              crits[k] = { ...c, kind: v as BotCritKind }
              change({ ...side, crits })
            }}
          />
          {c.kind !== 'first' && c.kind !== 'random' && (
            <Text
              value={c.expr}
              placeholder={c.kind === 'where' ? 'punti>2' : 'punti'}
              title={t('table.botEdit.critHint')}
              onCommit={(v) => {
                const crits = [...side.crits]
                crits[k] = { ...c, expr: v.trim() }
                change({ ...side, crits })
              }}
            />
          )}
          <button
            title={t('table.flow.remove')}
            onClick={() => change({ ...side, crits: side.crits.filter((_, j) => j !== k) })}
          >
            ✕
          </button>
        </span>
      ))}
      <button
        title={t('table.botEdit.addCritHint')}
        onClick={() =>
          // un criterio senza campo non si scriverebbe nel file: parte dal primo campo delle carte
          change({
            ...side,
            crits: [
              ...side.crits,
              fields[0] ? { kind: 'best', expr: fields[0] } : { kind: 'first', expr: '' }
            ]
          })
        }
      >
        + {t('table.botEdit.addCrit')}
      </button>
      {showCell && side.place !== 'hand' && !(emptyLabel && !side.place) && (
        <Pick
          value={side.cell}
          options={(['first', 'random', 'empty', 'best=score'] as const).map((x) => ({
            value: x,
            label: t(
              x === 'best=score' ? 'table.botEdit.cell.best-score' : `table.botEdit.cell.${x}`
            )
          }))}
          empty={t('table.botEdit.cell.any')}
          onChange={(v) => change({ ...side, cell: v })}
        />
      )}
    </div>
  )

  /** Una riga di mossa: dai menu se si capisce, altrimenti come testo */
  const moveEditor = (line: number, raw: string): React.ReactNode => {
    const f = moveForm(raw)
    const set = (next: BotMoveForm): void => save(setBotLine(text, line, moveLine(next)))
    if (!f)
      return <Text value={raw} onCommit={(v) => v.trim() && save(setBotLine(text, line, v))} />
    const counted = !['press', 'pass', 'done'].includes(f.verb)
    return (
      <div className="table-bot-move">
        <div className="table-edit-row">
          <Pick
            value={f.verb}
            options={MOVE_VERBS.map((v) => ({ value: v, label: t(`table.botEdit.verb.${v}`) }))}
            onChange={(v) => {
              const next = { ...f, verb: v }
              // prendere senza destinazione va in mano; gli altri vogliono un posto
              if (v !== 'take' && !next.dst.place)
                next.dst = { ...next.dst, place: places[0]?.value ?? 'hand' }
              if (v !== 'flip' && !next.src.place) next.src = { ...next.src, place: 'hand' }
              set(next)
            }}
          />
          {counted && (
            <Text
              width={70}
              value={f.count}
              placeholder="1"
              title={t('table.botEdit.countHint')}
              onCommit={(v) => set({ ...f, count: v.trim() })}
            />
          )}
          {f.verb === 'discard' && (
            <label className="table-flow-opt" title={t('table.botEdit.keepHint')}>
              {t('table.botEdit.keep')}
              <Text width={48} value={f.keep} onCommit={(v) => set({ ...f, keep: v.trim() })} />
            </label>
          )}
          {f.verb === 'press' && (
            <Text value={f.text} onCommit={(v) => set({ ...f, text: v.trim() })} />
          )}
        </div>
        {counted && (
          <>
            <div className="table-bot-part">
              <span className="muted">
                {t(f.verb === 'flip' ? 'table.botEdit.which' : 'table.botEdit.from')}
              </span>
              {sideEditor(
                f.src,
                (s) => set({ ...f, src: s }),
                f.verb === 'flip' ? 'flip' : 'from',
                false
              )}
            </div>
            {f.verb !== 'flip' && (
              <div className="table-bot-part">
                <span className="muted">{t('table.botEdit.to')}</span>
                {sideEditor(
                  f.dst,
                  (s) => set({ ...f, dst: s }),
                  'to',
                  true,
                  f.verb === 'take' ? t('table.botEdit.hand') : undefined
                )}
              </div>
            )}
            {f.verb !== 'flip' &&
              (f.alt ? (
                <div className="table-bot-part">
                  <span className="muted">{t('table.botEdit.else')}</span>
                  {sideEditor(f.alt, (s) => set({ ...f, alt: s.place ? s : null }), 'to', true)}
                  <button title={t('table.flow.remove')} onClick={() => set({ ...f, alt: null })}>
                    ✕
                  </button>
                </div>
              ) : (
                <button
                  className="table-bot-else"
                  onClick={() =>
                    set({
                      ...f,
                      alt: { place: f.dst.place || 'hand', filters: '', crits: [], cell: 'empty' }
                    })
                  }
                >
                  + {t('table.botEdit.addElse')}
                </button>
              ))}
          </>
        )}
        <code className="table-bot-line">{raw}</code>
      </div>
    )
  }

  /** Una condizione `if`, con gli stessi soggetti delle automazioni */
  const condEditor = (line: number, raw: string): React.ReactNode => {
    const f = lineForm(raw)
    if (!f || f.kind !== 'if')
      return <Text value={raw} onCommit={(v) => v.trim() && save(setBotLine(text, line, v))} />
    const change = (patch: Partial<LineForm>): void =>
      save(setBotLine(text, line, formLine({ ...f, ...patch })))
    return (
      <div className="table-edit-row">
        <span className="muted">{t('table.botEdit.if')}</span>
        <Pick
          value={f.subject ?? 'round'}
          options={SUBJECTS.map((x) => ({ value: x, label: t(`table.flow.subject.${x}`) }))}
          onChange={(v) => {
            const subject = v as NonNullable<LineForm['subject']>
            change({
              subject,
              ref: COND_REF.includes(subject) ? (f.ref ?? places[0]?.value) : f.ref
            })
          }}
        />
        {f.subject && COND_REF.includes(f.subject) && (
          <Pick
            value={f.ref ?? ''}
            options={places}
            empty={t('table.flow.choosePlace')}
            onChange={(v) => change({ ref: v || undefined })}
          />
        )}
        <Pick
          value={f.cmp ?? '>'}
          options={CMPS.map((x) => ({ value: x, label: x }))}
          onChange={(v) => change({ cmp: v as LineForm['cmp'] })}
        />
        <Text
          width={150}
          value={f.expr ?? String(f.value ?? 0)}
          title={t('table.flow.valueHint')}
          onCommit={(v) => {
            const n = Number(v.trim())
            if (v.trim() && Number.isFinite(n)) change({ value: n, expr: undefined })
            else if (v.trim()) change({ value: 0, expr: v.trim() })
          }}
        />
      </div>
    )
  }

  const del = (from: number, to = from): React.ReactNode => (
    <button
      className="table-bot-del"
      title={t('table.flow.remove')}
      onClick={() => save(removeBotLines(text, from, to))}
    >
      ✕
    </button>
  )

  if (!bot)
    return (
      <section className="table-edit-section">
        <p className="muted table-help">{t('table.botEdit.none')}</p>
        <button className="primary" onClick={() => void create()}>
          + {t('table.botEdit.new')}
        </button>
      </section>
    )

  const head = headerForm(outline.header?.text, bot.name)
  const setHead = (patch: Partial<typeof head>): void => {
    const line = headerLine({ ...head, ...patch })
    save(
      outline.header
        ? setBotLine(text, outline.header.line, line)
        : insertBotLines(text, -1, [line, ''])
    )
  }
  const indentOf = (n: number): string => ' '.repeat(n)

  return (
    <section className="table-edit-section table-bot-panel">
      <div className="table-edit-row">
        <Pick
          value={bot.name}
          options={bots.map((b) => ({
            value: b.name,
            label: fitting.includes(b) ? b.name : t('table.botEdit.otherTable', { name: b.name })
          }))}
          onChange={setChosen}
        />
        <button onClick={() => void create()}>+ {t('table.botEdit.new')}</button>
        <button
          className="danger"
          title={t('table.botEdit.deleteHint')}
          onClick={() => {
            void onDelete(bot.name)
            setChosen('')
          }}
        >
          ✕
        </button>
        <button className={code ? 'active' : undefined} onClick={() => setCode((v) => !v)}>
          {t('table.botEdit.code')}
        </button>
      </div>
      {parsed && parsed.bad.length > 0 && (
        <p className="error">
          {t('table.botEdit.bad', { lines: parsed.bad.map((b) => b.line).join(', ') })}
        </p>
      )}
      {code ? (
        <div className="table-bot-code">
          <CodeText
            value={draft ?? text}
            bad={parseBot(draft ?? text, bot.name).bad.map((b) => b.line)}
            onChange={typeCode}
            onKeyDown={(e) => e.stopPropagation()}
          />
        </div>
      ) : (
        <>
          <h4>{t('table.botEdit.profile')}</h4>
          <div className="table-edit-row">
            <label>
              {t('table.botEdit.name')}
              <Text
                value={head.name}
                onCommit={(v) => {
                  const name = v.trim()
                  if (!name || name === bot.name) return
                  const next = outline.header
                    ? setBotLine(text, outline.header.line, headerLine({ ...head, name }))
                    : text
                  void onSave(name, next, bot.name).then(() => setChosen(name))
                }}
              />
            </label>
            <label className="table-edit-check" title={t('table.botEdit.onlyHereHint')}>
              <input
                type="checkbox"
                checked={head.tables.length > 0}
                onChange={(e) => setHead({ tables: e.target.checked ? [table] : [] })}
              />
              {t('table.botEdit.onlyHere')}
            </label>
          </div>
          <div className="table-edit-row">
            <label title={t('table.botEdit.pickHint')}>
              {t('table.botEdit.pick')}
              <Pick
                value={head.pick}
                options={(['order', 'random', 'score', 'choose'] as const).map((x) => ({
                  value: x,
                  label: t(`table.botEdit.pick.${x}`)
                }))}
                onChange={(v) => setHead({ pick: v as typeof head.pick })}
              />
            </label>
            <label className="table-edit-check" title={t('table.botEdit.confirmHint')}>
              <input
                type="checkbox"
                checked={head.confirm}
                onChange={(e) => setHead({ confirm: e.target.checked })}
              />
              {t('table.botEdit.confirm')}
            </label>
            <label>
              {t('table.botEdit.wait')}
              <Text
                type="number"
                width={60}
                value={String(head.wait)}
                onCommit={(v) => {
                  const n = Number(v)
                  if (Number.isFinite(n) && n >= 0) setHead({ wait: n })
                }}
              />
            </label>
          </div>

          <h4>{t('table.botEdit.rules')}</h4>
          <p className="muted table-help">{t('table.botEdit.rulesHelp')}</p>
          {outline.rules.map((r, ri) => {
            const f = ruleForm(r.text)
            const setRule = (patch: Partial<typeof f>): void =>
              save(setBotLine(text, r.line, ruleLine({ ...f, ...patch })))
            const inner = indentOf(botIndent(text, r.line) + 2)
            return (
              <details key={r.line} className="table-flow-auto table-bot-rule">
                <summary>
                  {f.label || t('table.bot.ruleN', { n: ri + 1 })}
                  {f.step && <span className="muted"> · {f.step}</span>}
                  <span className="table-bot-say">{ruleSentence(t, r)}</span>
                </summary>
                <div className="table-edit-row">
                  <Text
                    value={f.label}
                    placeholder={t('table.botEdit.label')}
                    onCommit={(v) => setRule({ label: v })}
                  />
                  <Pick
                    value={f.step}
                    options={steps.map((x) => ({ value: x, label: x }))}
                    empty={t('table.botEdit.anyStep')}
                    onChange={(v) => setRule({ step: v })}
                  />
                  {del(r.line, r.end)}
                </div>
                <div className="table-edit-row">
                  <label className="table-edit-check" title={t('table.botEdit.againHint')}>
                    <input
                      type="checkbox"
                      checked={f.again}
                      onChange={(e) => setRule({ again: e.target.checked })}
                    />
                    {t('table.botEdit.again')}
                  </label>
                  {head.pick === 'random' && (
                    <label title={t('table.botEdit.weightHint')}>
                      {t('table.botEdit.weight')}
                      <Text
                        type="number"
                        width={56}
                        value={String(f.weight)}
                        onCommit={(v) => {
                          const n = Number(v)
                          if (Number.isFinite(n) && n >= 0) setRule({ weight: n })
                        }}
                      />
                    </label>
                  )}
                </div>
                <ol className="table-flow-lines">
                  {r.items.map((it) => (
                    <li key={it.line}>
                      {it.kind === 'if' && condEditor(it.line, it.text)}
                      {it.kind === 'move' && moveEditor(it.line, it.text)}
                      {it.kind === 'group' && (
                        <div className="table-bot-group">
                          <div className="table-edit-row">
                            <Pick
                              value={it.text.split(/\s+/)[0].toLowerCase()}
                              options={(['either', 'cycle'] as const).map((x) => ({
                                value: x,
                                label: t(`table.botEdit.group.${x}`)
                              }))}
                              onChange={(v) => save(setBotLine(text, it.line, v))}
                            />
                            {del(it.line, it.children?.at(-1)?.line ?? it.line)}
                          </div>
                          <ol className="table-flow-lines">
                            {(it.children ?? []).map((c) => (
                              <li key={c.line}>
                                {moveEditor(c.line, c.text)}
                                {del(c.line)}
                              </li>
                            ))}
                          </ol>
                          <button
                            onClick={() =>
                              save(
                                insertBotLines(text, it.children?.at(-1)?.line ?? it.line, [
                                  indentOf(botIndent(text, it.line) + 2) +
                                    'take 1 from=hand to=' +
                                    (places[0]?.value ?? 'hand')
                                ])
                              )
                            }
                          >
                            + {t('table.botEdit.addMove')}
                          </button>
                        </div>
                      )}
                      {it.kind !== 'group' && del(it.line)}
                    </li>
                  ))}
                </ol>
                {recipe?.after === r.end && recipeForm(recipe.form)}
                <div className="table-edit-row">
                  <button
                    className="primary"
                    title={t('table.botEdit.recipeHint')}
                    onClick={() =>
                      setRecipe({
                        after: r.end,
                        indent: inner,
                        form: {
                          kind: 'takeBest',
                          from: places[0]?.value ?? '',
                          field: fields[0] ?? '',
                          to: '',
                          keep: '5',
                          button: buttons[0] ?? ''
                        }
                      })
                    }
                  >
                    + {t('table.botEdit.recipe')}
                  </button>
                  <button
                    onClick={() =>
                      save(
                        insertBotLines(
                          text,
                          r.items.filter((x) => x.kind === 'if').at(-1)?.line ?? r.line,
                          [inner + 'if hand > 0']
                        )
                      )
                    }
                  >
                    + {t('table.botEdit.addCond')}
                  </button>
                  <button
                    onClick={() =>
                      save(
                        insertBotLines(text, r.end, [
                          inner + `take 1 from=${places[0]?.value ?? 'hand'}`
                        ])
                      )
                    }
                  >
                    + {t('table.botEdit.addMove')}
                  </button>
                  <button
                    title={t('table.botEdit.addGroupHint')}
                    onClick={() =>
                      save(
                        insertBotLines(text, r.end, [
                          inner + 'either',
                          inner + `  take 1 from=${places[0]?.value ?? 'hand'} best=punti`,
                          inner + `  take 1 from=${places[0]?.value ?? 'hand'} least=punti`
                        ])
                      )
                    }
                  >
                    + {t('table.botEdit.addGroup')}
                  </button>
                </div>
              </details>
            )
          })}
          <button
            onClick={() => {
              const last = Math.max(outline.header?.line ?? -1, ...outline.rules.map((r) => r.end))
              save(
                insertBotLines(text, last, [
                  '',
                  ruleLine({
                    label: t('table.botEdit.ruleN', { n: outline.rules.length + 1 }),
                    step: steps[0] ?? '',
                    weight: 1,
                    again: false
                  }),
                  '  pass'
                ])
              )
            }}
          >
            + {t('table.botEdit.addRule')}
          </button>

          <h4>{t('table.botEdit.calcs')}</h4>
          <p className="muted table-help">{t('table.botEdit.calcsHelp')}</p>
          <ol className="table-flow-lines">
            {outline.calcs.map((c) => {
              const m = /^calc\s+([\p{L}\p{N}_]+)\s*=\s*(.*)$/su.exec(c.text)
              return (
                <li key={c.line} className="table-edit-row">
                  <Text
                    width={120}
                    value={m?.[1] ?? ''}
                    onCommit={(v) =>
                      /^[\p{L}\p{N}_]+$/u.test(v.trim()) &&
                      save(setBotLine(text, c.line, `calc ${v.trim()} = ${m?.[2] ?? '0'}`))
                    }
                  />
                  =
                  <Text
                    value={m?.[2] ?? ''}
                    onCommit={(v) =>
                      save(setBotLine(text, c.line, `calc ${m?.[1] ?? 'x'} = ${v.trim() || '0'}`))
                    }
                  />
                  {del(c.line)}
                </li>
              )
            })}
          </ol>
          <button
            onClick={() => {
              const lines = text.split(/\r?\n/)
              save(
                insertBotLines(text, lines.length - 1, [
                  `calc ${t('table.botEdit.calcName')}${outline.calcs.length + 1} = 0`
                ])
              )
            }}
          >
            + {t('table.botEdit.addCalc')}
          </button>
        </>
      )}
    </section>
  )
}
