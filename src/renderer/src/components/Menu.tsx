import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useReturnFocus } from './useReturnFocus'

/** Una voce del menu; 'sep' è una linea che separa i gruppi */
export type MenuItem =
  | {
      label: string
      onClick(): void
      disabled?: boolean
      /** Perché è spenta e quando torna disponibile: lo mostra la ricerca delle funzioni */
      disabledWhy?: string
      /** Dell'interfaccia completa: in Semplice sta sotto «Altre voci» (solo nei menu a gruppi) */
      full?: boolean
      /** Azione che toglie qualcosa: in rosso, in fondo al menu */
      danger?: boolean
      /** Suggerimento al passaggio del mouse */
      title?: string
      /** Scorciatoia da tastiera, solo da mostrare */
      shortcut?: string
      /** Interruttore: acceso (✓) o spento */
      checked?: boolean
      /** Icona davanti all'etichetta */
      icon?: React.ReactNode
    }
  | 'sep'

/** Nei menu a discesa anche il titolo di un gruppo, con la linea sopra se non è il primo */
export type MenuEntry = MenuItem | { heading: string }

interface PanelProps {
  /** Punto di partenza in coordinate della finestra */
  x: number
  y: number
  /** Il pannello finisce a x invece di cominciarci (menu sul bordo destro) */
  alignRight?: boolean
  items?: MenuEntry[]
  children?: React.ReactNode
  /** Elementi che non chiudono il menu quando li si preme (il pulsante che lo apre) */
  keep?: React.RefObject<HTMLElement | null>
  onClose(): void
}

/**
 * Pannello di un menu, in posizione fissa: non viene tagliato da barre laterali che scorrono
 * e resta dentro la finestra. Si chiude con Esc, con un clic fuori o scegliendo una voce.
 */
export function MenuPanel({
  x,
  y,
  alignRight,
  items,
  children,
  keep,
  onClose
}: PanelProps): React.JSX.Element {
  const ref = useRef<HTMLDivElement>(null)
  useReturnFocus()
  const [pos, setPos] = useState<{ left: number; top: number } | null>(null)

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const w = el.offsetWidth
    const h = el.offsetHeight
    const left = Math.max(4, Math.min(alignRight ? x - w : x, window.innerWidth - w - 4))
    // sotto il punto se c'è spazio, altrimenti sopra
    const top = y + h + 4 > window.innerHeight ? Math.max(4, y - h - 4) : y
    setPos({ left, top })
  }, [x, y, alignRight])

  // le frecce scorrono le voci, Home ed End vanno alla prima e all'ultima: dal tasto che ha
  // aperto il menu o da una voce, non mentre si scrive in un campo
  const moveFocus = (e: KeyboardEvent): void => {
    const panel = ref.current
    if (!panel) return
    const active = document.activeElement as HTMLElement | null
    const inPanel = !!active && panel.contains(active)
    const typing = !!active && /^(INPUT|TEXTAREA|SELECT)$/.test(active.tagName)
    if (typing || active?.isContentEditable) return
    if (!inPanel && active && active !== document.body && !keep?.current?.contains(active)) return
    const items = [
      ...panel.querySelectorAll<HTMLElement>(
        '[role^="menuitem"]:not([disabled]), button.menu-item:not([disabled])'
      )
    ].filter((el) => el.offsetParent !== null)
    if (!items.length) return
    e.preventDefault()
    e.stopPropagation()
    const at = inPanel ? items.indexOf(active!) : -1
    const next =
      e.key === 'Home'
        ? 0
        : e.key === 'End'
          ? items.length - 1
          : e.key === 'ArrowDown'
            ? (at + 1) % items.length
            : at <= 0
              ? items.length - 1
              : at - 1
    items[next].focus()
  }
  const moveRef = useRef(moveFocus)
  useLayoutEffect(() => {
    moveRef.current = moveFocus
  })

  useEffect(() => {
    const onDown = (e: PointerEvent): void => {
      const target = e.target as Node
      if (ref.current?.contains(target) || keep?.current?.contains(target)) return
      onClose()
    }
    const onKey = (e: KeyboardEvent): void => {
      if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) {
        moveRef.current(e)
        return
      }
      if (e.key !== 'Escape') return
      // chiude solo il menu, non la finestra sotto
      e.stopPropagation()
      onClose()
    }
    window.addEventListener('pointerdown', onDown)
    window.addEventListener('keydown', onKey, true)
    window.addEventListener('resize', onClose)
    return () => {
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('keydown', onKey, true)
      window.removeEventListener('resize', onClose)
    }
  }, [onClose, keep])

  return (
    <div
      ref={ref}
      className="menu-panel"
      role="menu"
      style={pos ? pos : { left: x, top: y, visibility: 'hidden' }}
    >
      {items?.map((item, i) =>
        item === 'sep' ? (
          <div key={i} className="menu-sep" role="separator" />
        ) : 'heading' in item ? (
          <div key={i} className={i ? 'menu-heading sep' : 'menu-heading'} role="presentation">
            {item.heading}
          </div>
        ) : (
          <button
            key={i}
            role={item.checked === undefined ? 'menuitem' : 'menuitemcheckbox'}
            aria-checked={item.checked}
            className={item.danger ? 'menu-item danger' : 'menu-item'}
            disabled={item.disabled}
            title={item.title}
            onClick={() => {
              onClose()
              item.onClick()
            }}
          >
            <span>
              {item.checked !== undefined && (
                <span className="menu-check" aria-hidden>
                  {item.checked ? '✓' : ''}
                </span>
              )}
              {item.icon && (
                <span className="menu-icon" aria-hidden>
                  {item.icon}
                </span>
              )}
              {item.label}
            </span>
            {item.shortcut && <span className="menu-shortcut">{item.shortcut}</span>}
          </button>
        )
      )}
      {children}
    </div>
  )
}

interface Props {
  /** Contenuto del pulsante */
  label: React.ReactNode
  title?: string
  className?: string
  /** Il pannello si apre verso sinistra, per i menu vicini al bordo destro */
  alignRight?: boolean
  items?: MenuEntry[]
  /** Contenuto libero al posto delle voci (per esempio le impostazioni); riceve come chiudere */
  children?: (close: () => void) => React.ReactNode
}

/** Pulsante che apre un menu a discesa */
export default function Menu({
  label,
  title,
  className,
  alignRight,
  items,
  children
}: Props): React.JSX.Element {
  const [at, setAt] = useState<{ x: number; y: number } | null>(null)
  const button = useRef<HTMLButtonElement>(null)
  const close = useCallback(() => setAt(null), [])
  return (
    <>
      <button
        ref={button}
        className={[className, 'menu-button', at ? 'active' : ''].filter(Boolean).join(' ')}
        aria-haspopup="menu"
        aria-expanded={!!at}
        title={title}
        onClick={() => {
          if (at) return setAt(null)
          const r = button.current!.getBoundingClientRect()
          setAt({ x: alignRight ? r.right : r.left, y: r.bottom + 4 })
        }}
      >
        {label}
      </button>
      {at && (
        <MenuPanel
          x={at.x}
          y={at.y}
          alignRight={alignRight}
          items={items}
          keep={button}
          onClose={close}
        >
          {children?.(close)}
        </MenuPanel>
      )}
    </>
  )
}
