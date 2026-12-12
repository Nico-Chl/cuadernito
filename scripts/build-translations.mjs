// Génère src/conj/data/es-fr.json à partir du dictionnaire FreeDict espagnol→français.
//
// Usage : node scripts/build-translations.mjs <chemin/vers/spa-fra.tei>
// Source : https://freedict.org/downloads/ (freedict-spa-fra, CC BY-SA 4.0, données Wiktionary / WikDict)
//
// Le fichier produit ne garde que les verbes que le moteur de conjugaison connaît.
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname } from 'node:path'
import { parseTeiVerbs } from '../src/lib/tei.ts'

const teiPath = process.argv[2]
if (!teiPath) {
  console.error('Usage : node scripts/build-translations.mjs <spa-fra.tei>')
  process.exit(1)
}

const require = createRequire(import.meta.url)
const { Conjugator } = require('@jirimracek/conjugate-esp')
const engineVerbs = new Set(new Conjugator().getVerbListSync())

const all = parseTeiVerbs(readFileSync(teiPath, 'utf8'))
const kept = {}
for (const verb of Object.keys(all).sort((a, b) => a.localeCompare(b, 'es'))) {
  if (engineVerbs.has(verb)) kept[verb] = all[verb]
}

const outPath = new URL('../src/conj/data/es-fr.json', import.meta.url)
mkdirSync(dirname(outPath.pathname), { recursive: true })
writeFileSync(outPath, JSON.stringify(kept) + '\n')

const { COMMON_VERBS } = await import('../src/lib/commonVerbs.ts')
const commonMissing = COMMON_VERBS.es.filter((v) => !kept[v])
console.log(`verbes dans FreeDict : ${Object.keys(all).length}`)
console.log(`verbes gardés (connus du moteur) : ${Object.keys(kept).length} / ${engineVerbs.size}`)
console.log(`verbes courants couverts : ${COMMON_VERBS.es.length - commonMissing.length} / ${COMMON_VERBS.es.length}`)
if (commonMissing.length) console.log(`verbes courants sans traduction : ${commonMissing.join(', ')}`)
