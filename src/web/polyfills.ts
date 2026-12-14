import { Buffer } from 'buffer'

// Buffer di Node, usato dal codice dei progetti (font, fogli di calcolo, esportazione)
const g = globalThis as unknown as { Buffer?: typeof Buffer }
g.Buffer ??= Buffer

/**
 * Safari e l'app per tablet e telefono non hanno showOpenFilePicker (immagini, pacchetti): lo
 * fa un <input type=file>, che apre il selettore del sistema (File, Foto). Annullare dà
 * AbortError, come nel browser; se il sistema non lo segnala, la promessa resta in attesa.
 */
type PickerOptions = {
  multiple?: boolean
  types?: { description: string; accept: Record<string, string[]> }[]
}
const w = window as unknown as {
  showOpenFilePicker?: (
    o?: PickerOptions
  ) => Promise<{ kind: 'file'; name: string; getFile(): Promise<File> }[]>
}
w.showOpenFilePicker ??= (o?: PickerOptions) =>
  new Promise((resolve, reject) => {
    const input = document.createElement('input')
    input.type = 'file'
    input.multiple = !!o?.multiple
    input.accept = (o?.types ?? [])
      .flatMap((t) => Object.entries(t.accept).flatMap(([mime, exts]) => [mime, ...exts]))
      .join(',')
    input.addEventListener('change', () => {
      const files = [...(input.files ?? [])]
      if (!files.length) return reject(new DOMException('cancelled', 'AbortError'))
      resolve(files.map((f) => ({ kind: 'file' as const, name: f.name, getFile: async () => f })))
    })
    input.addEventListener('cancel', () => reject(new DOMException('cancelled', 'AbortError')))
    input.click()
  })
