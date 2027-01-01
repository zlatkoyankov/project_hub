import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react'
import { RotateCcw, Sparkles } from 'lucide-react'
import { track } from '@zyankov/design-system/analytics'
import './App.css'
import './wordle.css'
import './by-length.css'
import { cleanAffix, DEFAULT_QUERY, FIRST_LETTERS, LENGTH_BUTTONS, LENGTH_TABLE, LONGEST_BUTTON, MAX_AFFIX, queryFromSearch, searchFromQuery, wordsByLength, type LengthQuery } from './by-length'
import { cleanLetters } from './crossword'
import { getDictionary } from './dictionary'
import { pagePath, type Language } from './seo'
import { MoreWordTools, ToolLinks } from './ToolNav'
import { ToolContent } from './ToolContent'
import { HeroDecor } from './Playful'
import { MeaningButton, MeaningPopover, type OpenMeaning } from './WordMeaning'

const PAGE_SIZE = 200
const number = (value: number) => value.toLocaleString('bg-BG', { useGrouping: true }).replace(/\u00a0/g, ' ')
// bg-BG leaves four-digit numbers ungrouped; the guide below writes them as "6 278".
const grouped = (value: number) => (value >= 1000 && value < 10000 ? `${Math.floor(value / 1000)} ${String(value % 1000).padStart(3, '0')}` : number(value))
const wordCount = (value: number) => `${grouped(value)} ${value === 1 ? 'дума' : 'думи'}`

const EXAMPLES: { label: string; query: Partial<LengthQuery> }[] = [
  { label: '5 букви с М отпред', query: { length: 5, starts: 'м' } },
  { label: '8 букви', query: { length: 8 } },
  { label: 'с Ъ отпред', query: { length: 0, starts: 'ъ' } },
  { label: '6 букви на -ка', query: { length: 6, ends: 'ка' } },
]

/** What the current list is, in words: "Думи от 5 букви, започват с М". */
function describe(query: LengthQuery): string {
  const length = query.length === 0 ? 'Думи с всякаква дължина' : query.length === LONGEST_BUTTON ? `Думи от ${LONGEST_BUTTON} и повече букви` : `Думи от ${query.length} букви`
  const upper = (text: string) => text.toLocaleUpperCase('bg-BG')
  const parts = [
    query.starts && `започват с ${upper(query.starts)}`,
    query.ends && `завършват на ${upper(query.ends)}`,
    query.contains && `съдържат ${[...upper(query.contains)].join(', ')}`,
    query.without && `без ${[...upper(query.without)].join(', ')}`,
  ].filter(Boolean)
  return [length, ...parts].join(', ')
}

function WordsByLength({ language }: { language: Language }) {
  const [words, setWords] = useState<string[] | null>(null)
  const [error, setError] = useState('')
  const [query, setQuery] = useState<LengthQuery>(DEFAULT_QUERY)
  const [shown, setShown] = useState(PAGE_SIZE)
  const [openMeaning, setOpenMeaning] = useState<OpenMeaning | null>(null)
  const closeMeaning = useCallback(() => setOpenMeaning(null), [])
  const tracked = useRef(false)
  const results = useRef<HTMLElement>(null)

  useEffect(() => {
    let active = true
    // A shared address (?bukvi=8&nachalo=ъ) is read after hydration, together with the dictionary.
    const fromAddress = queryFromSearch(window.location.search, language)
    getDictionary(language)
      .then((loaded) => { if (active) { setQuery((current) => (current === DEFAULT_QUERY ? fromAddress : current)); setWords(loaded) } })
      .catch((loadError: unknown) => { if (active) setError(loadError instanceof Error ? loadError.message : 'Речникът не може да бъде зареден.') })
    return () => { active = false }
  }, [language])

  const searched = useDeferredValue(query)
  const matches = useMemo(() => (words ? wordsByLength(words, searched) : []), [words, searched])

  function update(change: Partial<LengthQuery>, scroll = false) {
    const next = { ...query, ...change }
    setQuery(next)
    setShown(PAGE_SIZE)
    setOpenMeaning(null)
    window.history.replaceState(window.history.state, '', `${window.location.pathname}${searchFromQuery(next)}`)
    if (scroll) results.current?.scrollIntoView({ block: 'start' })
    if (!tracked.current) {
      tracked.current = true
      // Only that the tool was used, never the letters.
      track('words_by_length', { language })
    }
  }

  const field = (key: 'starts' | 'ends' | 'contains' | 'without', label: string, placeholder: string) => (
    <label>
      <span className="field-label">{label}</span>
      <input className="letters-input filter-input" autoComplete="off" autoCapitalize="none" spellCheck={false} placeholder={placeholder}
        maxLength={key === 'starts' || key === 'ends' ? MAX_AFFIX : undefined} value={query[key]}
        onChange={(event) => update({ [key]: key === 'starts' || key === 'ends' ? cleanAffix(event.target.value, language) : cleanLetters(event.target.value, language) })} />
    </label>
  )
  const changed = searchFromQuery(query) !== ''

  return (
    <div className="app-shell wordle-page by-length-page">
      <header className="topbar">
        <a className="brand" href={pagePath('finder', language)} aria-label="Letterwell">
          <span className="brand-mark"><Sparkles size={18} strokeWidth={2.2} /></span>
          <span>letterwell</span>
        </a>
        <div className="topbar-actions">
          <div className="topbar-note"><span className="status-dot" />Думи по брой букви</div>
          <ToolLinks language={language} current="length" />
        </div>
      </header>

      <main id="top">
        <section className="wordle-intro" aria-labelledby="page-title">
          <HeroDecor variant="finder" language={language} />
          <p className="eyebrow"><span className="eyebrow-line" />ДУМИ ПО БРОЙ БУКВИ<span className="eyebrow-line" /></p>
          <h1 id="page-title">Думи с 5, 6, 8 или <em>колкото букви ти трябват</em></h1>
          <p className="intro-description">Избери дължината и виж всички български думи. Добави начална или крайна буква, за да стесниш списъка.</p>
        </section>

        <section className="workspace" aria-label="Думи по брой букви">
          <div className="controls">
            <div className="control-heading">
              <span className="step-number">01</span>
              <div><h2>Колко букви</h2><p>Буквите по-долу не са задължителни</p></div>
            </div>

            <form className="guess-entry" onSubmit={(event) => event.preventDefault()}>
              <div className="by-length-buttons" role="group" aria-label="Брой букви">
                <button type="button" className="is-wide" aria-pressed={query.length === 0} onClick={() => update({ length: 0 })}>Без значение</button>
                {LENGTH_BUTTONS.map((length) => (
                  <button type="button" key={length} aria-pressed={query.length === length} aria-label={length === LONGEST_BUTTON ? `${length} и повече букви` : `${length} букви`} onClick={() => update({ length })}>
                    {length}{length === LONGEST_BUTTON ? '+' : ''}
                  </button>
                ))}
              </div>

              <div className="crossword-filters">
                {field('starts', 'ЗАПОЧВА С', 'например м')}
                {field('ends', 'ЗАВЪРШВА С', 'например ка')}
                {field('contains', 'СЪДЪРЖА', 'например ч')}
                {field('without', 'БЕЗ БУКВИТЕ', 'например щю')}
              </div>

              {changed && (
                <button type="button" className="text-action" onClick={() => update(DEFAULT_QUERY)}><RotateCcw size={14} /> Изчисти</button>
              )}
            </form>

            <div className="examples openers">
              <span>ПРОБВАЙ</span>
              {EXAMPLES.map((example) => (
                <button className="example-button zy-key" type="button" key={example.label} onClick={() => update({ ...DEFAULT_QUERY, ...example.query })}>{example.label}</button>
              ))}
            </div>
          </div>

          <section className="results" ref={results} aria-busy={!words && !error}>
            <div className="control-heading">
              <span className="step-number">02</span>
              <div>
                <h2 aria-live="polite">{describe(searched)}{words ? <span className="result-count"> {grouped(matches.length)}</span> : null}</h2>
                <p>По азбучен ред. Натисни ⓘ, за да видиш думата в речник.</p>
              </div>
            </div>

            {error ? (
              <div className="empty-state error-state"><span className="empty-spark">!</span><h3>Нещо се обърка</h3><p>{error}</p></div>
            ) : !words ? (
              <div className="empty-state"><span className="loading-orbit"><span /></span><h3>Зареждане на речника…</h3></div>
            ) : matches.length === 0 ? (
              <div className="empty-state"><span className="empty-spark">?</span><h3>Няма такава дума в речника</h3><p>Махни някоя буква или избери друга дължина.</p></div>
            ) : (
              <>
                <div className="answer-list">
                  {matches.slice(0, shown).map((word) => (
                    <span className="answer-word" key={word}>
                      {word}
                      <MeaningButton word={word} language={language} available onOpen={setOpenMeaning} />
                    </span>
                  ))}
                </div>
                {matches.length > shown && (
                  <button type="button" className="text-action show-more" onClick={() => setShown((count) => count + PAGE_SIZE)}>
                    Покажи още {Math.min(PAGE_SIZE, matches.length - shown)}
                  </button>
                )}
              </>
            )}
          </section>
        </section>

        {openMeaning && <MeaningPopover key={openMeaning.word} open={openMeaning} language={language} onClose={closeMeaning} linksOnly />}

        <section className="tool-content by-length-tables" aria-labelledby="by-length-count">
          <h2 id="by-length-count">Колко български думи има с всяка дължина</h2>
          <p>Броят е за речника на сайта. Натисни дължината, за да видиш думите.</p>
          <table>
            <thead><tr><th scope="col">Дължина</th><th scope="col">Думи</th><th scope="col">Например</th></tr></thead>
            <tbody>
              {LENGTH_TABLE.map((row) => (
                <tr key={row.length}>
                  <th scope="row"><button type="button" onClick={() => update({ ...DEFAULT_QUERY, length: row.length }, true)}>{row.length} букви</button></th>
                  <td>{grouped(row.count)}</td>
                  <td>{row.examples.join(', ')}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <h2>Думи по начална буква</h2>
          <p>От най-честата до най-рядката, с всякаква дължина.</p>
          <ul className="by-length-letters">
            {FIRST_LETTERS.map(([letter, count]) => (
              <li key={letter}>
                <button type="button" aria-label={`Започват с ${letter.toUpperCase()}: ${wordCount(count)}`} onClick={() => update({ ...DEFAULT_QUERY, length: 0, starts: letter }, true)}>
                  <strong>{letter.toUpperCase()}</strong><span>{grouped(count)}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>

        <ToolContent page="length" language={language} />
        <MoreWordTools language={language} current="length" />
      </main>
    </div>
  )
}

export default WordsByLength
