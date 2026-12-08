import { useContext, useMemo } from 'react'
import { palette, resolveColor } from '../../../shared/model/variables'
import { VariablesContext } from '../render/assets'
import { ColorSwatch } from '../components/ColorPicker'

/**
 * Il selettore colore dell'app (con i colori del progetto e quelli usati di recente), che dà
 * sempre un codice #rrggbb: un colore del progetto scelto per nome diventa il suo codice
 */
export default function HexSwatch({
  value,
  title,
  onChange
}: {
  value: string
  title?: string
  onChange(hex: string): void
}): React.JSX.Element {
  const variables = useContext(VariablesContext)
  const pal = useMemo(() => palette(variables), [variables])
  return (
    <ColorSwatch
      value={value}
      title={title}
      onChange={(v) => {
        const hex = resolveColor(v, pal).slice(0, 7).toLowerCase()
        if (/^#[0-9a-f]{6}$/.test(hex)) onChange(hex)
      }}
    />
  )
}
