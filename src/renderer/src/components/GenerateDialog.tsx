import { useCopiesColumn } from '../set/copiesContext'
import { Fragment, useContext, useMemo, useState } from 'react'
import NumInput from './NumInput'
import { confirmKey } from './confirm'
import type { Sheet } from '../../../shared/project'
import { assetRefName, isImageAsset } from '../../../shared/model/assets'
import {
  addGenerated,
  countChoices,
  emptyColumn,
  isRandomSpec,
  fieldsOf,
  generateCards,
  countOrders,
  MAX_GENERATED,
  parseWeighted,
  sequenceRound,
  choiceText,
  EMPTY_VALUE,
  outsideOptions,
  valueCounts,
  type GenerateMode,
  type GeneratorColumn,
  type RandomOptions,
  type SequenceOptions,
  type SavedGeneration,
  type SequenceShuffle,
  type SetGenerator,
  generationKey,
  saveGeneration
} from '../../../shared/model/generate'
import { walkLayers } from '../../../shared/model/normalize'
import { templateColumns, type ListColumn } from '../../../shared/model/sheet'
import { TEMPLATE_COLUMN } from '../../../shared/model/inherit'
import { isEmptyOption } from '../../../shared/model/template'
import { OptionThumb } from '../editor/ListOptions'
import type { Template } from '../../../shared/model/template'
import { Dialog } from '../editor/dialogs'
import { useI18n } from '../i18n/context'
import { AssetsContext, useDecimalComma, VariablesContext } from '../render/assets'
import { palette, resolveColor } from '../../../shared/model/variables'
import MarkupText from '../render/MarkupText'
import Segmented from './Segmented'
import FormulaDialog from './FormulaDialog'
import { isCopiesName } from '../../../shared/model/copies'

// Generatore di carte: insiemi di valori → tutte le combinazioni, carte estratte a caso o valori
// in sequenza, come righe del set.
// Vedi docs/specifica.md, sezione 8.3.

const PREVIEW_ROWS = 8

type Kind = 'all' | 'random' | 'sequence'

const newSeed = (): number => Math.floor(Math.random() * 1000000)

/** Nella finestra i valori si scrivono come testo; nel modello sono un elenco */
interface Draft extends GeneratorColumn {
  text: string
}

/**
 * Cosa cambia nel set oltre alle carte: il seme e le impostazioni per Rigenera (generator null:
 * non ci sono più carte a caso da rigenerare; undefined: restano quelle di prima) e l'elenco
 * delle generazioni salvate, se la generazione ha un nome
 */
export interface GenerateChanges {
  seed: number | undefined
  generator: SetGenerator | null | undefined
  generations?: SavedGeneration[]
}

interface Props {
  sheet: Sheet
  template: Template | null
  /**
   * Colonne con un elenco di voci: quelle dei livelli con la fonte «Elenco» e la colonna template
   * (le varianti e gli altri template con le misure del set). I valori si scelgono a spunte.
   */
  choices?: Map<string, ListColumn>
  /** Seme del set: si parte da quello */
  seed?: number
  /** Ultima generazione a caso del set: la finestra riparte da quelle impostazioni */
  generator?: SetGenerator
  /** Generazioni salvate con un nome nel set */
  generations?: SavedGeneration[]
  /** Le carte generate e, se cambiano, seme, Rigenera e generazioni salvate */
  onApply(sheet: Sheet, changes?: GenerateChanges): void
  /** Toglie una generazione salvata: l'elenco senza quella, che il set salva subito */
  onDeleteGeneration(generations: SavedGeneration[]): void
  onClose(): void
}

/**
 * La finestra riparte da capo quando si richiama una generazione salvata: tutti i campi prendono
 * i valori di quella
 */
export default function GenerateDialog(props: Props): React.JSX.Element {
  const [loaded, setLoaded] = useState<{ n: number; saved?: SavedGeneration }>({ n: 0 })
  return (
    <GenerateForm
      key={loaded.n}
      {...props}
      initial={loaded.saved}
      onLoad={(saved) => setLoaded((l) => ({ n: l.n + 1, saved }))}
    />
  )
}

function GenerateForm({
  sheet,
  template,
  choices = NO_CHOICES,
  seed: setSeed0,
  generator,
  generations = [],
  initial,
  onLoad,
  onApply,
  onDeleteGeneration,
  onClose
}: Props & {
  /** La generazione salvata richiamata: i campi partono da quella */
  initial?: SavedGeneration
  onLoad(saved: SavedGeneration | undefined): void
}): React.JSX.Element {
  const { t } = useI18n()
  const assets = useContext(AssetsContext)
  const copiesCol = useCopiesColumn()
  const columns = useMemo(
    () =>
      [
        ...new Set([
          ...(template ? templateColumns(template) : []),
          ...choices.keys(),
          ...sheet.headers.filter((h) => h && !h.includes('.'))
        ])
      ].filter((c) => !isCopiesName(c) && c !== copiesCol),
    [template, choices, sheet.headers, copiesCol]
  )
  /** Le voci come si scrivono tra i valori: «Vuoto» (uno spazio) diventa "" */
  const tokens = useMemo(
    () =>
      new Map(
        [...choices].map(([k, c]) => [
          k,
          { ...c, options: c.options.map((o) => (isEmptyOption(o) ? EMPTY_VALUE : o)) }
        ])
      ),
    [choices]
  )
  /** Colonne dei livelli immagine: vi si scrive il nome dell'immagine, non {icona} */
  const imageColumns = useMemo(
    () =>
      new Set(
        template
          ? walkLayers([...template.front, ...template.back])
              .filter((l) => l.type === 'image' && l.source.kind === 'column')
              .map((l) => (l.source.kind === 'column' && l.source.column) || l.name)
          : []
      ),
    [template]
  )
  const folders = useMemo(
    () =>
      [
        ...new Set(
          assets
            .filter(isImageAsset)
            .map((a) => (a.includes('/') ? a.slice(0, a.lastIndexOf('/')) : ''))
        )
      ].sort(),
    [assets]
  )

  /** Colonna con le voci da scegliere: i valori si scrivono così come sono, uno per cella */
  const choiceOf = (column: string): ListColumn | undefined => tokens.get(column.trim())
  const plainColumn = (column: string): boolean =>
    imageColumns.has(column.trim()) || !!choiceOf(column)
  const draft = (column = ''): Draft => ({
    ...emptyColumn(column),
    icons: !plainColumn(column),
    text: ''
  })
  // si parte dalla generazione richiamata o, se non c'è, dall'ultima a caso del set
  const last = initial ? initial.spec : generator?.spec
  const [list, setList] = useState<Draft[]>(() =>
    last?.columns.length
      ? last.columns.map((c) => ({ ...c, text: (c as Partial<Draft>).text ?? c.values.join('\n') }))
      : [draft(columns[0] ?? '')]
  )
  const [filter, setFilter] = useState(last?.filter ?? '')
  const [copies, setCopies] = useState(last?.copies ?? 1)
  const [assistant, setAssistant] = useState(false)
  const [mode, setMode] = useState<GenerateMode>(() =>
    !sheet.rows.length ? 'replace' : (initial?.mode ?? 'append')
  )
  const [kind, setKind] = useState<Kind>(
    last?.random ? 'random' : last?.sequence ? 'sequence' : 'all'
  )
  const isRandom = kind === 'random'
  const isSequence = kind === 'sequence'
  const [count, setCount] = useState(last?.random?.count ?? Math.max(1, sheet.rows.length || 20))
  const [unique, setUnique] = useState(last?.random?.unique ?? false)
  const [seed, setSeed] = useState(
    () => initial?.spec.random?.seed ?? initial?.spec.sequence?.seed ?? setSeed0 ?? newSeed()
  )
  const random: RandomOptions | undefined = isRandom ? { count, seed, unique } : undefined
  // in sequenza: tutti i componenti del set o un numero di giri
  const [wholeSet, setWholeSet] = useState(sheet.rows.length > 0 && (initial?.wholeSet ?? true))
  const [rounds, setRounds] = useState(initial?.rounds ?? 2)
  const [order, setOrder] = useState<SequenceShuffle>(last?.sequence?.shuffle ?? 'none')
  // tutte le combinazioni: un giro o più, o tanti giri quanti ne servono per tutto il set
  const [allSet, setAllSet] = useState(initial?.allSet ?? false)
  const [allRounds, setAllRounds] = useState(initial?.spec.rounds ?? 1)
  // con un nome la generazione si salva nel set e si può richiamare; vuoto non si salva
  const [name, setName] = useState(initial?.name ?? '')
  const sameName = generations.find((g) => generationKey(g.name) === generationKey(name))
  const isAll = !isRandom && !isSequence
  const repeatTo = isAll && allSet && sheet.rows.length ? sheet.rows.length : undefined
  const round = sequenceRound(list)
  const sequence: SequenceOptions | undefined = isSequence
    ? {
        count: wholeSet && sheet.rows.length ? sheet.rows.length : rounds * round,
        shuffle: order,
        seed
      }
    : undefined
  const chooseKind = (k: Kind): void => {
    setKind(k)
    // la sequenza su tutto il set riempie le righe che ci sono
    if (k === 'sequence' && wholeSet && sheet.rows.length) setMode('update')
  }

  const update = (i: number, patch: Partial<Draft>): void =>
    setList((l) =>
      l.map((c, j) => {
        if (j !== i) return c
        const next = { ...c, ...patch }
        if (patch.text !== undefined) {
          const parsed = parseWeighted(patch.text)
          next.values = parsed.values
          next.weights = parsed.weights
          next.sequence = parsed.sequence
        }
        // cambiando colonna si sceglie di nuovo se i valori sono icone nel testo
        if (patch.column !== undefined && patch.icons === undefined)
          next.icons = !plainColumn(patch.column)
        // nelle colonne con le voci ogni cella ha una voce sola
        if (patch.column !== undefined && choiceOf(patch.column)) next.pick = 1
        return next
      })
    )

  const fromFolder = (i: number, folder: string): void => {
    const names = assets
      .filter((a) => isImageAsset(a) && a.slice(0, Math.max(0, a.lastIndexOf('/'))) === folder)
      .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
      .map((a) => assetRefName(a, assets))
    update(i, { text: names.join('\n') })
  }

  const decimalComma = useDecimalComma()
  const result = useMemo(
    () =>
      generateCards({
        columns: list,
        filter: isSequence ? '' : filter,
        copies,
        random,
        sequence,
        repeatTo,
        rounds: isAll ? allRounds : undefined,
        decimalComma
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      list,
      filter,
      copies,
      kind,
      count,
      seed,
      unique,
      decimalComma,
      sequence?.count,
      order,
      repeatTo,
      allRounds
    ]
  )
  const active = list.filter((c) => c.column.trim() && c.values.length)
  /** Una colonna dell'anteprima mostra le icone se uno degli insiemi che la riempiono le usa */
  const iconColumn = (h: string): boolean =>
    active.some((c) => fieldsOf(c, isRandom).includes(h) && c.icons)
  /** Il valore di una cella dell'anteprima non è tra le voci della sua colonna */
  const unknownCell = (h: string, v: string): boolean => {
    const ch = tokens.get(h)
    return !!ch && outsideOptions([v], ch.options, h === TEMPLATE_COLUMN).length > 0
  }
  const shown = result.rows.slice(0, PREVIEW_ROWS)
  // aggiornando, le carte generate vanno nelle righe presenti; quelle in più si accodano
  const updated = mode === 'update' ? Math.min(sheet.rows.length, result.rows.length) : 0
  const added = result.rows.length - updated
  const cols = result.headers.length - 1

  return (
    <Dialog title={t('generate.title')} onClose={onClose} guide="generate" videos="generate">
      <div className="generate-dialog">
        {generations.length > 0 && (
          <div className="generate-row generate-saved">
            <label>
              {t('generate.saved')}
              <select
                value={initial ? initial.name : ''}
                title={t('generate.savedHint')}
                onChange={(e) =>
                  onLoad(generations.find((g) => g.name === e.target.value) ?? undefined)
                }
              >
                <option value="">{t('generate.savedNone')}</option>
                {generations.map((g) => (
                  <option key={g.name} value={g.name}>
                    {g.name}
                  </option>
                ))}
              </select>
            </label>
            {initial && (
              <button
                className="danger"
                title={t('generate.deleteSavedHint')}
                onClick={async () => {
                  if (
                    !(await confirmKey(
                      t,
                      'generate.deleteSavedConfirm',
                      { name: initial.name },
                      { danger: true }
                    ))
                  )
                    return
                  onDeleteGeneration(
                    generations.filter((g) => generationKey(g.name) !== generationKey(initial.name))
                  )
                  onLoad(undefined)
                }}
              >
                {t('generate.deleteSaved')}
              </button>
            )}
          </div>
        )}
        <div className="generate-row">
          <span>{t('generate.kind')}</span>
          <Segmented<Kind>
            value={kind}
            options={[
              ['all', t('generate.all'), t('generate.allHint')],
              ['random', t('generate.random'), t('generate.randomHint')],
              ['sequence', t('generate.sequence'), t('generate.sequenceHint')]
            ]}
            onChange={chooseKind}
          />
        </div>
        <p className="field-note">
          {t(
            isRandom
              ? 'generate.randomIntro'
              : isSequence
                ? 'generate.sequenceIntro'
                : 'generate.intro'
          )}
        </p>
        {list.map((c, i) => {
          const n = countChoices(c.values.length, c.pick, c.repeat, c.ordered, c.values, c.limits)
          const more = c.more ?? []
          /** A caso: quanti valori si estraggono per carta, in tutte le colonne dell'insieme */
          const draws = isSequence
            ? 1
            : isRandom
              ? c.pick * Math.max(1, fieldsOf(c, true).length)
              : c.pick
          const seqLength = (c.sequence ?? c.values).length
          const setMore = (next: string[]): void => update(i, { more: next })
          const choice = choiceOf(c.column)
          const outside = choice
            ? outsideOptions(c.values, choice.options, c.column.trim() === TEMPLATE_COLUMN)
            : []
          return (
            <fieldset key={i} className="generate-set">
              <div className="generate-row">
                <label>
                  {t('generate.column')}
                  <ColumnPicker
                    columns={columns}
                    value={c.column}
                    onChange={(column) => update(i, { column })}
                  />
                </label>
                {isRandom &&
                  more.map((m, k) => (
                    <span key={k} className="generate-more">
                      <ColumnPicker
                        columns={columns}
                        value={m}
                        onChange={(column) => setMore(more.map((x, j) => (j === k ? column : x)))}
                      />
                      <button
                        className="icon-btn"
                        title={t('generate.removeField')}
                        onClick={() => setMore(more.filter((_, j) => j !== k))}
                      >
                        ×
                      </button>
                    </span>
                  ))}
                {isRandom && (
                  <button
                    title={t('generate.addFieldHint')}
                    onClick={() => {
                      const used = new Set(fieldsOf(c, true))
                      setMore([...more, columns.find((x) => !used.has(x)) ?? ''])
                    }}
                  >
                    {t('generate.addField')}
                  </button>
                )}
                {!choice && (
                  <label>
                    {t(isRandom ? 'generate.pickRandom' : 'generate.pick')}
                    <NumInput
                      className="num narrow"
                      min={1}
                      max={10}
                      value={c.pick}
                      onChange={(e) =>
                        update(i, { pick: Math.max(1, Math.min(10, Number(e.target.value) || 1)) })
                      }
                    />
                  </label>
                )}
                {list.length > 1 && (
                  <button
                    className="icon-btn danger"
                    title={t('generate.removeSet')}
                    onClick={() => setList((l) => l.filter((_, j) => j !== i))}
                  >
                    ×
                  </button>
                )}
              </div>
              {choice ? (
                <ChoicePicker
                  choice={choice}
                  text={c.text}
                  outside={outside}
                  isTemplate={c.column.trim() === TEMPLATE_COLUMN}
                  counts={!isAll}
                  onChange={(text) => update(i, { text })}
                />
              ) : (
                <label className="generate-values">
                  {t('generate.values')}
                  <textarea
                    rows={3}
                    value={c.text}
                    placeholder={t('generate.valuesHint')}
                    onChange={(e) => update(i, { text: e.target.value })}
                  />
                </label>
              )}
              <div className="generate-row">
                {folders.length > 0 && !choice && (
                  <select
                    value=""
                    title={t('generate.fromFolderHint')}
                    onChange={(e) =>
                      e.target.value !== '' && fromFolder(i, e.target.value.slice(1))
                    }
                  >
                    <option value="">{t('generate.fromFolder')}</option>
                    {folders.map((f) => (
                      <option key={f} value={`/${f}`}>
                        {f || 'assets'}
                      </option>
                    ))}
                  </select>
                )}
                {!choice && (
                  <label className="check">
                    <input
                      type="checkbox"
                      checked={c.icons}
                      onChange={(e) => update(i, { icons: e.target.checked })}
                    />
                    {t('generate.icons')}
                  </label>
                )}
                {draws > 1 && (
                  <label
                    className="check"
                    title={isRandom ? t('generate.repeatRandomHint') : undefined}
                  >
                    <input
                      type="checkbox"
                      checked={c.repeat}
                      onChange={(e) => update(i, { repeat: e.target.checked })}
                    />
                    {t('generate.repeat')}
                  </label>
                )}
                {c.pick > 1 && (
                  <>
                    {!isSequence && (
                      <label className="check">
                        <input
                          type="checkbox"
                          checked={c.ordered}
                          onChange={(e) => update(i, { ordered: e.target.checked })}
                        />
                        {t('generate.ordered')}
                      </label>
                    )}
                    <label>
                      {t('generate.separator')}
                      <input
                        className="narrow"
                        value={c.separator}
                        onChange={(e) => update(i, { separator: e.target.value })}
                      />
                    </label>
                  </>
                )}
                <span className="muted small spacer-left">
                  {!c.values.length
                    ? t('generate.noValues')
                    : isSequence
                      ? t('generate.setSequence', { n: seqLength })
                      : isRandom
                        ? t('generate.setDraws', { values: c.values.length, n: draws })
                        : t('generate.setCount', { values: c.values.length, n })}
                </span>
              </div>
              {draws > 1 && c.values.length > 0 && (
                <details className="generate-limits">
                  <summary>{t('generate.limits')}</summary>
                  <p className="muted small">
                    {t(isRandom ? 'generate.limitsRandomHint' : 'generate.limitsHint')}
                  </p>
                  <div className="generate-limit-grid">
                    <span />
                    <span className="muted small">{t('generate.min')}</span>
                    <span className="muted small">{t('generate.max')}</span>
                    {c.values.map((v) => {
                      const lim = c.limits?.[v] ?? {}
                      const setLim = (key: 'min' | 'max', raw: string): void => {
                        const next = { ...lim }
                        if (raw.trim() === '') delete next[key]
                        else next[key] = Math.max(0, Math.round(Number(raw)) || 0)
                        update(i, { limits: { ...c.limits, [v]: next } })
                      }
                      return (
                        <Fragment key={v}>
                          <span className="generate-limit-value">
                            {c.icons && !/^-?\d+([.,]\d+)?$/.test(v) ? (
                              <MarkupText
                                text={`{${v}} ${v}`}
                                unit={3}
                                ratio={1}
                                paragraphSpacing={0}
                              />
                            ) : (
                              v
                            )}
                          </span>
                          <NumInput
                            allowEmpty
                            className="num narrow"
                            min={0}
                            max={draws}
                            placeholder="0"
                            value={lim.min ?? ''}
                            onChange={(e) => setLim('min', e.target.value)}
                          />
                          <NumInput
                            allowEmpty
                            className="num narrow"
                            min={0}
                            max={draws}
                            placeholder={String(c.repeat ? draws : 1)}
                            value={lim.max ?? ''}
                            onChange={(e) => setLim('max', e.target.value)}
                          />
                        </Fragment>
                      )
                    })}
                  </div>
                </details>
              )}
            </fieldset>
          )
        })}
        <div className="generate-row">
          <button onClick={() => setList((l) => [...l, draft('')])}>{t('generate.addSet')}</button>
        </div>
        {!isSequence && (
          <div className="generate-row">
            <label className="grow">
              {t('generate.filter')}
              <span className="generate-filter">
                <input
                  value={filter}
                  placeholder={t('generate.filterHint')}
                  onChange={(e) => setFilter(e.target.value)}
                />
                <button
                  type="button"
                  className="pick-btn fx-button"
                  title={t('fx.open')}
                  onClick={() => setAssistant(true)}
                >
                  fx
                </button>
              </span>
            </label>
            <label>
              {t('generate.copies')}
              <NumInput
                className="num narrow"
                min={1}
                value={copies}
                onChange={(e) => setCopies(Math.max(1, Number(e.target.value) || 1))}
              />
            </label>
          </div>
        )}
        {isAll && (
          <div className="generate-row">
            <span>{t('generate.howMany')}</span>
            {sheet.rows.length > 0 && (
              <label className="check" title={t('generate.allSetHint')}>
                <input
                  type="radio"
                  checked={allSet}
                  onChange={() => {
                    setAllSet(true)
                    setMode('update')
                  }}
                />
                {t('generate.howManySet', { n: sheet.rows.length })}
              </label>
            )}
            <label className="check" title={t('generate.allRoundsHint')}>
              {sheet.rows.length > 0 && (
                <input
                  type="radio"
                  checked={!allSet || !sheet.rows.length}
                  onChange={() => setAllSet(false)}
                />
              )}
              {t('generate.howManyRounds')}
              <NumInput
                className="num narrow"
                min={1}
                max={MAX_GENERATED}
                value={allRounds}
                onChange={(e) => {
                  setAllRounds(Math.max(1, Math.min(MAX_GENERATED, Number(e.target.value) || 1)))
                  setAllSet(false)
                }}
              />
            </label>
            {(result.round ?? 0) > 0 && (
              <span className="muted small">{t('generate.roundCards', { n: result.round! })}</span>
            )}
          </div>
        )}
        {isSequence && (
          <>
            <div className="generate-row">
              <span>{t('generate.howMany')}</span>
              {sheet.rows.length > 0 && (
                <label className="check" title={t('generate.howManySetHint')}>
                  <input
                    type="radio"
                    checked={wholeSet}
                    onChange={() => {
                      setWholeSet(true)
                      setMode('update')
                    }}
                  />
                  {t('generate.howManySet', { n: sheet.rows.length })}
                </label>
              )}
              <label className="check" title={t('generate.howManyRoundsHint')}>
                {sheet.rows.length > 0 && (
                  <input
                    type="radio"
                    checked={!wholeSet || !sheet.rows.length}
                    onChange={() => {
                      setWholeSet(false)
                      if (mode === 'update') setMode('append')
                    }}
                  />
                )}
                {t('generate.howManyRounds')}
                <NumInput
                  className="num narrow"
                  min={1}
                  max={MAX_GENERATED}
                  value={rounds}
                  onChange={(e) => {
                    setRounds(Math.max(1, Math.min(MAX_GENERATED, Number(e.target.value) || 1)))
                    if (wholeSet && sheet.rows.length) {
                      setWholeSet(false)
                      if (mode === 'update') setMode('append')
                    }
                  }}
                />
              </label>
              {round > 0 && (
                <span className="muted small">{t('generate.roundCards', { n: round })}</span>
              )}
              <span className="spacer" />
              {/* aggiornando, le copie del set restano come sono */}
              {mode !== 'update' && (
                <label>
                  {t('generate.copies')}
                  <NumInput
                    className="num narrow"
                    min={1}
                    value={copies}
                    onChange={(e) => setCopies(Math.max(1, Number(e.target.value) || 1))}
                  />
                </label>
              )}
            </div>
            <div className="generate-row">
              <span>{t('generate.order')}</span>
              <Segmented<SequenceShuffle>
                value={order}
                options={[
                  ['none', t('generate.orderNone'), t('generate.orderNoneHint')],
                  ['block', t('generate.orderBlock'), t('generate.orderBlockHint')],
                  ['distinct', t('generate.orderDistinct'), t('generate.orderDistinctHint')],
                  ['all', t('generate.orderAll'), t('generate.orderAllHint')]
                ]}
                onChange={setOrder}
              />
              {order === 'distinct' && list.length === 1 && (list[0].sequence ?? []).length > 1 && (
                <span className="muted small">
                  {t('generate.orders', {
                    n: countOrders(list[0].sequence ?? [], 1e7).toLocaleString()
                  })}
                </span>
              )}
              {order !== 'none' && (
                <>
                  <label title={t('generate.seedHint')}>
                    {t('generate.seed')}
                    <NumInput
                      className="num"
                      min={0}
                      value={seed}
                      onChange={(e) =>
                        setSeed(Math.max(0, Math.round(Number(e.target.value)) || 0))
                      }
                    />
                  </label>
                  <button title={t('generate.shuffleHint')} onClick={() => setSeed(newSeed())}>
                    🎲 {t('generate.shuffle')}
                  </button>
                </>
              )}
            </div>
          </>
        )}
        {isRandom && (
          <div className="generate-row">
            <label>
              {t('generate.count')}
              <NumInput
                className="num narrow"
                min={1}
                max={MAX_GENERATED}
                value={count}
                onChange={(e) =>
                  setCount(Math.max(1, Math.min(MAX_GENERATED, Number(e.target.value) || 1)))
                }
              />
            </label>
            <label className="check" title={t('generate.uniqueHint')}>
              <input
                type="checkbox"
                checked={unique}
                onChange={(e) => setUnique(e.target.checked)}
              />
              {t('generate.unique')}
            </label>
            <label title={t('generate.seedHint')}>
              {t('generate.seed')}
              <NumInput
                className="num"
                min={0}
                value={seed}
                onChange={(e) => setSeed(Math.max(0, Math.round(Number(e.target.value)) || 0))}
              />
            </label>
            <button title={t('generate.shuffleHint')} onClick={() => setSeed(newSeed())}>
              🎲 {t('generate.shuffle')}
            </button>
          </div>
        )}
        {result.impossible && <p className="field-error">{t('generate.impossible')}</p>}
        {result.filterError && (
          <p className="field-error">{t('generate.filterError', { error: result.filterError })}</p>
        )}
        <div className="generate-preview">
          <p className="small">
            <b>
              {result.rows.length === 1
                ? t('generate.oneCard')
                : t('generate.cards', { n: result.rows.length })}
            </b>
            {result.total !== result.rows.length &&
              !result.impossible &&
              ' ' + t(isRandom ? 'generate.ofRequested' : 'generate.ofTotal', { n: result.total })}
          </p>
          {result.truncated && (
            <p className="field-warning">{t('generate.truncated', { n: MAX_GENERATED })}</p>
          )}
          {shown.length > 0 && (
            <table>
              <thead>
                <tr>
                  {result.headers.slice(0, cols).map((h) => (
                    <th key={h}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {shown.map((r, i) => (
                  <tr key={i}>
                    {r.slice(0, cols).map((v, j) => (
                      <td
                        key={j}
                        title={
                          unknownCell(result.headers[j], v)
                            ? t('generate.notInList', { value: v })
                            : v
                        }
                        className={
                          unknownCell(result.headers[j], v) ? 'generate-unknown' : undefined
                        }
                      >
                        {isEmptyOption(v) && tokens.has(result.headers[j]) ? (
                          <span className="muted">{t('list.empty')}</span>
                        ) : iconColumn(result.headers[j]) ? (
                          <MarkupText text={v} unit={3} ratio={1} paragraphSpacing={0} />
                        ) : (
                          v
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {result.rows.length > PREVIEW_ROWS && (
            <p className="muted small">
              {t('generate.more', { n: result.rows.length - PREVIEW_ROWS })}
            </p>
          )}
        </div>
        {mode === 'update' && result.rows.length > 0 && (
          <p className="field-note">
            {t('generate.updateNote', {
              columns: result.headers.slice(0, cols).join(', '),
              n: updated,
              rows: sheet.rows.length
            })}
            {added > 0 && ' ' + t('generate.updateExtra', { n: added })}
          </p>
        )}
        <div className="generate-row generate-name">
          <label title={t('generate.nameHint')}>
            {t('generate.name')}
            <input
              type="text"
              value={name}
              placeholder={t('generate.namePlaceholder')}
              onChange={(e) => setName(e.target.value)}
            />
          </label>
          <span className="muted small">
            {!name.trim()
              ? t('generate.nameNotSaved')
              : sameName
                ? t('generate.nameReplaces', { name: sameName.name })
                : t('generate.nameSaved')}
          </span>
        </div>
        <div className="dialog-buttons">
          <Segmented<GenerateMode>
            value={mode}
            options={[
              ['append', t('generate.append'), t('generate.appendHint')],
              ...(sheet.rows.length
                ? [
                    ['update', t('generate.update'), t('generate.updateHint')] as [
                      GenerateMode,
                      string,
                      string
                    ]
                  ]
                : []),
              ['replace', t('generate.replace'), t('generate.replaceHint')]
            ]}
            onChange={setMode}
          />
          <span className="spacer" />
          <button onClick={onClose}>{t('dialog.cancel')}</button>
          <button
            className="primary"
            disabled={!result.rows.length}
            onClick={async () => {
              if (
                mode === 'replace' &&
                sheet.rows.length &&
                !(await confirmKey(
                  t,
                  'generate.replaceConfirm',
                  { n: sheet.rows.length },
                  { danger: true }
                ))
              )
                return
              const out = addGenerated(sheet, result, mode, copiesCol)
              const spec = {
                columns: list,
                filter: isSequence ? '' : filter,
                copies,
                random,
                sequence,
                repeatTo,
                rounds: isAll ? allRounds : undefined,
                decimalComma
              }
              const saved = name.trim()
                ? saveGeneration(generations, {
                    name,
                    spec,
                    mode,
                    ...(isSequence ? { wholeSet, rounds } : {}),
                    ...(isAll && allSet ? { allSet } : {})
                  })
                : undefined
              const keep = saved ? { generations: saved } : {}
              if (isRandomSpec(spec))
                // il set ricorda le impostazioni: Rigenera riscrive queste righe con un altro seme
                onApply(out, {
                  seed,
                  generator: { spec, from: mode === 'append' ? sheet.rows.length : 0 },
                  ...keep
                })
              else if (generator && mode !== 'append')
                onApply(out, { seed: setSeed0, generator: null, ...keep })
              else if (saved) onApply(out, { seed: setSeed0, generator: undefined, ...keep })
              else onApply(out)
            }}
          >
            {mode === 'update'
              ? t('generate.updateButton', { n: updated })
              : t('generate.create', { n: result.rows.length })}
          </button>
        </div>
      </div>
      {assistant && (
        <FilterAssistant
          filter={filter}
          list={list}
          random={random && { ...random, count: 1 }}
          onApply={setFilter}
          onClose={() => setAssistant(false)}
        />
      )}
    </Dialog>
  )
}

/** Assistente formule sul filtro: la condizione si calcola sulla prima carta senza filtro */
function FilterAssistant({
  filter,
  list,
  random,
  onApply,
  onClose
}: {
  filter: string
  list: GeneratorColumn[]
  random?: RandomOptions
  onApply(filter: string): void
  onClose(): void
}): React.JSX.Element {
  const { t } = useI18n()
  const first = useMemo(
    () => generateCards({ columns: list, filter: '', copies: 1, random }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [list]
  )
  const sample: Record<string, string> = {}
  first.headers.forEach((h, i) => !isCopiesName(h) && (sample[h] = first.rows[0]?.[i] ?? ''))
  const f = filter.trim()
  return (
    <FormulaDialog
      title={t('fx.filterTitle')}
      value={f && !f.startsWith('=') ? '=' + f : f}
      expect="bool"
      condition
      columns={first.headers.filter((h) => !isCopiesName(h))}
      layers={[]}
      sample={sample}
      sampleLabel={first.rows.length ? t('fx.firstGenerated') : undefined}
      onApply={(expr) => onApply(expr.trim().replace(/^=/, ''))}
      onClose={onClose}
    />
  )
}

const OTHER_COLUMN = '\u0000other'

const NO_CHOICES = new Map<string, ListColumn>()

/**
 * I valori di una colonna con le voci (fonte «Elenco» o colonna template): ogni voce si spunta e
 * ha la sua quantità, che in sequenza ripete la voce nel giro e a caso la rende più probabile. Il
 * testo resta modificabile a mano, per un ordine diverso da quello dell'elenco; i valori che non
 * sono tra le voci si segnalano.
 */
function ChoicePicker({
  choice,
  text,
  outside,
  isTemplate,
  counts: withCounts,
  onChange
}: {
  choice: ListColumn
  text: string
  outside: string[]
  isTemplate: boolean
  /** Si mostrano le quantità: in sequenza e a caso, non in tutte le combinazioni */
  counts: boolean
  onChange(text: string): void
}): React.JSX.Element {
  const { t } = useI18n()
  const variables = useContext(VariablesContext)
  const pal = useMemo(() => palette(variables), [variables])
  const counts = valueCounts(parseWeighted(text))
  // le voci si riconoscono come nel template: per i livelli senza badare alle maiuscole
  const key = (v: string): string => (isTemplate ? v.trim() : v.trim().toLowerCase())
  const written = new Map(Object.keys(counts).map((v) => [key(v), v]))
  const countOf = (o: string): number | undefined => {
    const w = written.get(key(o))
    return w === undefined ? undefined : counts[w]
  }
  const write = (o: string, n: number | undefined): void => {
    const next: Record<string, number> = {}
    for (const opt of choice.options) {
      const c = opt === o ? n : countOf(opt)
      if (c !== undefined) next[opt] = c
    }
    for (const v of outside) next[v] = counts[v] ?? 1
    onChange(choiceText(choice.options, next))
  }
  const label = (o: string): string =>
    o === EMPTY_VALUE ? t('list.empty') : o.replace(/\s+/g, ' ').trim() || '∅'
  return (
    <div className="generate-values generate-choices">
      <span className="generate-choices-head">
        {t(isTemplate ? 'generate.templates' : 'generate.choices')}
        <button
          type="button"
          onClick={() =>
            onChange(
              choiceText(
                choice.options,
                Object.fromEntries(choice.options.map((o) => [o, countOf(o) ?? 1]))
              )
            )
          }
        >
          {t('generate.choicesAll')}
        </button>
        <button type="button" onClick={() => onChange('')}>
          {t('generate.choicesNone')}
        </button>
      </span>
      <div className="generate-choice-grid">
        {choice.options.map((o) => {
          const n = countOf(o)
          return (
            <span key={o} className={'generate-choice' + (n !== undefined ? ' on' : '')}>
              <label className="check" title={o}>
                <input
                  type="checkbox"
                  checked={n !== undefined}
                  onChange={(e) => write(o, e.target.checked ? 1 : undefined)}
                />
                {o === EMPTY_VALUE ? (
                  <span className="list-swatch list-empty" aria-hidden="true" />
                ) : (
                  choice.type === 'image' && <OptionThumb name={o} />
                )}
                {choice.type === 'shape' && o !== EMPTY_VALUE && (
                  <span className="list-swatch" style={{ background: resolveColor(o, pal) }} />
                )}
                <span className="generate-choice-name">{label(o)}</span>
              </label>
              {n !== undefined && withCounts && (
                <NumInput
                  className="num narrow"
                  min={1}
                  max={100}
                  title={t('generate.choiceCount')}
                  value={n}
                  onChange={(e) =>
                    write(o, Math.max(1, Math.min(100, Math.round(Number(e.target.value)) || 1)))
                  }
                />
              )}
            </span>
          )
        })}
      </div>
      {outside.length > 0 && (
        <p className="field-warning">
          {t(isTemplate ? 'generate.unknownTemplates' : 'generate.outsideList', {
            values: outside.join(', ')
          })}
        </p>
      )}
      <details className="generate-choice-text">
        <summary>{t('generate.choicesText')}</summary>
        <textarea
          rows={3}
          value={text}
          placeholder={t('generate.valuesHint')}
          onChange={(e) => onChange(e.target.value)}
        />
      </details>
    </div>
  )
}

/**
 * La colonna da riempire: un elenco con tutte le colonne del template e del foglio, più "Altra
 * colonna…" per scriverne una nuova. Un campo con suggerimenti (datalist) mostrerebbe solo le
 * colonne che contengono il testo già scritto: con text1 scritto, non text2 e text3.
 */
function ColumnPicker({
  columns,
  value,
  onChange
}: {
  columns: string[]
  value: string
  onChange(column: string): void
}): React.JSX.Element {
  const { t } = useI18n()
  const known = columns.includes(value)
  const [free, setFree] = useState(!known && value !== '')
  if (free)
    return (
      <span className="generate-column-free">
        <input autoFocus value={value} onChange={(e) => onChange(e.target.value)} />
        <button title={t('generate.columnList')} onClick={() => setFree(false)}>
          ▾
        </button>
      </span>
    )
  return (
    <select
      value={known ? value : ''}
      onChange={(e) => {
        if (e.target.value === OTHER_COLUMN) setFree(true)
        else onChange(e.target.value)
      }}
    >
      {!known && <option value="">—</option>}
      {columns.map((c) => (
        <option key={c} value={c}>
          {c}
        </option>
      ))}
      <option value={OTHER_COLUMN}>{t('generate.otherColumn')}</option>
    </select>
  )
}
