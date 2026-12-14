import { useEffect, useRef, useState } from 'react'

/**
 * «Altro ▾» del componente: un pannello che si apre sotto il pulsante con gli strumenti che
 * riguardano tutte le carte (campi, controlli, ordine, template). Non è un menu: dentro ci sono
 * pulsanti, scelte e altri pannelli, che restano aperti finché si clicca dentro. Si chiude con
 * un clic fuori o con Esc.
 */
export default function MorePanel({
  label,
  title,
  children
}: {
  label: string
  title?: string
  children: React.ReactNode
}): React.JSX.Element {
  const [open, setOpen] = useState(false)
  const boxRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent): void => {
      const target = e.target as HTMLElement
      // la legenda dei colori sta fuori dal pannello ma ne fa parte
      if (!boxRef.current?.contains(target) && !target.closest?.('.colors-legend')) setOpen(false)
    }
    const onKey = (e: KeyboardEvent): void => {
      if (e.key === 'Escape' && !document.querySelector('[role="dialog"]')) setOpen(false)
    }
    window.addEventListener('pointerdown', onDown)
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div className="set-more" ref={boxRef}>
      <button
        className={open ? 'active' : undefined}
        aria-expanded={open}
        title={title}
        onClick={() => setOpen(!open)}
      >
        {label}
      </button>
      {open && <div className="set-more-panel">{children}</div>}
    </div>
  )
}
