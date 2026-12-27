// Dissolvenze nei PDF di Chromium: le maschere morbide (/SMask << /Type /Mask … >> negli stati
// grafici). Anteprima del Mac non le disegna, o le disegna nel posto sbagliato, anche nei PDF
// standard: chi esporta su Mac viene avvisato di aprire il file con un altro programma.

const NEEDLE = new TextEncoder().encode('/Type /Mask')

/** Il PDF ha almeno una maschera morbida (una dissolvenza) */
export function pdfHasFades(pdf: Uint8Array): boolean {
  const first = NEEDLE[0]
  outer: for (let i = pdf.indexOf(first); i >= 0; i = pdf.indexOf(first, i + 1)) {
    for (let k = 1; k < NEEDLE.length; k++) if (pdf[i + k] !== NEEDLE[k]) continue outer
    return true
  }
  return false
}
