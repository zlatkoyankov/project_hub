// "Words by number of letters": filter the whole dictionary by length, first letters, last letters,
// letters inside and letters left out. Bulgarian only (/letterwell/bg/dumi-po-broy-bukvi/).
import { avoidsLetters, cleanLetters, letterClass } from './crossword'
import type { Language } from './seo'

/** The last length button means "this many letters or more". */
export const LONGEST_BUTTON = 16
export const LENGTH_BUTTONS = Array.from({ length: LONGEST_BUTTON - 1 }, (_, index) => index + 2)
export const MAX_AFFIX = 8

export interface LengthQuery {
  /** Number of letters; 0 is any length and LONGEST_BUTTON is that many or more. */
  length: number
  starts: string
  ends: string
  contains: string
  without: string
}

export const DEFAULT_QUERY: LengthQuery = { length: 5, starts: '', ends: '', contains: '', without: '' }

/** Lower-case letters of the language in the order typed (repeats kept), for the beginning or end of a word. */
export function cleanAffix(value: string, language: Language): string {
  const letter = letterClass(language)
  return [...value.toLocaleLowerCase(language === 'bg' ? 'bg-BG' : 'en')].filter((char) => letter.test(char)).join('').slice(0, MAX_AFFIX)
}

export const hasLength = (word: string, length: number) =>
  length === 0 || (length >= LONGEST_BUTTON ? word.length >= LONGEST_BUTTON : word.length === length)

/** Matching words in the order of the dictionary file, which is alphabetical. */
export function wordsByLength(words: string[], query: LengthQuery): string[] {
  const required = [...query.contains]
  const banned = new Set(query.without)
  return words.filter((word) =>
    hasLength(word, query.length) &&
    word.startsWith(query.starts) &&
    word.endsWith(query.ends) &&
    required.every((char) => word.includes(char)) &&
    avoidsLetters(word, banned))
}

// The address keeps the search, so a list can be shared: ?bukvi=8&nachalo=ъ
const PARAMS = { length: 'bukvi', starts: 'nachalo', ends: 'kray', contains: 'ima', without: 'bez' } as const

export function queryFromSearch(search: string, language: Language): LengthQuery {
  const params = new URLSearchParams(search)
  const rawLength = params.get(PARAMS.length)
  const length = Number(rawLength)
  return {
    length: rawLength !== null && (length === 0 || LENGTH_BUTTONS.includes(length)) ? length : DEFAULT_QUERY.length,
    starts: cleanAffix(params.get(PARAMS.starts) ?? '', language),
    ends: cleanAffix(params.get(PARAMS.ends) ?? '', language),
    contains: cleanLetters(params.get(PARAMS.contains) ?? '', language),
    without: cleanLetters(params.get(PARAMS.without) ?? '', language),
  }
}

/** "" for the default search, so the plain page address stays plain. */
export function searchFromQuery(query: LengthQuery): string {
  const params = new URLSearchParams()
  if (query.length !== DEFAULT_QUERY.length) params.set(PARAMS.length, String(query.length))
  for (const key of ['starts', 'ends', 'contains', 'without'] as const) if (query[key]) params.set(PARAMS[key], query[key])
  const text = params.toString()
  return text ? `?${text}` : ''
}

/** How many dictionary words have each length, with common examples. Checked against the word list in by-length.spec.ts. */
export const LENGTH_TABLE: { length: number; count: number; examples: string[] }[] = [
  { length: 2, count: 102, examples: ['аз', 'да', 'от'] },
  { length: 3, count: 734, examples: ['дом', 'лев', 'сол'] },
  { length: 4, count: 2354, examples: ['вода', 'зима', 'хляб'] },
  { length: 5, count: 6278, examples: ['книга', 'мечта', 'шапка'] },
  { length: 6, count: 9946, examples: ['музика', 'пролет', 'слънце'] },
  { length: 7, count: 14141, examples: ['картина', 'планина', 'приятел'] },
  { length: 8, count: 16946, examples: ['календар', 'пеперуда', 'портокал'] },
  { length: 9, count: 17168, examples: ['велосипед', 'кръстопът', 'телевизор'] },
  { length: 10, count: 15855, examples: ['библиотека', 'математика', 'фотография'] },
  { length: 11, count: 12759, examples: ['архитектура', 'пътешествие', 'университет'] },
  { length: 12, count: 9413, examples: ['благодарност', 'независимост', 'правителство'] },
  { length: 13, count: 6466, examples: ['електричество', 'кръстословица', 'представление'] },
  { length: 14, count: 4493, examples: ['гостоприемство', 'любознателност'] },
  { length: 15, count: 3101, examples: ['електроцентрала', 'забележителност'] },
]

/** Dictionary words by first letter, most to least common. Checked in by-length.spec.ts. */
export const FIRST_LETTERS: [string, number][] = [
  ['п', 19159], ['с', 11856], ['н', 9023], ['к', 8053], ['д', 7254], ['о', 6701], ['м', 6026], ['р', 5556], ['з', 5555],
  ['и', 5401], ['б', 5162], ['т', 5099], ['в', 4914], ['а', 4590], ['е', 3826], ['г', 3035], ['х', 2364], ['л', 2333],
  ['ч', 2259], ['у', 1961], ['ф', 1904], ['ш', 1882], ['ц', 821], ['ж', 717], ['я', 398], ['ю', 246], ['щ', 241], ['й', 136], ['ъ', 44],
]
