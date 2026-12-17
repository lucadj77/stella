// Il nome che un componente prende quando il template non sceglie un campo per il nome: lettere
// A, B… Z, AA, AB… e non il numero di riga, che si confondeva con il numero di copie («3 ×2»).

/** Le lettere della riga `i` (da 0): 0 → A, 25 → Z, 26 → AA, 27 → AB, 701 → ZZ, 702 → AAA */
export function rowLetters(i: number): string {
  let n = Math.max(0, Math.floor(i)) + 1
  let out = ''
  while (n > 0) {
    const r = (n - 1) % 26
    out = String.fromCharCode(65 + r) + out
    n = Math.floor((n - 1) / 26)
  }
  return out
}
