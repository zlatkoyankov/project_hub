import type { PageContent } from './types'

export const finderContent: PageContent = {
  en: [
    {
      title: 'How to use the word finder',
      steps: [
        'Type up to 16 letters in the box. Only the letters a to z are kept, plus `?` for an unknown letter (see below). You can also press “Randomize” for random letters, or tap one of the “Try these” examples.',
        'Optionally open the settings. “These and others” under the box lists words that contain all your letters plus others, for example “triangles” from `triangle`. “Word length” sets the shortest and longest word (2 to 16 letters by default). “Starts with”, “Ends with” and “Contains” each take one of your own letters. “Use all letters” looks for exact anagrams and fixes the length to the number of letters you typed. “Leave out” takes letters that must not appear in any word.',
        'If you know where some letters go, type a pattern instead of a rack: your letters in their squares and a `?` for each unknown letter, for example `c?o?s`. `_`, `.` and `*` also mean one unknown letter, and spaces and hyphens are ignored. The finder then lists the words of exactly that length, in the same way as the [crossword helper](/letterwell/crossword-solver/); the word length settings and “Use all letters” do not apply.',
        'Press “Find words”. The results are sorted longest first (shortest first with “These and others”), or A to Z if you choose that. Tap a length chip to see only words of that length, press “Show more words” to see the next 72, and use Copy to copy a word.',
        'Switch on Scrabble, Words With Friends or Boggle scores if you want to compare plays. The scores appear next to each word.',
      ],
    },
    {
      title: 'Three worked examples',
      paragraphs: ['These are the real results of this page for the settings shown, from the English word list described below.'],
      examples: [
        {
          title: 'The letters triangle, default settings',
          text: ['The finder lists 455 words made from these eight letters, each letter used no more often than you typed it. By length: 23 words of two letters, 81 of three, 144 of four, 102 of five, 69 of six, 29 of seven and 7 of eight. A letter that appears once can only be used once, so “tingle” fits but “tinning” does not.'],
        },
        {
          title: 'The letters triangle with “Use all letters”',
          text: ['Now only words that use every letter qualify. There are 7: alerting, altering, integral, relating, tanglier, teraglin and triangle itself. Several are rare, which is normal for a large dictionary.'],
        },
        {
          title: 'The letters stream, “Starts with S”, shortest word 5',
          text: ['This leaves 8 words: stream, satem, smart, smear, stare, steam, stear and strae. The same rack without filters gives 154 words, so the filters help a lot when you already know part of the word.'],
        },
      ],
    },
    {
      title: 'Where the words come from, and the limits',
      paragraphs: [
        'The finder uses the English word list in this site’s files: about 274,000 words, all in lower-case letters a to z. The list is MIT-licensed; the licence file next to it credits Sindre Sorhus. We use it as it is, and we do not claim it is complete or official.',
        'It includes plurals, verb forms, rare, old and technical words, and some names written in lower case. It is not the dictionary of any particular game, so a result may be refused by your game, and a word your game accepts may be missing here. Check the rules and the dictionary of the game you play.',
        'Without a `?` and with “Only these letters”, each letter of a result must be one you typed, with no blank tile: the finder works from a rack. A `?` in the box switches to a pattern, and each `?` stands for exactly one unknown letter, as in the [crossword helper](/letterwell/crossword-solver/). Searches run in your browser. The letters you type are not sent to a server; only the number of letters, the number of results and whether a pattern or leave-out letters were used are counted. Recent searches stay in the page and disappear when you reload.',
      ],
    },
    {
      title: 'How the scores are worked out',
      bullets: [
        'Scrabble and Words With Friends: the sum of the letter values (English tile values, listed in the code of this page). Premium squares and bonuses are not included, and editions of the games may differ.',
        'Boggle: by word length. Words of 3 or 4 letters score 1, five letters 2, six letters 3, seven letters 5, and eight or more 11. Shorter words score 0.',
        'Example: “triangle” is worth 9 Scrabble points, 12 Words With Friends points and 11 Boggle points.',
      ],
    },
    {
      title: 'Strategy: finding more words (our advice)',
      paragraphs: [
        'This is our advice, not an official method. Use the length chips to look for the longest words first, then work down. Try common endings (-ING, -ED, -ER) and beginnings (RE-, UN-, IN-) with your letters. Use “Starts with” and “Ends with” to test one idea at a time. Switch on “Use all letters” to see whether your whole rack makes a word. If you are playing for points, compare the scores of two or three candidates rather than always taking the longest.',
      ],
    },
    {
      id: 'faq',
      title: 'Frequently asked questions (FAQ)',
      faq: [
        { q: 'What is Letterwell?', a: 'Letterwell is the set of free word tools on zyankov.eu: this word finder, helpers for Wordle, crosswords and Spelling Bee, and the daily word and daily anagram games. Everything is available in English and Bulgarian.' },
        { q: 'Is it free, and do I need an account?', a: 'It is free and there is nothing to sign up for. The search runs in your browser.' },
        { q: 'How do I find words with unknown letters?', a: 'Type the letters you know and a `?` for every unknown square, for example `c?o?s`. The finder lists the words of that length with your letters in their squares. The same pattern works in the [crossword helper](/letterwell/crossword-solver/).' },
        { q: 'How do I leave letters out?', a: 'Type them in “Leave out”. Words with those letters are skipped, with one exception for patterns: a letter you place in the pattern stays where you put it. The field works the same way in the [crossword helper](/letterwell/crossword-solver/).' },
        { q: 'How big is the English dictionary, and where is it from?', a: 'It has 274,137 words, one per line, all in lower-case letters a to z. The list is MIT-licensed and credited to Sindre Sorhus. See “Where the words come from, and the limits” above.' },
        { q: 'Can I use a blank tile or a wildcard?', a: 'Yes, as a pattern. Type a `?` for every unknown letter, for example `c?o?s`, and the finder lists the words of that length with your letters in their squares. Without a `?` and with “Only these letters”, every letter in a result is one you typed. The same pattern works in the [crossword helper](/letterwell/crossword-solver/).' },
        { q: 'Why does it show a word my game does not accept?', a: 'Our dictionary is a large general list, not the list of any specific game. Check the word in your game’s own dictionary.' },
        { q: 'Does it find anagrams?', a: 'Yes. Switch on “Use all letters”. For a daily six-letter puzzle, try [Letterwell Anagram](/letterwell/anagram/).' },
        { q: 'Does it work in Bulgarian?', a: 'Yes. Open the [Bulgarian word finder](/letterwell/bg/) or use the language menu. It uses a Bulgarian word list and Bulgarian Scrabble letter values.' },
      ],
    },
    {
      title: 'Related tools and articles',
      links: [
        { href: '/blog/find-words-from-letters/', label: 'How to find more words in a jumble of letters', note: 'article' },
        { href: '/letterwell/wordle-solver/', label: 'Wordle helper', note: 'narrow down the answer' },
        { href: '/letterwell/crossword-solver/', label: 'Crossword helper', note: 'words by pattern' },
        { href: '/letterwell/spelling-bee-solver/', label: 'Spelling Bee helper', note: 'hints, words and pangrams' },
      ],
    },
  ],
  bg: [
    {
      title: 'Помощник за думи от букви: накратко',
      paragraphs: [
        'Този помощник за думи от букви намира българските думи, които могат да се напишат с твоите букви. Въвеждаш до 16 букви и получаваш всички думи от речника, в които всяка буква е използвана най-много толкова пъти, колкото я има в набора ти. Безплатен е, не иска регистрация и работи в браузъра ти.',
        'Имаш въпрос за Letterwell, речника или филтрите? Отговорите са в [често задаваните въпроси (FAQ)](#faq) най-долу. Ако знаеш позициите на буквите, а не само набора, ползвай [помощника за кръстословици](/letterwell/bg/krastoslovitsi/).',
      ],
      bullets: [
        'Прави: търси думи само от твоите букви или думи с тези и други букви; ограничава дължината от 2 до 16 букви; филтрира по буква в началото, в края или вътре в думата; търси точни анаграми с „Използвай всички букви“; подрежда по дължина или по азбука; по желание показва точки за Scrabble и Boggle.',
        'Не прави: не добавя чужди букви, освен ако избереш „Тези и други“ или шаблон с `?`, не показва значения на думите и не гарантира, че играта ти ще приеме думата.',
      ],
    },
    {
      title: 'Кой помощник за коя игра на думи',
      paragraphs: [
        'Играта определя какво е нужно: набор букви, шаблон с известни позиции или само подсказки. Ето кой инструмент е за какво (всичките са безплатни и работят в браузъра):',
      ],
      bullets: [
        'Имаш букви и искаш всички думи от тях, например за Scrabble или за разбъркани букви: ползвай тази търсачка, а за точна анаграма включи „Използвай всички букви“.',
        'Знаеш някои букви и къде стоят, например за кръстословица: [помощникът за кръстословици](/letterwell/bg/krastoslovitsi/) работи с шаблон и `?` за всяка непозната буква.',
        'Играеш Wordle: [помощникът за Wordle](/letterwell/bg/wordle/) приема опитите ти и цветовете им и стеснява възможните думи.',
        'Играеш Spelling Bee със седем букви: [помощникът за Spelling Bee](/letterwell/bg/spelling-bee/) първо дава подсказки, а думите и панграмите се показват само когато поискаш.',
        'Искаш да играеш, а не да търсиш: [Дума на деня](/letterwell/bg/duma-na-denya/) е една дума за всички с шест опита, а [анаграмата на деня](/letterwell/bg/anagrama-na-denya/) е шест разбъркани букви. Ако затънеш, има [подсказки за Думата на деня](/letterwell/bg/duma-na-denya/podskazki/), които не издават думата.',
      ],
    },
    {
      title: 'Как да ползваш търсачката за думи',
      steps: [
        'Напиши до 16 букви в полето. Остават само българските букви от а до я и `?` за непозната буква (виж по-долу). Можеш да натиснеш и „Разбъркай“ за случайни букви или някой от примерите „Пробвай тези“.',
        'По желание отвори настройките. „Дължина на думата“ задава най-късата и най-дългата дума (по подразбиране от 2 до 16 букви). „Започва с“, „Завършва с“ и „Съдържа“ приемат по една от твоите букви. „Използвай всички букви“ търси точни анаграми и фиксира дължината на броя на написаните букви. „Без буквите“ приема букви, които не трябва да се срещат в нито една дума.',
        'Ако знаеш къде стоят някои букви, напиши шаблон вместо набор: известните букви на местата им и `?` за всяка непозната буква, например `к?и?а`. `_`, `.` и `*` също значат една непозната буква, а интервалите и тиретата се пренебрегват. Търсачката показва думите точно с тази дължина, както [помощникът за кръстословици](/letterwell/bg/krastoslovitsi/); настройките за дължина и „Използвай всички букви“ не важат.',
        'Натисни „Намери думи“. Резултатите са по дължина, най-дългите първи (при „Тези и други“ най-късите първи), или по азбучен ред, ако избереш това. Натисни етикет с дължина, за да видиш само думите с толкова букви, „Покажи още думи“ за следващите 72 и „Копирай“ за копиране на дума.',
        'Включи точките от Scrabble или Boggle, ако искаш да сравниш ходове. Точките се показват до всяка дума.',
      ],
    },
    {
      title: 'Три примера с истински резултат',
      paragraphs: ['Това са точните резултати на страницата за показаните настройки, от българския речник, описан по-долу.'],
      examples: [
        {
          title: 'Буквите слушам, стандартни настройки',
          text: ['Търсачката намира 24 думи от тези шест букви, като всяка буква се ползва най-много толкова пъти, колкото си я написал. По дължина: 7 думи от две букви, 9 от три, 5 от четири, 2 от пет и 1 от шест. Думите от пет и шест букви са слуша, смуша и слушам. Резултатът включва и редки думи като „муша“ и „аум“.'],
        },
        {
          title: 'Буквите триъгълник, „Използвай всички букви“',
          text: ['Търсят се само думи с точно тези десет букви. Остава една: триъгълник. Значи в речника няма друга анаграма на тази дума. Без филтъра думите са 70, по дължина: 6 от две букви, 18 от три, 24 от четири, 10 от пет, 8 от шест, 3 от седем и 1 от десет.'],
        },
        {
          title: 'Буквите триъгълник, най-къса дума 6 букви',
          text: ['Така остават 12 думи: триъгълник, клиринг, кърлинг, ъгълник, кръгъл, кънтри, лигнит, рингит, ритник, трилик, тринки и търлък. Някои са специални или редки, а речникът включва и заемки.'],
        },
      ],
    },
    {
      title: 'Филтри и шаблон: кое къде се пише',
      bullets: [
        '„Само тези букви“ показва думите, които се пишат с твоя набор. „Тези и други“ показва думите, в които влизат всичките ти букви, заедно с още. Например с `книга` първото дава и „инка“, а второто дава „гадинка“.',
        'Дължина на думата: най-къса и най-дълга, от 2 до 16 букви. По подразбиране са 2 и 16. Думите с повече от 16 букви не се показват.',
        '„Започва с“, „Завършва с“ и „Съдържа“: по една буква, избрана от написаните от теб. За повече от една позиция наведнъж напиши шаблон с `?`.',
        'Без буквите: буквите в това поле никога не се появяват в резултатите. Буква, написана веднъж, се ползва най-много веднъж. Ако буква е и в шаблона, тя остава на мястото си.',
        'Шаблон с `?`: напиши известните букви на местата им и `?` за всяко непознато квадратче (работят и `_`, `.`, `*`, `-` и интервал). Търсачката показва думите точно с тази дължина. Същият шаблон работи и в [помощника за кръстословици](/letterwell/bg/krastoslovitsi/), където „Трябва да има“ приема букви, които са някъде в думата. Шаблонът е до 20 знака.',
      ],
      examples: [
        {
          title: 'Една и съща дума, набор от букви и шаблон',
          text: [
            'В търсачката напиши `книга`. Намира 15 думи (тук по азбучен ред): ани, га, ги, гина, гинка, ин, ина, инак, инка, ки, киа, книга, на, ни и ник. С „Използвай всички букви“ остават 2: гинка и книга. Във всички тях ползваш само буквите на „книга“.',
            'В същото поле напиши шаблона `к?и?а` (пет квадратчета, К първа, И трета, А последна). Той намира 7 думи: квича, клика, книга, книжа, крива, криза и крина. Тук има и букви, които ги няма в „книга“, защото шаблонът задава места, а не набор от букви.',
          ],
        },
      ],
    },
    {
      title: 'Откъде са думите и какви са границите',
      paragraphs: [
        'Търсачката ползва българския речник във файловете на сайта: около 126 500 думи, всяка с малки букви от а до я. Списъкът е с лиценз MIT и е получен от [проекта bayganyu/bulgarian-dictionary](https://github.com/bayganyu/bulgarian-dictionary); лицензът е във файл до списъка. Ползваме го такъв, какъвто е, и не твърдим, че е пълен или официален.',
        'Речникът в числа: във файла има 126 516 думи, по една на ред, без повторения, подредени по азбука и само с малки букви от а до я. Най-кратките са от 2 букви (102 думи), най-много са думите от 9 букви (17 168), а до 16 букви, колкото е горната граница на търсачката, са 122 034. В списъка няма значения, данни за честота или белег кои думи са обичайни, затова редки думи стоят до често употребяваните.',
        'В него има словоформи (членувани и множествено число), редки и специални думи, а понякога и собствени имена и заемки. Той не е речникът на никоя конкретна игра, затова резултат може да бъде отхвърлен от играта ти, а дума, която играта приема, може да липсва тук. Провери правилата и речника на играта, която играеш.',
        'Без `?` и със „Само тези букви“ всяка буква в резултата е една от написаните: търсачката работи с набор букви, без празна плочка. `?` в полето превключва на шаблон, а всяко `?` е точно една непозната буква, както в [помощника за кръстословици](/letterwell/bg/krastoslovitsi/). Търсенето става в браузъра ти. Буквите не се изпращат към сървър, отчитат се само броят букви, броят резултати и дали е ползван шаблон или букви за изключване. Последните търсения остават в страницата и изчезват при презареждане.',
      ],
    },
    {
      title: 'Как се изчисляват точките',
      bullets: [
        'Scrabble: сумата от стойностите на буквите според таблица за българските букви, която е в кода на страницата. Бонус полетата не се броят, а изданията на играта може да се различават.',
        'Boggle: по дължина на думата. Думи от 3 или 4 букви носят 1 точка, от 5 букви 2, от 6 букви 3, от 7 букви 5, а от 8 или повече 11. По-късите носят 0.',
        'Пример: „триъгълник“ носи 18 точки в Scrabble и 11 в Boggle.',
      ],
      paragraphs: ['Точките от Words With Friends са налични само за английски думи.'],
    },
    {
      title: 'Стратегия: как да намериш повече думи (наш съвет)',
      paragraphs: [
        'Това е наш съвет, а не официален метод. Ползвай етикетите с дължини, за да търсиш първо най-дългите думи, после слизай надолу. Пробвай често срещани окончания (-КА, -НИЕ, -ОСТ) и представки (ПРЕ-, ПРО-, ИЗ-) с твоите букви. Ползвай „Започва с“ и „Завършва с“, за да проверяваш по една идея. Включи „Използвай всички букви“, за да видиш дали целият ти набор прави дума. Ако играеш за точки, сравни точките на две-три възможности, вместо винаги да вземаш най-дългата.',
      ],
    },
    {
      id: 'faq',
      title: 'Често задавани въпроси (FAQ)',
      faq: [
        { q: 'Какво е Letterwell?', a: 'Letterwell е наборът от безплатни помощници за думи в zyankov.eu: тази търсачка за думи от букви, помощници за Wordle, кръстословици и Spelling Bee и игрите „Дума на деня“ и „Анаграма на деня“. Всичко е на български и английски.' },
        { q: 'Безплатно ли е и трябва ли регистрация?', a: 'Безплатно е и не се иска регистрация. Търсенето става в браузъра ти.' },
        { q: 'Как да намеря думи с липсващи букви?', a: 'Напиши известните букви и `?` за всяко непознато квадратче, например `к?и?а`. Търсачката показва думите с тази дължина, които имат твоите букви на местата им. Същият шаблон работи и в [помощника за кръстословици](/letterwell/bg/krastoslovitsi/).' },
        { q: 'Как да изключа букви?', a: 'Напиши ги в „Без буквите“. Думите с тези букви се пропускат, с едно изключение за шаблон: буква, която си поставил в шаблона, остава на мястото си. Полето работи по същия начин и в [помощника за кръстословици](/letterwell/bg/krastoslovitsi/).' },
        { q: 'Колко думи има речникът и откъде са?', a: '126 516 думи, получени от проекта bayganyu/bulgarian-dictionary с лиценз MIT. Подробности има в „Откъде са думите и какви са границите“ по-горе.' },
        { q: 'Защо не намира дума, която знам?', a: 'Може да я няма в речника (собствени имена, нови думи, някои форми), да иска буква повече пъти, отколкото си я написал, или да е по-дълга от горната граница на дължината (най-много 16 букви).' },
        { q: 'Мога ли да пиша с главни букви?', a: 'Да. Буквите се превръщат в малки, а всичко извън а до я се премахва.' },
        { q: 'Може ли празна плочка или заместител?', a: 'Да, като шаблон. Напиши `?` за всяка непозната буква, например `к?и?а`, и търсачката показва думите с тази дължина, които имат твоите букви на местата им. Без `?` и със „Само тези букви“ всяка буква в резултата е една от написаните. Същият шаблон работи и в [помощника за кръстословици](/letterwell/bg/krastoslovitsi/).' },
        { q: 'Защо показва дума, която играта ми не приема?', a: 'Речникът ни е голям общ списък, а не списъкът на конкретна игра. Провери думата в речника на играта си.' },
        { q: 'Колко букви мога да въведа?', a: 'До 16. Най-късата дума е с 2 букви, а най-дългата задаваш ти, до 16.' },
        { q: 'Намира ли анаграми?', a: 'Да. Включи „Използвай всички букви“. За ежедневен пъзел с шест букви опитай [Анаграма на деня](/letterwell/bg/anagrama-na-denya/).' },
        { q: 'Работи ли на английски?', a: 'Да. Отвори [английската търсачка](/letterwell/) или смени езика от менюто. Тя ползва английски речник и английски стойности на буквите.' },
      ],
    },
    {
      title: 'Свързани инструменти и статии',
      links: [
        { href: '/bg/blog/kak-da-namerish-dumi-ot-bukvi/', label: 'Как да намериш повече думи от букви', note: 'статия' },
        { href: '/letterwell/bg/wordle/', label: 'Помощник за Wordle', note: 'стесни отговора' },
        { href: '/letterwell/bg/krastoslovitsi/', label: 'Помощник за кръстословици', note: 'думи по шаблон' },
        { href: '/letterwell/bg/spelling-bee/', label: 'Помощник за Spelling Bee', note: 'подсказки, думи и панграми' },
      ],
    },
  ],
}
