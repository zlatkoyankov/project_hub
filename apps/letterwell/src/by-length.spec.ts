// The tables and examples of the "words by number of letters" page, recomputed from the word list.
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { cleanAffix, DEFAULT_QUERY, FIRST_LETTERS, LENGTH_TABLE, LONGEST_BUTTON, queryFromSearch, searchFromQuery, wordsByLength, type LengthQuery } from './by-length'
import { CONTENT } from './content'

const bg = readFileSync(new URL('../public/bulgarian-words.txt', import.meta.url), 'utf8').split(/\r?\n/).filter(Boolean)
const find = (query: Partial<LengthQuery>) => wordsByLength(bg, { ...DEFAULT_QUERY, ...query })
const body = JSON.stringify(CONTENT.length.bg)
const list = (words: string[]) => `${words.slice(0, -1).join(', ')} и ${words.at(-1)}`

describe('words by length', () => {
  it('filters by length, beginning, end and letters', () => {
    expect(find({ length: 0 })).toHaveLength(bg.length)
    expect(find({ length: LONGEST_BUTTON }).every((word) => word.length >= 16)).toBe(true)
    const words = find({ length: 7, starts: 'пр', ends: 'ка', without: 'е' })
    expect(words).toEqual(['прилика', 'пролука'])
  })

  it('keeps the search in the address', () => {
    expect(searchFromQuery(DEFAULT_QUERY)).toBe('')
    const query = { length: 8, starts: 'пре', ends: 'а', contains: 'ск', without: 'щ' }
    expect(queryFromSearch(searchFromQuery(query), 'bg')).toEqual(query)
    expect(queryFromSearch('?bukvi=0&nachalo=Ъ', 'bg')).toEqual({ ...DEFAULT_QUERY, length: 0, starts: 'ъ' })
    expect(queryFromSearch('?bukvi=999&nachalo=<b>', 'bg')).toEqual(DEFAULT_QUERY)
    expect(cleanAffix('Анна 1', 'bg')).toBe('анна')
  })

  it('tables match the dictionary', () => {
    for (const row of LENGTH_TABLE) {
      expect(find({ length: row.length })).toHaveLength(row.count)
      for (const word of row.examples) expect(find({ length: row.length }), word).toContain(word)
    }
    for (const [letter, count] of FIRST_LETTERS) expect(find({ length: 0, starts: letter }), letter).toHaveLength(count)
    expect(FIRST_LETTERS.reduce((sum, [, count]) => sum + count, 0)).toBe(bg.length)
  })

  it('examples in the guide are the real results', () => {
    expect(find({ starts: 'м', ends: 'а' })).toHaveLength(82)
    expect(body).toContain(`остават 6: ${list(find({ starts: 'м', ends: 'а', contains: 'ч' }))}`)
    expect(body).toContain(`5 думи: ${list(find({ length: 6, starts: 'ъ' }))}`)
    expect(body.toLowerCase()).toContain(`само 4: ${list(find({ starts: 'ъ' }))}`)
    expect(body).toContain(`15 думи: ${list(find({ starts: 'к', ends: 'т' }))}`)
    expect(body).toContain(`4 думи: ${list(find({ length: 8, starts: 'щ', ends: 'а' }))}`)
    expect(['с', 'п', 'к'].map((letter) => find({ starts: letter }).length)).toEqual([555, 519, 501])
    expect(FIRST_LETTERS.some(([letter]) => find({ starts: letter }).length > 501 && !'спк'.includes(letter))).toBe(false)
    expect(bg.reduce((longest, word) => Math.max(longest, word.length), 0)).toBe(37)
    expect(bg).toContain('непротивоконституционствувателствувам')
    for (const number of ['126 516', '6 278', '17 168', '16 946', '15 855']) expect(body).toContain(number)
  })
})
