import { describe, expect, it } from 'vitest'
import { parseTeiVerbs } from './tei'

const entry = (orth: string, pos: string, quotes: string[]) => `
  <entry>
    <form><orth>${orth}</orth></form>
    <gramGrp><pos>${pos}</pos></gramGrp>
    ${quotes.map((q) => `<sense><cit type="trans" xml:lang="fr"><quote>${q}</quote></cit></sense>`).join('\n')}
  </entry>`

describe('parseTeiVerbs', () => {
  it('ne garde que les verbes, avec leurs traductions dans l’ordre', () => {
    const xml = `<TEI><text><body>
      ${entry('hablar', 'v', ['parler'])}
      ${entry('casa', 'n', ['maison'])}
      ${entry('tener', 'v', ['avoir', 'tenir'])}
    </body></text></TEI>`
    expect(parseTeiVerbs(xml)).toEqual({ hablar: ['parler'], tener: ['avoir', 'tenir'] })
  })

  it('décode les entités, supprime les doublons et limite à 4 traductions', () => {
    const xml = entry('x', 'v', ['a&apos;b', 'a&apos;b', 'c &amp; d', 'e', 'f', 'g'])
    expect(parseTeiVerbs(xml)).toEqual({ x: ["a'b", 'c & d', 'e', 'f'] })
  })

  it('fusionne plusieurs entrées du même verbe et ignore celles sans traduction', () => {
    const xml = entry('pasar', 'v', ['passer']) + entry('pasar', 'v', ['dépasser']) + entry('nada', 'v', [])
    expect(parseTeiVerbs(xml)).toEqual({ pasar: ['passer', 'dépasser'] })
  })
})
