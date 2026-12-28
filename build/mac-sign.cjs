/* eslint-disable @typescript-eslint/no-require-imports -- script CommonJS di electron-builder */
// Firma dell'app per Mac (electron-builder.yml, mac.sign).
//
// Senza certificato Apple l'app è firmata ad hoc, e la firma ad hoc cambia a ogni versione: il
// Portachiavi del Mac la tratta come un programma nuovo e a ogni aggiornamento richiede la
// password per la chiave "Stella Safe Storage" (StellaSync), anche dopo «Sempre».
// Con il segreto MAC_SIGNING_CERT (certificato autofirmato e chiave privata, in PEM) tutte le
// versioni sono firmate con lo stesso certificato: il requisito della firma diventa
// `identifier "com.naibi.app" and certificate leaf = H"…"`, uguale fra una versione e l'altra,
// e il Mac ricorda il «Sempre». Gli avvisi di Gatekeeper al primo avvio restano come prima.
// Senza il segreto (build in locale, PR da fork) la firma resta ad hoc.
// Il certificato non va mai cambiato: con uno nuovo la richiesta torna una volta per tutti.
const { execFileSync } = require('child_process')
const crypto = require('crypto')
const fs = require('fs')
const os = require('os')
const path = require('path')
// dipendenza di electron-builder (app-builder-lib)
const { signAsync } = require('@electron/osx-sign')

function run(cmd, args) {
  return execFileSync(cmd, args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] })
}

exports.default = async function sign(opts) {
  const pem = process.env.MAC_SIGNING_CERT
  if (!pem || !pem.trim()) {
    console.log('  • Mac: MAC_SIGNING_CERT assente, firma ad hoc')
    return signAsync(opts)
  }
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'stella-sign-'))
  const keychain = path.join(dir, 'stella.keychain-db')
  const pass = crypto.randomBytes(24).toString('hex')
  let searchList = null
  try {
    fs.writeFileSync(path.join(dir, 'cert.pem'), pem, { mode: 0o600 })
    // LibreSSL del sistema: il .p12 che produce è quello che `security import` legge sempre
    run('/usr/bin/openssl', [
      'pkcs12',
      '-export',
      '-in',
      path.join(dir, 'cert.pem'),
      '-out',
      path.join(dir, 'cert.p12'),
      '-passout',
      `pass:${pass}`
    ])
    run('/usr/bin/security', ['create-keychain', '-p', pass, keychain])
    run('/usr/bin/security', ['unlock-keychain', '-p', pass, keychain])
    run('/usr/bin/security', ['set-keychain-settings', keychain])
    // sui runner di GitHub codesign trova l'identità solo nei portachiavi della lista di ricerca
    searchList = run('/usr/bin/security', ['list-keychains', '-d', 'user'])
      .split('\n')
      .map((l) => l.trim().replace(/^"|"$/g, ''))
      .filter((k) => k && !k.includes('stella-sign-'))
    run('/usr/bin/security', ['list-keychains', '-d', 'user', '-s', keychain, ...searchList])
    run('/usr/bin/security', [
      'import',
      path.join(dir, 'cert.p12'),
      '-k',
      keychain,
      '-P',
      pass,
      '-T',
      '/usr/bin/codesign'
    ])
    run('/usr/bin/security', [
      'set-key-partition-list',
      '-S',
      'apple-tool:,apple:',
      '-s',
      '-k',
      pass,
      keychain
    ])
    // il certificato non è di Apple: per macOS non è "valido" (CSSMERR_TP_NOT_TRUSTED), ma
    // codesign firma lo stesso se lo si indica con l'impronta
    const found = run('/usr/bin/security', ['find-identity', '-p', 'codesigning', keychain])
    const identity = (found.match(/\b([0-9A-F]{40})\b/) || [])[1]
    if (!identity) throw new Error(`MAC_SIGNING_CERT: nessuna identità di firma\n${found}`)
    console.log(`  • Mac: firma con il certificato di Stella ${identity}`)
    await signAsync({ ...opts, identity, keychain, identityValidation: false })
    run('/usr/bin/codesign', ['--verify', '--deep', '--strict', opts.app])
    console.log(`  • Mac: ${run('/usr/bin/codesign', ['-d', '-r-', opts.app]).trim()}`)
  } finally {
    if (searchList) run('/usr/bin/security', ['list-keychains', '-d', 'user', '-s', ...searchList])
    try {
      run('/usr/bin/security', ['delete-keychain', keychain])
    } catch {
      // già tolto
    }
    fs.rmSync(dir, { recursive: true, force: true })
  }
}
