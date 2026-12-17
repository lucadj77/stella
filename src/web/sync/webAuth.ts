// Accesso a Google per StellaSync nella versione web in un normale browser: Google Identity
// Services, modello «token». Il browser riceve solo un token d'accesso di un'ora, senza token di
// aggiornamento: sul computer non resta niente che permetta di rientrare. Il token sta in
// sessionStorage, che il browser svuota alla chiusura della scheda, così una ricarica della
// pagina non chiede di nuovo l'accesso.

/** ID client «Applicazione web» (pubblico: le origini autorizzate lo legano a questo sito) */
export const WEB_CLIENT_ID =
  '84144842847-mjb6q738pd9v9l5frbql058r2vr1i1nf.apps.googleusercontent.com'

const SCOPE = 'https://www.googleapis.com/auth/drive.file'
const GIS_URL = 'https://accounts.google.com/gsi/client'
const KEY = 'stellasync.session'

interface Session {
  token: string
  expires: number
  email?: string
}

interface TokenResponse {
  access_token?: string
  expires_in?: number | string
  error?: string
  error_description?: string
}

interface TokenClient {
  requestAccessToken(opts?: { prompt?: string; login_hint?: string }): void
}

interface Gis {
  accounts: {
    oauth2: {
      initTokenClient(config: {
        client_id: string
        scope: string
        callback: (r: TokenResponse) => void
        error_callback?: (e: { type?: string; message?: string }) => void
      }): TokenClient
    }
  }
}

function read(): Session | null {
  try {
    const s = JSON.parse(sessionStorage.getItem(KEY) ?? 'null') as Session | null
    return s && typeof s.token === 'string' ? s : null
  } catch {
    return null
  }
}

function write(s: Session | null): void {
  try {
    if (s) sessionStorage.setItem(KEY, JSON.stringify(s))
    else sessionStorage.removeItem(KEY)
  } catch {
    // sessionStorage non disponibile: il token vale finché la pagina resta aperta
  }
  session = s
}

let session: Session | null = read()
let gis: Promise<Gis> | null = null

function loadGis(): Promise<Gis> {
  return (gis ??= new Promise<Gis>((resolve, reject) => {
    const w = window as unknown as { google?: Gis }
    if (w.google?.accounts?.oauth2) return resolve(w.google)
    const s = document.createElement('script')
    s.src = GIS_URL
    s.async = true
    s.onload = () => (w.google ? resolve(w.google) : reject(new Error('Google sign-in not loaded')))
    s.onerror = () => {
      gis = null
      reject(new Error('Google sign-in could not be loaded'))
    }
    document.head.appendChild(s)
  }))
}

/** Chiede un token a Google; con un accesso già concesso la finestra si chiude da sola */
async function requestToken(prompt?: string): Promise<Session> {
  const g = await loadGis()
  return new Promise<Session>((resolve, reject) => {
    const client = g.accounts.oauth2.initTokenClient({
      client_id: WEB_CLIENT_ID,
      scope: SCOPE,
      callback: (r) => {
        if (!r.access_token) {
          reject(new Error(r.error_description || r.error || 'Google sign-in failed'))
          return
        }
        const s: Session = {
          token: r.access_token,
          expires: Date.now() + (Number(r.expires_in) || 3600) * 1000 - 60_000,
          email: session?.email
        }
        write(s)
        resolve(s)
      },
      error_callback: (e) => reject(new Error(e.message || e.type || 'Google sign-in closed'))
    })
    client.requestAccessToken({ prompt, login_hint: session?.email })
  })
}

/** Collegato in questa scheda (il token può essere scaduto: si rinnova al prossimo uso) */
export const webSignedIn = (): boolean => !!session
export const webAccountEmail = (): string | undefined => session?.email

export function webRememberEmail(email: string): void {
  if (session) write({ ...session, email })
}

/** Il token non vale più: al prossimo uso se ne chiede uno nuovo a Google */
export function webForgetAccessToken(): void {
  if (session) write({ ...session, expires: 0 })
}

/** Collega l'account: va chiamata subito dopo un clic, perché si apre una finestra di Google */
export async function webSignIn(): Promise<void> {
  await requestToken(session ? '' : undefined)
}

/**
 * Scollega l'account in questa scheda: il token si dimentica (scade comunque entro un'ora). Non si
 * ritira il permesso presso Google, che vale anche per gli altri dispositivi collegati.
 */
export async function webSignOut(): Promise<void> {
  write(null)
}

/**
 * Token valido. Scaduto (dopo un'ora), si chiede a Google di rinnovarlo senza domande; se il
 * browser blocca la finestra perché non è partita da un clic, serve un nuovo «Collega».
 */
export async function webAccessToken(): Promise<string> {
  if (session && Date.now() < session.expires) return session.token
  if (!session) throw new Error('StellaSync: not signed in')
  return (await requestToken('')).token
}
