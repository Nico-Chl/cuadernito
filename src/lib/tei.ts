/**
 * Extraction des verbes d'un dictionnaire FreeDict (format TEI), sans dépendance XML :
 * on ne lit que quelques balises bien définies, et rien du fichier n'est exécuté.
 */

const ENTITIES: Record<string, string> = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&apos;': "'", '&#39;': "'" }

function decode(s: string): string {
  return s.replace(/&(amp|lt|gt|quot|apos|#39);/g, (m) => ENTITIES[m] ?? m).replace(/\s+/g, ' ').trim()
}

export const MAX_TRANSLATIONS = 4

/** verbe (langue source) → traductions, dans l'ordre du dictionnaire, sans doublon. */
export function parseTeiVerbs(xml: string): Record<string, string[]> {
  const out: Record<string, string[]> = {}
  for (const m of xml.matchAll(/<entry[^>]*>([\s\S]*?)<\/entry>/g)) {
    const body = m[1]
    const pos = /<pos>([^<]*)<\/pos>/.exec(body)?.[1]?.trim()
    if (pos !== 'v') continue
    const orth = /<orth>([^<]*)<\/orth>/.exec(body)?.[1]
    if (!orth) continue
    const verb = decode(orth).toLowerCase()
    const list = out[verb] ?? (out[verb] = [])
    for (const q of body.matchAll(/<cit type="trans"[^>]*>\s*<quote>([^<]*)<\/quote>/g)) {
      const t = decode(q[1])
      if (t && !list.includes(t) && list.length < MAX_TRANSLATIONS) list.push(t)
    }
    if (list.length === 0) delete out[verb]
  }
  return out
}
