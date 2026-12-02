// Crossword helper logic: find every dictionary word that fits a pattern such as "c?o?s" or "к_л__а".
import type { Language } from './seo'

export const MAX_PATTERN = 20
/** Characters that stand for an unknown letter. */
const UNKNOWN = /[?_.*\s-]/

export const letterClass = (language: Language) => (language === 'bg' ? /[а-я]/ : /[a-z]/)

/** Lower-case pattern with every unknown written as "?", letters kept, anything else dropped. */
export function cleanPattern(value: string, language: Language): string {
  const letter = letterClass(language)
  const locale = language === 'bg' ? 'bg-BG' : 'en'
  return [...value.toLocaleLowerCase(locale)]
    .map((char) => (UNKNOWN.test(char) ? '?' : letter.test(char) ? char : ''))
    .join('')
    .slice(0, MAX_PATTERN)
}

/** Distinct letters of a text, for the "must contain" and "leave out" fields. */
export function cleanLetters(value: string, language: Language): string {
  const letter = letterClass(language)
  const locale = language === 'bg' ? 'bg-BG' : 'en'
  return [...new Set([...value.toLocaleLowerCase(locale)].filter((char) => letter.test(char)))].join('')
}

export interface CrosswordQuery {
  pattern: string
  include?: string
  exclude?: string
}

/** True when a pattern contains at least one unknown square. */
export const hasGaps = (pattern: string) => pattern.includes('?')

/** The word has the pattern's length and every known letter of the pattern in its square. */
export function matchesMask(word: string, pattern: string): boolean {
  if (word.length !== pattern.length) return false
  for (let index = 0; index < pattern.length; index++) {
    const char = pattern[index]
    if (char !== '?' && word[index] !== char) return false
  }
  return true
}

/**
 * The word contains none of the banned letters. A banned letter may still stand where the pattern itself
 * places it, so "c?o?s" with "o" left out keeps the O the pattern asks for. Without a pattern nothing is allowed.
 */
export function avoidsLetters(word: string, banned: ReadonlySet<string>, pattern = ''): boolean {
  if (banned.size === 0) return true
  for (let index = 0; index < word.length; index++) {
    if (banned.has(word[index]) && pattern[index] !== word[index]) return false
  }
  return true
}

/** Words of the dictionary that match the pattern, alphabetical. */
export function findMatches(words: string[], { pattern, include = '', exclude = '' }: CrosswordQuery): string[] {
  if (!pattern) return []
  const required = [...include]
  const banned = new Set(exclude)
  const results: string[] = []
  for (const word of words) {
    if (!matchesMask(word, pattern)) continue
    if (!avoidsLetters(word, banned, pattern)) continue
    if (!required.every((char) => word.includes(char))) continue
    results.push(word)
  }
  return results.sort((a, b) => a.localeCompare(b))
}
