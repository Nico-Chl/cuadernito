import { describe, expect, it } from 'vitest'
import { COMMON_VERBS } from '../lib/commonVerbs'
import curated from './data/es-fr.curated.json'
import { createTranslations, glossKey, loadTranslations } from './translations'

describe('glossKey', () => {
  it('retire accents, parenthèses et « se » / « s\' » initial', () => {
    expect(glossKey('Espérer')).toBe('esperer')
    expect(glossKey('se tromper')).toBe('tromper')
    expect(glossKey("s'avérer")).toBe('averer')
    expect(glossKey('avoir (auxiliaire)')).toBe('avoir')
  })
})

describe('createTranslations (jeu de test)', () => {
  const tr = createTranslations(
    {
      hablar: ['parler'],
      equivocarse: ['se tromper'],
      engañar: ['tromper', 'duper'],
      tener: ['avoir', 'tenir'],
      haber: ['avoir (auxiliaire)', 'y avoir'],
      necesitar: ['avoir besoin de'],
    },
    ['tener', 'haber'],
  )

  it('get', () => {
    expect(tr.get('hablar')).toEqual(['parler'])
    expect(tr.get('HABLAR ')).toEqual(['parler'])
    expect(tr.get('xyz')).toEqual([])
  })

  it('correspondance exacte avant préfixe, sans tenir compte des accents', () => {
    const r = tr.search('Parler')
    expect(r[0]).toEqual({ verb: 'hablar', score: 0, gloss: 'parler' })
    expect(tr.search('parlér')[0].verb).toBe('hablar')
  })

  it('« tromper » trouve les verbes avec et sans « se »', () => {
    expect(tr.search('tromper').map((r) => r.verb).sort()).toEqual(['engañar', 'equivocarse'])
    expect(tr.search('se tromper').map((r) => r.verb)).toContain('equivocarse')
  })

  it('ordre : exact, préfixe, mot, puis verbes courants d’abord à score égal', () => {
    expect(tr.search('avoir').map((r) => r.verb)).toEqual(['tener', 'haber', 'necesitar'])
  })

  it('renvoie la traduction qui correspond, même si ce n’est pas la première', () => {
    const t2 = createTranslations({ picar: ['piquer', 'hacher', 'manger'] })
    expect(t2.search('manger')[0]).toMatchObject({ verb: 'picar', gloss: 'manger' })
  })

  it('requête trop courte ou sans résultat', () => {
    expect(tr.search('a')).toEqual([])
    expect(tr.search('zzzz')).toEqual([])
  })

  it('respecte la limite', () => {
    expect(tr.search('avoir', 2)).toHaveLength(2)
  })
})

describe('données espagnol → français', () => {
  it('les 110 verbes courants ont une traduction soignée', () => {
    const missing = COMMON_VERBS.es.filter((v) => !(curated as Record<string, string[]>)[v]?.length)
    expect(missing).toEqual([])
  })

  it('les traductions soignées l’emportent sur FreeDict', async () => {
    const tr = await loadTranslations('es')
    expect(tr.get('jugar')).toEqual(['jouer'])
    expect(tr.get('volver')).toContain('revenir')
    expect(tr.get('hablar')).toEqual(['parler'])
  })

  it('FreeDict couvre aussi des verbes moins courants', async () => {
    const tr = await loadTranslations('es')
    expect(tr.get('levantarse')).toContain('se lever')
  })

  it('recherche inverse sur les vraies données', async () => {
    const tr = await loadTranslations('es')
    expect(tr.search('parler')[0].verb).toBe('hablar')
    expect(tr.search('aller')[0].verb).toBe('ir')
    expect(tr.search('manger')[0].verb).toBe('comer')
  })

  it('langue sans traductions : erreur claire', async () => {
    await expect(loadTranslations('xx')).rejects.toThrow()
  })
})
