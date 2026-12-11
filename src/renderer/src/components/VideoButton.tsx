import { useCallback, useRef, useState } from 'react'
import { tutorialsUrl } from '../../../shared/donate'
import { clock, videoLinks, type VideoSpot } from '../../../shared/videoSpots'
import { useI18n } from '../i18n/context'
import { MenuPanel } from './Menu'

// L'icona play rossa, come quella di YouTube, che apre il video tutorial della schermata. Con un
// solo video lo apre subito al minuto giusto; con più video apre un menu con video e capitolo.

export function PlayIcon({ size = 22 }: { size?: number }): React.JSX.Element {
  return (
    <svg
      className="play-icon"
      width={size}
      height={Math.round(size * 0.72)}
      viewBox="0 0 40 29"
      aria-hidden="true"
    >
      <rect width="40" height="29" rx="8" fill="#e62117" />
      <path d="M16 8.5 L27 14.5 L16 20.5 Z" fill="#fff" />
    </svg>
  )
}

export default function VideoButton({
  spots,
  className
}: {
  spots: VideoSpot | readonly VideoSpot[]
  className?: string
}): React.JSX.Element | null {
  const { t, lang } = useI18n()
  const [at, setAt] = useState<{ x: number; y: number } | null>(null)
  const button = useRef<HTMLButtonElement>(null)
  const close = useCallback(() => setAt(null), [])
  const links = videoLinks(spots, lang)
  if (!links.length) return null
  const cls = ['video-button', className].filter(Boolean).join(' ')

  if (links.length === 1) {
    const l = links[0]
    const title = `${t('video.open')}: ${l.n} · ${l.chapter ?? l.title}`
    return (
      <a
        className={cls}
        href={l.url}
        target="_blank"
        rel="noreferrer"
        title={title}
        aria-label={title}
      >
        <PlayIcon />
      </a>
    )
  }

  return (
    <>
      <button
        ref={button}
        type="button"
        className={cls + (at ? ' active' : '')}
        title={t('video.open')}
        aria-label={t('video.open')}
        aria-haspopup="menu"
        aria-expanded={!!at}
        onClick={() => {
          if (at) return setAt(null)
          const r = button.current!.getBoundingClientRect()
          // vicino al bordo destro il menu si apre verso sinistra
          setAt({ x: r.right, y: r.bottom + 4 })
        }}
      >
        <PlayIcon />
      </button>
      {at && (
        <MenuPanel x={at.x} y={at.y} alignRight keep={button} onClose={close}>
          <div className="video-menu" role="none">
            <div className="video-menu-head">{t('video.forScreen')}</div>
            <VideoList spots={spots} onPick={close} />
          </div>
        </MenuPanel>
      )}
    </>
  )
}

/** L'elenco dei video di una schermata, con il link a tutti i video in fondo (menu e Aiuto) */
export function VideoList({
  spots,
  onPick
}: {
  spots: VideoSpot | readonly VideoSpot[]
  onPick?(): void
}): React.JSX.Element {
  const { t, lang } = useI18n()
  return (
    <>
      {videoLinks(spots, lang).map((l) => (
        <a
          key={l.url}
          role="menuitem"
          className="video-item"
          href={l.url}
          target="_blank"
          rel="noreferrer"
          onClick={onPick}
        >
          <PlayIcon size={18} />
          <span className="video-item-text">
            <span className="video-item-chapter">{l.chapter ?? l.title}</span>
            <span className="video-item-video">
              {l.chapter ? `${l.n} · ${l.title}` : `${l.n}`}
              {l.seconds > 0 && ` · ${clock(l.seconds)}`}
            </span>
          </span>
        </a>
      ))}
      <a
        role="menuitem"
        className="video-item video-all"
        href={tutorialsUrl(lang)}
        target="_blank"
        rel="noreferrer"
        onClick={onPick}
      >
        {t('video.all')}
      </a>
    </>
  )
}
