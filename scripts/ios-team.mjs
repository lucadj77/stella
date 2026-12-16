// Sposta il team di sviluppo Apple scelto in Xcode dal progetto condiviso a Team.xcconfig, che git
// ignora: così `git pull` non trova più il progetto modificato. Uso:
//   npm run ios:team              (dopo aver scelto il team in Xcode › Signing & Capabilities)
//   npm run ios:team -- ABCDE12345
import { readFileSync, writeFileSync } from 'fs'

const project = 'mobile/ios/App/App.xcodeproj/project.pbxproj'
const target = 'mobile/ios/App/App/Team.xcconfig'

const text = readFileSync(project, 'utf8')
const found = [...text.matchAll(/^\s*DEVELOPMENT_TEAM = "?([A-Z0-9]+)"?;\n/gm)]
const team = process.argv[2] ?? found[0]?.[1]
if (!team) {
  console.error(
    'No team found: choose it in Xcode (Signing & Capabilities) or pass it as argument.'
  )
  process.exit(1)
}
writeFileSync(target, `DEVELOPMENT_TEAM = ${team}\n`)
if (found.length)
  writeFileSync(project, text.replace(/^\s*DEVELOPMENT_TEAM = "?[A-Z0-9]+"?;\n/gm, ''))
console.log(`Team ${team} saved in ${target}`)
