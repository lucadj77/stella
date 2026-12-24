// StellaSync: sincronizzazione di un progetto con una cartella di Google Drive creata da Stella.
// Questi tipi sono condivisi da computer, tablet e telefono; il codice che parla con il disco e con
// Google sta altrove (LocalFs e Remote), così il confronto e il motore si provano senza rete.

/** Nome del registro della sincronizzazione nella cartella del progetto sul dispositivo */
export const MANIFEST_FILE = '.stella-sync.json'
/** Blocco di chi sta sincronizzando il progetto (app o comando stella sync) */
export const SYNC_LOCK_FILE = '.stella-sync.lock'
/** File segnale in ogni progetto su Drive: Stella per computer non apre progetti lì dentro */
export const MARKER_FILE = '.stellasync'
/** Chi ha sincronizzato per ultimo, nella cartella del progetto su Drive */
export const INFO_FILE = '.stella-sync-info.json'
/** Cartella principale su Drive */
export const ROOT_NAME = 'StellaSync'
/** Cartella delle copie di sicurezza dentro StellaSync */
export const BACKUPS_NAME = 'Backups'

/** Stato di un file com'era all'ultima sincronizzazione riuscita */
export interface SyncedFile {
  md5: string
  size: number
  /** data di modifica sul dispositivo, in millisecondi */
  mtime: number
  /** ID del file su Drive */
  id: string
}

/** Registro della sincronizzazione, salvato nel progetto sul dispositivo */
export interface SyncManifest {
  version: 1
  /** cartella del progetto su Drive */
  folderId: string
  /** nome del progetto su Drive (per i messaggi) */
  name: string
  /** account Google con cui è stato collegato */
  account?: string
  lastSync?: string
  lastBackup?: string
  files: Record<string, SyncedFile>
}

/** File sul dispositivo: percorso relativo con «/» */
export interface LocalFile {
  size: number
  mtime: number
}

/** File su Drive dentro la cartella del progetto */
export interface RemoteFile {
  id: string
  /** percorso relativo con «/» */
  path: string
  md5: string
  size: number
  /** data di modifica su Drive (ISO) */
  modified: string
}

/** Cartella su Drive dentro la cartella del progetto ('' = la cartella del progetto) */
export interface RemoteTree {
  files: RemoteFile[]
  folders: Record<string, string>
}

/** Disco del dispositivo, dentro la cartella del progetto */
export interface LocalFs {
  list(): Promise<Map<string, LocalFile>>
  hash(path: string): Promise<string>
  read(path: string): Promise<Uint8Array>
  /** scrive senza lasciare file a metà e crea le cartelle che mancano; restituisce la nuova data */
  write(path: string, data: Uint8Array): Promise<LocalFile>
  /** toglie un file (nel cestino del sistema dove si può) */
  remove(path: string): Promise<void>
  readManifest(): Promise<SyncManifest | null>
  writeManifest(m: SyncManifest): Promise<void>
}

/** Proprietà nascoste che Stella mette alle cartelle che crea su Drive */
export type FolderKind = 'root' | 'project' | 'backups' | 'backup'

export interface RemoteFolder {
  id: string
  name: string
  modified: string
  props: Record<string, string>
}

/** Google Drive (o un finto Drive nei test) */
export interface Remote {
  /** la cartella StellaSync, creata se manca */
  root(): Promise<string>
  /** sottocartelle dirette */
  folders(parent: string): Promise<RemoteFolder[]>
  createFolder(parent: string, name: string, props?: Record<string, string>): Promise<string>
  /** tutti i file e le cartelle sotto una cartella, con i percorsi */
  tree(folder: string): Promise<RemoteTree>
  upload(parent: string, name: string, data: Uint8Array, existing?: string): Promise<RemoteFile>
  download(id: string): Promise<Uint8Array>
  trash(id: string): Promise<void>
  copy(id: string, parent: string, name: string): Promise<void>
  /** cambia (aggiunge) proprietà nascoste di un file o di una cartella; le altre restano */
  setProps(id: string, props: Record<string, string>): Promise<void>
}

/**
 * Cartelle che Stella usa nel progetto: StellaSync sincronizza e copia su Drive solo i file alla
 * radice e queste. Una cartella messa lì da altri (copie fatte a mano, materiale di lavoro) resta
 * su quel computer.
 */
export const PROJECT_DIRS = new Set([
  'data',
  'templates',
  'assets',
  'docs',
  'notes',
  'playtest',
  'tables',
  'games',
  'deleted',
  'shared',
  'tts'
])

/** Il percorso (file o cartella) fa parte del progetto per la copia di sicurezza */
export function inBackup(path: string): boolean {
  const i = path.indexOf('/')
  return PROJECT_DIRS.has(i < 0 ? path : path.slice(0, i))
}

/** Nomi che non si sincronizzano mai */
const SKIP_NAMES = new Set([
  MANIFEST_FILE,
  SYNC_LOCK_FILE,
  MARKER_FILE,
  INFO_FILE,
  '.stella-app',
  '.stella-ai',
  '.DS_Store',
  'Thumbs.db',
  'desktop.ini'
])

/**
 * Il file resta fuori dalla sincronizzazione: registri, file temporanei, file del sistema e
 * cartelle che Stella non usa (copie fatte a mano, materiale di lavoro: vedi PROJECT_DIRS), salvo
 * che l'impostazione «Anche le altre cartelle» (allFolders) le chieda. Quello che di queste è già
 * su Drive ci resta, ma non si aggiorna più e non arriva sugli altri computer
 */
export function skipped(path: string, allFolders = false): boolean {
  const parts = path.split('/')
  if (!allFolders && parts.length > 1 && !PROJECT_DIRS.has(parts[0])) return true
  const name = parts[parts.length - 1]
  if (SKIP_NAMES.has(name)) return true
  if (
    name.endsWith('.tmp') ||
    name.endsWith('.bak') ||
    name.startsWith('~$') ||
    name.startsWith('._')
  )
    return true
  // esportazioni: si rifanno dal progetto e possono pesare molto
  return parts.length > 1 && parts[0] === 'export'
}
