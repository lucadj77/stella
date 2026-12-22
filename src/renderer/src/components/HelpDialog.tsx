import { useEffect, useMemo, useState } from 'react'
import { markWords, searchGuide, type GuidePart } from '../../../shared/guideSearch'
import { loadGuide } from './guideText'
import { ATTRIBUTES, BUILTIN_SHAPES, BUILTIN_STYLES } from '../../../shared/model/markup'
import { IMAGE_ATTRIBUTES } from '../../../shared/model/variables'
import { SYSTEM_VARIABLES } from '../../../shared/model/system'
import {
  DISCORD_URL,
  DONATE_URL,
  siteUrl,
  tutorialsUrl,
  type GuideSection
} from '../../../shared/donate'
import { videoStartUrl } from '../../../shared/videoSpots'
import { VideoList } from './VideoButton'
import { useCurrentVideos } from '../videoScreen'
import { guideImageLink, guideLink, guideSectionLink } from '../guideLinks'
import { Dialog } from '../editor/dialogs'
import { useI18n } from '../i18n/context'
import type { MessageKey } from '../i18n/en'
import Segmented from './Segmented'
import { isMacPlatform, platformKeys } from '../../../shared/keys'

// Aiuto interno: markup, campi e variabili (anche quelle di sistema), formule e scorciatoie, da
// consultare senza aprire la guida. Le parole chiave restano in inglese; vedi docs/guida.

type Tab = 'start' | 'text' | 'variables' | 'formulas' | 'keys'

const TAB_KEY = 'help.tab'

/** Markdown: cosa si scrive ($ è un testo di esempio) e la chiave della spiegazione */
const MARKDOWN: [string, MessageKey][] = [
  ['**$**', 'help.md.bold'],
  ['*$*', 'help.md.italic'],
  ['++$++', 'help.md.underline'],
  ['~~$~~', 'help.md.strike'],
  ['==$==', 'help.md.highlight'],
  ['^$^  ~$~', 'help.md.supsub'],
  ['# …  ## …', 'help.md.heading'],
  ['> …', 'help.md.note'],
  ['- …  1. …', 'help.md.list'],
  ['---', 'help.md.rule'],
  ['\\', 'help.md.break'],
  ['_$_', 'help.md.nowrap']
]

const FUNCTIONS = [
  'IF',
  'SWITCH',
  'AND',
  'OR',
  'NOT',
  'MIN',
  'MAX',
  'ABS',
  'ROUND',
  'FLOOR',
  'CEILING',
  'UPPER',
  'LOWER',
  'LEN',
  'CONCAT',
  'ISBLANK',
  'COUNTIN',
  'COUNTICONS',
  'INLIST',
  'MOD',
  'PICK',
  'CELLNUMBER',
  'DEAL',
  'RAND',
  'RANDBETWEEN'
] as const

const KEYS: [string, MessageKey][] = [
  ['⌘S', 'help.keys.save'],
  ['⌘O  ⌘W', 'help.keys.project'],
  ['⌘E  ⇧⌘E', 'help.keys.export'],
  ['⌘Z  ⇧⌘Z', 'help.keys.undo'],
  ['⌘A  Esc', 'help.keys.selectCards'],
  ['Alt+Enter', 'help.keys.cellBreak'],
  ['{  ↑ ↓  Enter', 'help.keys.suggest'],
  ['PgUp  PgDn', 'help.keys.page'],
  ['T  R  E  I  G  V  P', 'help.keys.tools'],
  ['⌘F', 'help.keys.search'],
  ['⌘D', 'help.keys.duplicate'],
  ['⌘C  ⌘X  ⌘V', 'help.keys.copy'],
  ['⌘G  ⇧⌘G', 'help.keys.group'],
  ['Del', 'help.keys.delete'],
  ['← → ↑ ↓  ⇧', 'help.keys.move'],
  ['⇧ / Alt', 'help.keys.drag'],
  ['⌘', 'help.keys.dragCenter'],
  ['⌘ + wheel', 'help.keys.zoom'],
  ['F1', 'help.keys.help']
]

/** Righe di codice e spiegazione, con un esempio facoltativo in una terza colonna */
function Table({
  rows
}: {
  rows: ([string, string] | [string, string, string])[]
}): React.JSX.Element {
  return (
    <table className="help-table">
      <tbody>
        {rows.map(([code, text, example]) => (
          <tr key={code}>
            <td>
              <code>{code}</code>
            </td>
            <td>{text}</td>
            {example !== undefined && (
              <td>
                <code>{example}</code>
              </td>
            )}
          </tr>
        ))}
      </tbody>
    </table>
  )
}

/** I primi passi: cosa si fa, con il capitolo della guida */
const STEPS: [MessageKey, MessageKey, GuideSection][] = [
  ['help.start.set', 'help.start.setText', 'set'],
  ['help.start.template', 'help.start.templateText', 'template'],
  ['help.start.component', 'help.start.componentText', 'set'],
  ['help.start.export', 'help.start.exportText', 'export']
]

/** Le parole che tornano in tutta l'app */
const GLOSSARY: MessageKey[] = [
  'help.word.component',
  'help.word.template',
  'help.word.set',
  'help.word.layer',
  'help.word.column',
  'help.word.bleed',
  'help.word.safe',
  'help.word.variable',
  'help.word.style',
  'help.word.assets'
]

function savedTab(): Tab | null {
  try {
    const v = localStorage.getItem(TAB_KEY)
    return v === 'start' || v === 'text' || v === 'variables' || v === 'formulas' || v === 'keys'
      ? v
      : null
  } catch {
    return null
  }
}

/** Quante immagini ha una sezione */
const images = (part: GuidePart): number => part.paragraphs.filter((p) => p.image).length

/** Un testo con le parole cercate evidenziate */
function Marked({ text, query }: { text: string; query: string }): React.JSX.Element {
  return (
    <>{markWords(text, query).map((m, i) => (m.hit ? <mark key={i}>{m.text}</mark> : m.text))}</>
  )
}

/** Un'immagine della guida, presa da GitHub solo quando si apre la sezione; se non arriva (senza
 * rete, o in una versione di prova che non ha ancora il suo tag) resta la descrizione */
function GuideImage({ src, alt }: { src: string; alt: string }): React.JSX.Element {
  const { t, lang } = useI18n()
  const [failed, setFailed] = useState(false)
  const url = guideImageLink(lang, src)
  return (
    <figure className="guide-hit-figure">
      {failed ? (
        <p className="muted">{t('help.search.imageMissing', { alt })}</p>
      ) : (
        <a href={url} target="_blank" rel="noreferrer" title={t('help.search.imageOpen')}>
          <img src={url} alt={alt} loading="lazy" onError={() => setFailed(true)} />
        </a>
      )}
      {!failed && alt && <figcaption className="muted">{alt}</figcaption>}
    </figure>
  )
}

/** Risultati della ricerca nella guida: titolo, un pezzo del testo, la sezione da leggere qui */
function GuideResults({
  query,
  only
}: {
  query: string
  /** Ancora di una sola sezione da mostrare aperta, al posto dei risultati di una ricerca */
  only?: string
}): React.JSX.Element {
  const { t, lang } = useI18n()
  const [parts, setParts] = useState<GuidePart[] | null>(null)
  const [failed, setFailed] = useState(false)
  const [open, setOpen] = useState<string | null>(only ?? null)
  useEffect(() => {
    let live = true
    loadGuide(lang).then(
      (p) => live && setParts(p),
      () => live && setFailed(true)
    )
    return () => {
      live = false
    }
  }, [lang])
  const hits = useMemo(
    () =>
      !parts
        ? []
        : only
          ? parts.filter((p) => p.anchor === only).map((part) => ({ part, snippet: '' }))
          : searchGuide(parts, query),
    [parts, query, only]
  )
  if (failed) return <p className="muted">{t('help.search.failed')}</p>
  if (!parts) return <p className="muted">{t('help.search.loading')}</p>
  if (!hits.length) return <p className="muted">{t('help.search.none', { q: query.trim() })}</p>
  return (
    <ol className="guide-hits">
      {hits.map(({ part, snippet }) => (
        <li key={part.anchor}>
          <div className="guide-hit-head">
            <button
              className="guide-hit-title"
              aria-expanded={open === part.anchor}
              onClick={() => setOpen(open === part.anchor ? null : part.anchor)}
            >
              <Marked text={part.title} query={query} />
            </button>
            {part.chapter && <span className="muted guide-hit-chapter">{part.chapter}</span>}
            {open !== part.anchor && images(part) > 0 && (
              <span className="muted guide-hit-chapter">
                {images(part) === 1
                  ? t('help.search.image')
                  : t('help.search.images', { n: images(part) })}
              </span>
            )}
            <a
              className="guide-hit-open"
              href={guideLink(lang, part.anchor)}
              target="_blank"
              rel="noreferrer"
            >
              {t('help.search.open')}
            </a>
          </div>
          {open === part.anchor ? (
            <div className="guide-hit-text">
              {part.paragraphs.map((p, i) =>
                p.image ? (
                  <GuideImage key={i} src={p.image.src} alt={p.image.alt} />
                ) : (
                  <p key={i} className={p.item ? 'guide-hit-item' : undefined}>
                    {p.lead && (
                      <strong>
                        <Marked text={p.lead} query={query} />
                      </strong>
                    )}
                    {p.lead && p.text && !/^[,.;:]/.test(p.text) && ' '}
                    <Marked text={p.text} query={query} />
                  </p>
                )
              )}
            </div>
          ) : (
            <p className="guide-hit-snippet">
              <Marked text={snippet} query={query} />
            </p>
          )}
        </li>
      ))}
    </ol>
  )
}

export default function HelpDialog({
  onClose,
  onTour,
  onAiTools,
  start = false,
  part
}: {
  /** Ancora di una sezione della guida da mostrare subito, scelta dalla ricerca delle funzioni */
  part?: string
  onClose(): void
  /** Rifà il giro guidato della schermata in cui si è */
  onTour?(): void
  /** Apre gli strumenti per le IA (CLI e skill), da qualsiasi schermata */
  onAiTools?(): void
  /** Apre sui primi passi: nessun progetto aperto, o un progetto ancora senza componenti */
  start?: boolean
}): React.JSX.Element {
  const { t, lang } = useI18n()
  const screenVideos = useCurrentVideos()
  const [tab, setTabState] = useState<Tab>(() => (start ? 'start' : (savedTab() ?? 'start')))
  const setTab = (v: Tab): void => {
    setTabState(v)
    try {
      localStorage.setItem(TAB_KEY, v)
    } catch {
      // la scheda torna quella di base
    }
  }
  const [query, setQuery] = useState('')
  const searching = query.trim().length >= 2
  const [shown, setShown] = useState(part)
  const field = t('help.sampleField')
  const icon = t('help.sampleIcon')

  return (
    <Dialog title={t('help.title')} onClose={onClose} className="help-backdrop">
      <div className="help-dialog">
        <p className="help-guide">
          <a href={guideLink(lang)} target="_blank" rel="noreferrer">
            {t('help.guide')}
          </a>
          {' · '}
          <a href={siteUrl(lang)} target="_blank" rel="noreferrer">
            {t('help.site')}
          </a>
          {' · '}
          <a href={DISCORD_URL} target="_blank" rel="noreferrer">
            {t('help.discord')}
          </a>
        </p>
        <p className="help-support">
          <a href={DONATE_URL} target="_blank" rel="noreferrer">
            {t('help.support')}
          </a>
        </p>
        {screenVideos.length > 0 && (
          <details className="help-screen-videos">
            <summary>{t('video.forScreen')}</summary>
            <div className="video-menu">
              <VideoList spots={screenVideos} />
            </div>
          </details>
        )}
        <input
          type="search"
          className="help-search"
          placeholder={t('help.search.placeholder')}
          aria-label={t('help.search.placeholder')}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            // Esc svuota la ricerca; con il campo già vuoto chiude la finestra come sempre
            if (e.key === 'Escape' && query) {
              e.stopPropagation()
              setQuery('')
            }
          }}
        />
        {searching ? (
          <div className="help-body">
            <GuideResults query={query} />
          </div>
        ) : shown ? (
          <div className="help-body">
            <button className="help-part-back" onClick={() => setShown(undefined)}>
              {t('help.part.back')}
            </button>
            <GuideResults key={shown} query="" only={shown} />
          </div>
        ) : (
          <>
            <Segmented<Tab>
              value={tab}
              onChange={setTab}
              options={[
                ['start', t('help.tab.start')],
                ['text', t('help.tab.text')],
                ['variables', t('help.tab.variables')],
                ['formulas', t('help.tab.formulas')],
                ['keys', t('help.tab.keys')]
              ]}
            />
            <div className="help-body">
              {tab === 'start' && (
                <>
                  <h3>{t('help.start.title')}</h3>
                  <ol className="help-steps">
                    {STEPS.map(([title, text, section]) => (
                      <li key={title}>
                        <strong>{t(title)}</strong> {t(text)}{' '}
                        <a href={guideSectionLink(section, lang)} target="_blank" rel="noreferrer">
                          {t('help.start.inGuide')}
                        </a>
                      </li>
                    ))}
                  </ol>
                  <h3>{t('help.start.videos')}</h3>
                  <p className="help-videos">
                    <a href={videoStartUrl(1, lang)} target="_blank" rel="noreferrer">
                      {t('help.start.overview')}
                    </a>
                    <a href={videoStartUrl(2, lang)} target="_blank" rel="noreferrer">
                      {t('help.start.firstComponent')}
                    </a>
                    <a href={tutorialsUrl(lang)} target="_blank" rel="noreferrer">
                      {t('welcome.allVideos')}
                    </a>
                  </p>
                  <h3>{t('help.start.words')}</h3>
                  <Table rows={GLOSSARY.map((k) => [t(`${k}.name` as MessageKey), t(k)])} />
                </>
              )}
              {tab === 'text' && (
                <>
                  <h3>{t('help.markdown')}</h3>
                  <Table
                    rows={MARKDOWN.map(([c, k]) => [c.replaceAll('$', t('help.sampleText')), t(k)])}
                  />
                  <h3>{t('help.attributes')}</h3>
                  <p>{t('help.attributesIntro')}</p>
                  <Table
                    rows={Object.keys(ATTRIBUTES).map((a) => [
                      a,
                      t(`markupHelp.attr.${a}` as MessageKey)
                    ])}
                  />
                  <p>
                    {t('help.styles', {
                      list: Object.keys(BUILTIN_STYLES)
                        .map((s) => '.' + s)
                        .join(', ')
                    })}{' '}
                    {t('help.shapes', { list: BUILTIN_SHAPES.join(', ') })}
                  </p>
                </>
              )}
              {tab === 'variables' && (
                <>
                  <h3>{t('help.fields')}</h3>
                  <Table
                    rows={[
                      [`{${field}}`, t('help.field.field')],
                      [`{${icon}}`, t('help.field.variable')],
                      [`{${icon}*3}  {${icon}*${field}}`, t('help.field.repeat')],
                      [`{${icon} tint=red size=150%}`, t('help.field.attrs')],
                      [t('help.field.paramsExample'), t('help.field.params')],
                      ['\\{  \\*  \\[', t('help.field.escape')]
                    ]}
                  />
                  <h3>{t('help.imageAttributes')}</h3>
                  <Table
                    rows={Object.keys(IMAGE_ATTRIBUTES).map((a) => [
                      a,
                      t(`markupHelp.attr.image.${a}` as MessageKey)
                    ])}
                  />
                  <h3>{t('help.system')}</h3>
                  <p>{t('help.systemIntro')}</p>
                  <Table
                    rows={SYSTEM_VARIABLES.map((v) => [`{${v}}`, t(`system.${v}` as MessageKey)])}
                  />
                </>
              )}
              {tab === 'formulas' && (
                <>
                  <p>{t('help.formulasIntro')}</p>
                  <Table
                    rows={[
                      [`{${field}}.png`, t('help.formula.text')],
                      [`{${field}}+2`, t('help.formula.math')],
                      [`=IF({${field}}>3; "A"; "B")`, t('help.formula.expr')],
                      ['= <> < > <= >=  &', t('help.formula.operators')]
                    ]}
                  />
                  <h3>{t('help.functions')}</h3>
                  <p>{t('help.examplesIntro')}</p>
                  <Table
                    rows={FUNCTIONS.map((f) => [
                      f,
                      t(`help.fn.${f}` as MessageKey),
                      t(`help.ex.${f}` as MessageKey)
                    ])}
                  />
                </>
              )}
              {tab === 'keys' && (
                <>
                  <Table
                    rows={KEYS.map(([c, k]) => [platformKeys(c, isMacPlatform(), lang), t(k)])}
                  />
                </>
              )}
            </div>
          </>
        )}
        <div className="dialog-buttons">
          {onAiTools && (
            <button className="help-ai" title={t('tip.aiTools')} onClick={onAiTools}>
              {t('app.aiTools')}
            </button>
          )}
          {onTour && <button onClick={onTour}>{t('tour.again')}</button>}
          <button className="primary" onClick={onClose}>
            {t('about.close')}
          </button>
        </div>
      </div>
    </Dialog>
  )
}
