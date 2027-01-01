// /og/<key>.png — sharing images for every hub page, every post and the Letterwell pages.
// <key> is the page path without slashes: "/" → home, "/bg/blog/x/" → bg-blog-x (see ogKey()).
import type { APIRoute, GetStaticPaths } from 'astro'
import { upcomingEasterYear } from '../../lib/easter'
import { renderOg, type OgCard } from '../../lib/og'
import { getPosts, ogKey, postPath } from '../../lib/site'

export const getStaticPaths: GetStaticPaths = async () => {
  const cards: Record<string, OgCard> = {
    home: { kicker: 'Free browser tools', title: 'Small tools. Made with care.' },
    bg: { kicker: 'Безплатни инструменти', title: 'Малки инструменти. Направени с грижа.' },
    about: { kicker: 'About', title: 'Hi, I’m Zlatko. I build small, useful browser tools.' },
    'bg-za-saita': { kicker: 'За сайта', title: 'Здравей, аз съм Златко. Правя малки полезни инструменти.' },
    privacy: { kicker: 'Privacy policy', title: 'What Zyankov.eu processes and why' },
    'bg-poveritelnost': { kicker: 'Поверителност', title: 'Какво обработва Zyankov.eu и защо' },
    terms: { kicker: 'Terms of use', title: 'Terms for the tools and articles on Zyankov.eu' },
    'bg-usloviya': { kicker: 'Условия за ползване', title: 'Условия за инструментите и статиите в Zyankov.eu' },
    disclaimer: { kicker: 'Disclaimer', title: 'What the estimates and word lists can and cannot tell you' },
    'bg-otkaz-ot-otgovornost': { kicker: 'Отказ от отговорност', title: 'Какво могат и какво не могат да кажат изчисленията и списъците с думи' },
    blog: { kicker: 'Blog', title: 'Worked examples for word games and home projects' },
    'bg-blog': { kicker: 'Блог', title: 'Практични статии за думи и ремонти' },
    letterwell: { kicker: 'Letterwell · word finder', title: 'Find words from your letters', footer: 'zyankov.eu/letterwell' },
    'letterwell-bg': { kicker: 'Letterwell · търсачка за думи', title: 'Думи от букви на български', footer: 'zyankov.eu/letterwell/bg' },
    'energy-cost-calculator': { kicker: 'Home & energy · calculator', title: 'What does it cost to run?', footer: 'zyankov.eu/energy-cost-calculator' },
    'bg-kalkulator-klimatik': { kicker: 'Дом и енергия · калкулатор', title: 'Колко BTU климатик ми трябва?', footer: 'zyankov.eu/bg/kalkulator-klimatik' },
    'bg-kalkulator-peleti': { kicker: 'Дом и енергия · калкулатор', title: 'Колко торби и палета пелети за зимата?', footer: 'zyankov.eu/bg/kalkulator-peleti' },
    'bg-kalkulator-darva': { kicker: 'Дом и енергия · калкулатор', title: 'Колко дърва или пелети ми трябват за зимата?', footer: 'zyankov.eu/bg/kalkulator-darva' },
    'bg-razhod-za-otoplenie': { kicker: 'Дом и енергия · калкулатор', title: 'Дърва, пелети или климатик: кое е най-евтино?', footer: 'zyankov.eu/bg/razhod-za-otoplenie' },
    'bg-kalkulator-protsenti': { kicker: 'Всекидневни сметки · калкулатор', title: 'Колко процента? Отстъпка, промяна, дял', footer: 'zyankov.eu/bg/kalkulator-protsenti' },
    'bg-kalkulator-dds': { kicker: 'Всекидневни сметки · калкулатор', title: 'Начисли или извади ДДС за секунди', footer: 'zyankov.eu/bg/kalkulator-dds' },
    'bg-leva-v-evro': { kicker: 'Всекидневни сметки · калкулатор', title: 'Лева в евро по курса 1,95583', footer: 'zyankov.eu/bg/leva-v-evro' },
    'bg-kalkulator-dati': { kicker: 'Всекидневни сметки · калкулатор', title: 'Колко дни остават до датата?', footer: 'zyankov.eu/bg/kalkulator-dati' },
    'bg-kalkulator-kredit': { kicker: 'Всекидневни сметки · калкулатор', title: 'Каква ще е месечната вноска по кредита?', footer: 'zyankov.eu/bg/kalkulator-kredit' },
    'us-federal-holidays-2027': { kicker: 'Everyday sums · calendar', title: 'Which days are federal holidays in 2027?', footer: 'zyankov.eu/us-federal-holidays-2027' },
    'uk-bank-holidays-2027': { kicker: 'Everyday sums · calendar', title: 'When are the bank holidays in 2027?', footer: 'zyankov.eu/uk-bank-holidays-2027' },
    'compound-interest-calculator': { kicker: 'Everyday sums · calculator', title: 'How much will my savings grow?', footer: 'zyankov.eu/compound-interest-calculator' },
    'percentage-calculator': { kicker: 'Everyday sums · calculator', title: 'What is X% of a number?', footer: 'zyankov.eu/percentage-calculator' },
    'cups-to-grams-calculator': { kicker: 'Everyday sums · calculator', title: 'How many grams in a cup of flour?', footer: 'zyankov.eu/cups-to-grams-calculator' },
    'date-calculator': { kicker: 'Everyday sums · calculator', title: 'How many days until that date?', footer: 'zyankov.eu/date-calculator' },
    'loan-calculator': { kicker: 'Everyday sums · calculator', title: 'What will the monthly loan payment be?', footer: 'zyankov.eu/loan-calculator' },
    'bg-kalkulator-bolnichni': { kicker: 'Всекидневни сметки · калкулатор', title: 'Колко ще получа за болничния?', footer: 'zyankov.eu/bg/kalkulator-bolnichni' },
    'bg-kolko-dni-do': { kicker: 'Всекидневни сметки · дати', title: 'Колко дни до Коледа, Нова година и Великден?', footer: 'zyankov.eu/bg/kolko-dni-do' },
    'bg-koga-e-velikden': { kicker: 'Всекидневни сметки · календар', title: `Кога е Великден ${upcomingEasterYear(new Date().toISOString().slice(0, 10))}? Православен и католически`, footer: 'zyankov.eu/bg/koga-e-velikden' },
    'bg-zakonna-lihva': { kicker: 'Всекидневни сметки · калкулатор', title: 'Каква е законната лихва за забава?', footer: 'zyankov.eu/bg/zakonna-lihva' },
    'bg-razhod-na-gorivo': { kicker: 'Всекидневни сметки · калкулатор', title: 'Колко струва горивото за пътуването?', footer: 'zyankov.eu/bg/razhod-na-gorivo' },
    'bg-obezshtetenie-neizpolzvan-otpusk': { kicker: 'Всекидневни сметки · калкулатор', title: 'Колко е обезщетението за неизползван отпуск?', footer: 'zyankov.eu/bg/obezshtetenie-neizpolzvan-otpusk' },
    'bg-kuhnenski-merki': { kicker: 'Всекидневни сметки · калкулатор', title: 'Колко грама е една чаша брашно?', footer: 'zyankov.eu/bg/kuhnenski-merki' },
    'bg-suma-slovom': { kicker: 'Всекидневни сметки · фактури', title: 'Сума словом за фактура и договор', footer: 'zyankov.eu/bg/suma-slovom' },
    'bg-kalkulator-zaplata': { kicker: 'Всекидневни сметки · калкулатор', title: 'Колко е заплатата ми на ръка?', footer: 'zyankov.eu/bg/kalkulator-zaplata' },
    'bg-pochivni-dni-2027': { kicker: 'Всекидневни сметки · календар', title: 'Кои са почивните дни през 2027 г.?', footer: 'zyankov.eu/bg/pochivni-dni-2027' },
    'bg-rabotni-dni-2027': { kicker: 'Всекидневни сметки · календар', title: 'Колко работни дни и часа има през 2027 г.?', footer: 'zyankov.eu/bg/rabotni-dni-2027' },
    'bg-razhod-na-tok': { kicker: 'Дом и енергия · калкулатор', title: 'Колко ток харчи уредът?', footer: 'zyankov.eu/bg/razhod-na-tok' },
    'bg-kalkulator-laminat': { kicker: 'Дом и ремонт · калкулатор', title: 'Колко ламинат и первази ми трябват?', footer: 'zyankov.eu/bg/kalkulator-laminat' },
    'bg-kalkulator-gipsokarton': { kicker: 'Дом и ремонт · калкулатор', title: 'Колко плоскости гипсокартон ми трябват?', footer: 'zyankov.eu/bg/kalkulator-gipsokarton' },
    'bg-kalkulator-boya': { kicker: 'Дом и ремонт · калкулатор', title: 'Колко литра боя ми трябват?', footer: 'zyankov.eu/bg/kalkulator-boya' },
    'bg-kalkulator-plochki': { kicker: 'Дом и ремонт · калкулатор', title: 'Колко плочки и кашони ми трябват?', footer: 'zyankov.eu/bg/kalkulator-plochki' },
    'bg-kalkulator-gumi': { kicker: 'Всекидневни сметки · калкулатор', title: 'Пасва ли новият размер гуми?', footer: 'zyankov.eu/bg/kalkulator-gumi' },
    'bg-kalkulator-ograda': { kicker: 'Дом и ремонт · калкулатор', title: 'Колко пана, колове и бетон за оградата?', footer: 'zyankov.eu/bg/kalkulator-ograda' },
    'bg-kalkulator-beton': { kicker: 'Дом и ремонт · калкулатор', title: 'Колко бетон, цимент и пясък ми трябват?', footer: 'zyankov.eu/bg/kalkulator-beton' },
    'bg-kalkulator-chakal': { kicker: 'Дом и ремонт · калкулатор', title: 'Колко чакъл или пясък ми трябва?', footer: 'zyankov.eu/bg/kalkulator-chakal' },
    'bg-kalkulator-tuhli': { kicker: 'Дом и ремонт · калкулатор', title: 'Колко тухли и разтвор ми трябват?', footer: 'zyankov.eu/bg/kalkulator-tuhli' },
    'bg-kalkulator-izolatsiya': { kicker: 'Дом и ремонт · калкулатор', title: 'Колко стиропор и лепило ми трябват?', footer: 'zyankov.eu/bg/kalkulator-izolatsiya' },
    'bg-zamazka-i-mazilka': { kicker: 'Дом и ремонт · калкулатор', title: 'Колко замазка или мазилка ми трябва?', footer: 'zyankov.eu/bg/zamazka-i-mazilka' },
    'bg-kalkulator-tapeti': { kicker: 'Дом и ремонт · калкулатор', title: 'Колко ролки тапет ми трябват?', footer: 'zyankov.eu/bg/kalkulator-tapeti' },
    'bg-lepilo-i-fuga': { kicker: 'Дом и ремонт · калкулатор', title: 'Колко лепило и фуга ми трябват?', footer: 'zyankov.eu/bg/lepilo-i-fuga' },
    'letterwell-wordle-solver': { kicker: 'Letterwell · Wordle helper', title: 'Stuck on Wordle? Narrow down the answer', footer: 'zyankov.eu/letterwell/wordle-solver' },
    'letterwell-spelling-bee-solver': { kicker: 'Letterwell · Spelling Bee helper', title: 'Seven letters. How many words?', footer: 'zyankov.eu/letterwell/spelling-bee-solver' },
    'letterwell-bg-spelling-bee': { kicker: 'Letterwell · Spelling Bee', title: 'Седем букви. Колко думи?', footer: 'zyankov.eu/letterwell/bg/spelling-bee' },
    'letterwell-crossword-solver': { kicker: 'Letterwell · crossword helper', title: 'Missing a few letters? Fill the gaps', footer: 'zyankov.eu/letterwell/crossword-solver' },
    'letterwell-bg-dumi-po-broy-bukvi': { kicker: 'Letterwell · думи', title: 'Думи с 5, 6, 8 или колкото букви ти трябват', footer: 'zyankov.eu/letterwell/bg/dumi-po-broy-bukvi' },
    'letterwell-bg-krastoslovitsi': { kicker: 'Letterwell · кръстословици', title: 'Думи по шаблон за кръстословици', footer: 'zyankov.eu/letterwell/bg/krastoslovitsi' },
    'letterwell-daily': { kicker: 'Letterwell · word game', title: 'Letterwell Daily: find the five-letter word', footer: 'zyankov.eu/daily' },
    'letterwell-bg-duma-na-denya': { kicker: 'Letterwell · игра', title: 'Дума на деня: познай думата от 5 букви', footer: 'zyankov.eu/duma' },
    'letterwell-anagram': { kicker: 'Letterwell · game', title: 'Six letters, one word. A new anagram every day', footer: 'zyankov.eu/letterwell/anagram' },
    'letterwell-bg-anagrama-na-denya': { kicker: 'Letterwell · игра', title: 'Шест букви, една дума: анаграма на деня', footer: 'zyankov.eu/letterwell/bg/anagrama-na-denya' },
    'letterwell-daily-hints': { kicker: 'Letterwell · hints', title: 'Stuck on today’s word? One hint at a time', footer: 'zyankov.eu/letterwell/daily/hints' },
    'letterwell-bg-duma-na-denya-podskazki': { kicker: 'Letterwell · подсказки', title: 'Заседна на думата на деня? Подсказка по подсказка', footer: 'zyankov.eu/letterwell/bg/duma-na-denya/podskazki' },
    'letterwell-bg-wordle': { kicker: 'Letterwell · помощник за Wordle', title: 'Wordle на български: стесни възможните думи', footer: 'zyankov.eu/letterwell/bg/wordle' },
  }
  for (const lang of ['en', 'bg'] as const) {
    for (const post of await getPosts(lang)) {
      cards[ogKey(postPath(post))] = { kicker: lang === 'bg' ? 'Блог' : 'Blog', title: post.data.title }
    }
  }
  return Object.entries(cards).map(([key, card]) => ({ params: { key }, props: card }))
}

export const GET: APIRoute = async ({ props }) =>
  new Response(new Uint8Array(await renderOg(props as OgCard)), { headers: { 'Content-Type': 'image/png' } })
