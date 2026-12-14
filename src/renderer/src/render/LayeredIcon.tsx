import { createContext, useContext, useId, useMemo, type CSSProperties } from 'react'
import { bindCard } from '../../../shared/model/bind'
import {
  iconArguments,
  iconTemplate,
  isLayeredIcon,
  splitCall
} from '../../../shared/model/iconLayers'
import type { Layer } from '../../../shared/model/template'
import { imageVariable, type IconLayers, type ImageVariable } from '../../../shared/model/variables'
import { AssetsContext, StylesContext, VariablesContext } from './assets'
import { LayerList } from './CardSvg'

/** Quante icone composte stanno una dentro l'altra: oltre la seconda non si disegna più */
const DepthContext = createContext(0)

/**
 * Un'icona composta nel testo: i suoi livelli legati ai valori del richiamo ({costo:3}), in un
 * SVG alto quanto le altre icone della riga
 */
/** I livelli dell'icona legati ai valori del richiamo */
function useBoundLayers(
  name: string,
  v: ImageVariable & { layers: IconLayers },
  rest: string | undefined,
  placeholder?: (param: string) => string
): Layer[] {
  const variables = useContext(VariablesContext)
  const styles = useContext(StylesContext)
  const assets = useContext(AssetsContext)
  const key = JSON.stringify(iconArguments(v, rest, placeholder))
  return useMemo(() => {
    const fields = JSON.parse(key) as Record<string, string>
    return bindCard(
      iconTemplate(name, v.layers),
      { fields, amount: 1 },
      { variables, styles, assets }
    ).template.front
  }, [name, v.layers, key, variables, styles, assets])
}

/**
 * Un'icona composta come sorgente di un livello immagine: i suoi livelli nel riquadro del livello,
 * adattati come un'immagine (contain o cover)
 */
export function LayeredImage({
  src,
  x,
  y,
  w,
  h,
  cover
}: {
  /** Il richiamo senza graffe: costo o costo:3 */
  src: string
  x: number
  y: number
  w: number
  h: number
  cover?: boolean
}): React.JSX.Element | null {
  const depth = useContext(DepthContext)
  const variables = useContext(VariablesContext)
  const uid = useId().replace(/:/g, '')
  const call = splitCall(src)
  const v = imageVariable(call.name, variables)
  const icon = isLayeredIcon(v) ? v : null
  const layers = useBoundLayers(call.name, icon ?? EMPTY_ICON, call.rest)
  if (!icon || depth >= 2) return null
  return (
    <DepthContext.Provider value={depth + 1}>
      <svg
        x={x}
        y={y}
        width={w}
        height={h}
        viewBox={`0 0 ${icon.layers.width} ${icon.layers.height}`}
        preserveAspectRatio={cover ? 'xMidYMid slice' : 'xMidYMid meet'}
        overflow="hidden"
      >
        <LayerList layers={layers} uid={`il${uid}`} />
      </svg>
    </DepthContext.Provider>
  )
}

const EMPTY_ICON: ImageVariable & { layers: IconLayers } = {
  type: 'image',
  src: '',
  layers: { width: 1, height: 1, layers: [] }
}

export default function LayeredIcon({
  name,
  v,
  rest,
  height,
  style,
  placeholder
}: {
  name: string
  v: ImageVariable & { layers: IconLayers }
  /** Gli argomenti del richiamo, dopo i due punti */
  rest?: string
  /** Altezza in em */
  height: number
  style: CSSProperties
  /** Il valore dei parametri senza argomento (nel pannello di scrittura, una lettera) */
  placeholder?: (param: string) => string
}): React.JSX.Element | null {
  const depth = useContext(DepthContext)
  const uid = useId().replace(/:/g, '')
  const layers = useBoundLayers(name, v, rest, placeholder)
  if (depth >= 2) return null
  const { width: w, height: h } = v.layers
  return (
    <DepthContext.Provider value={depth + 1}>
      <svg
        data-gc-icon=""
        viewBox={`0 0 ${w} ${h}`}
        overflow="hidden"
        style={{
          filter: 'none',
          maxWidth: 'none',
          maxHeight: 'none',
          display: 'inline',
          ...style,
          height: `${height}em`,
          width: `${(height * w) / h}em`
        }}
      >
        <LayerList layers={layers} uid={`ic${uid}`} />
      </svg>
    </DepthContext.Provider>
  )
}
