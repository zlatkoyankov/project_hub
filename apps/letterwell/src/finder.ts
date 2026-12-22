// Word finder search: a rack of letters, or a crossword-style pattern with "?" for an unknown letter.
// The pattern and "leave out" logic is the crossword helper's own (crossword.ts); it exists only once.
import { avoidsLetters, cleanLetters, cleanPattern, findMatches, hasGaps } from './crossword'
import type { Language } from './seo'

export const MAX_FINDER_INPUT = 16

/** The letters box: letters of the language and "?" for unknown squares; spaces and hyphens are ignored while typing. */
export function cleanFinderInput(value: string, language: Language): string {
  return cleanPattern(value.replace(/[\s-]+/g, ''), language).slice(0, MAX_FINDER_INPUT)
}

/** The "leave out" box: the same distinct-letters clean-up as the crossword helper. */
export const cleanExclude = cleanLetters

export interface FinderQuery {
  /** Cleaned letters box: a rack ("triangle") or a pattern ("к?и?а"). */
  input: string
  exclude?: string
  min: number
  max: number
  all?: boolean
  /** Words that contain every typed letter and may have others too, instead of words built only from the rack. */
  others?: boolean
  startsWith?: string
  endsWith?: string
  contains?: string
}

export function canBuildWord(word: string, letterCounts: Map<string, number>, requireAll: boolean) {
  if (requireAll && word.length !== [...letterCounts.values()].reduce((sum, count) => sum + count, 0)) return false
  const usedCounts = new Map<string, number>()
  for (const character of word) {
    const usedCount = (usedCounts.get(character) ?? 0) + 1
    usedCounts.set(character, usedCount)
    if (usedCount > (letterCounts.get(character) ?? 0)) return false
  }
  return true
}

/** True when the word has every letter of the rack, each at least as many times as it was typed. */
export function hasAllLetters(word: string, letterCounts: Map<string, number>) {
  const left = new Map(letterCounts)
  let missing = [...letterCounts.values()].reduce((sum, count) => sum + count, 0)
  if (word.length < missing) return false
  for (const character of word) {
    const count = left.get(character) ?? 0
    if (count === 0) continue
    left.set(character, count - 1)
    missing -= 1
  }
  return missing === 0
}

function matchesLetterFilters(word: string, startsWith = '', endsWith = '', contains = '') {
  return (!startsWith || word.startsWith(startsWith)) && (!endsWith || word.endsWith(endsWith)) && (!contains || word.includes(contains))
}

/**
 * With a "?" in the box the words come from the crossword helper's findMatches (the length is the pattern's);
 * otherwise they are the words that can be built from the rack (or, with `others`, that contain the whole rack),
 * within the length limits.
 */
export function searchWords(words: string[], query: FinderQuery): string[] {
  const { input, exclude = '', startsWith, endsWith, contains } = query
  if (!input) return []
  const banned = new Set(exclude)
  if (hasGaps(input)) {
    return findMatches(words, { pattern: input, exclude }).filter((word) => matchesLetterFilters(word, startsWith, endsWith, contains))
  }
  const counts = new Map<string, number>()
  for (const char of input) counts.set(char, (counts.get(char) ?? 0) + 1)
  const exact = Boolean(query.all) && !query.others
  const min = exact ? input.length : query.min
  const max = exact ? input.length : query.max
  return words.filter(
    (word) =>
      word.length >= min &&
      word.length <= max &&
      (query.others ? hasAllLetters(word, counts) : canBuildWord(word, counts, exact)) &&
      avoidsLetters(word, banned) &&
      matchesLetterFilters(word, startsWith, endsWith, contains),
  )
}
