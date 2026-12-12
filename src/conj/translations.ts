import { COMMON_VERBS } from '../lib/commonVerbs'
import { fold } from './fold'

/**
 * Traductions de verbes (langue étudiée → langue maternelle, ici espagnol → français) et
 * recherche inverse : retrouver un verbe espagnol à partir de sa traduction.
 */
export interface Translations {
  /** Traductions d'un verbe, la plus courante d'abord (liste vide si inconnu). */
  get(verb: string): string[]
  /** Verbes dont une traduction correspond à la requête ; score bas = meilleure correspondance. */
  search(query: string, limit?: number): TranslationMatch[]
}

export interface TranslationMatch {
  verb: string
  score: number
  /** La traduction qui correspond à la requête (pour l'afficher à l'utilisateur). */
  gloss: string
}

/** Clé de comparaison d'une traduction : sans accents, sans parenthèses, sans « se » / « s' » initial. */
export function glossKey(s: string): string {
  return fold(s)
    .replace(/\([^)]*\)/g, ' ')
    .replace(/^(se|s['’]) ?/, '')
    .replace(/\s+/g, ' ')
    .trim()
}

interface IndexEntry {
  verb: string
  gloss: string
  key: string
  /** Rang de la traduction dans la liste du verbe (0 = sens principal). */
  rank: number
}

export function createTranslations(data: Record<string, string[]>, commonVerbs: string[] = []): Translations {
  const entries: IndexEntry[] = []
  for (const [verb, glosses] of Object.entries(data)) {
    glosses.forEach((g, rank) => {
      const key = glossKey(g)
      if (key) entries.push({ verb, gloss: g, key, rank })
    })
  }
  const commonRank = new Map(commonVerbs.map((v, i) => [v, i]))

  return {
    get: (verb) => data[verb.trim().toLowerCase()] ?? [],

    search(query, limit = 8) {
      const q = glossKey(query)
      if (q.length < 2) return []
      const best = new Map<string, { score: number; gloss: string }>()
      for (const { verb, gloss, key, rank } of entries) {
        let score: number
        if (key === q) score = 0
        else if (key.startsWith(q)) score = 1
        else if (key.split(' ').some((w) => w.startsWith(q))) score = 2
        else if (q.length >= 3 && key.includes(q)) score = 3
        else continue
        score += rank * 0.1
        if (score < (best.get(verb)?.score ?? Infinity)) best.set(verb, { score, gloss })
      }
      return [...best]
        .map(([verb, m]) => ({ verb, score: m.score, gloss: m.gloss }))
        .sort(
          (a, b) =>
            a.score - b.score ||
            (commonRank.get(a.verb) ?? Infinity) - (commonRank.get(b.verb) ?? Infinity) ||
            a.verb.localeCompare(b.verb, 'es'),
        )
        .slice(0, limit)
    },
  }
}

const cache = new Map<string, Promise<Translations>>()

/**
 * Charge les traductions d'une langue à la demande (fichiers séparés du reste de l'app).
 * Les traductions soignées à la main l'emportent sur celles du dictionnaire FreeDict.
 */
export function loadTranslations(lang: string): Promise<Translations> {
  let p = cache.get(lang)
  if (!p) {
    switch (lang) {
      case 'es':
        p = Promise.all([import('./data/es-fr.json'), import('./data/es-fr.curated.json')]).then(
          ([base, curated]) =>
            createTranslations(
              { ...(base.default as Record<string, string[]>), ...(curated.default as Record<string, string[]>) },
              COMMON_VERBS.es,
            ),
        )
        break
      default:
        return Promise.reject(new Error(`No translations for "${lang}"`))
    }
    cache.set(lang, p)
  }
  return p
}
