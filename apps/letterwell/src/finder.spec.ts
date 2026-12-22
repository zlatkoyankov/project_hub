// The word finder shares the crossword helper's pattern and "leave out" logic (crossword.ts); these tests
// check both tools give the same answers on the real dictionaries.
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { avoidsLetters, cleanLetters, cleanPattern, findMatches, matchesMask } from './crossword'
import { CONTENT } from './content'
import { cleanFinderInput, searchWords, type FinderQuery } from './finder'

const PUBLIC = new URL('../public/', import.meta.url)
const lines = (file: string) => readFileSync(new URL(file, PUBLIC), 'utf8').split(/\r?\n/).filter(Boolean)
const en = lines('english-words.txt')
const bg = lines('bulgarian-words.txt')
const base = { min: 2, max: 12 }
const run = (words: string[], query: Partial<FinderQuery> & { input: string }) => searchWords(words, { ...base, ...query })

describe('shared mask logic', () => {
  it('matchesMask checks length and known squares', () => {
    expect(matchesMask('книга', 'к?и?а')).toBe(true)
    expect(matchesMask('книга', 'к?и?')).toBe(false)
    expect(matchesMask('книга', '?????')).toBe(true)
    expect(matchesMask('книга', 'п????')).toBe(false)
  })
  it('avoidsLetters lets the pattern place a left-out letter', () => {
    expect(avoidsLetters('книга', new Set('г'))).toBe(false)
    expect(avoidsLetters('книга', new Set('г'), 'к?и?а')).toBe(false)
    expect(avoidsLetters('книга', new Set('к'), 'к?и?а')).toBe(true)
    expect(avoidsLetters('книга', new Set())).toBe(true)
  })
})

describe('letters box clean-up', () => {
  it('is case-insensitive in both alphabets', () => {
    expect(cleanFinderInput('КНИГА', 'bg')).toBe('книга')
    expect(cleanFinderInput('К?И?А', 'bg')).toBe('к?и?а')
    expect(cleanFinderInput('C?O?S', 'en')).toBe('c?o?s')
  })
  it('keeps й and ъ, drops letters of the other alphabet and ё', () => {
    expect(cleanFinderInput('йъщьюя', 'bg')).toBe('йъщьюя')
    expect(cleanFinderInput('abcё1', 'bg')).toBe('')
    expect(cleanFinderInput('кни abc га', 'bg')).toBe('книга')
    expect(cleanFinderInput('книга', 'en')).toBe('')
  })
  it('turns ? _ . * into gaps and ignores spaces and hyphens', () => {
    expect(cleanFinderInput('к_и.а*', 'bg')).toBe('к?и?а?')
    expect(cleanFinderInput('к ? и ? а', 'bg')).toBe('к?и?а')
    expect(cleanFinderInput('c-o ?', 'en')).toBe('co?')
    expect(cleanFinderInput('', 'en')).toBe('')
  })
  it('is capped at 16 characters', () => {
    expect(cleanFinderInput('?'.repeat(30), 'en')).toHaveLength(16)
  })
  it('uses the crossword helper clean-up for the leave-out letters', () => {
    expect(cleanLetters('ААбб ?!', 'bg')).toBe('аб')
    expect(cleanLetters('XxYy1', 'en')).toBe('xy')
  })
  it('crossword helper still turns spaces into gaps', () => {
    expect(cleanPattern('к и', 'bg')).toBe('к?и')
  })
})

describe('finder worked examples on the real dictionary', () => {
  it('рack книга gives 15 words and the pattern к?и?а gives 7', () => {
    expect(run(bg, { input: 'книга' }).sort()).toEqual('ани,га,ги,гина,гинка,ин,ина,инак,инка,ки,киа,книга,на,ни,ник'.split(',').sort())
    expect(run(bg, { input: 'книга', all: true }).sort()).toEqual(['гинка', 'книга'])
    expect(run(bg, { input: 'к?и?а' })).toEqual(['квича', 'клика', 'книга', 'книжа', 'крива', 'криза', 'крина'])
  })
  it('a pattern in the finder equals the crossword helper', () => {
    for (const [words, pattern] of [[en, 'c?o?s'], [en, '??ple'], [bg, 'к?л??а'], [bg, 'пр??ет']] as const) {
      expect(run(words, { input: pattern })).toEqual(findMatches(words, { pattern }))
    }
    expect(run(en, { input: 'c?o?s', exclude: 'hl' })).toEqual(findMatches(en, { pattern: 'c?o?s', exclude: 'hl' }))
    expect(run(bg, { input: 'к?л??а', exclude: 'о' })).toEqual(['калина', 'кулата', 'кулина', 'кулиса'])
  })
  it('pattern ignores the length limits and "use all letters"', () => {
    expect(run(bg, { input: 'к?и?а', min: 2, max: 3, all: true })).toHaveLength(7)
  })
  it('letter filters still narrow a pattern', () => {
    expect(run(bg, { input: 'к?и?а', startsWith: 'к', contains: 'р' })).toEqual(['крива', 'криза', 'крина'])
    expect(run(bg, { input: 'к?и?а', endsWith: 'а', contains: 'ж' })).toEqual(['книжа'])
  })
})

describe('finder edge cases', () => {
  it('empty input finds nothing', () => {
    expect(run(bg, { input: '' })).toEqual([])
    expect(run(bg, { input: '', exclude: 'а' })).toEqual([])
  })
  it('all gaps gives every word of that length', () => {
    const five = bg.filter((word) => word.length === 5)
    expect(run(bg, { input: '?????' })).toEqual([...five].sort((a, b) => a.localeCompare(b)))
    expect(run(en, { input: '???' }).length).toBe(en.filter((word) => word.length === 3).length)
  })
  it('a left-out letter that is also in the mask still counts where the mask puts it', () => {
    // Exclude К: the К the pattern asks for stays; no other square may hold a К.
    expect(run(bg, { input: 'к?и?а', exclude: 'к' })).toEqual(['квича', 'клика', 'книга', 'книжа', 'крива', 'криза', 'крина'].filter((w) => !w.slice(1).includes('к')))
    expect(run(bg, { input: 'к?и?а', exclude: 'к' })).toEqual(['квича', 'книга', 'книжа', 'крива', 'криза', 'крина'])
    // Exclude А: the final А the pattern asks for stays, so nothing is lost.
    expect(run(bg, { input: 'к?и?а', exclude: 'а' })).toHaveLength(7)
    // Exclude every known letter of the pattern and one more: only the unknown squares are checked.
    expect(run(bg, { input: 'к?и?а', exclude: 'киар' })).toEqual(['квича', 'книга', 'книжа'])
  })
  it('leave-out letters also filter a plain rack', () => {
    const all = run(en, { input: 'triangle' })
    const without = run(en, { input: 'triangle', exclude: 'g' })
    expect(all.length).toBe(455)
    expect(without).toEqual(all.filter((word) => !word.includes('g')))
    expect(without.length).toBeLessThan(all.length)
  })
  it('a rack letter that is also left out is excluded from the words', () => {
    expect(run(bg, { input: 'книга', exclude: 'книга' })).toEqual([])
  })
  it('upper-case leave-out letters work after clean-up', () => {
    const exclude = cleanLetters('ГИ', 'bg')
    expect(exclude).toBe('ги')
    expect(run(bg, { input: 'книга', exclude })).toEqual(['на'])
  })
  it('stays fast on the 126 516-word Bulgarian dictionary', () => {
    expect(bg.length).toBe(126516)
    const start = performance.now()
    for (let i = 0; i < 5; i++) {
      run(bg, { input: '?????????', exclude: 'аеи' })
      run(bg, { input: 'триъгълник', exclude: 'о' })
      run(bg, { input: 'к?и?а', exclude: 'о' })
    }
    expect(performance.now() - start).toBeLessThan(2500)
  })
})

describe('finder guide mentions working examples', () => {
  it('the pattern examples in the text really find words', () => {
    const body = (language: 'en' | 'bg') => JSON.stringify(CONTENT.finder[language])
    expect(body('en')).toContain('c?o?s')
    expect(body('bg')).toContain('к?и?а')
    expect(run(en, { input: 'c?o?s' })).toHaveLength(24)
    expect(run(bg, { input: 'к?и?а' })).toHaveLength(7)
  })
})

describe('words with these and other letters', () => {
  it('needs every typed letter, as many times as typed, and allows others', () => {
    const words = ['книга', 'книгата', 'инка', 'гинка', 'кинг']
    expect(searchWords(words, { ...base, input: 'книга', others: true })).toEqual(['книга', 'книгата', 'гинка'])
    expect(searchWords(['мама', 'ам', 'мен'], { ...base, input: 'мм', others: true })).toEqual(['мама'])
  })
  it('keeps the length, leave-out and position filters, and ignores "use all letters"', () => {
    const all = run(bg, { input: 'книга', others: true, all: true, max: 16 })
    expect(all).toContain('гадинка')
    expect(all).not.toContain('инка')
    expect(run(bg, { input: 'книга', others: true, min: 7, max: 7 }).every((word) => word.length === 7)).toBe(true)
    expect(run(bg, { input: 'книга', others: true, exclude: 'д' })).not.toContain('гадинка')
    expect(run(en, { input: 'triangle', others: true })).toContain('triangles')
  })
  it('a pattern works the same with or without it', () => {
    expect(run(bg, { input: 'к?и?а', others: true })).toEqual(run(bg, { input: 'к?и?а' }))
  })
  it('the page says how many words fit the 16-letter limit', () => {
    expect(bg.filter((word) => word.length <= 16)).toHaveLength(122034)
  })
})
