import { useState } from 'react'
import { ChevronIcon } from '../components/icons'
import Menu, { type MenuEntry } from '../components/Menu'
import { useI18n } from '../i18n/context'
import { menuGroups, type Item } from './menuGroups'
import { useOpenArea } from './openAreas'

function Row({ item, close }: { item: Item; close(): void }): React.JSX.Element {
  return (
    <button
      role="menuitem"
      className={item.danger ? 'menu-item danger' : 'menu-item'}
      disabled={item.disabled}
      title={item.title}
      onClick={() => {
        close()
        item.onClick()
      }}
    >
      <span>{item.label}</span>
      {item.shortcut && <span className="menu-shortcut">{item.shortcut}</span>}
    </button>
  )
}

/**
 * Un menu a gruppi: poche voci dirette e i gruppi come righe che si aprono una alla volta, così il
 * menu resta corto. Lo usano il nome del progetto (il menu del progetto) e ⋯ nelle finestre strette.
 */
export default function MoreMenu({
  label,
  className,
  title,
  top = [],
  groups,
  bottom = []
}: {
  label: React.ReactNode
  className?: string
  title: string
  /** Voci sempre visibili in cima */
  top?: Item[]
  /** Voci con i titoli dei gruppi, come nei menu a discesa */
  groups: MenuEntry[]
  /** Voci sempre visibili in fondo */
  bottom?: Item[]
}): React.JSX.Element {
  return (
    <Menu
      className={className}
      label={label}
      title={title}
      alignRight={className?.includes('tour-more')}
    >
      {(close) => <Content top={top} groups={groups} bottom={bottom} close={close} />}
    </Menu>
  )
}

/** Il contenuto del menu aperto: «Altre voci» torna chiuso a ogni apertura */
function Content({
  top,
  groups,
  bottom,
  close
}: {
  top: Item[]
  groups: MenuEntry[]
  bottom: Item[]
  close(): void
}): React.JSX.Element {
  const { t } = useI18n()
  const [open, setOpen] = useState<string | null>(null)
  // le voci meno usate aspettano «Altre voci»; aperte, restano aperte finché non si chiudono
  const [all, setAll] = useOpenArea('projectMenu')
  const shown = (item: Item): boolean => all || !item.full
  const extra = groups.filter((e) => e !== 'sep' && !('heading' in e) && e.full).length
  return (
    <div className="more-menu">
      {top.map((item) => (
        <Row key={item.label} item={item} close={close} />
      ))}
      {top.length > 0 && <div className="menu-sep" role="separator" />}
      {menuGroups(groups.filter((e) => e === 'sep' || 'heading' in e || shown(e))).map((g) => (
        <div key={g.heading} className="more-group">
          <button
            className="menu-item more-group-head"
            aria-expanded={open === g.heading}
            onClick={() => setOpen(open === g.heading ? null : g.heading)}
          >
            <span>{g.heading}</span>
            <ChevronIcon open={open === g.heading} />
          </button>
          {open === g.heading && (
            <div className="more-group-items">
              {g.items.map((item) => (
                <Row key={item.label} item={item} close={close} />
              ))}
            </div>
          )}
        </div>
      ))}
      {extra > 0 && (
        <button
          className="menu-item more-all"
          aria-expanded={all}
          title={t('level.moreItemsHint')}
          onClick={() => setAll(!all)}
        >
          <span>{all ? t('level.fewerItems') : t('level.moreItems', { n: extra })}</span>
        </button>
      )}
      {bottom.length > 0 && <div className="menu-sep" role="separator" />}
      {bottom.map((item) => (
        <Row key={item.label} item={item} close={close} />
      ))}
    </div>
  )
}
