// Le icone dei pulsanti del tavolo: tratti semplici su 16×16, nel colore del testo

const PATHS: Record<string, React.ReactNode> = {
  feedback: (
    <>
      <path d="M2 3.5 H14 V11 H7 L4 13.5 V11 H2 Z" />
      <path d="M6.6 5.8 A1.4 1.4 0 1 1 8.6 7.1 C8 7.4 8 7.8 8 8.3" />
      <path d="M8 9.6 V9.7" />
    </>
  ),
  flip: (
    <>
      <rect x="2" y="3" width="6" height="10" rx="1" />
      <rect x="8" y="3" width="6" height="10" rx="1" strokeDasharray="2 1.5" />
    </>
  ),
  rotateLeft: <path d="M5 3 H2.5 V0.5 M2.7 3 A6 6 0 1 1 2 9" transform="translate(0 2)" />,
  rotateRight: <path d="M11 3 H13.5 V0.5 M13.3 3 A6 6 0 1 0 14 9" transform="translate(0 2)" />,
  roll: (
    <>
      <rect x="2" y="2" width="12" height="12" rx="2.5" />
      <circle cx="5.5" cy="5.5" r="0.9" fill="currentColor" stroke="none" />
      <circle cx="8" cy="8" r="0.9" fill="currentColor" stroke="none" />
      <circle cx="10.5" cy="10.5" r="0.9" fill="currentColor" stroke="none" />
    </>
  ),
  take: (
    <>
      <path d="M3 10 V14 H13 V10" />
      <path d="M8 11 V2 M5 5 L8 2 L11 5" />
    </>
  ),
  search: (
    <>
      <circle cx="6.5" cy="6.5" r="4.5" />
      <path d="M10 10 L14.5 14.5" />
    </>
  ),
  shuffle: (
    <path d="M1.5 4 H4.5 L11 12 H14.5 M12.5 10 L14.5 12 L12.5 14 M1.5 12 H4.5 L11 4 H14.5 M12.5 2 L14.5 4 L12.5 6" />
  ),
  group: (
    <>
      <rect x="4" y="5" width="8" height="9" rx="1" />
      <path d="M5.5 3 H10.5 M6.5 1.5 H9.5" />
    </>
  ),
  lock: (
    <>
      <rect x="3" y="7" width="10" height="7" rx="1.2" />
      <path d="M5 7 V5 A3 3 0 0 1 11 5 V7" />
    </>
  ),
  unlock: (
    <>
      <rect x="3" y="7" width="10" height="7" rx="1.2" />
      <path d="M5 7 V5 A3 3 0 0 1 10.8 4" />
    </>
  ),
  raise: <path d="M3 2 H13 M8 14 V5 M5 8 L8 5 L11 8" />,
  lower: <path d="M3 14 H13 M8 2 V11 M5 8 L8 11 L11 8" />,
  remove: <path d="M2.5 4 H13.5 M6 4 V2.5 H10 V4 M4 4 L5 14 H11 L12 4 M7 7 V11 M9 7 V11" />,
  net: (
    <>
      <circle cx="8" cy="8" r="6" />
      <path d="M2 8 H14 M8 2 C5.5 5 5.5 11 8 14 M8 2 C10.5 5 10.5 11 8 14" />
    </>
  ),
  score: (
    <>
      <path d="M4.5 2 H11.5 V6 A3.5 3.5 0 0 1 4.5 6 Z" />
      <path d="M4.5 3.5 H2.5 A2 2 0 0 0 4.7 7 M11.5 3.5 H13.5 A2 2 0 0 1 11.3 7 M8 9.5 V12 M5 14 H11" />
    </>
  ),
  prefs: (
    <>
      <circle cx="8" cy="8" r="2.2" />
      <path d="M8 1.5 V3.5 M8 12.5 V14.5 M1.5 8 H3.5 M12.5 8 H14.5 M3.4 3.4 L4.8 4.8 M11.2 11.2 L12.6 12.6 M3.4 12.6 L4.8 11.2 M11.2 4.8 L12.6 3.4" />
      <circle cx="8" cy="8" r="4.6" />
    </>
  ),
  notes: (
    <>
      <path d="M3 2 H10 L13 5 V14 H3 Z" />
      <path d="M5.5 7 H10.5 M5.5 9.5 H10.5 M5.5 12 H8.5" />
    </>
  ),
  zoomIn: (
    <>
      <circle cx="7" cy="7" r="4.5" />
      <path d="M10.3 10.3 L14 14 M5 7 H9 M7 5 V9" />
    </>
  ),
  zoomOut: (
    <>
      <circle cx="7" cy="7" r="4.5" />
      <path d="M10.3 10.3 L14 14 M5 7 H9" />
    </>
  ),
  camera: (
    <>
      <rect x="1.5" y="4.5" width="9" height="8" rx="1.5" />
      <path d="M10.5 7.5 L14.5 5 V12 L10.5 9.5" />
    </>
  ),
  panel: (
    <>
      <rect x="1.5" y="2.5" width="13" height="11" rx="1.5" />
      <path d="M9.5 2.5 V13.5 M11 5.5 H13 M11 8 H13" />
    </>
  ),
  fit: <path d="M2 5.5 V2 H5.5 M10.5 2 H14 V5.5 M14 10.5 V14 H10.5 M5.5 14 H2 V10.5" />,
  tray: (
    <>
      <rect x="2" y="2" width="5" height="5" rx="0.8" />
      <rect x="9" y="2" width="5" height="5" rx="0.8" />
      <rect x="2" y="9" width="5" height="5" rx="0.8" />
      <path d="M11.5 9 V14 M9 11.5 H14" />
    </>
  ),
  edit: <path d="M2.5 13.5 L3 10.5 L10.5 3 L13 5.5 L5.5 13 Z M9 4.5 L11.5 7" />,
  code: <path d="M5.5 4 L2 8 L5.5 12 M10.5 4 L14 8 L10.5 12 M9 2.5 L7 13.5" />,
  save: (
    <>
      <path d="M2.5 2.5 H11 L13.5 5 V13.5 H2.5 Z" />
      <path d="M5 2.5 V6 H10 V2.5 M5 13.5 V9.5 H11 V13.5" />
    </>
  ),
  open: <path d="M1.5 13 V3 H6 L7.5 4.5 H13 V7 M1.5 13 L3.5 7 H14.5 L12.5 13 Z" />,
  game: (
    <>
      <rect x="2" y="2" width="12" height="12" rx="2.5" />
      <circle cx="5.5" cy="5.5" r="0.6" />
      <circle cx="10.5" cy="10.5" r="0.6" />
      <circle cx="8" cy="8" r="0.6" />
    </>
  ),
  undo: <path d="M5 2.5 L2 5.5 L5 8.5 M2 5.5 H9.5 A4 4 0 0 1 9.5 13.5 H5" />,
  newGame: <path d="M13.5 8 A5.5 5.5 0 1 1 11.9 4.1 M12.5 1.5 V4.5 H9.5" />,
  replay: (
    <>
      <path d="M2 2 V14" />
      <path d="M13.5 3 L5.5 8 L13.5 13 Z" />
    </>
  ),
  endTest: <path d="M3 14.5 V1.5 M3 2 H13 L10.5 5 L13 8 H3" />,
  color: <path d="M8 1.5 C5 5.5 3.5 7.8 3.5 10 A4.5 4.5 0 0 0 12.5 10 C12.5 7.8 11 5.5 8 1.5 Z" />,
  wholeTable: (
    <>
      <rect x="2" y="3" width="12" height="10" rx="1" />
      <path d="M2 7 H14 M8 7 V13" />
    </>
  ),
  start: <path d="M4 2.5 L13 8 L4 13.5 Z" />,
  next: <path d="M2 8 H13 M9 4 L13 8 L9 12" />,
  endTurn: <path d="M3 3 L9 8 L3 13 Z M12.5 3 V13" />,
  pass: <path d="M5 3 V13 M11 3 V13" />,
  done: <path d="M2.5 8.5 L6 12 L13.5 4" />,
  // gli elementi che si aggiungono allo schema del tavolo
  addGrid: <path d="M2 2 H14 V14 H2 Z M6 2 V14 M10 2 V14 M2 6 H14 M2 10 H14" />,
  addDeck: (
    <>
      <rect x="4" y="2" width="8" height="11" rx="1" />
      <path d="M3 4.5 V14 H10.5" />
    </>
  ),
  addCard: <rect x="4" y="2" width="8" height="12" rx="1" />,
  addZone: <rect x="2" y="3" width="12" height="10" rx="1" strokeDasharray="2.2 1.6" />,
  addSupply: (
    <>
      <ellipse cx="8" cy="4" rx="5" ry="1.8" />
      <path d="M3 4 V12 A5 1.8 0 0 0 13 12 V4 M3 8 A5 1.8 0 0 0 13 8" />
    </>
  ),
  addBag: <path d="M6 2.5 H10 L9 5 C12.5 6 14 9 13 12 C12.3 14 3.7 14 3 12 C2 9 3.5 6 7 5 Z" />,
  addPiece: (
    <>
      <circle cx="8" cy="4.5" r="2.5" />
      <path d="M5.5 14 L6.8 7 H9.2 L10.5 14 Z" />
    </>
  ),
  addCounter: (
    <>
      <rect x="2" y="4" width="12" height="8" rx="1.5" />
      <path d="M5 8 H7 M6 7 V9 M9.5 8 H11.5" />
    </>
  ),
  addNote: <path d="M3 2 H13 V10 L10 14 H3 Z M10 14 V10 H13 M5 5.5 H11 M5 8 H9" />,
  addSnap: (
    <>
      <circle cx="8" cy="8" r="2" />
      <path d="M8 1.5 V4 M8 12 V14.5 M1.5 8 H4 M12 8 H14.5" />
    </>
  ),
  addButton: (
    <>
      <rect x="1.5" y="4.5" width="13" height="7" rx="3.5" />
      <path d="M5.5 8 H10.5" />
    </>
  ),
  addHand: (
    <>
      <rect x="2.5" y="5" width="5" height="8" rx="0.8" transform="rotate(-12 5 9)" />
      <rect x="8.5" y="5" width="5" height="8" rx="0.8" transform="rotate(12 11 9)" />
    </>
  )
}

/** Un'icona davanti all'etichetta di un pulsante */
export function TableIcon({ n }: { n: keyof typeof PATHS }): React.JSX.Element | null {
  const p = PATHS[n]
  if (!p) return null
  return (
    <svg
      className="table-icon"
      width="1.1em"
      height="1.1em"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {p}
    </svg>
  )
}
