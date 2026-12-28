import { app, safeStorage, shell } from 'electron'
import { createHash, randomBytes } from 'crypto'
import { createServer } from 'http'
import { chmod, readFile, rm } from 'fs/promises'
import { join } from 'path'
import { writeFileSafe } from '../fs'

// Accesso a Google per StellaSync sul computer: browser del sistema, ritorno su 127.0.0.1 con PKCE
// (il metodo di Google per le app installate). Il token di aggiornamento resta cifrato con
// safeStorage (DPAPI su Windows, portachiavi del desktop su Linux). Sul Mac no: senza firma Apple
// (team ID) il Portachiavi lega la voce «Stella Safe Storage» all'impronta (cdhash) di ogni singola
// versione e a ogni aggiornamento richiede la password, anche dopo «Sempre» e anche con un
// certificato fisso (provato il 28/12/2026). Lì il token va in un file leggibile solo dall'utente,
// come fanno gh e gcloud senza portachiavi; l'accesso vale solo per i file creati da Stella
// (drive.file). Con la firma Apple si potrà tornare al Portachiavi.

const CLIENT_ID = '84144842847-o54tp524mmlckordn93g3iqgr51sg26h.apps.googleusercontent.com'
/** per Google non è un segreto nelle app installate, ma resta fuori dal repo pubblico */
const CLIENT_SECRET = import.meta.env?.MAIN_VITE_GOOGLE_SECRET ?? ''
const SCOPE = 'https://www.googleapis.com/auth/drive.file'
const TOKEN_URL = 'https://oauth2.googleapis.com/token'

export interface Stored {
  refresh: string
  email?: string
}

let access: { token: string; expires: number } | null = null
let stored: Stored | null | undefined

const tokenFile = (): string => join(app.getPath('userData'), 'stellasync-token.bin')

export const syncAvailable = (): boolean => !!CLIENT_SECRET

/** Il file del token c'è: l'account è stato collegato su questo computer */
export async function tokenSaved(): Promise<boolean> {
  return readFile(tokenFile()).then(
    () => true,
    () => false
  )
}

/**
 * Legge il token salvato; null se l'account non è collegato. A differenza di load() un file che non
 * si decifra è un errore (per esempio il Portachiavi ha negato l'accesso), non «non collegato»
 */
export async function readStoredToken(): Promise<Stored | null> {
  let raw: Buffer
  try {
    raw = await readFile(tokenFile())
  } catch {
    return null
  }
  // in chiaro (Mac, o sistema senza cifratura) il file è JSON; cifrato comincia con "v10"/"v11"
  const plain = raw[0] === 0x7b
  const text = plain ? raw.toString('utf8') : safeStorage.decryptString(raw)
  const s = JSON.parse(text) as Stored
  if (typeof s?.refresh !== 'string') throw new Error('StellaSync: token file not valid')
  // Mac: il token delle versioni precedenti era nel Portachiavi; letto un'ultima volta, passa al file
  if (!plain && !encryptToken()) await writeToken(s)
  return s
}

/** Il token si cifra con safeStorage? Non sul Mac (vedi sopra) */
const encryptToken = (): boolean =>
  process.platform !== 'darwin' && safeStorage.isEncryptionAvailable()

async function writeToken(s: Stored): Promise<void> {
  const text = JSON.stringify(s)
  if (encryptToken()) {
    await writeFileSafe(tokenFile(), safeStorage.encryptString(text))
    return
  }
  await writeFileSafe(tokenFile(), text)
  await chmod(tokenFile(), 0o600)
}

/** Il comando stella legge il token in un processo a parte e lo passa qui */
export function setStoredToken(s: Stored | null): void {
  stored = s
}

async function load(): Promise<Stored | null> {
  if (stored !== undefined) return stored
  try {
    stored = await readStoredToken()
  } catch {
    stored = null
  }
  return stored
}

async function save(s: Stored | null): Promise<void> {
  stored = s
  if (!s) {
    await rm(tokenFile(), { force: true })
    return
  }
  await writeToken(s)
}

/** Google non accetta più il collegamento (revocato o scaduto): va rifatto nell'app */
export class AccessRevokedError extends Error {}

async function tokenRequest(params: Record<string, string>): Promise<{
  access_token: string
  refresh_token?: string
  expires_in: number
}> {
  const res = await fetch(TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    // senza rete o con la rete bloccata non si resta in attesa
    signal: AbortSignal.timeout(30_000),
    body: new URLSearchParams({ client_id: CLIENT_ID, client_secret: CLIENT_SECRET, ...params })
  })
  const d = (await res.json()) as {
    access_token?: string
    refresh_token?: string
    expires_in?: number
    error?: string
    error_description?: string
  }
  if (!res.ok || !d.access_token) {
    const text = `Google ${res.status}: ${d.error ?? ''} ${d.error_description ?? ''}`.trim()
    // accesso revocato o scaduto: serve ricollegarsi
    if (d.error === 'invalid_grant') {
      await save(null)
      throw new AccessRevokedError(text)
    }
    throw new Error(text)
  }
  access = { token: d.access_token, expires: Date.now() + (d.expires_in ?? 3600) * 1000 - 60_000 }
  return {
    access_token: d.access_token,
    refresh_token: d.refresh_token,
    expires_in: d.expires_in ?? 3600
  }
}

const b64url = (b: Buffer): string => b.toString('base64url')

/** Collega l'account: apre il browser e aspetta il ritorno (al massimo 5 minuti) */
export async function signIn(pageText: { ok: string; fail: string }): Promise<void> {
  if (!CLIENT_SECRET) throw new Error('StellaSync: Google client secret missing in this build')
  const verifier = b64url(randomBytes(32))
  const challenge = b64url(createHash('sha256').update(verifier).digest())
  const state = b64url(randomBytes(16))
  const server = createServer()
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve))
  const port = (server.address() as { port: number }).port
  const redirect = `http://127.0.0.1:${port}`
  try {
    const code = await new Promise<string>((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('timeout')), 5 * 60_000)
      server.on('request', (req, res) => {
        const url = new URL(req.url ?? '/', redirect)
        const got = url.searchParams.get('code')
        const ok = !!got && url.searchParams.get('state') === state
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' })
        res.end(
          `<!doctype html><meta charset="utf-8"><title>Stella</title><body style="font:16px system-ui;margin:4em;text-align:center">${ok ? pageText.ok : pageText.fail}</body>`
        )
        if (url.pathname !== '/' || (!got && !url.searchParams.get('error'))) return
        clearTimeout(timer)
        if (ok) resolve(got)
        else reject(new Error(url.searchParams.get('error') ?? 'state'))
      })
      const p = new URLSearchParams({
        client_id: CLIENT_ID,
        redirect_uri: redirect,
        response_type: 'code',
        scope: SCOPE,
        code_challenge: challenge,
        code_challenge_method: 'S256',
        state,
        access_type: 'offline',
        prompt: 'consent'
      })
      void shell.openExternal(`https://accounts.google.com/o/oauth2/v2/auth?${p}`)
    })
    const t = await tokenRequest({
      grant_type: 'authorization_code',
      code,
      code_verifier: verifier,
      redirect_uri: redirect
    })
    if (!t.refresh_token) throw new Error('Google: refresh token missing')
    await save({ refresh: t.refresh_token })
  } finally {
    server.close()
  }
}

export async function signedIn(): Promise<boolean> {
  return !!(await load())
}

export async function rememberEmail(email: string): Promise<void> {
  const s = await load()
  if (s && s.email !== email) await save({ ...s, email })
}

export async function accountEmail(): Promise<string | undefined> {
  return (await load())?.email
}

/** Il token d'accesso in memoria non vale più: il prossimo si chiede con quello di aggiornamento */
export function forgetAccessToken(): void {
  access = null
}

/** Token d'accesso valido, rinnovato quando scade */
export async function accessToken(): Promise<string> {
  if (access && access.expires > Date.now()) return access.token
  const s = await load()
  if (!s) throw new Error('StellaSync: not signed in')
  return (await tokenRequest({ grant_type: 'refresh_token', refresh_token: s.refresh }))
    .access_token
}

/** Scollega l'account e revoca il permesso */
export async function signOut(): Promise<void> {
  // niente revoca presso Google: il permesso vale per tutti i dispositivi collegati (computer,
  // tablet, browser), e ritirarlo qui scollegherebbe anche gli altri
  access = null
  await save(null)
}
