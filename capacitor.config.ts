import type { CapacitorConfig } from '@capacitor/cli'

// App per tablet e telefono (prototipo, tappa M1): la versione web (out/web, npm run build:web)
// dentro un guscio nativo. I progetti nativi stanno in mobile/: vedi docs/mobile.md.
const config: CapacitorConfig = {
  appId: 'io.github.lucadj77.stella',
  appName: 'Stella Game Center',
  webDir: 'out/web',
  android: { path: 'mobile/android' },
  ios: { path: 'mobile/ios' }
}

export default config
