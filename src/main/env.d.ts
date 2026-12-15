/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** client secret del client OAuth «Desktop» di Google (StellaSync); dal file .env.local o dal secret della CI */
  readonly MAIN_VITE_GOOGLE_SECRET?: string
}
