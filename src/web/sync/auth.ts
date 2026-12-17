import { Capacitor, CapacitorHttp } from '@capacitor/core'
import { Folders, toBase64 } from '../fs/native'
import {
  webAccessToken,
  webAccountEmail,
  webForgetAccessToken,
  webRememberEmail,
  webSignIn,
  webSignOut,
  webSignedIn
} from './webAuth'

// Accesso a Google per StellaSync nell'app per tablet e telefono (nel browser: webAuth.ts): OAuth con PKCE nel browser del
// sistema (iOS: ASWebAuthenticationSession nel plugin). Il token di aggiornamento sta nel
// Portachiavi; quello d'accesso solo in memoria.

/** ID client OAuth (pubblici: finiscono comunque dentro l'app) */
const CLIENT_IDS: Record<string, string> = {
  ios: '84144842847-2es75nhg5kaca4pevv3vshmvrs39ss4t.apps.googleusercontent.com'
}

const SCOPE = 'https://www.googleapis.com/auth/drive.file'
const SECRET = 'stellasync.google'

interface Stored {
  refresh: string
  email?: string
}

let access: { token: string; expires: number } | null = null
let stored: Stored | null | undefined

const clientId = (): string => CLIENT_IDS[Capacitor.getPlatform()] ?? ''
/** Lo schema di ritorno di un client iOS: l'ID client rovesciato */
const scheme = (): string => clientId().split('.').reverse().join('.')
const redirect = (): string => `${scheme()}:/oauth2redirect`

/** Versione web in un normale browser, non dentro l'app per tablet e telefono */
const inBrowser = (): boolean => !Capacitor.isNativePlatform()

/** Su Android l'accesso arriverà con il client OAuth di Android (prova da fare) */
export const syncAvailable = (): boolean => inBrowser() || !!clientId()

async function load(): Promise<Stored | null> {
  if (stored !== undefined) return stored
  try {
    const { value } = await Folders.secretGet({ key: SECRET })
    stored = value ? (JSON.parse(value) as Stored) : null
  } catch {
    stored = null
  }
  return stored
}

async function save(s: Stored | null): Promise<void> {
  stored = s
  await Folders.secretSet({ key: SECRET, value: s ? JSON.stringify(s) : null })
}

export const signedIn = async (): Promise<boolean> =>
  inBrowser() ? webSignedIn() : !!(await load())
export const accountEmail = async (): Promise<string | undefined> =>
  inBrowser() ? webAccountEmail() : (await load())?.email

export async function rememberEmail(email: string): Promise<void> {
  if (inBrowser()) return webRememberEmail(email)
  const s = await load()
  if (s) await save({ ...s, email })
}

function b64url(bytes: Uint8Array): string {
  return toBase64(bytes).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

async function tokenRequest(params: Record<string, string>): Promise<{ refresh?: string }> {
  // con CapacitorHttp la richiesta parte dal codice nativo: niente CORS
  const res = await CapacitorHttp.post({
    url: 'https://oauth2.googleapis.com/token',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    data: { client_id: clientId(), ...params }
  })
  const d = (typeof res.data === 'string' ? JSON.parse(res.data) : res.data) as {
    access_token?: string
    refresh_token?: string
    expires_in?: number
    error?: string
    error_description?: string
  }
  if (res.status !== 200 || !d.access_token) {
    if (d.error === 'invalid_grant') await save(null)
    throw new Error(`Google ${res.status}: ${d.error ?? ''} ${d.error_description ?? ''}`.trim())
  }
  access = { token: d.access_token, expires: Date.now() + (d.expires_in ?? 3600) * 1000 - 60_000 }
  return { refresh: d.refresh_token }
}

/** Collega l'account nel browser del sistema */
export async function signIn(): Promise<void> {
  if (inBrowser()) return webSignIn()
  if (!syncAvailable()) throw new Error('StellaSync: Google sign-in not available on this device')
  const verifier = b64url(crypto.getRandomValues(new Uint8Array(32)))
  const challenge = b64url(
    new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier)))
  )
  const state = b64url(crypto.getRandomValues(new Uint8Array(16)))
  const url =
    'https://accounts.google.com/o/oauth2/v2/auth?' +
    new URLSearchParams({
      client_id: clientId(),
      redirect_uri: redirect(),
      response_type: 'code',
      scope: SCOPE,
      code_challenge: challenge,
      code_challenge_method: 'S256',
      state,
      prompt: 'consent',
      access_type: 'offline'
    }).toString()
  const back = new URL((await Folders.authenticate({ url, scheme: scheme() })).url)
  const code = back.searchParams.get('code')
  if (!code || back.searchParams.get('state') !== state)
    throw new Error(back.searchParams.get('error') ?? 'Google sign-in failed')
  const { refresh } = await tokenRequest({
    code,
    code_verifier: verifier,
    grant_type: 'authorization_code',
    redirect_uri: redirect()
  })
  if (!refresh) throw new Error('Google did not return a refresh token')
  await save({ refresh })
}

export async function signOut(): Promise<void> {
  if (inBrowser()) return webSignOut()
  // niente revoca presso Google: il permesso vale per tutti i dispositivi collegati, e ritirarlo
  // qui scollegherebbe anche gli altri
  access = null
  await save(null)
}

/** Il token d'accesso in memoria non vale più (Google l'ha rifiutato) */
export function forgetAccessToken(): void {
  if (inBrowser()) webForgetAccessToken()
  else access = null
}

/** Token d'accesso valido, rinnovato quando scade */
export async function accessToken(): Promise<string> {
  if (inBrowser()) return webAccessToken()
  if (access && Date.now() < access.expires) return access.token
  const s = await load()
  if (!s) throw new Error('StellaSync: not signed in')
  await tokenRequest({ refresh_token: s.refresh, grant_type: 'refresh_token' })
  return access!.token
}
