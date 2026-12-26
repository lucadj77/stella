/** Chiaro o scuro: il colore del testo sopra un colore */
export function inkOn(color: string): string {
  const m = /^#([0-9a-f]{6})$/i.exec(color)
  if (!m)
    return ['white', 'yellow', 'beige', 'ivory', 'lightgray', 'silver'].includes(
      color.toLowerCase()
    )
      ? '#1d1d1f'
      : '#ffffff'
  const n = parseInt(m[1], 16)
  return 0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255) > 150
    ? '#1d1d1f'
    : '#ffffff'
}
