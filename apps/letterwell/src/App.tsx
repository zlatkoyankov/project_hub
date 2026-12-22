import { useEffect, useRef, useState, type FormEvent } from 'react'
import { ArrowDownAZ, ArrowUpNarrowWide, Check, Copy, Search, Shuffle, Sparkles } from 'lucide-react'
import { track } from '@zyankov/design-system/analytics'
import './App.css'

import { hasGaps } from './crossword'
import { getDictionary } from './dictionary'
import { cleanExclude, cleanFinderInput, MAX_FINDER_INPUT, searchWords } from './finder'
import { languagePath, pagePath, seoMetadata, socialDescriptions, type Language } from './seo'
import { MoreWordTools, ToolLinks } from './ToolNav'
import { ToolContent } from './ToolContent'
import { EmptyArt, HeroDecor } from './Playful'

const examples: Record<Language, string[]> = {
  en: ['triangle', 'listen', 'stream'],
  bg: ['триъгълник', 'слушам', 'поток'],
}
const maxResultsOnPage = 72
const randomLetterPools: Record<Language, string> = {
  en: 'aaaaaaaaabbccddddeeeeeeeeeeeeffggghhiiiiiiiiijjkkllllmmnnnnnnooooooooppqrrrrrrssssttttttuuuuvvwwxxyyz',
  bg: 'аааааааааббввггддддеееееееежззиииииийкккклллммннннннннннооооооооппрррррсссттттттууффхццчшщъьюя',
}
const scrabbleLetterScores: Record<string, number> = {
  a: 1, b: 3, c: 3, d: 2, e: 1, f: 4, g: 2, h: 4, i: 1, j: 8, k: 5, l: 1, m: 3,
  n: 1, o: 1, p: 3, q: 10, r: 1, s: 1, t: 1, u: 1, v: 4, w: 4, x: 8, y: 4, z: 10,
}
const bulgarianScrabbleLetterScores: Record<string, number> = {
  а: 1, б: 2, в: 2, г: 3, д: 2, е: 1, ж: 4, з: 4, и: 1, й: 5,
  к: 2, л: 2, м: 2, н: 1, о: 1, п: 1, р: 1, с: 1, т: 1, у: 5,
  ф: 10, х: 5, ц: 8, ч: 5, ш: 8, щ: 10, ъ: 3, ь: 10, ю: 8, я: 5,
}
const wordsWithFriendsLetterScores: Record<string, number> = {
  a: 1, b: 4, c: 4, d: 2, e: 1, f: 4, g: 3, h: 3, i: 1, j: 10, k: 5, l: 2, m: 4,
  n: 2, o: 1, p: 4, q: 10, r: 1, s: 1, t: 1, u: 2, v: 5, w: 4, x: 8, y: 3, z: 10,
}

type SearchHistoryEntry = { letters: string; wordCount: number }

function getTileScore(word: string, letterScores: Record<string, number>) {
  return [...word].reduce((score, letter) => score + (letterScores[letter] ?? 0), 0)
}

function getBoggleScore(word: string) {
  if (word.length < 3) return 0
  if (word.length < 5) return 1
  if (word.length === 5) return 2
  if (word.length === 6) return 3
  if (word.length === 7) return 5
  return 11
}

function getRandomLetters(language: Language, count: number) {
  return Array.from(
    { length: count },
    () => randomLetterPools[language][Math.floor(Math.random() * randomLetterPools[language].length)],
  ).join('')
}

const artTileColors = ['tile-coral', 'tile-yellow', 'tile-blue', 'tile-white', 'tile-mint', 'tile-white']

function App({ language }: { language: Language }) {
  const [letters, setLetters] = useState('')
  const [minimumLength, setMinimumLength] = useState(2)
  const [maximumLength, setMaximumLength] = useState(MAX_FINDER_INPUT)
  const [randomLetterCount, setRandomLetterCount] = useState(7)
  const [requireAllLetters, setRequireAllLetters] = useState(false)
  const [withOthers, setWithOthers] = useState(false)
  const resultsRef = useRef<HTMLElement>(null)
  const [startsWithLetter, setStartsWithLetter] = useState('')
  const [endsWithLetter, setEndsWithLetter] = useState('')
  const [containsLetter, setContainsLetter] = useState('')
  const [excludeLetters, setExcludeLetters] = useState('')
  const [showScrabbleScores, setShowScrabbleScores] = useState(false)
  const [showWordsWithFriendsScores, setShowWordsWithFriendsScores] = useState(false)
  const [showBoggleScores, setShowBoggleScores] = useState(false)
  const [sortOrder, setSortOrder] = useState<'longest' | 'alphabetical'>('longest')
  const [selectedLength, setSelectedLength] = useState<number | 'all'>('all')
  const [words, setWords] = useState<string[]>([])
  const [hasSearched, setHasSearched] = useState(false)
  const [isSearching, setIsSearching] = useState(false)
  const [error, setError] = useState('')
  const [copiedWord, setCopiedWord] = useState('')
  const [visibleCount, setVisibleCount] = useState(maxResultsOnPage)
  const [searchHistory, setSearchHistory] = useState<SearchHistoryEntry[]>([])
  const text = language === 'bg' ? {
    tagline: 'Помощник за игра на думи',
    titleFirst: 'Помощник за ',
    titleSecond: '',
    titleEmphasis: 'игра на думи',
    description: 'Въведи буквите си и виж всички български думи, които могат да се напишат с тях.',
    gameType: 'Какви думи',
    onlyThese: 'Само тези букви',
    theseAndOthers: 'Тези и други',
    quickLength: 'Дължина',
    anyLength: 'Без значение',
    rangeLength: (min: number, max: number) => `${min}–${max} букви`,
    exactLength: (length: number) => `${length} букви`,
    wordsWithLetters: 'ДУМИ С ТВОИТЕ БУКВИ',
    enterLetters: 'ВЪВЕДИ БУКВИТЕ',
    placeholder: 'например триъгълник или к?и?а',
    findWords: 'Намери думи',
    findingWords: 'Търсене…',
    searching: 'Търсене…',
    yourLetters: 'Твоите букви',
    enterUpTo: 'Въведи до 16 букви или шаблон с ?',
    lettersHint: 'Букви от набора или шаблон: пиши ? за непозната буква (например к?и?а). Работят и _ . *',
    patternMode: 'Шаблон: дължината е колкото знаците, а настройките за дължина и „Използвай всички букви“ не важат.',
    excludeLabel: 'БЕЗ БУКВИТЕ',
    excludePlaceholder: 'букви, които отпадат',
    excludeHint: 'Думите с тези букви се пропускат. В шаблон буква си остава там, където я пишеш.',
    lettersInPlay: 'БУКВИ В ИГРАТА',
    lettersAppear: 'Твоите букви ще се появят тук',
    randomLetters: 'СЛУЧАЙНИ БУКВИ',
    randomize: 'Разбъркай',
    tryThese: 'ПРОБВАЙ ТЕЗИ',
    recentSearches: 'ПОСЛЕДНИ ТЪРСЕНИЯ',
    clear: 'Изчисти',
    settings: 'Настройки',
    wordLength: 'ДЪЛЖИНА НА ДУМАТА',
    letterPosition: 'ПОЗИЦИЯ НА БУКВАТА',
    startsWith: 'Започва с',
    endsWith: 'Завършва с',
    contains: 'Съдържа',
    any: 'Всяка',
    useAll: 'Използвай всички букви',
    exactAnagrams: 'Намирай точни анаграми',
    scrabbleScores: 'Точки от Scrabble',
    wordsWithFriendsScores: 'Точки от Words With Friends',
    wordsWithFriendsUnavailable: 'Точките от Words With Friends са налични само за английски думи.',
    boggleScores: 'Точки от Boggle',
    foundWords: 'Намерени думи',
    possibleWords: 'Възможните думи ще се появят тук',
    ready: 'Готов ли си за игра?',
    enterFew: 'Въведи няколко букви и възможните думи ще се появят тук.',
    noMatches: 'Няма намерени съвпадения',
    tryDifferent: 'Пробвай друга комбинация или промени дължината.',
    loading: 'Зареждане на българския речник…',
    all: 'Всички',
    moreWords: 'още думи',
    sortResults: 'Сортиране на резултатите',
    sortByLength: 'По дължина',
    sortAlphabetically: 'По азбучен ред',
    homeLabel: 'Letterwell – начало',
    languageLabel: 'Език',
    artLabel: 'Думата СЪЗДАЙ, подредена от цветни плочки с букви',
    artCaption: 'НЯКОЛКО БУКВИ, МНОГО ДУМИ',
    artWord: 'СЪЗДАЙ',
    workspaceLabel: 'Търсачка за български думи',
    randomCountLabel: 'Брой случайни букви',
    recentSearchesLabel: 'Последни търсения',
    min: 'От',
    max: 'До',
    minLabel: 'Минимална дължина на думата',
    maxLabel: 'Максимална дължина на думата',
    letterSuffix: 'буква',
    filterByLength: 'Филтър по дължина на думата',
    lengthChip: (length: number, count: number) => `${length} букви, ${count} думи`,
    scrabbleScore: 'Точки в Scrabble',
    wordsWithFriendsScore: 'Точки в Words With Friends',
    boggleScore: 'Точки в Boggle',
    copy: 'Копирай',
  } : {
    tagline: 'Your English word finder',
    titleFirst: 'Your letters. ',
    titleSecond: 'New ',
    titleEmphasis: 'possibilities.',
    description: 'Mix up your letters and discover the English words hiding inside.',
    gameType: 'Which words',
    onlyThese: 'Only these letters',
    theseAndOthers: 'These and others',
    quickLength: 'Length',
    anyLength: 'Any length',
    rangeLength: (min: number, max: number) => `${min}–${max} letters`,
    exactLength: (length: number) => `${length} letters`,
    wordsWithLetters: 'WORDS WITH YOUR LETTERS',
    enterLetters: 'ENTER YOUR LETTERS',
    placeholder: 'e.g. triangle or c?o?s',
    findWords: 'Find words',
    findingWords: 'Finding words…',
    searching: 'Searching…',
    yourLetters: 'Your letters',
    enterUpTo: 'Enter up to 16 letters, or a pattern with ?',
    lettersHint: 'Letters from your rack, or a pattern: type ? for an unknown letter (for example c?o?s). _ . * work too.',
    patternMode: 'Pattern: the length is the number of characters, so the word length settings and “Use all letters” do not apply.',
    excludeLabel: 'LEAVE OUT',
    excludePlaceholder: 'letters already ruled out',
    excludeHint: 'Words with these letters are skipped. In a pattern, a letter stays where you typed it.',
    lettersInPlay: 'LETTERS IN PLAY',
    lettersAppear: 'Your letters will appear here',
    randomLetters: 'RANDOM LETTERS',
    randomize: 'Randomize',
    tryThese: 'TRY THESE',
    recentSearches: 'RECENT SEARCHES',
    clear: 'Clear',
    settings: 'Settings',
    wordLength: 'WORD LENGTH',
    letterPosition: 'LETTER POSITION',
    startsWith: 'Starts with',
    endsWith: 'Ends with',
    contains: 'Contains',
    any: 'Any',
    useAll: 'Use all letters',
    exactAnagrams: 'Find exact anagrams',
    scrabbleScores: 'Scrabble scores',
    wordsWithFriendsScores: 'Words With Friends scores',
    wordsWithFriendsUnavailable: '',
    boggleScores: 'Boggle scores',
    foundWords: 'Found words',
    possibleWords: 'Possible words will appear here',
    ready: 'Ready to play?',
    enterFew: 'Enter a few letters and your possible words will show up here.',
    noMatches: 'No matches found',
    tryDifferent: 'Try a different combination or adjust the word length.',
    loading: 'Loading the English word list for your first search.',
    all: 'All',
    moreWords: 'more words',
    sortResults: 'Sort results',
    sortByLength: 'By length',
    sortAlphabetically: 'A to Z',
    homeLabel: 'Letterwell home',
    languageLabel: 'Language',
    artLabel: 'The word CREATE arranged with colorful letter tiles',
    artCaption: 'A FEW LETTERS, MANY WORDS',
    artWord: 'CREATE',
    workspaceLabel: 'English word finder',
    randomCountLabel: 'Number of random letters',
    recentSearchesLabel: 'Recent searches',
    min: 'Min',
    max: 'Max',
    minLabel: 'Minimum word length',
    maxLabel: 'Maximum word length',
    letterSuffix: 'letter',
    filterByLength: 'Filter by word length',
    lengthChip: (length: number, count: number) => `${length} letters, ${count} words`,
    scrabbleScore: 'Scrabble score',
    wordsWithFriendsScore: 'Words With Friends score',
    boggleScore: 'Boggle score',
    copy: 'Copy',
  }
  const pageMetadata = seoMetadata[language]

  const normalizedLetters = letters.toLocaleLowerCase(language === 'bg' ? 'bg-BG' : 'en')
  const patternMode = hasGaps(letters)
  const lengthIsOpen = minimumLength === 2 && maximumLength === MAX_FINDER_INPUT
  const availableLetters = [...new Set(normalizedLetters)].filter((char) => char !== '?')
  useEffect(() => {
    const locale = language === 'bg' ? 'bg_BG' : 'en_US'
    const socialDescription = socialDescriptions[language]

    document.documentElement.lang = language
    document.title = pageMetadata.title
    document.querySelector('meta[name="description"]')?.setAttribute('content', pageMetadata.description)
    document.querySelector('meta[property="og:locale"]')?.setAttribute('content', locale)
    document.querySelector('meta[property="og:title"]')?.setAttribute('content', pageMetadata.title)
    document.querySelector('meta[property="og:description"]')?.setAttribute('content', socialDescription)
    document.querySelector('meta[name="twitter:title"]')?.setAttribute('content', pageMetadata.title)
    document.querySelector('meta[name="twitter:description"]')?.setAttribute('content', socialDescription)

    const structuredData = document.querySelector('script[type="application/ld+json"]')
    if (structuredData) {
      structuredData.textContent = JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'WebApplication',
        name: 'Letterwell',
        applicationCategory: 'GameApplication',
        operatingSystem: 'Any',
        inLanguage: language,
        description: pageMetadata.structuredDescription,
        featureList: pageMetadata.features,
      })
    }
  }, [language, pageMetadata])

  // Words made from the rack: longest first. Words with other letters too: shortest first, closest to what was typed.
  const sortedWords = [...words].sort((first, second) =>
    sortOrder === 'longest'
      ? (withOthers ? first.length - second.length : second.length - first.length) || first.localeCompare(second, language === 'bg' ? 'bg' : 'en')
      : first.localeCompare(second, language === 'bg' ? 'bg' : 'en'),
  )
  const lengthCounts = new Map<number, number>()
  for (const word of words) {
    lengthCounts.set(word.length, (lengthCounts.get(word.length) ?? 0) + 1)
  }
  const lengthOptions = [...lengthCounts.keys()].sort((first, second) => first - second)
  const filteredWords = selectedLength === 'all'
    ? sortedWords
    : sortedWords.filter((word) => word.length === selectedLength)
  const tileScores = language === 'bg' ? bulgarianScrabbleLetterScores : scrabbleLetterScores
  const showAnyWordScores = showScrabbleScores || (language === 'en' && showWordsWithFriendsScores) || showBoggleScores

  function clearResults() {
    setWords([])
    setSelectedLength('all')
    setHasSearched(false)
    setError('')
  }

  function updateLetters(value: string) {
    // Same clean-up as the crossword helper: letters of the language, "?" for an unknown letter.
    const nextLetters = cleanFinderInput(value, language)
    setLetters(nextLetters)
    setStartsWithLetter((current) => (nextLetters.includes(current) ? current : ''))
    setEndsWithLetter((current) => (nextLetters.includes(current) ? current : ''))
    setContainsLetter((current) => (nextLetters.includes(current) ? current : ''))
    clearResults()
  }

  async function findWords(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!normalizedLetters) return

    setIsSearching(true)
    setError('')
    setHasSearched(false)

    try {
      const dictionary = await getDictionary(language)
      const matches = searchWords(dictionary, {
        input: normalizedLetters,
        exclude: excludeLetters,
        min: minimumLength,
        max: maximumLength,
        all: requireAllLetters,
        others: withOthers,
        startsWith: startsWithLetter,
        endsWith: endsWithLetter,
        contains: containsLetter,
      })
      setWords(matches)
      setSelectedLength('all')
      setVisibleCount(maxResultsOnPage)
      setSearchHistory((previous) => [
        { letters: normalizedLetters, wordCount: matches.length },
        ...previous.filter((entry) => entry.letters !== normalizedLetters),
      ].slice(0, 5))
      setHasSearched(true)
      // Only the language, counts and whether a pattern or leave-out letters were used; the letters themselves never leave the browser.
      track('word_search', { language, letters: normalizedLetters.length, results: matches.length, pattern: patternMode, exclude: excludeLetters.length > 0, others: withOthers && !patternMode })
      showResults()
    } catch (searchError) {
      setError(searchError instanceof Error ? searchError.message : language === 'bg' ? 'Възникна неочаквана грешка.' : 'Something unexpected happened.')
    } finally {
      setIsSearching(false)
    }
  }

  /** On a phone the results sit far below the letters box, so bring them into view after a search. */
  function showResults() {
    if (!window.matchMedia('(max-width: 600px)').matches) return
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur()
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    // After the new results and the search history are on the page: both change the layout above.
    window.setTimeout(() => resultsRef.current?.scrollIntoView({ block: 'start', behavior: reduced ? 'auto' : 'smooth' }), 60)
  }

  async function copyWord(word: string) {
    try {
      await navigator.clipboard.writeText(word)
      setCopiedWord(word)
      window.setTimeout(() => setCopiedWord(''), 1400)
    } catch {
      setError(language === 'bg' ? 'Браузърът блокира копирането. Избери думата и я копирай ръчно.' : 'Your browser blocked copying. Select the word and copy it manually.')
    }
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#top" aria-label={text.homeLabel}>
          <span className="brand-mark"><Sparkles size={18} strokeWidth={2.2} /></span>
          <span>letterwell</span>
        </a>
        <div className="topbar-actions">
          <div className="topbar-note"><span className="status-dot" />{text.tagline}</div>
          <ToolLinks language={language} current="finder" />
          <label className="language-picker">
            <span className="sr-only">{text.languageLabel}</span>
            <select
              value={language}
              onChange={(event) => {
                // Each language has its own URL (/letterwell/ and /letterwell/bg/).
                window.location.assign(languagePath(event.target.value as Language))
              }}
              aria-label={text.languageLabel}
            >
              <option value="en">EN</option>
              <option value="bg">БГ</option>
            </select>
          </label>
        </div>
      </header>

      <main id="top">
        <section className="intro" aria-labelledby="page-title">
          <HeroDecor variant="finder" language={language} />
          <div className="intro-copy">
            <h1 id="page-title">{text.titleFirst}<br />{text.titleSecond}<em>{text.titleEmphasis}</em></h1>
            <p className="intro-description">{text.description}</p>
          </div>
          <div className="letter-art" role="img" aria-label={text.artLabel}>
            <span className="art-caption">{text.artCaption}</span>
            <div className="art-tiles" aria-hidden="true">
              {Array.from(text.artWord).map((letter, index) => (
                <span className={`art-tile zy-gloss ${artTileColors[index % artTileColors.length]}`} key={index}>{letter}</span>
              ))}
            </div>
            <span className="art-footnote">{Array.from(text.artWord).join(' ')} <span>→</span> {text.artWord}</span>
          </div>
          <form className="hero-entry" onSubmit={findWords}>
            <label className="field-label" htmlFor="hero-letters-input">{text.enterLetters}</label>
            <input
              id="hero-letters-input"
              className="letters-input"
              autoComplete="off"
              autoCapitalize="none"
              maxLength={MAX_FINDER_INPUT}
              spellCheck={false}
              placeholder={text.placeholder}
              value={letters}
              onChange={(event) => updateLetters(event.target.value)}
              aria-describedby="letters-hint"
            />
            <div className="hero-options">
              <label>
                <span>{text.gameType}</span>
                <select
                  value={withOthers ? 'others' : 'only'}
                  disabled={patternMode}
                  onChange={(event) => {
                    const others = event.target.value === 'others'
                    setWithOthers(others)
                    if (others) setRequireAllLetters(false)
                    clearResults()
                  }}
                >
                  <option value="only">{text.onlyThese}</option>
                  <option value="others">{text.theseAndOthers}</option>
                </select>
              </label>
              <label>
                <span>{text.quickLength}</span>
                <select
                  value={minimumLength === maximumLength ? minimumLength : lengthIsOpen ? 'any' : 'range'}
                  disabled={requireAllLetters || patternMode}
                  onChange={(event) => {
                    const length = Number(event.target.value)
                    setMinimumLength(length || 2)
                    setMaximumLength(length || MAX_FINDER_INPUT)
                    clearResults()
                  }}
                >
                  <option value="any">{text.anyLength}</option>
                  {minimumLength !== maximumLength && !lengthIsOpen && <option value="range" disabled>{text.rangeLength(minimumLength, maximumLength)}</option>}
                  {Array.from({ length: MAX_FINDER_INPUT - 1 }, (_, index) => index + 2).map((length) => (
                    <option key={length} value={length}>{text.exactLength(length)}</option>
                  ))}
                </select>
              </label>
            </div>
            <button className="hero-search-button zy-cta" type="submit" disabled={!normalizedLetters || isSearching}>
              {isSearching ? text.findingWords : text.findWords}
            </button>
            <p className="hero-hint" id="letters-hint">{text.lettersHint}</p>
          </form>
          <a className="wordle-promo" href={pagePath('wordle', language)}>
            {language === 'bg' ? 'Играеш Wordle? Пробвай помощника за Wordle' : 'Playing Wordle? Try the Wordle helper'} <span aria-hidden="true">→</span>
          </a>
          <a className="wordle-promo" href={pagePath('crossword', language)}>
            {language === 'bg' ? 'Решаваш кръстословица? Търси думи по шаблон' : 'Doing a crossword? Find words by pattern'} <span aria-hidden="true">→</span>
          </a>
          <a className="wordle-promo" href={pagePath('bee', language)}>
            {language === 'bg' ? 'Играеш Spelling Bee? Подсказки и панграми' : 'Playing Spelling Bee? Hints and pangrams'} <span aria-hidden="true">→</span>
          </a>
        </section>

        <section className="workspace" aria-label={text.workspaceLabel}>
          <form className="controls" onSubmit={findWords}>
            <div className="control-heading">
              <span className="step-number">01</span>
              <div>
                <h2>{text.yourLetters}</h2>
                <p>{text.enterUpTo}</p>
              </div>
            </div>

            <div className="letter-preview" aria-live="polite">
              {normalizedLetters ? (
                <>
                  <span className="preview-label">{text.lettersInPlay}</span>
                  <div className="preview-tiles">
                    {normalizedLetters.split('').map((letter, index) => (
                      <span className="preview-tile zy-gloss" key={`${letter}-${index}`}>{letter.toUpperCase()}</span>
                    ))}
                  </div>
                </>
              ) : (
                <span className="preview-hint">{text.lettersAppear}</span>
              )}
            </div>

            <div className="random-letter-picker">
              <label>
                <span>{text.randomLetters}</span>
                <select
                  aria-label={text.randomCountLabel}
                  value={randomLetterCount}
                  onChange={(event) => setRandomLetterCount(Number(event.target.value))}
                >
                  {Array.from({ length: 15 }, (_, index) => index + 2).map((count) => (
                    <option key={count} value={count}>{count}</option>
                  ))}
                </select>
              </label>
              <button type="button" onClick={() => updateLetters(getRandomLetters(language, randomLetterCount))}>
                <Shuffle size={15} />{text.randomize}
              </button>
            </div>

            <div className="examples">
              <span>{text.tryThese}</span>
              {examples[language].map((example) => (
                <button
                  className="example-button zy-key"
                  type="button"
                  key={example}
                  onClick={() => {
                    updateLetters(example)
                  }}
                >
                  {example}
                </button>
              ))}
            </div>

            {searchHistory.length > 0 && (
              <div className="search-history">
                <div className="history-heading">
                  <span>{text.recentSearches}</span>
                  <button type="button" onClick={() => setSearchHistory([])}>{text.clear}</button>
                </div>
                <div className="history-list" role="group" aria-label={text.recentSearchesLabel}>
                  {searchHistory.map((entry) => (
                    <button
                      className="history-button"
                      type="button"
                      key={entry.letters}
                      aria-label={`Use previous search ${entry.letters}, ${entry.wordCount} words`}
                      onClick={() => {
                        updateLetters(entry.letters)
                      }}
                    >
                      <span>{entry.letters}</span>
                      <small>{entry.wordCount}</small>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="settings-divider" />
            <div className="settings-title"><span className="step-number">02</span><h2>{text.settings}</h2></div>

            <fieldset className="length-settings" disabled={requireAllLetters || patternMode}>
              <legend>{text.wordLength}</legend>
              <label className="number-control">
                <span>{text.min}</span>
                <input
                  aria-label={text.minLabel}
                  type="number"
                  min={2}
                  max={16}
                  value={minimumLength}
                  onChange={(event) => {
                    setMinimumLength(Math.min(Number(event.target.value) || 2, maximumLength))
                    clearResults()
                  }}
                />
                <span>{language === 'bg' ? 'букви' : 'letters'}</span>
              </label>
              <span className="range-dash">—</span>
              <label className="number-control">
                <span>{text.max}</span>
                <input
                  aria-label={text.maxLabel}
                  type="number"
                  min={2}
                  max={16}
                  value={maximumLength}
                  onChange={(event) => {
                    setMaximumLength(Math.max(Number(event.target.value) || 2, minimumLength))
                    clearResults()
                  }}
                />
                <span>{language === 'bg' ? 'букви' : 'letters'}</span>
              </label>
            </fieldset>

            <fieldset className="letter-match-settings">
              <legend>{text.letterPosition}</legend>
              <div className="letter-filter-controls">
                {([
                  [text.startsWith, startsWithLetter, setStartsWithLetter],
                  [text.endsWith, endsWithLetter, setEndsWithLetter],
                  [text.contains, containsLetter, setContainsLetter],
                ] as const).map(([label, value, setValue]) => (
                  <label className="letter-select-control" key={label}>
                    <span>{label}</span>
                    <select
                      aria-label={`${label}: ${text.letterSuffix}`}
                      value={value}
                      disabled={availableLetters.length === 0}
                      onChange={(event) => {
                        setValue(event.target.value)
                        clearResults()
                      }}
                    >
                      <option value="">{text.any}</option>
                      {availableLetters.map((letter) => (
                        <option key={letter} value={letter}>{letter.toUpperCase()}</option>
                      ))}
                    </select>
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="exclude-setting">
              <label htmlFor="exclude-input" className="field-label">{text.excludeLabel}</label>
              <input
                id="exclude-input"
                className="letters-input filter-input"
                autoComplete="off"
                autoCapitalize="none"
                spellCheck={false}
                placeholder={text.excludePlaceholder}
                aria-describedby="exclude-hint"
                value={excludeLetters}
                onChange={(event) => {
                  setExcludeLetters(cleanExclude(event.target.value, language))
                  clearResults()
                }}
              />
              <p className="guess-hint" id="exclude-hint">{text.excludeHint}</p>
            </div>

            {patternMode && <p className="guess-hint pattern-note" role="status">{text.patternMode}</p>}

            <label className="setting-toggle">
              <input
                type="checkbox"
                disabled={patternMode || withOthers}
                checked={requireAllLetters}
                onChange={(event) => {
                  setRequireAllLetters(event.target.checked)
                  clearResults()
                }}
              />
              <span className="custom-check"><Check size={14} /></span>
              <span className="toggle-copy"><strong>{text.useAll}</strong><small>{text.exactAnagrams}</small></span>
            </label>

            <button className="search-button zy-cta" type="submit" disabled={!normalizedLetters || isSearching}>
              {isSearching ? <span className="spinner" /> : <Search size={18} />}
              {isSearching ? text.searching : text.findWords}
            </button>
            <p className="dictionary-note">{language === 'bg' ? 'Търсенето използва локален български речник.' : 'Search runs locally using an English word list.'}</p>
          </form>

          <section className="results" ref={resultsRef} aria-live="polite" aria-busy={isSearching}>
            <div className="results-header">
              <div className="control-heading results-heading">
                <span className="step-number">03</span>
                <div>
                  <h2>{text.foundWords}</h2>
                  <p>{hasSearched ? `${words.length} ${language === 'bg' ? 'думи' : words.length === 1 ? 'word' : 'words'} ${language === 'bg' ? 'от твоите букви' : 'from your letters'}` : text.possibleWords}</p>
                </div>
              </div>
              <div className="results-actions">
                <label className="setting-toggle scores-toggle">
                  <input
                    type="checkbox"
                    checked={showScrabbleScores}
                    onChange={(event) => setShowScrabbleScores(event.target.checked)}
                  />
                  <span className="custom-check"><Check size={14} /></span>
                  <span className="toggle-copy"><strong>{text.scrabbleScores}</strong></span>
                </label>
                {language === 'en' ? (
                  <label className="setting-toggle scores-toggle">
                    <input
                      type="checkbox"
                      checked={showWordsWithFriendsScores}
                      onChange={(event) => setShowWordsWithFriendsScores(event.target.checked)}
                    />
                    <span className="custom-check"><Check size={14} /></span>
                    <span className="toggle-copy"><strong>{text.wordsWithFriendsScores}</strong></span>
                  </label>
                ) : (
                  <span className="score-note">{text.wordsWithFriendsUnavailable}</span>
                )}
                <label className="setting-toggle scores-toggle">
                  <input
                    type="checkbox"
                    checked={showBoggleScores}
                    onChange={(event) => setShowBoggleScores(event.target.checked)}
                  />
                  <span className="custom-check"><Check size={14} /></span>
                  <span className="toggle-copy"><strong>{text.boggleScores}</strong></span>
                </label>
                {hasSearched && words.length > 0 && (
                  <div className="sort-control" aria-label={text.sortResults}>
                    <button
                      type="button"
                      aria-pressed={sortOrder === 'longest'}
                      aria-label={text.sortByLength}
                      title={text.sortByLength}
                      onClick={() => setSortOrder('longest')}
                    ><ArrowUpNarrowWide size={17} /></button>
                    <button
                      type="button"
                      aria-pressed={sortOrder === 'alphabetical'}
                      aria-label={text.sortAlphabetically}
                      title={text.sortAlphabetically}
                      onClick={() => setSortOrder('alphabetical')}
                    ><ArrowDownAZ size={17} /></button>
                  </div>
                )}
                </div>
            </div>

            {error ? (
              <div className="empty-state error-state"><span className="empty-spark">!</span><h3>{language === 'bg' ? 'Нещо се обърка' : 'Something went wrong'}</h3><p>{error}</p></div>
            ) : isSearching ? (
              <div className="empty-state"><span className="loading-orbit"><span /></span><h3>{language === 'bg' ? 'Разбъркваме буквите…' : 'Mixing things up…'}</h3><p>{text.loading}</p></div>
            ) : !hasSearched ? (
              <div className="empty-state"><EmptyArt variant="finder" language={language} /><h3>{text.ready}</h3><p>{text.enterFew}</p></div>
            ) : words.length === 0 ? (
              <div className="empty-state"><span className="empty-spark">↗</span><h3>{text.noMatches}</h3><p>{text.tryDifferent}</p></div>
            ) : (
              <>
                <div className="length-filters" role="group" aria-label={text.filterByLength}>
                  <button
                    className="length-filter-button"
                    type="button"
                    aria-pressed={selectedLength === 'all'}
                    onClick={() => {
                      setSelectedLength('all')
                      setVisibleCount(maxResultsOnPage)
                    }}
                  ><span>{text.all}</span><small>{words.length}</small></button>
                  {lengthOptions.map((length) => (
                    <button
                      className="length-filter-button"
                      type="button"
                      key={length}
                      aria-pressed={selectedLength === length}
                      aria-label={text.lengthChip(length, lengthCounts.get(length) ?? 0)}
                      onClick={() => {
                        setSelectedLength(length)
                        setVisibleCount(maxResultsOnPage)
                      }}
                    ><span>{length} {language === 'bg' ? 'букви' : 'letters'}</span><small>{lengthCounts.get(length)}</small></button>
                  ))}
                </div>
                <div className="result-meta"><span>{withOthers || patternMode ? text.wordsWithLetters : language === 'bg' ? 'ДУМИ, КОИТО МОЖЕШ ДА НАПРАВИШ' : 'WORDS YOU CAN MAKE'}</span><span>{Math.min(filteredWords.length, visibleCount)} / {filteredWords.length}</span></div>
                <div
                  className="word-list"
                  style={{ '--result-rows': Math.ceil(Math.min(filteredWords.length, visibleCount) / 2) } as React.CSSProperties}
                >
                  {filteredWords.slice(0, visibleCount).map((word, index) => (
                    <div className="word-row" key={word} style={{ '--row-index': index } as React.CSSProperties}>
                      <span className="word-index">{index + 1}</span>
                      <span className="word-text">{word}</span>
                      {showAnyWordScores && (
                        <div className="word-scores">
                          {showScrabbleScores && (
                            <span className="score-badge" aria-label={`${text.scrabbleScore} ${getTileScore(word, tileScores)}`}>
                              SCR {getTileScore(word, tileScores)}
                            </span>
                          )}
                          {language === 'en' && showWordsWithFriendsScores && (
                            <span className="score-badge" aria-label={`${text.wordsWithFriendsScore} ${getTileScore(word, wordsWithFriendsLetterScores)}`}>
                              WWF {getTileScore(word, wordsWithFriendsLetterScores)}
                            </span>
                          )}
                          {showBoggleScores && (
                            <span className="score-badge" aria-label={`${text.boggleScore} ${getBoggleScore(word)}`}>
                              BOG {getBoggleScore(word)}
                            </span>
                          )}
                        </div>
                      )}
                      <button
                        className="copy-button"
                        type="button"
                        aria-label={`${text.copy} ${word}`}
                        title={`${text.copy} ${word}`}
                        onClick={() => void copyWord(word)}
                      >{copiedWord === word ? <Check size={16} /> : <Copy size={15} />}</button>
                    </div>
                  ))}
                </div>
                {filteredWords.length > visibleCount && (
                  <button className="show-more-button" type="button" onClick={() => setVisibleCount((count) => count + maxResultsOnPage)}>
                    {language === 'bg' ? 'Покажи' : 'Show'} {Math.min(maxResultsOnPage, filteredWords.length - visibleCount)} {language === 'bg' ? 'още думи' : 'more words'}
                  </button>
                )}
              </>
            )}
          </section>
        </section>

        <section className="tool-guide" aria-labelledby="tool-guide-title">
          <h2 id="tool-guide-title">
            {language === 'bg' ? 'Как работи търсенето на думи' : 'How the word finder works'}
          </h2>
          <p>
            {language === 'bg'
              ? 'Въведи английски или български букви, за да откриеш думи, които могат да се съставят от тях; всяка буква се използва най-много толкова пъти, колкото присъства в набора. Филтрирай по дължина или по букви в началото, края или средата на думата. Включи „Използвай всички букви“, за да търсиш точни анаграми. Ако знаеш позициите на някои букви, въведи шаблон с ? за непознатите (например к?и?а), а в „Без буквите“ напиши буквите, които отпадат; шаблонът и изключването работят като в помощника за кръстословици.'
              : 'Enter English or Bulgarian letters to find words you can build from them; each letter is used no more often than it appears in your rack. Filter results by word length or by letters at the start, end, or anywhere in a word. Enable “Use all letters” to look for exact anagrams. If you know where some letters go, type a pattern with ? for each unknown letter (for example c?o?s) and use “Leave out” for letters that are ruled out; the pattern and the leave-out letters work exactly as in the crossword helper.'}
          </p>
          <p>
            {language === 'bg'
              ? 'Смени речника от менюто за език. Търсенето се изпълнява в браузъра и буквите ти не се изпращат към сървър. Незадължителните точки за Scrabble и Boggle помагат да сравниш възможните ходове. Речникът може да се различава от официалните списъци на игрите, затова провери правилата за играта, която използваш.'
              : 'Switch dictionaries with the language menu. Searches run in your browser, so your letters are not sent to a server. Optional Scrabble, Words With Friends, and Boggle scores help you compare possible plays. The word list may differ from official game dictionaries, so check the rules for the game you are playing.'}
          </p>
        </section>
        <ToolContent page="finder" language={language} />
        <MoreWordTools language={language} current="finder" />
      </main>
    </div>
  )
}

export default App
