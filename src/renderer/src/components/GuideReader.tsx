import { useEffect, useMemo, useRef, useState } from 'react'
import { resolveGuideLink, type GuideParagraph, type GuidePart } from '../../../shared/guideSearch'
import { loadGuide } from './guideText'
import { guideImageLink, guideLink } from '../guideLinks'
import { useI18n } from '../i18n/context'

// La guida completa letta dentro l'app, nella finestra Aiuto: l'indice dei capitoli a sinistra,
// una sezione alla volta a destra, con precedente e successiva. Il testo è quello che l'app porta
// con sé per la ricerca (docs/guida, docs/guide); le immagini arrivano da GitHub quando servono.

/** Un'immagine della guida, presa da GitHub solo quando si mostra; se non arriva (senza rete, o
 * in una versione di prova che non ha ancora il suo tag) resta la descrizione */
export function GuideImage({
  src,
  alt,
  onFail
}: {
  src: string
  alt: string
  /** L'immagine non è arrivata */
  onFail?(): void
}): React.JSX.Element {
  const { t, lang } = useI18n()
  const [failed, setFailed] = useState(false)
  const url = guideImageLink(lang, src)
  return (
    <figure className="guide-hit-figure">
      {failed ? (
        <p className="muted">{t('help.search.imageMissing', { alt })}</p>
      ) : (
        <a href={url} target="_blank" rel="noreferrer" title={t('help.search.imageOpen')}>
          <img
            src={url}
            alt={alt}
            loading="lazy"
            onError={() => {
              setFailed(true)
              onFail?.()
            }}
          />
        </a>
      )}
      {!failed && alt && <figcaption className="muted">{alt}</figcaption>}
    </figure>
  )
}

/** I pezzi di una riga di Markdown: codice, grassetto, corsivo, link; il resto è testo */
const INLINE =
  /`([^`]+)`|\*\*(.+?)\*\*|\[([^\]]+)\]\(([^)\s]+)\)|<(https?:[^>\s]+)>|(?<![\p{L}\p{N}])_([^_]+)_(?![\p{L}\p{N}])|\*([^*\s][^*]*)\*/gu

/** Un testo con il suo Markdown, come si legge nella guida. I link senza protocollo (#ancora,
 * altro-file.md#ancora) vanno a onAnchor così come sono scritti; gli altri si aprono nel browser */
export function Inline({
  md,
  onAnchor
}: {
  md: string
  onAnchor(anchor: string): void
}): React.JSX.Element {
  const plain = (s: string): string =>
    s
      .replace(/<br\s*\/?>/g, ' ')
      .replace(/<\/?[a-z][^>]*>/gi, '')
      .replace(/\\([|*_[\]{}`<>\\])/g, '$1')
  const out: React.ReactNode[] = []
  let last = 0
  for (const m of md.matchAll(INLINE)) {
    if (m.index > last) out.push(plain(md.slice(last, m.index)))
    const key = out.length
    if (m[1] !== undefined) out.push(<code key={key}>{m[1]}</code>)
    else if (m[2] !== undefined)
      out.push(
        <strong key={key}>
          <Inline md={m[2]} onAnchor={onAnchor} />
        </strong>
      )
    else if (m[3] !== undefined) {
      const href = m[4]
      const label = <Inline md={m[3]} onAnchor={onAnchor} />
      if (!/^[a-z]+:/i.test(href)) {
        // un'ancora o un altro file della guida: lo apre chi mostra il testo
        out.push(
          <a
            key={key}
            href={href}
            onClick={(e) => {
              e.preventDefault()
              onAnchor(href)
            }}
          >
            {label}
          </a>
        )
      } else {
        out.push(
          <a key={key} href={href} target="_blank" rel="noreferrer">
            {label}
          </a>
        )
      }
    } else if (m[5] !== undefined)
      out.push(
        <a key={key} href={m[5]} target="_blank" rel="noreferrer">
          {m[5]}
        </a>
      )
    else out.push(<em key={key}>{plain(m[6] ?? m[7])}</em>)
    last = m.index + m[0].length
  }
  if (last < md.length) out.push(plain(md.slice(last)))
  return <>{out}</>
}

/** I paragrafi di una sezione, con immagini, elenchi, tabelle e blocchi di codice */
export function GuideParagraphs({
  paragraphs,
  onAnchor,
  onImageFail
}: {
  paragraphs: GuideParagraph[]
  onAnchor(anchor: string): void
  onImageFail?(): void
}): React.JSX.Element {
  return (
    <>
      {paragraphs.map((p, i) =>
        p.image ? (
          <GuideImage key={i} src={p.image.src} alt={p.image.alt} onFail={onImageFail} />
        ) : p.code ? (
          <pre key={i} className="guide-code">
            {p.text}
          </pre>
        ) : p.rows ? (
          <table key={i} className="guide-table">
            <thead>
              <tr>
                {p.rows[0].map((c, j) => (
                  <th key={j}>
                    <Inline md={c} onAnchor={onAnchor} />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {p.rows.slice(1).map((r, k) => (
                <tr key={k}>
                  {r.map((c, j) => (
                    <td key={j}>
                      <Inline md={c} onAnchor={onAnchor} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p key={i} className={p.item ? 'guide-hit-item' : undefined}>
            {p.lead && <strong>{p.lead}</strong>}
            {p.lead && p.text && !/^[,.;:]/.test(p.text) && ' '}
            {p.md ? <Inline md={p.md} onAnchor={onAnchor} /> : p.text}
          </p>
        )
      )}
    </>
  )
}

/** L'indirizzo su GitHub di una sezione: ancora della guida o file.md#ancora di un altro documento */
function onlineUrl(lang: string, anchor: string): string {
  return /\.md(#|$)/.test(anchor) ? new URL(anchor, guideLink(lang)).href : guideLink(lang, anchor)
}

/** La guida completa: indice a sinistra, la sezione scelta a destra */
/** Grandezza del testo della guida, in pixel: A− e A+ la cambiano, Stella la ricorda */
const SIZE_KEY = 'guide.textSize'
const SIZES = [12, 13, 14, 15, 16, 18, 20, 22, 24]
const BASE_SIZE = 15

function savedSize(): number {
  try {
    const n = Number(localStorage.getItem(SIZE_KEY))
    return SIZES.includes(n) ? n : BASE_SIZE
  } catch {
    return BASE_SIZE
  }
}

/** La grandezza del testo, uguale nella finestra Aiuto e in quella a parte */
function useGuideSize(): [number, (n: number) => void] {
  const [size, setSize] = useState(savedSize)
  useEffect(() => {
    // l'altra finestra della guida l'ha cambiata
    const f = (e: StorageEvent): void => {
      if (e.key === SIZE_KEY) setSize(savedSize())
    }
    window.addEventListener('storage', f)
    return () => window.removeEventListener('storage', f)
  }, [])
  const set = (n: number): void => {
    setSize(n)
    try {
      localStorage.setItem(SIZE_KEY, String(n))
    } catch {
      // resta per questa volta
    }
  }
  return [size, set]
}

/** Connessione a internet, seguita mentre la pagina è aperta */
function useOnline(): boolean {
  const [online, setOnline] = useState(() => navigator.onLine)
  useEffect(() => {
    const on = (): void => setOnline(true)
    const off = (): void => setOnline(false)
    window.addEventListener('online', on)
    window.addEventListener('offline', off)
    return () => {
      window.removeEventListener('online', on)
      window.removeEventListener('offline', off)
    }
  }, [])
  return online
}

export default function GuideReader({
  anchor,
  onBack,
  onDetach
}: {
  /** Sezione da mostrare per prima; senza, il primo capitolo */
  anchor?: string
  /** Torna al resto dell'Aiuto; manca nella finestra della guida */
  onBack?(): void
  /** Apre la guida, alla sezione data, in una finestra a parte */
  onDetach?(anchor: string): void
}): React.JSX.Element {
  const { t, lang } = useI18n()
  const [parts, setParts] = useState<GuidePart[] | null>(null)
  const [failed, setFailed] = useState(false)
  const [at, setAt] = useState<string | undefined>(undefined)
  const article = useRef<HTMLDivElement>(null)
  const nav = useRef<HTMLElement>(null)
  const online = useOnline()
  const [size, setSize] = useGuideSize()
  const step = SIZES.indexOf(size)
  // la sezione in cui un'immagine non è arrivata (senza rete, o GitHub non risponde)
  const [missing, setMissing] = useState<string | null>(null)
  useEffect(() => {
    let live = true
    loadGuide(lang).then(
      (p) => {
        if (!live) return
        setParts(p)
        // la sezione da cui si parte, cercata quando arriva il testo
        if (anchor) setAt(resolveGuideLink(p, anchor, undefined) ?? undefined)
      },
      () => live && setFailed(true)
    )
    return () => {
      live = false
    }
  }, [lang, anchor])
  const index = parts
    ? Math.max(
        0,
        parts.findIndex((p) => p.anchor === at)
      )
    : 0
  const part = parts?.[index]
  // il capitolo della sezione aperta: nell'indice se ne vedono le sezioni
  const chapter = useMemo(() => {
    if (!parts) return -1
    for (let i = index; i >= 0; i--) if (parts[i].level <= 2) return parts[i].level === 2 ? i : -1
    return -1
  }, [parts, index])
  // le sezioni di un capitolo, elencate sotto il suo testo
  const sections = useMemo(() => {
    if (!parts || parts[index]?.level !== 2) return []
    const out: GuidePart[] = []
    for (let i = index + 1; i < parts.length && parts[i].level > 2; i++)
      if (parts[i].level === 3) out.push(parts[i])
    return out
  }, [parts, index])
  useEffect(() => {
    article.current?.scrollTo({ top: 0 })
    nav.current
      ?.querySelector('[aria-current="true"]')
      ?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }, [part])
  const go = (href: string): void => {
    const found = parts && resolveGuideLink(parts, href, parts[index]?.anchor)
    if (found) setAt(found)
    else window.open(onlineUrl(lang, href.startsWith('#') ? href.slice(1) : href))
  }
  if (failed) return <p className="muted">{t('help.search.failed')}</p>
  if (!parts || !part) return <p className="muted">{t('help.read.loading')}</p>
  const prev = parts[index - 1]
  const next = parts[index + 1]
  const pictures = part.paragraphs.some((p) => p.image)
  return (
    <div className="guide-reader">
      <div className="guide-reader-bar">
        {onBack && (
          <button className="help-part-back" onClick={onBack}>
            {t('help.part.back')}
          </button>
        )}
        <span className="guide-reader-links">
          <span className="guide-reader-zoom">
            <button
              onClick={() => setSize(SIZES[step - 1])}
              disabled={step <= 0}
              title={t('help.read.smaller')}
              aria-label={t('help.read.smaller')}
            >
              A−
            </button>
            <button
              onClick={() => setSize(SIZES[step + 1])}
              disabled={step >= SIZES.length - 1}
              title={t('help.read.bigger')}
              aria-label={t('help.read.bigger')}
            >
              A+
            </button>
          </span>
          {onDetach && (
            <button onClick={() => onDetach(part.anchor)} title={t('help.read.windowTip')}>
              {t('help.read.window')}
            </button>
          )}
          <a href={onlineUrl(lang, part.anchor)} target="_blank" rel="noreferrer">
            {t('help.read.online')}
          </a>
        </span>
      </div>
      {pictures && (!online || missing === part.anchor) && (
        <p className="guide-reader-offline" role="status">
          {t(online ? 'help.read.imagesFailed' : 'help.read.offline')}
        </p>
      )}
      <div className="guide-reader-body">
        <nav className="guide-reader-nav" ref={nav} aria-label={t('help.read.contents')}>
          {parts.map((p, i) => {
            // le sezioni si vedono solo nel capitolo aperto
            if (p.level > 2) {
              let c = i
              while (c > 0 && parts[c].level > 2) c--
              if (c !== chapter) return null
            }
            return (
              <button
                key={p.anchor}
                className={`guide-reader-entry level-${p.level}`}
                aria-current={i === index}
                onClick={() => setAt(p.anchor)}
              >
                {p.title}
              </button>
            )
          })}
        </nav>
        <div
          className="guide-reader-text guide-hit-text"
          ref={article}
          style={{ '--guide-size': `${size}px` } as React.CSSProperties}
        >
          {part.chapter && <div className="muted guide-hit-chapter">{part.chapter}</div>}
          {part.level === 2 ? <h2>{part.title}</h2> : <h3>{part.title}</h3>}
          <GuideParagraphs
            paragraphs={part.paragraphs}
            onAnchor={go}
            onImageFail={() => setMissing(part.anchor)}
          />
          {sections.length > 0 && (
            // un capitolo elenca le sue sezioni: alcuni hanno solo quelle
            <ul className="guide-reader-sections">
              {sections.map((p) => (
                <li key={p.anchor}>
                  <button className="link" onClick={() => setAt(p.anchor)}>
                    {p.title}
                  </button>
                </li>
              ))}
            </ul>
          )}
          <div className="guide-reader-steps">
            {prev ? (
              <button onClick={() => setAt(prev.anchor)} title={prev.title}>
                {t('help.read.prev')}
              </button>
            ) : (
              <span />
            )}
            {next && (
              <button className="primary" onClick={() => setAt(next.anchor)} title={next.title}>
                {t('help.read.next')}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
