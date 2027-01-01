import { useId } from 'react'

/** Icona immagine: cornice con montagna e sole, nel colore del testo */
export function ImageIcon(): React.JSX.Element {
  return (
    <svg
      width="1em"
      height="1em"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinejoin="round"
      aria-hidden="true"
      style={{ verticalAlign: '-0.125em' }}
    >
      <rect x="1.5" y="2.5" width="13" height="11" rx="1.5" />
      <circle cx="11" cy="6" r="1.3" fill="currentColor" stroke="none" />
      <path d="M1.5 12 L6 7.5 L9.5 11 L11 9.5 L14.5 13" />
    </svg>
  )
}

/** Livello griglia: nove caselle */
export function GridIcon(): React.JSX.Element {
  return (
    <svg
      width="1em"
      height="1em"
      viewBox="0 0 16 16"
      fill="currentColor"
      aria-hidden="true"
      style={{ verticalAlign: '-0.125em' }}
    >
      {[1.5, 6.25, 11].flatMap((y) =>
        [1.5, 6.25, 11].map((x) => (
          <rect key={`${x}-${y}`} x={x} y={y} width="3.5" height="3.5" rx="0.6" />
        ))
      )}
    </svg>
  )
}

/** Snap point di Tabletop Simulator: un mirino */
export function SnapIcon(): React.JSX.Element {
  return (
    <svg
      width="1em"
      height="1em"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      aria-hidden="true"
      style={{ verticalAlign: '-0.125em' }}
    >
      <circle cx="8" cy="8" r="4.5" />
      <path d="M8 1 V4.5 M8 11.5 V15 M1 8 H4.5 M11.5 8 H15" />
      <circle cx="8" cy="8" r="1" fill="currentColor" stroke="none" />
    </svg>
  )
}

/** Fonte "colonna del foglio": una piccola tabella */
export function ColumnIcon(): React.JSX.Element {
  return (
    <svg
      width="1em"
      height="1em"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      aria-hidden="true"
    >
      <rect x="2" y="2.5" width="12" height="11" rx="1" />
      <path d="M2 6.5h12M6.5 6.5v7" />
    </svg>
  )
}

/** Fonte "valore fisso": una puntina */
export function FixedIcon(): React.JSX.Element {
  return (
    <svg
      width="1em"
      height="1em"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <circle cx="8" cy="6" r="3.5" />
      <path d="M8 9.5V14.5" />
    </svg>
  )
}

/** Tratto comune delle icone della barra laterale */
function Outline({ children }: { children: React.ReactNode }): React.JSX.Element {
  return (
    <svg
      width="1em"
      height="1em"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  )
}

/** Set: un mazzo di carte */
export function SetsIcon(): React.JSX.Element {
  return (
    <Outline>
      <rect x="5" y="1.5" width="8.5" height="11" rx="1.2" />
      <path d="M3 4v8.5a1.5 1.5 0 0 0 1.5 1.5H10" />
    </Outline>
  )
}

/** Template: una carta con titolo, immagine e testo */
export function TemplateIcon(): React.JSX.Element {
  return (
    <Outline>
      <rect x="3" y="1.5" width="10" height="13" rx="1.2" />
      <path d="M5.5 4.5h5M5.5 7h5v2.5h-5zM5.5 12h3" />
    </Outline>
  )
}

/** Stili di testo: una T con le righe del paragrafo */
export function StylesIcon(): React.JSX.Element {
  return (
    <Outline>
      <path d="M2 3h7M5.5 3v9M11 7h3M11 10h3M8.5 13h5.5" />
    </Outline>
  )
}

/** Variabili: le graffe di {nome} */
export function VariablesIcon(): React.JSX.Element {
  return (
    <Outline>
      <path d="M6 2.5c-1.5 0-2 .6-2 1.8v1.9c0 1-.5 1.6-1.5 1.8 1 .2 1.5.8 1.5 1.8v1.9c0 1.2.5 1.8 2 1.8M10 2.5c1.5 0 2 .6 2 1.8v1.9c0 1 .5 1.6 1.5 1.8-1 .2-1.5.8-1.5 1.8v1.9c0 1.2-.5 1.8-2 1.8" />
    </Outline>
  )
}

/** Note: un foglio con le righe e l'angolo piegato */
export function NotesIcon(): React.JSX.Element {
  return (
    <Outline>
      <path d="M3.5 1.5h6l3 3v10h-9zM9.5 1.5v3h3M5.5 7.5h5M5.5 10h5M5.5 12.5h3" />
    </Outline>
  )
}

/** Playtest: un dado con un punto di registrazione */
export function PlaytestIcon(): React.JSX.Element {
  return (
    <Outline>
      <path d="M2.5 4.5h7v7h-7zM5 7h.01M7 9h.01" />
      <circle cx="12.5" cy="4" r="1.8" />
    </Outline>
  )
}

/** Documenti: un libretto aperto, come un regolamento */
export function DocumentsIcon(): React.JSX.Element {
  return (
    <Outline>
      <path d="M8 4c-1.5-1.2-3.5-1.5-6-1.3v10c2.5-.2 4.5.1 6 1.3 1.5-1.2 3.5-1.5 6-1.3v-10c-2.5-.2-4.5.1-6 1.3zM8 4v10" />
    </Outline>
  )
}

/** Tavoli di gioco: un tavolo visto dall'alto con due carte sopra */
export function TablesIcon(): React.JSX.Element {
  return (
    <Outline>
      <path d="M1.5 3.5h13v9h-13zM4 6h2.5v4H4zM8.5 6H11v4H8.5z" />
    </Outline>
  )
}

/** Materiali: una scatola aperta vista di tre quarti */
export function MaterialsIcon(): React.JSX.Element {
  return (
    <Outline>
      <path d="M2 5.5 8 3l6 2.5v6L8 14l-6-2.5zM2 5.5 8 8l6-2.5M8 8v6" />
    </Outline>
  )
}

/** Bot del tavolo: una testina di robot con l'antenna */
export function BotsIcon(): React.JSX.Element {
  return (
    <Outline>
      <path d="M3.5 5.5h9v7h-9zM8 5.5v-3M6 8.5h.01M10 8.5h.01M6.5 10.5h3M1.5 8v2M14.5 8v2" />
    </Outline>
  )
}

/** Riduce il pannello a icone, o lo riapre: un pannello con la colonna laterale */
export function PanelIcon(): React.JSX.Element {
  return (
    <Outline>
      <rect x="1.5" y="2.5" width="13" height="11" rx="1.5" />
      <path d="M6 2.5v11" />
    </Outline>
  )
}

/** Due frecce verso gli angoli: apre una vista più grande */
export function ExpandIcon(): React.JSX.Element {
  return (
    <Outline>
      <path d="M9.5 2.5h4v4M13.5 2.5 9 7M6.5 13.5h-4v-4M2.5 13.5 7 9" />
    </Outline>
  )
}

/** Comprimi tutto: due frecce che si chiudono verso una linea; aperte, frecce che si allontanano */
export function CollapseAllIcon({ expand = false }: { expand?: boolean }): React.JSX.Element {
  return (
    <Outline>
      <path d="M3 8h10" />
      {expand ? (
        <path d="M5 4.5 8 1.5l3 3M5 11.5l3 3 3-3" />
      ) : (
        <path d="M5 1.5l3 3 3-3M5 14.5l3-3 3 3" />
      )}
    </Outline>
  )
}

/** Un gruppo alla volta: due fasce chiuse e una aperta in mezzo */
export function AccordionIcon(): React.JSX.Element {
  return (
    <Outline>
      <rect x="2" y="1.5" width="12" height="2.5" rx="0.8" />
      <rect x="2" y="5.5" width="12" height="5" rx="0.8" />
      <rect x="2" y="12" width="12" height="2.5" rx="0.8" />
    </Outline>
  )
}

/** Freccia di una sezione: in basso se aperta, a destra se chiusa */
export function ChevronIcon({ open }: { open: boolean }): React.JSX.Element {
  return (
    <svg
      width="0.8em"
      height="0.8em"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      style={{ transform: open ? undefined : 'rotate(-90deg)', transition: 'transform 0.15s' }}
    >
      <path d="M3.5 6l4.5 4.5L12.5 6" />
    </svg>
  )
}

/** Elimina: un cestino */
export function TrashIcon(): React.JSX.Element {
  return (
    <Outline>
      <path d="M2.5 4h11M6.5 4V2.5h3V4M4 4l.7 9.5h6.6L12 4M6.8 6.5v4.5M9.2 6.5v4.5" />
    </Outline>
  )
}

/** Occhio: mostra o nasconde un campo */
export function EyeIcon(): React.JSX.Element {
  return (
    <svg
      width="1em"
      height="1em"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      aria-hidden="true"
    >
      <path d="M1.5 8c1.6-3 3.8-4.5 6.5-4.5s4.9 1.5 6.5 4.5c-1.6 3-3.8 4.5-6.5 4.5S3.1 11 1.5 8z" />
      <circle cx="8" cy="8" r="2" />
    </svg>
  )
}

/** Cursori: le proprietà di un livello */
export function SlidersIcon(): React.JSX.Element {
  return (
    <svg
      width="1em"
      height="1em"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M2 4h12M2 8h12M2 12h12" />
      <circle cx="5" cy="4" r="1.5" fill="var(--panel)" />
      <circle cx="10.5" cy="8" r="1.5" fill="var(--panel)" />
      <circle cx="7" cy="12" r="1.5" fill="var(--panel)" />
    </svg>
  )
}

/** Puntina: proprietà fissata sotto il suo campo */
export function PinIcon(): React.JSX.Element {
  return (
    <svg
      width="1em"
      height="1em"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M6 2h4M7 2v4L4.5 9h7L9 6V2M8 9v5" />
    </svg>
  )
}

/** Occhio barrato: livello nascosto su questa carta */
export function EyeOffIcon(): React.JSX.Element {
  return (
    <svg
      width="1em"
      height="1em"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M1.5 8c1.6-3 3.8-4.5 6.5-4.5s4.9 1.5 6.5 4.5c-1.6 3-3.8 4.5-6.5 4.5S3.1 11 1.5 8z" />
      <path d="M2.5 13.5l11-11" />
    </svg>
  )
}

/** Valore ereditato dal template base: due anelli di catena */
export function LinkIcon(): React.JSX.Element {
  return (
    <svg
      width="1em"
      height="1em"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      aria-hidden="true"
      style={{ verticalAlign: '-0.125em' }}
    >
      <path d="M6.5 9.5 L9.5 6.5" />
      <path d="M7 4.5 L8.5 3a2.5 2.5 0 0 1 3.5 3.5 L10.5 8" />
      <path d="M9 11.5 L7.5 13a2.5 2.5 0 0 1 -3.5 -3.5 L5.5 8" />
    </svg>
  )
}

/** Valore cambiato rispetto al base: freccia che torna indietro */
export function RevertIcon(): React.JSX.Element {
  return (
    <svg
      width="1em"
      height="1em"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      style={{ verticalAlign: '-0.125em' }}
    >
      <path d="M3.5 6.5 A5 5 0 1 1 3.8 10" />
      <path d="M3 3 L3.5 6.5 L7 6" />
    </svg>
  )
}

/** Stacca un pannello e ne fa una finestra mobile */
export function DetachIcon(): React.JSX.Element {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden
    >
      <rect x="1.5" y="4.5" width="10" height="10" rx="1" />
      <path d="M8 1.5h6.5V8M14.5 1.5 8.5 7.5" />
    </svg>
  )
}

/** Riattacca il pannello al lato della finestra */
export function DockIcon(): React.JSX.Element {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden
    >
      <rect x="1.5" y="1.5" width="13" height="13" rx="1" />
      <path d="M10 1.5v13" />
    </svg>
  )
}

/** Cronologia delle modifiche: un orologio */
export function HistoryIcon(): React.JSX.Element {
  return (
    <svg
      width="1em"
      height="1em"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      aria-hidden="true"
      style={{ verticalAlign: '-0.125em' }}
    >
      <circle cx="8" cy="8" r="6.2" />
      <path d="M8 4.4V8l2.6 1.6" />
    </svg>
  )
}

/** Panoramica: una casa */
export function HomeIcon(): React.JSX.Element {
  return (
    <Outline>
      <path d="M2 7.5 8 2.5l6 5" />
      <path d="M3.5 6.5V13.5h9V6.5" />
      <path d="M6.5 13.5V9.5h3v4" />
    </Outline>
  )
}

/** Chiudi il progetto: una porta con una freccia che esce */
export function ExitIcon(): React.JSX.Element {
  return (
    <Outline>
      <path d="M9.5 2.5h-6v11h6" />
      <path d="M7 8h7" />
      <path d="M11.5 5.5 14 8l-2.5 2.5" />
    </Outline>
  )
}

/** Ricerca: una lente */
export function SearchIcon(): React.JSX.Element {
  return (
    <Outline>
      <circle cx="7" cy="7" r="4.5" />
      <path d="M10.5 10.5 14 14" />
    </Outline>
  )
}

/** Filtro: un imbuto */
export function FilterIcon(): React.JSX.Element {
  return (
    <svg
      width="1em"
      height="1em"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinejoin="round"
      aria-hidden="true"
      style={{ verticalAlign: '-0.125em' }}
    >
      <path d="M2 3h12l-4.5 5.5V13l-3-1.5v-3z" />
    </svg>
  )
}

/** Ordine: freccia su e freccia giù */
export function SortIcon(): React.JSX.Element {
  return (
    <svg
      width="1em"
      height="1em"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      style={{ verticalAlign: '-0.125em' }}
    >
      <path d="M5 13V3M2.5 5.5 5 3l2.5 2.5M11 3v10M8.5 10.5 11 13l2.5-2.5" />
    </svg>
  )
}

/** StellaSync: nuvola piena con due frecce in cerchio scavate, nel colore del testo */
export function SyncIcon({ title }: { title?: string }): React.JSX.Element {
  const mask = 'sync-icon-' + useId().replace(/:/g, '')
  return (
    <svg
      width="1.1em"
      height="1.1em"
      viewBox="0 0 16 16"
      aria-hidden={title ? undefined : true}
      role={title ? 'img' : undefined}
      className="sync-icon"
      style={{ verticalAlign: '-0.18em', flex: 'none' }}
    >
      {title && <title>{title}</title>}
      <mask id={mask}>
        <rect width="16" height="16" fill="#fff" />
        <g
          fill="none"
          stroke="#000"
          strokeWidth="1.35"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M5.5 9.6A2.5 2.5 0 0 1 10 8.1" />
          <path d="M10.4 6.6 10 8.1 8.5 7.8" />
          <path d="M10.5 9.6A2.5 2.5 0 0 1 6 11.1" />
          <path d="M5.6 12.6 6 11.1 7.5 11.4" />
        </g>
      </mask>
      <path
        mask={`url(#${mask})`}
        fill="currentColor"
        d="M4.2 14h7.9a3.4 3.4 0 0 0 .4-6.78A5 5 0 0 0 2.9 8.7 2.7 2.7 0 0 0 4.2 14Z"
      />
    </svg>
  )
}
