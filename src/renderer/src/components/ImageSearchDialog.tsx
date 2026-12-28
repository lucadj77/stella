import { useContext, useEffect, useState } from 'react'
import {
  IMAGE_SOURCES,
  POLYHAVEN_SIZES,
  printCm,
  suggestImageName,
  type ImageHit,
  type ImageSearchOptions,
  type ImageSearchResult,
  type ImageSource,
  type OpenverseKeyStatus,
  type PolyHavenSize
} from '../../../shared/imageSearch'
import { licenseClass, type LicenseClass } from '../../../shared/iconify'
import { isValidAssetName } from '../../../shared/library'
import { messageFromError, type Message } from '../../../shared/messages'
import type { MessageKey } from '../i18n/en'
import { Dialog } from '../editor/dialogs'
import { useI18n } from '../i18n/context'
import { AssetsContext, publishAssetsUpdate } from '../render/assets'
import { getImagesFolder } from './imagesFolder'
import ImagesFolderField from './ImagesFolderField'
import Segmented from './Segmented'

// Cerca immagini (docs/specifica.md, 10.1.4): immagini libere da Openverse, texture di Poly Haven
// e opere del Met. Si sceglie un'immagine, si vede autore, licenza e grandezza di stampa, e la si
// scarica nel progetto con la sua voce in sources.json (quindi nei crediti).

const TAB_KEY = 'imageSearchSource'
const HIDE_KEY = 'iconifyHideRestricted'

/** Anteprime già ricevute, per fonte e id: restano finché l'app è aperta */
const thumbs = new Map<string, string | null>()
const thumbKey = (h: ImageHit): string => `${h.source}:${h.id}`

const licenseBadge = (c: LicenseClass): string =>
  c === 'free' ? 'license-free' : c === 'attribution' ? 'license-by' : 'license-restricted'

function load(key: string, fallback: string): string {
  try {
    return localStorage.getItem(key) ?? fallback
  } catch {
    return fallback
  }
}
function save(key: string, value: string): void {
  try {
    localStorage.setItem(key, value)
  } catch {
    // preferenza non essenziale
  }
}

/**
 * Anteprima ridotta a 256 px: quelle del Met sono grandi (fino a mezzo MB) e restano in memoria
 * finché l'app è aperta. Gli SVG restano come sono.
 */
async function shrink(src: string, max = 256): Promise<string> {
  if (src.startsWith('data:image/svg')) return src
  try {
    // un'immagine e non fetch: la Content-Security-Policy non ammette fetch di data:
    const bitmap = new Image()
    bitmap.src = src
    await bitmap.decode()
    const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height))
    if (scale === 1) return src
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(bitmap.width * scale)
    canvas.height = Math.round(bitmap.height * scale)
    canvas.getContext('2d')?.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    return canvas.toDataURL('image/webp', 0.8)
  } catch {
    return src
  }
}

function Thumb({
  hit,
  size,
  flat
}: {
  hit: ImageHit
  size?: number
  /** texture di Poly Haven: il file piatto, ripetuto 2×2 per far vedere che non ha giunture */
  flat?: boolean
}): React.JSX.Element {
  const { t } = useI18n()
  const key = thumbKey(hit) + (flat ? ':flat' : '')
  const [, setLoaded] = useState(0)
  useEffect(() => {
    if (thumbs.has(key)) return
    let live = true
    window.api
      .imageThumb(hit, flat)
      .then((s) => (s ? shrink(s, flat ? 512 : 256) : null))
      .catch(() => null)
      .then((s) => {
        thumbs.set(key, s)
        if (live) setLoaded((n) => n + 1)
      })
    return () => {
      live = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])
  const src = thumbs.get(key)
  if (!src) return <span className="image-search-thumb-empty" />
  if (flat)
    return (
      <span
        className="image-search-tiled"
        title={t('imageSearch.tiled')}
        style={{ backgroundImage: `url("${src}")` }}
      />
    )
  return (
    <img
      src={src}
      alt=""
      draggable={false}
      style={size ? { maxWidth: size, maxHeight: size } : undefined}
    />
  )
}

/** Registrazione della chiave personale di Openverse */
function OpenverseKeyDialog({
  status,
  onChange,
  onClose
}: {
  status: OpenverseKeyStatus | null
  onChange(s: OpenverseKeyStatus): void
  onClose(): void
}): React.JSX.Element {
  const { t } = useI18n()
  const [email, setEmail] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<Message | null>(null)

  const run = async (f: () => Promise<OpenverseKeyStatus>): Promise<void> => {
    setBusy(true)
    setError(null)
    try {
      onChange(await f())
    } catch (e) {
      setError(messageFromError(e))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Dialog title={t('imageSearch.key.title')} onClose={onClose}>
      <div className="openverse-key">
        <p>{t('imageSearch.key.why')}</p>
        {!status?.registered ? (
          <>
            <ol className="small">
              <li>{t('imageSearch.key.step1')}</li>
              <li>{t('imageSearch.key.step2')}</li>
              <li>{t('imageSearch.key.step3')}</li>
            </ol>
            <label className="url-image-field">
              <span>{t('imageSearch.key.email')}</span>
              <input
                autoFocus
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <span className="muted small">{t('imageSearch.key.emailHint')}</span>
            </label>
          </>
        ) : (
          <p>
            <strong>
              {status.verified === false
                ? t('imageSearch.key.pending', { email: status.email ?? '' })
                : status.verified
                  ? t('imageSearch.key.ready', { email: status.email ?? '' })
                  : t('imageSearch.key.unknown')}
            </strong>
          </p>
        )}
        {error && <div className="banner error">{t(error)}</div>}
        <div className="dialog-buttons">
          {status?.registered && (
            <button
              className="spacer-right"
              disabled={busy}
              onClick={() =>
                run(async () => {
                  await window.api.openverseForget()
                  return { registered: false }
                })
              }
            >
              {t('imageSearch.key.forget')}
            </button>
          )}
          <button onClick={onClose}>{t('dialog.close')}</button>
          {status?.registered ? (
            <button
              className="primary"
              disabled={busy}
              onClick={() => run(() => window.api.openverseKeyStatus())}
            >
              {t('imageSearch.key.check')}
            </button>
          ) : (
            <button
              className="primary"
              disabled={busy || !email.includes('@')}
              onClick={() => run(() => window.api.openverseRegister(email))}
            >
              {t('imageSearch.key.register')}
            </button>
          )}
        </div>
      </div>
    </Dialog>
  )
}

export default function ImageSearchDialog({
  onImported,
  onClose
}: {
  /** Nome (senza estensione) dell'immagine scaricata */
  onImported?(name: string): void
  onClose(): void
}): React.JSX.Element {
  const { t } = useI18n()
  const assets = useContext(AssetsContext)
  const [source, setSourceState] = useState<ImageSource>(() => {
    const s = load(TAB_KEY, 'openverse')
    return (IMAGE_SOURCES as readonly string[]).includes(s) ? (s as ImageSource) : 'openverse'
  })
  const [query, setQuery] = useState('')
  const [kind, setKind] = useState<NonNullable<ImageSearchOptions['kind']>>('all')
  const [hideRestricted, setHideRestrictedState] = useState(() => load(HIDE_KEY, '0') === '1')
  const [category, setCategory] = useState('')
  const [categories, setCategories] = useState<[string, number][]>([])
  const [result, setResult] = useState<{ key: string; page: number } & ImageSearchResult>()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<Message | null>(null)
  const [chosen, setChosen] = useState<ImageHit | null>(null)
  const [name, setName] = useState('')
  const [size, setSize] = useState<PolyHavenSize>('2k')
  const [busy, setBusy] = useState(false)
  const [key, setKey] = useState<OpenverseKeyStatus | null>(null)
  const [keyDialog, setKeyDialog] = useState(false)

  useEffect(() => {
    window.api
      .openverseKeyStatus()
      .then(setKey)
      .catch(() => setKey({ registered: false }))
  }, [])

  useEffect(() => {
    if (source !== 'polyhaven' || categories.length) return
    window.api
      .polyHavenCategories()
      .then(setCategories)
      .catch((e) => setError(messageFromError(e)))
  }, [source, categories.length])

  const setSource = (s: ImageSource): void => {
    setSourceState(s)
    save(TAB_KEY, s)
    setChosen(null)
    setError(null)
  }
  const setHideRestricted = (v: boolean): void => {
    setHideRestrictedState(v)
    save(HIDE_KEY, v ? '1' : '0')
  }

  const opts: ImageSearchOptions = { kind, hideRestricted, category }
  const searchKey = JSON.stringify([source, query.trim(), kind, hideRestricted, category])

  // ricerca con una pausa dopo l'ultimo tasto; Poly Haven mostra tutto anche senza parole
  useEffect(() => {
    const q = query.trim()
    if (!q && source !== 'polyhaven') return
    let live = true
    const timer = setTimeout(
      () => {
        setLoading(true)
        window.api
          .searchImages(source, q, { ...opts, page: 1 })
          .then((r) => {
            if (!live) return
            setError(null)
            setResult({ key: searchKey, page: 1, ...r })
          })
          .catch((e) => live && setError(messageFromError(e)))
          .finally(() => live && setLoading(false))
      },
      // Openverse conta le ricerche: si aspetta che l'utente abbia finito di scrivere
      source === 'openverse' ? 900 : 400
    )
    return () => {
      live = false
      clearTimeout(timer)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchKey])

  const current = result?.key === searchKey ? result : undefined

  const loadMore = async (): Promise<void> => {
    if (!current) return
    setLoading(true)
    try {
      const page = current.page + 1
      const r = await window.api.searchImages(source, query.trim(), { ...opts, page })
      setResult({ ...r, key: searchKey, page, hits: [...current.hits, ...r.hits] })
    } catch (e) {
      setError(messageFromError(e))
    } finally {
      setLoading(false)
    }
  }

  const choose = (h: ImageHit): void => {
    setChosen(h)
    setName(suggestImageName(h.title, h.source === 'polyhaven' ? h.id : 'image'))
  }

  const folder = (getImagesFolder() ?? '').trim() || 'images'
  const taken = assets.some((a) => a.toLowerCase().startsWith(`${folder}/${name}.`.toLowerCase()))
  const nameOk = isValidAssetName(name.trim())

  const run = async (): Promise<void> => {
    if (!chosen) return
    setBusy(true)
    setError(null)
    try {
      const r = await window.api.importSearchedImage(chosen, name.trim(), getImagesFolder(), size)
      publishAssetsUpdate(r.update)
      onImported?.(name.trim())
      onClose()
    } catch (e) {
      setError(messageFromError(e))
    } finally {
      setBusy(false)
    }
  }

  const cls = chosen ? licenseClass(chosen.license) : 'free'
  const licenseName = (spdx: string): string => {
    const k = `license.${spdx}` as MessageKey
    const n = t(k)
    return n === k ? spdx : n
  }

  return (
    <Dialog
      title={t('imageSearch.title')}
      onClose={busy ? () => undefined : onClose}
      videos="image"
    >
      <div className="icon-browser image-search">
        <Segmented<ImageSource>
          value={source}
          options={IMAGE_SOURCES.map((s) => [s, t(`imageSearch.source.${s}`)])}
          onChange={setSource}
        />
        <div className="asset-picker-bar">
          <input
            autoFocus
            type="search"
            value={query}
            placeholder={t('imageSearch.search')}
            onChange={(e) => setQuery(e.target.value)}
          />
          {source === 'openverse' && (
            <>
              <select
                value={kind}
                aria-label={t('imageSearch.kind')}
                onChange={(e) => setKind(e.target.value as typeof kind)}
              >
                <option value="all">{t('imageSearch.kind.all')}</option>
                <option value="photo">{t('imageSearch.kind.photo')}</option>
                <option value="illustration">{t('imageSearch.kind.illustration')}</option>
              </select>
              <label className="iconify-hide">
                <input
                  type="checkbox"
                  checked={hideRestricted}
                  onChange={(e) => setHideRestricted(e.target.checked)}
                />
                {t('iconify.hideRestricted')}
              </label>
            </>
          )}
          {source === 'polyhaven' && (
            <select
              value={category}
              aria-label={t('imageSearch.category')}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="">{t('imageSearch.allCategories')}</option>
              {categories.map(([c, n]) => (
                <option key={c} value={c}>
                  {c} ({n})
                </option>
              ))}
            </select>
          )}
        </div>
        <p className="muted small image-search-hint">
          {t('imageSearch.english')} {t(`imageSearch.about.${source}`)}
          {source === 'openverse' && key && (
            <>
              {' '}
              <button className="link" onClick={() => setKeyDialog(true)}>
                {!key.registered
                  ? t('imageSearch.key.none')
                  : key.verified === false
                    ? t('imageSearch.key.notVerified')
                    : t('imageSearch.key.manage')}
              </button>
            </>
          )}
        </p>
        <div className="icon-browser-body">
          <div className="icon-results">
            {error && <p className="field-error">{t(error)}</p>}
            {loading && !current && <p className="muted">{t('imageSearch.loading')}</p>}
            {!query.trim() && source !== 'polyhaven' && (
              <p className="muted">{t('imageSearch.hint')}</p>
            )}
            {current && current.hits.length === 0 && (
              <p className="muted">{t('imageSearch.none')}</p>
            )}
            {current && current.total > 0 && (
              <p className="muted small">
                {t(source === 'met' ? 'imageSearch.countMet' : 'imageSearch.count', {
                  n: current.total
                })}
              </p>
            )}
            <div
              className="asset-grid image-search-grid"
              style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(112px, 1fr))' }}
            >
              {current?.hits.map((h) => (
                <button
                  key={thumbKey(h)}
                  className={
                    chosen && thumbKey(chosen) === thumbKey(h) ? 'asset-tile on' : 'asset-tile'
                  }
                  title={`${h.title}${h.author ? ' · ' + h.author : ''} · ${licenseName(h.license)}`}
                  onClick={() => choose(h)}
                >
                  <span className="asset-thumb">
                    <Thumb hit={h} size={100} />
                  </span>
                  <span className="asset-name">
                    <span className={`license-dot ${licenseBadge(licenseClass(h.license))}`} />
                    {h.title}
                  </span>
                </button>
              ))}
            </div>
            {current?.more && (
              <button className="more-btn" disabled={loading} onClick={loadMore}>
                {loading ? t('imageSearch.loading') : t('imageSearch.more')}
              </button>
            )}
          </div>
          {chosen && (
            <aside className="image-search-detail">
              <div className="image-search-big">
                <Thumb hit={chosen} flat={chosen.source === 'polyhaven'} />
              </div>
              <strong>{chosen.title}</strong>
              <span className="muted small">
                {[chosen.author, chosen.provider].filter(Boolean).join(' · ')}
              </span>
              <span className={`license-tag ${licenseBadge(cls)}`}>
                {licenseName(chosen.license) || t('license.unknown')}
              </span>
              <span className="muted small">{t(`iconify.license.${cls}`)}</span>
              {chosen.width && chosen.height ? (
                <span className="small">
                  {t('imageSearch.print', {
                    w: chosen.width,
                    h: chosen.height,
                    cw: printCm(chosen.width),
                    ch: printCm(chosen.height)
                  })}
                </span>
              ) : null}
              {chosen.source === 'polyhaven' && (
                <label className="small">
                  {t('imageSearch.size')}{' '}
                  <select value={size} onChange={(e) => setSize(e.target.value as PolyHavenSize)}>
                    {POLYHAVEN_SIZES.map((s) => (
                      <option key={s} value={s}>
                        {t(`imageSearch.size.${s}`)}
                      </option>
                    ))}
                  </select>
                </label>
              )}
              {chosen.page && (
                <a className="small" href={chosen.page} target="_blank" rel="noreferrer">
                  {t('imageSearch.page')}
                </a>
              )}
              <label className="url-image-field">
                <span>{t('urlImage.name')}</span>
                <input value={name} onChange={(e) => setName(e.target.value)} />
                {!nameOk && <span className="field-error">{t('imageSearch.badName')}</span>}
                {nameOk && taken && (
                  <span className="field-warning">{t('imageSearch.taken', { name })}</span>
                )}
              </label>
              <ImagesFolderField />
            </aside>
          )}
        </div>
        <div className="dialog-buttons">
          <span className="muted small spacer-right">{t(`imageSearch.credit.${source}`)}</span>
          <button onClick={onClose} disabled={busy}>
            {t('dialog.cancel')}
          </button>
          <button className="primary" disabled={!chosen || !nameOk || taken || busy} onClick={run}>
            {busy ? t('imageSearch.downloading') : t('imageSearch.import')}
          </button>
        </div>
      </div>
      {keyDialog && (
        <OpenverseKeyDialog status={key} onChange={setKey} onClose={() => setKeyDialog(false)} />
      )}
    </Dialog>
  )
}
