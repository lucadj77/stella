// Un testo che va a capo tra le parole e si stringe per stare in un riquadro: segnalini di testo e
// caselle scritte sul tavolo.

import { fitText } from './fitText'

/** Il testo centrato in cx, cy, dentro w × h (mm), a capo e stretto quanto serve */
export function WrapText({
  text,
  cx,
  cy,
  w,
  h,
  className,
  fill,
  opacity
}: {
  text: string
  cx: number
  cy: number
  w: number
  h: number
  className?: string
  fill?: string
  opacity?: number
}): React.JSX.Element {
  const fit = fitText(text, w, h)
  const lh = fit.size * 1.15
  const top = cy - ((fit.lines.length - 1) * lh) / 2
  return (
    <text
      className={className}
      x={cx}
      textAnchor="middle"
      dominantBaseline="central"
      fontSize={fit.size}
      fill={fill}
      opacity={opacity}
    >
      {fit.lines.map((l, k) => (
        <tspan key={k} x={cx} y={top + k * lh}>
          {l}
        </tspan>
      ))}
    </text>
  )
}
