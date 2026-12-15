import { useEffect, useLayoutEffect, useRef, useState } from 'react'

/**
 * «Altro ▾» del componente: un pannello che si apre sotto il pulsante con gli strumenti che
 * riguardano tutte le carte (campi, controlli, ordine, template). Non è un menu: dentro ci sono
 * pulsanti, scelte e altri pannelli, che restano aperti finché si clicca dentro. Si chiude con
 * un clic fuori o con Esc.
 */
export default function MorePanel({
  label,
  title,
  className = 'set-more',
  buttonClassName,
  on = false,
  closeOnAction = false,
  children
}: {
  label: React.ReactNode
  title?: string
  /** classe del contenitore: i tastini del campo di ricerca ne usano una propria */
  className?: string
  buttonClassName?: string
  /** acceso anche da chiuso: un filtro o un ordine scelti */
  on?: boolean
  /** Un pulsante del pannello lo chiude: le sue voci aprono finestre e pannelli */
  closeOnAction?: boolean
  children: React.ReactNode
}): React.JSX.Element {
  const [open, setOpen] = useState(false)
  const boxRef = useRef<HTMLDivElement>(null)

  // il pannello sta sopra le colonne vicine (anteprima, barra laterale) e non esce dalla finestra:
  // posizione fissa calcolata dal pulsante, così nessun contenitore lo taglia
  const panelRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  useLayoutEffect(() => {
    if (!open) return
    const place = (): void => {
      const b = boxRef.current?.getBoundingClientRect()
      const el = panelRef.current
      if (!b || !el) return
      const w = el.offsetWidth
      const x = className !== 'set-more' ? b.right - w : b.left
      el.style.left = `${Math.max(8, Math.min(x, window.innerWidth - w - 8))}px`
      el.style.top = `${b.bottom + 4}px`
      el.style.visibility = 'visible'
    }
    place()
    window.addEventListener('resize', place)
    window.addEventListener('scroll', place, true)
    return () => {
      window.removeEventListener('resize', place)
      window.removeEventListener('scroll', place, true)
    }
  }, [open, className])

  useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent): void => {
      const target = e.target as HTMLElement
      // la legenda dei colori sta fuori dal pannello ma ne fa parte
      if (!boxRef.current?.contains(target) && !target.closest?.('.colors-legend')) setOpen(false)
    }
    const onKey = (e: KeyboardEvent): void => {
      // una finestra aperta sopra il pannello si chiude da sola; il percorso guidato non conta
      if (e.key !== 'Escape' || document.querySelector('.dialog-backdrop')) return
      const inside = panelRef.current?.contains(document.activeElement)
      setOpen(false)
      if (inside) buttonRef.current?.focus()
    }
    window.addEventListener('pointerdown', onDown)
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div className={className} ref={boxRef}>
      <button
        ref={buttonRef}
        className={
          [buttonClassName, open && 'active', on && 'on'].filter(Boolean).join(' ') || undefined
        }
        aria-expanded={open}
        title={title}
        aria-label={title}
        onClick={() => setOpen(!open)}
      >
        {label}
      </button>
      {open && (
        <div
          ref={panelRef}
          className="set-more-panel"
          style={{ position: 'fixed', right: 'auto', visibility: 'hidden' }}
          // la finestra che si apre non deve restare sotto il pannello
          onClick={(e) => {
            if (closeOnAction && (e.target as HTMLElement).closest('button')) setOpen(false)
          }}
        >
          {children}
        </div>
      )}
    </div>
  )
}
