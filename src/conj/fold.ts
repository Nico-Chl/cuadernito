/** Minuscules, sans accents (ñ conservé). Sert à comparer des textes sans tenir compte des accents. */
export function fold(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/ñ/g, '\u0001')
    .replace(/\p{M}/gu, '')
    .replaceAll('\u0001', 'ñ')
    .trim()
}

/** Clé de recherche : comme fold(), mais ñ → n pour trouver « añadir » en tapant « anadir ». */
export function searchKey(s: string): string {
  return fold(s).replaceAll('ñ', 'n')
}
